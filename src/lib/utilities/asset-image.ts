import type { StaticImageData } from 'next/image';

/**
 * Load an image from `src/assets/img/` by file name (e.g. from site config).
 * Missing file fails the build.
 *
 * @param file file name, e.g. "banner-2027.jpg"
 * @returns static image data incl. blur placeholder
 */
export async function assetImage(file: string): Promise<StaticImageData> {
  return (await import(`@/assets/img/${file}`)).default;
}
