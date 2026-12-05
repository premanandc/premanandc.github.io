// Maps an original image path to the WebP copy made by scripts/make-image-variants.mjs.
// Paths outside the processed folders are returned unchanged.
const PROCESSED = /^\/images\/(blog\/|talks\/|now\/|headshot\.)/;
const RASTER = /\.(png|jpe?g|webp)$/i;

export function sized(src: string, width: 320 | 1360): string {
  if (!PROCESSED.test(src) || !RASTER.test(src)) return src;
  return src.replace(/^\/images\//, '/images/_sized/').replace(RASTER, `-${width}.webp`);
}
