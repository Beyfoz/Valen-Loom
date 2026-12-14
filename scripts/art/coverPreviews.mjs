// Derive compact catalogue variants from the same hand-drawn master covers.
import { mkdir } from 'node:fs/promises';
import { join } from 'node:path';
import sharp from 'sharp';

const root = new URL('../../public/images/', import.meta.url);
const preview = new URL('./previews/', root);
await mkdir(preview, { recursive: true });
for (const world of ['vaelen', 'vespera', 'astral']) {
  const name = `cover_${world}.webp`;
  await sharp(new URL(name, root).pathname).resize({width: 800, withoutEnlargement: true})
    .webp({quality: 84, effort: 6}).toFile(join(preview.pathname, name));
}
