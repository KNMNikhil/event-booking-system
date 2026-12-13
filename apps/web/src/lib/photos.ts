import type { EventCategory } from '@ebs/shared';

const unsplash = (id: string) => `https://images.unsplash.com/photo-${id}`;

/** Used on category tiles, and for events an admin adds without an image. */
export const CATEGORY_PHOTOS: Record<EventCategory, string> = {
  theatre: unsplash('1615414015111-8d98cb65677e'),
  concert: unsplash('1470229722913-7c0e2dbbafd3'),
  conference: unsplash('1587825140708-dfaf72ae4b04'),
  sports: unsplash('1626224583764-f87db24ac4ea'),
  comedy: unsplash('1683304554869-8a871c913096'),
  movies: unsplash('1489599849927-2ee91cede3ba'),
  dining: unsplash('1574966739987-65e38db0f7ce'),
  other: unsplash('1533174072545-7a4b6ad7a6c3'),
};

export const AUTH_PHOTO = unsplash('1615414047026-802692414b79');

/** Asks Unsplash for a copy no larger than needed; other hosts are left alone. */
export const sized = (url: string, width: number) =>
  url.startsWith('https://images.unsplash.com/')
    ? `${url.split('?')[0]}?auto=format&fit=crop&w=${width}&q=70`
    : url;

/** Banner pictures are the heaviest downloads, so small screens ask for smaller ones. */
export const bannerWidth = () => (window.innerWidth < 640 ? 900 : 1600);
