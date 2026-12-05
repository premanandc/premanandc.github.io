// Maps an original image path to the WebP copy made by scripts/make-image-variants.mjs.
// Paths outside the processed folders are returned unchanged.
const PROCESSED = /^\/images\/(blog\/|talks\/|now\/|books\/|headshot\.)/;
const RASTER = /\.(png|jpe?g|webp)$/i;

export type Width = 320 | 720 | 1360;

export function sized(src: string, width: Width): string {
  if (!PROCESSED.test(src) || !RASTER.test(src)) return src;
  return src.replace(/^\/images\//, '/images/_sized/').replace(RASTER, `-${width}.webp`);
}

/** srcset for list thumbnails: 160px on wide screens, full width on phones */
export function thumbSrcset(src: string): string {
  return ([320, 720, 1360] as Width[]).map(w => `${sized(src, w)} ${w}w`).join(', ');
}
