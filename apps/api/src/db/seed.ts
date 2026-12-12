/** `npm run db:seed [-- --reset]` */
import { sql } from 'drizzle-orm';
import { loadEnv } from '../config/env';
import { systemClock } from '../shared/clock';
import { openDatabase } from './open';
import { seedDatabase } from './seedData';

const required = (name: string): string => {
  const value = process.env[name];
  if (!value) throw new Error(`${name} must be set to seed the database.`);
  return value;
};

const env = loadEnv(process.env);
const handle = await openDatabase(env.databaseUrl);
try {
  await handle.migrate();
  if (process.argv.includes('--reset')) {
    await handle.db.execute(sql`truncate table bookings, events, users cascade`);
  }
  await seedDatabase(
    handle.db,
    {
      admin: { email: required('ADMIN_EMAIL'), password: required('ADMIN_PASSWORD') },
      user: { email: required('DEMO_USER_EMAIL'), password: required('DEMO_USER_PASSWORD') },
    },
    systemClock,
    env.config.bcryptCost,
  );
  console.log('Database seeded.');
} finally {
  await handle.close();
}
