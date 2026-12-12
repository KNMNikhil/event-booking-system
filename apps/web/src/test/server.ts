import { setupServer } from 'msw/node';

/** A fake API. Each test declares the responses it needs with `server.use(...)`. */
export const server = setupServer();
