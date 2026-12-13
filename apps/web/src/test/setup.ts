import '@testing-library/jest-dom/vitest';
import { cleanup } from '@testing-library/react';
import { afterAll, afterEach, beforeAll, beforeEach } from 'vitest';
import { server } from './server';

beforeAll(() => server.listen({ onUnhandledFrame: 'error' }));
// Animations are off in tests unless one asks for them, so screens show their final state.
const matchMedia = window.matchMedia?.bind(window);
beforeEach(() => {
  window.matchMedia = (query) =>
    query.includes('no-preference') || !matchMedia
      ? ({ matches: false, media: query } as MediaQueryList)
      : matchMedia(query);
});
afterEach(() => {
  cleanup();
  server.resetHandlers();
  localStorage.clear();
});
afterAll(() => server.close());
