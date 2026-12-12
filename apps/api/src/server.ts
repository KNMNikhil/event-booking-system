/** Local development entry point. */
import { createApp } from './app';
import { loadEnv } from './config/env';
import { openDatabase } from './db/open';
import { systemClock } from './shared/clock';

const env = loadEnv(process.env);
const handle = await openDatabase(env.databaseUrl);
await handle.migrate();

createApp({ db: handle.db, clock: systemClock, config: env.config }).listen(env.port, () => {
  console.log(`API listening on http://localhost:${env.port}`);
});

for (const signal of ['SIGINT', 'SIGTERM'] as const) {
  process.once(signal, () => void handle.close().then(() => process.exit(0)));
}
