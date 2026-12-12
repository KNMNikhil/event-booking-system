import { sql } from 'drizzle-orm';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { createPgliteDb } from '../../src/db/client';

/** The database is the last line of defence for the business rules, so test it directly. */
describe('database schema', () => {
  const handle = createPgliteDb();

  beforeAll(() => handle.migrate());
  afterAll(() => handle.close());

  const insertEvent = (code: string, seats = 10) =>
    handle.db.execute(sql`
      insert into events (code, name, venue, category, starts_at, ticket_price_paise, seats_available)
      values (${code}, 'Hamlet', 'Rangmandir', 'theatre', now() + interval '1 day', 50000, ${seats})
      returning id`);

  it('rejects a second event with the same event code', async () => {
    await insertEvent('HAM-1');
    await expect(insertEvent('HAM-1')).rejects.toThrow();
  });

  it('never lets seats available drop below zero', async () => {
    await expect(insertEvent('HAM-2', -1)).rejects.toThrow();
  });

  it('rejects a booking whose total is not unit price times tickets', async () => {
    const user = await handle.db.execute<{ id: string }>(sql`
      insert into users (name, email, password_hash) values ('A', 'a@example.com', 'x') returning id`);
    const event = await insertEvent('HAM-3');
    const eventId = (event.rows[0] as { id: string }).id;

    await expect(
      handle.db.execute(sql`
        insert into bookings (user_id, event_id, tickets, unit_price_paise, total_price_paise)
        values (${user.rows[0]!.id}, ${eventId}, 2, 50000, 1)`),
    ).rejects.toThrow();
  });
});
