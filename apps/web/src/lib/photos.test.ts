import { describe, expect, it } from 'vitest';
import { AUTH_PHOTO, CATEGORY_PHOTOS, sized } from './photos';

describe('photos', () => {
  it('serves every built-in picture from this site', () => {
    for (const url of [...Object.values(CATEGORY_PHOTOS), AUTH_PHOTO]) {
      expect(url).toMatch(/^\/photos\/[\w-]+\.webp$/);
    }
  });

  it.each([
    [160, 400],
    [600, 800],
    [800, 800],
    [1600, 1600],
    [2400, 1600],
  ])('shows a %i pixel slot with the %i pixel copy', (slot, copy) => {
    expect(sized('/photos/abc.webp', slot)).toBe(`/photos/abc-${copy}.webp`);
  });

  it("leaves an admin's own link on another site as it is", () => {
    expect(sized('https://example.com/poster.jpg', 600)).toBe('https://example.com/poster.jpg');
  });
});
