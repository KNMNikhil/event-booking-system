/** Serverless entry point. The app and its pool are created once per function instance. */
import { attachDatabasePool } from '@vercel/functions';
import { createApp } from './app';
import { loadEnv } from './config/env';
import { createPostgresDb } from './db/client';
import { systemClock } from './shared/clock';

const env = loadEnv(process.env);
if (!env.databaseUrl) throw new Error('DATABASE_URL is required.');

// attachDatabasePool closes idle connections before the function instance is suspended.
const handle = await createPostgresDb(env.databaseUrl, attachDatabasePool);

export default createApp({ db: handle.db, clock: systemClock, config: env.config });
