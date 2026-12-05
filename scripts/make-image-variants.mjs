// Writes small WebP copies of cover images and the headshot, so pages do not
// download full-size artwork to show a 160px thumbnail. Runs before dev and build.
// Output goes to public/images/_sized/ (git-ignored). src/utils/image.ts maps paths.
import { readdir, stat, mkdir } from 'node:fs/promises';
import path from 'node:path';
import sharp from 'sharp';

const PUBLIC = 'public';
const SOURCE_DIRS = ['images/blog', 'images/talks', 'images/now', 'images/books'];
const EXTRA_FILES = ['images/headshot.png'];
const WIDTHS = [320, 720, 1360];
const RASTER = /\.(png|jpe?g|webp)$/i;

async function sources() {
  const files = [...EXTRA_FILES];
  for (const dir of SOURCE_DIRS) {
    for (const name of await readdir(path.join(PUBLIC, dir))) {
      if (RASTER.test(name)) files.push(`${dir}/${name}`);
    }
  }
  return files;
}

async function isFresh(out, srcMtime) {
  try {
    return (await stat(out)).mtimeMs >= srcMtime;
  } catch {
    return false;
  }
}

let written = 0;
for (const rel of await sources()) {
  const src = path.join(PUBLIC, rel);
  const srcMtime = (await stat(src)).mtimeMs;
  const base = rel.replace(/^images\//, '').replace(RASTER, '');
  for (const width of WIDTHS) {
    const out = path.join(PUBLIC, 'images/_sized', `${base}-${width}.webp`);
    if (await isFresh(out, srcMtime)) continue;
    await mkdir(path.dirname(out), { recursive: true });
    await sharp(src).resize({ width, withoutEnlargement: true }).webp({ quality: 80 }).toFile(out);
    written++;
  }
}
console.log(`image variants: ${written} written`);
