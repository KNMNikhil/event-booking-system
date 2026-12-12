import { PGlite } from '@electric-sql/pglite';
import { drizzle } from 'drizzle-orm/pglite';

/** An embedded PostgreSQL database. Without a directory the data lives only in memory (tests). */
export function createPgliteDb(dataDir?: string) {
  const client = new PGlite(dataDir);
  return {
    db: drizzle(client),
    migrate: async (): Promise<void> => {
      throw new Error('not implemented');
    },
    close: () => client.close(),
  };
}
