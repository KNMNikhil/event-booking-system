import { fileURLToPath } from 'node:url';
import { createPgliteDb, createPostgresDb, type DbHandle } from './client';

/** A server when a URL is configured, otherwise embedded PostgreSQL saved under `.data/`. */
export function openDatabase(url: string | undefined): Promise<DbHandle> {
  if (url) return createPostgresDb(url);
  return createPgliteDb(fileURLToPath(new URL('../../../../.data/pglite', import.meta.url)));
}
