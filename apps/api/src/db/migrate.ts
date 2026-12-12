/** `npm run db:migrate`. Migrations use the direct (unpooled) connection when there is one. */
import { openDatabase } from './open';

const handle = await openDatabase(process.env.DATABASE_URL_UNPOOLED || process.env.DATABASE_URL);
try {
  await handle.migrate();
  console.log('Migrations applied.');
} finally {
  await handle.close();
}
