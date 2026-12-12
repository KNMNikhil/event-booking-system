import { and, count, desc, eq, gt, gte, sql } from 'drizzle-orm';
import type { Database } from '../../db/client';
import { bookings, events } from '../../db/schema';

export type BookingRecord = typeof bookings.$inferSelect;

export interface BookingWithEvent {
  booking: BookingRecord;
  event: typeof events.$inferSelect;
}

export interface Reservation {
  userId: string;
  eventId: string;
  tickets: number;
  now: Date;
}

export interface BookingRepository {
  /** Atomically takes the seats and stores the booking. Returns null if that is not possible. */
  reserve(reservation: Reservation): Promise<BookingRecord | null>;
  /** One user's bookings, newest first. */
  listByUser(
    userId: string,
    page: { limit: number; offset: number },
  ): Promise<{ rows: BookingWithEvent[]; total: number }>;
}

export const createBookingRepository = (db: Database): BookingRepository => ({
  async listByUser(userId, { limit, offset }) {
    const where = eq(bookings.userId, userId);
    const rows = await db
      .select({ booking: bookings, event: events })
      .from(bookings)
      .innerJoin(events, eq(bookings.eventId, events.id))
      .where(where)
      .orderBy(desc(bookings.bookedAt), desc(bookings.id))
      .limit(limit)
      .offset(offset);
    const [{ total } = { total: 0 }] = await db
      .select({ total: count() })
      .from(bookings)
      .where(where);
    return { rows, total };
  },

  async reserve({ userId, eventId, tickets, now }) {
    return db.transaction(async (tx) => {
      const [event] = await tx
        .update(events)
        .set({ seatsAvailable: sql`${events.seatsAvailable} - ${tickets}`, updatedAt: now })
        // The check and the decrement are one statement, so seats can never be oversold.
        .where(
          and(
            eq(events.id, eventId),
            gte(events.seatsAvailable, tickets),
            gt(events.startsAt, now),
          ),
        )
        .returning({ pricePaise: events.ticketPricePaise });
      if (!event) return null;

      const [booking] = await tx
        .insert(bookings)
        .values({
          userId,
          eventId,
          tickets,
          unitPricePaise: event.pricePaise,
          totalPricePaise: event.pricePaise * tickets,
          bookedAt: now,
        })
        .returning();
      return booking!;
    });
  },
});
