import { fileURLToPath } from 'node:url';
import { createPgliteDb, createPostgresDb, type DbHandle } from './client';

/** A server when a URL is configured, otherwise embedded PostgreSQL saved under `.data/`. */
export function openDatabase(url: string | undefined): Promise<DbHandle> {
  if (url) return createPostgresDb(url);
  // PGLITE_DIR lets end-to-end tests use a throwaway directory instead of your local data.
  const fallback = fileURLToPath(new URL('../../../../.data/pglite', import.meta.url));
  return createPgliteDb(process.env.PGLITE_DIR || fallback);
}
