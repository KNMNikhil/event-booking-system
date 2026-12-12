import { and, asc, count, eq, gt, gte, ilike, lte, type SQL, sql } from 'drizzle-orm';
import type { Database } from '../../db/client';
import { isUniqueViolation } from '../../db/errors';
import { bookings, events } from '../../db/schema';

export type EventRecord = typeof events.$inferSelect;
export type NewEvent = typeof events.$inferInsert;

export interface EventFilters {
  /** Only events starting after this moment. */
  startsAfter?: Date;
  name?: string;
  venue?: string;
  category?: EventRecord['category'];
  from?: Date;
  to?: Date;
  minPricePaise?: number;
  maxPricePaise?: number;
}

/** Makes user text match literally inside an ILIKE pattern. */
const contains = (text: string) => `%${text.replace(/[\\%_]/g, '\\$&')}%`;

function toWhere(f: EventFilters): SQL | undefined {
  return and(
    f.startsAfter && gt(events.startsAt, f.startsAfter),
    f.name ? ilike(events.name, contains(f.name)) : undefined,
    f.venue ? ilike(events.venue, contains(f.venue)) : undefined,
    f.category && eq(events.category, f.category),
    f.from && gte(events.startsAt, f.from),
    f.to && lte(events.startsAt, f.to),
    f.minPricePaise === undefined ? undefined : gte(events.ticketPricePaise, f.minPricePaise),
    f.maxPricePaise === undefined ? undefined : lte(events.ticketPricePaise, f.maxPricePaise),
  );
}

export interface EventRepository {
  /** Returns null when the event code is already taken. */
  create(event: NewEvent): Promise<EventRecord | null>;
  /** Returns null if there is no such event, or 'code-taken' if the new code is in use. */
  update(id: string, changes: Partial<NewEvent>): Promise<EventRecord | 'code-taken' | null>;
  /** Refuses to delete an upcoming event that still has confirmed bookings. */
  remove(id: string, now: Date): Promise<'deleted' | 'not-found' | 'has-bookings'>;
  addSeats(id: string, seats: number, now: Date): Promise<EventRecord | null>;
  findById(id: string): Promise<EventRecord | null>;
  /** Matching events, soonest first, with the total number of matches. */
  list(
    filters: EventFilters,
    page: { limit: number; offset: number },
  ): Promise<{ rows: EventRecord[]; total: number }>;
}

export const createEventRepository = (db: Database): EventRepository => ({
  async create(event) {
    const [created] = await db.insert(events).values(event).onConflictDoNothing().returning();
    return created ?? null;
  },
  async update(id, changes) {
    try {
      const [updated] = await db.update(events).set(changes).where(eq(events.id, id)).returning();
      return updated ?? null;
    } catch (error) {
      if (isUniqueViolation(error)) return 'code-taken';
      throw error;
    }
  },
  async remove(id, now) {
    return db.transaction(async (tx) => {
      // Locking the row makes a concurrent booking wait until this decision is made.
      const [event] = await tx.select().from(events).where(eq(events.id, id)).for('update');
      if (!event) return 'not-found';

      if (event.startsAt > now) {
        const [active] = await tx
          .select({ id: bookings.id })
          .from(bookings)
          .where(and(eq(bookings.eventId, id), eq(bookings.status, 'confirmed')))
          .limit(1);
        if (active) return 'has-bookings';
      }
      await tx.delete(events).where(eq(events.id, id));
      return 'deleted';
    });
  },
  async addSeats(id, seats, now) {
    // Incremented in SQL, so a booking made at the same moment is not overwritten.
    const [updated] = await db
      .update(events)
      .set({ seatsAvailable: sql`${events.seatsAvailable} + ${seats}`, updatedAt: now })
      .where(eq(events.id, id))
      .returning();
    return updated ?? null;
  },
  async findById(id) {
    const [event] = await db.select().from(events).where(eq(events.id, id));
    return event ?? null;
  },
  async list(filters, { limit, offset }) {
    const where = toWhere(filters);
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
