import { sql } from 'drizzle-orm';
import request from 'supertest';
import { createApp, type AppConfig } from '../../src/app';
import { createPgliteDb, createPostgresDb, type DbHandle } from '../../src/db/client';
import type { Clock } from '../../src/shared/clock';

/** A clock the test can move, to put events in the past or future. */
export class TestClock implements Clock {
  private current: Date;

  constructor(start = '2027-01-15T10:00:00.000Z') {
    this.current = new Date(start);
  }

  now(): Date {
    return new Date(this.current);
  }

  set(iso: string): void {
    this.current = new Date(iso);
  }
}

export const testConfig: AppConfig = {
  jwtSecret: 'test-secret-that-is-at-least-32-characters',
  bcryptCost: 4,
  authRateLimit: 1000,
  logLevel: 'silent',
};

export async function createTestContext(
  options: { config?: Partial<AppConfig>; databaseUrl?: string } = {},
) {
  const handle: DbHandle = options.databaseUrl
    ? await createPostgresDb(options.databaseUrl)
    : await createPgliteDb();
  await handle.migrate();
  const clock = new TestClock();
  const config = { ...testConfig, ...options.config };
  const app = createApp({ db: handle.db, clock, config });

  return {
    app,
    clock,
    config,
    db: handle.db,
    api: () => request(app),
    reset: async () => {
      await handle.db.execute(sql`truncate table bookings, events, users cascade`);
      clock.set('2027-01-15T10:00:00.000Z');
    },
    close: () => handle.close(),
  };
}

export type TestContext = Awaited<ReturnType<typeof createTestContext>>;
