import { useDb } from '~~/server/utils/db';
import { selectionsEmitter } from '~~/server/utils/selections-emitter';

export default defineEventHandler((event) => {
  const previewId = getRouterParam(event, 'id');
  if (!previewId) {
    throw createError({ statusCode: 400, statusMessage: 'Missing preview id' });
  }

  if (!useDb().query('SELECT id FROM previews WHERE id = ?').get(previewId)) {
    throw createError({ statusCode: 404, statusMessage: 'Preview not found' });
  }

  setResponseHeaders(event, {
    'Content-Type': 'text/event-stream',
    'Cache-Control': 'no-cache',
    'Connection': 'keep-alive',
  });

  const eventName = `selection:${previewId}`;
  let cleanup = () => {};

  const stream = new ReadableStream({
    start(controller) {
      const encoder = new TextEncoder();
      const send = (chunk: string) => {
        try {
          controller.enqueue(encoder.encode(chunk));
        }
        catch {
          cleanup();
        }
      };

      const onSelection = (selection: unknown) => send(`data: ${JSON.stringify(selection)}\n\n`);
      selectionsEmitter.on(eventName, onSelection);

      // Bun drops a connection after 10s without traffic, so stay well inside that.
      const keepAlive = setInterval(() => send(': keepalive\n\n'), 5_000);

      cleanup = () => {
        selectionsEmitter.off(eventName, onSelection);
        clearInterval(keepAlive);
      };

      send(': connected\n\n');
    },
    // Runs when the client goes away. The node request's `close` event never
    // fires under the bun preset, so it can't be relied on for this.
    cancel() {
      cleanup();
    },
  });

  return new Response(stream);
});
