import { nanoid } from 'nanoid';
import { useDb } from '~~/server/utils/db';
import { selectionsEmitter } from '~~/server/utils/selections-emitter';
import { isRecord, MAX_SELECTION_BYTES, readJsonObject } from '~~/server/utils/validation';

export default defineEventHandler(async (event) => {
  const previewId = getRouterParam(event, 'id');
  if (!previewId) {
    throw createError({ statusCode: 400, statusMessage: 'Missing preview id' });
  }

  const { name, lockup, message } = await readJsonObject(event, MAX_SELECTION_BYTES);
  if (typeof name !== 'string' || !name.trim() || !isRecord(lockup)) {
    throw createError({ statusCode: 400, statusMessage: 'name and lockup are required' });
  }
  if (message != null && typeof message !== 'string') {
    throw createError({ statusCode: 400, statusMessage: 'message must be text' });
  }

  const db = useDb();

  const preview = db.query('SELECT id FROM previews WHERE id = ?').get(previewId);
  if (!preview) {
    throw createError({ statusCode: 404, statusMessage: 'Preview not found' });
  }

  const id = nanoid(12);
  db.run(
    'INSERT INTO selections (id, preview_id, name, lockup, message) VALUES (?, ?, ?, ?, ?)',
    [id, previewId, name, JSON.stringify(lockup), message || null],
  );

  const selection = {
    id,
    preview_id: previewId,
    name,
    lockup,
    message: message || null,
    created_at: Math.floor(Date.now() / 1000),
  };

  selectionsEmitter.emit(`selection:${previewId}`, selection);

  return selection;
});
