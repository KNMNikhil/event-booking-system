/** `npm run db:migrate`. Migrations use the direct (unpooled) connection when there is one. */
import { openDatabase } from './open';

const url = process.env.DATABASE_URL_UNPOOLED || process.env.DATABASE_URL;
// Without this a misconfigured deployment would "succeed" against a throwaway embedded database.
if (!url && process.env.VERCEL) throw new Error('DATABASE_URL is not set for this deployment.');

const handle = await openDatabase(url);
try {
  await handle.migrate();
  console.log('Migrations applied.');
} finally {
  await handle.close();
}
