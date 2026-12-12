import { and, asc, count, eq, gt, gte, ilike, lte, type SQL } from 'drizzle-orm';
import type { Database } from '../../db/client';
import { events } from '../../db/schema';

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
