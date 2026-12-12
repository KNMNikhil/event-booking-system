import type { Database } from '../../db/client';
import { events } from '../../db/schema';

export type EventRecord = typeof events.$inferSelect;
export type NewEvent = typeof events.$inferInsert;

export interface EventRepository {
  /** Returns null when the event code is already taken. */
  create(event: NewEvent): Promise<EventRecord | null>;
}

export const createEventRepository = (db: Database): EventRepository => ({
  async create(event) {
    const [created] = await db.insert(events).values(event).onConflictDoNothing().returning();
    return created ?? null;
  },
});
