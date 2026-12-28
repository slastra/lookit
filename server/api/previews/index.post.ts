import { nanoid } from 'nanoid';
import { useDb } from '~~/server/utils/db';
import { readPreviewConfig } from '~~/server/utils/preview-config';

export default defineEventHandler(async (event) => {
  const config = await readPreviewConfig(event);

  const id = nanoid(12);
  const db = useDb();

  db.run(
    'INSERT INTO previews (id, config) VALUES (?, ?)',
    [id, JSON.stringify(config)],
  );

  const { origin } = getRequestURL(event, { xForwardedProto: true });
  return { id, url: `${origin}/p/${id}` };
});
