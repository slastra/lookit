import type { H3Event } from 'h3';

/** Logomarks travel as inline SVG, so a preview can honestly run to megabytes. */
export const MAX_PREVIEW_BYTES = 10 * 1024 * 1024;
export const MAX_SELECTION_BYTES = 32 * 1024;

export function isRecord(value: unknown): value is Record<string, unknown> {
  return !!value && typeof value === 'object' && !Array.isArray(value);
}

/** Reads a JSON object body, rejecting anything larger than `maxBytes`. */
export async function readJsonObject(event: H3Event, maxBytes: number): Promise<Record<string, unknown>> {
  const raw = await readRawBody(event);
  if (raw && Buffer.byteLength(raw) > maxBytes) {
    throw createError({ statusCode: 413, statusMessage: 'Request too large' });
  }

  let body: unknown;
  try {
    body = JSON.parse(raw || '');
  }
  catch {
    throw createError({ statusCode: 400, statusMessage: 'Invalid JSON body' });
  }
  if (!isRecord(body)) {
    throw createError({ statusCode: 400, statusMessage: 'Expected a JSON object' });
  }
  return body;
}
