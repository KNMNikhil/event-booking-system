import type { EventDto } from '@ebs/shared';
import { bannerWidth, CATEGORY_PHOTOS, sized } from '../../lib/photos';

/** Fetches the first banner of each section in advance, so opening a tab shows it at once. */
export function preloadHeroes(events: EventDto[]) {
  const seen = new Set<string>();
  for (const event of events) {
    if (seen.has(event.category)) continue;
    seen.add(event.category);
    new Image().src = sized(event.imageUrl ?? CATEGORY_PHOTOS[event.category], bannerWidth());
  }
}
