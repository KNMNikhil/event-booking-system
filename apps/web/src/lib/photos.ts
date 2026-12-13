import type { EventCategory } from '@ebs/shared';

/** Saved in `public/photos` by `scripts/fetch-photos.js`, which also lists the sizes. */
const photo = (id: string) => `/photos/${id}.webp`;
const WIDTHS = [400, 800, 1600] as const;

/** Used on category tiles, and for events an admin adds without an image. */
export const CATEGORY_PHOTOS: Record<EventCategory, string> = {
  theatre: photo('1615414015111-8d98cb65677e'),
  concert: photo('1470229722913-7c0e2dbbafd3'),
  conference: photo('1587825140708-dfaf72ae4b04'),
  sports: photo('1626224583764-f87db24ac4ea'),
  comedy: photo('1683304554869-8a871c913096'),
  movies: photo('1489599849927-2ee91cede3ba'),
  dining: photo('1574966739987-65e38db0f7ce'),
  other: photo('1533174072545-7a4b6ad7a6c3'),
};

export const AUTH_PHOTO = photo('1615414047026-802692414b79');

/** Picks a copy no larger than needed; links to other sites are left alone. */
export function sized(url: string, width: number) {
  if (!url.startsWith('/photos/')) return url;
  const copy = WIDTHS.find((candidate) => candidate >= width) ?? WIDTHS[WIDTHS.length - 1];
  return url.replace(/\.webp$/, `-${copy}.webp`);
}

/** Banner pictures are the heaviest downloads, so small screens ask for smaller ones. */
export const bannerWidth = () => (window.innerWidth < 640 ? 800 : 1600);
