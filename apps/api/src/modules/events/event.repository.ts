import { asc, count, eq, gt } from 'drizzle-orm';
import type { Database } from '../../db/client';
import { events } from '../../db/schema';

export type EventRecord = typeof events.$inferSelect;
export type NewEvent = typeof events.$inferInsert;

export interface EventRepository {
  /** Returns null when the event code is already taken. */
  create(event: NewEvent): Promise<EventRecord | null>;
  findById(id: string): Promise<EventRecord | null>;
  /** Events starting after `now`, soonest first, with the total number of matches. */
  listUpcoming(
    now: Date,
    page: { limit: number; offset: number },
  ): Promise<{ rows: EventRecord[]; total: number }>;
}

export const createEventRepository = (db: Database): EventRepository => ({
  async create(event) {
    const [created] = await db.insert(events).values(event).onConflictDoNothing().returning();
    return created ?? null;
  },
  async findById(id) {
    const [event] = await db.select().from(events).where(eq(events.id, id));
    return event ?? null;
  },
  async listUpcoming(now, { limit, offset }) {
    const where = gt(events.startsAt, now);
    const rows = await db
      .select()
      .from(events)
      .where(where)
      .orderBy(asc(events.startsAt), asc(events.id))
      .limit(limit)
      .offset(offset);
    const [{ total } = { total: 0 }] = await db
      .select({ total: count() })
      .from(events)
      .where(where);
    return { rows, total };
  },
});
