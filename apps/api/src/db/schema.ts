import { BOOKING_STATUSES, EVENT_CATEGORIES, USER_ROLES } from '@ebs/shared';
import { sql } from 'drizzle-orm';
import {
  bigint,
  check,
  index,
  integer,
  pgEnum,
  pgTable,
  text,
  timestamp,
  uuid,
} from 'drizzle-orm/pg-core';

export const userRole = pgEnum('user_role', USER_ROLES);
export const eventCategory = pgEnum('event_category', EVENT_CATEGORIES);
export const bookingStatus = pgEnum('booking_status', BOOKING_STATUSES);

const timestampTz = (name: string) => timestamp(name, { withTimezone: true, mode: 'date' });

export const users = pgTable('users', {
  id: uuid('id').primaryKey().defaultRandom(),
  name: text('name').notNull(),
  /** Stored trimmed and lower-cased, so uniqueness is case-insensitive. */
  email: text('email').notNull().unique(),
  passwordHash: text('password_hash').notNull(),
  role: userRole('role').notNull().default('user'),
  createdAt: timestampTz('created_at').notNull().defaultNow(),
});

export const events = pgTable(
  'events',
  {
    id: uuid('id').primaryKey().defaultRandom(),
    /** Stored trimmed and upper-cased; the unique constraint enforces "one event per code". */
    code: text('code').notNull().unique(),
    name: text('name').notNull(),
    description: text('description'),
    venue: text('venue').notNull(),
    category: eventCategory('category').notNull(),
    startsAt: timestampTz('starts_at').notNull(),
    /** Money is kept in integer paise to avoid floating point rounding. */
    ticketPricePaise: integer('ticket_price_paise').notNull(),
    seatsAvailable: integer('seats_available').notNull(),
    imageUrl: text('image_url'),
    createdAt: timestampTz('created_at').notNull().defaultNow(),
    updatedAt: timestampTz('updated_at').notNull().defaultNow(),
  },
  (table) => [
    check('events_price_not_negative', sql`${table.ticketPricePaise} >= 0`),
    check('events_seats_not_negative', sql`${table.seatsAvailable} >= 0`),
    index('events_starts_at_idx').on(table.startsAt),
    index('events_category_starts_at_idx').on(table.category, table.startsAt),
  ],
);

export const bookings = pgTable(
  'bookings',
  {
    id: uuid('id').primaryKey().defaultRandom(),
    userId: uuid('user_id')
      .notNull()
      .references(() => users.id, { onDelete: 'cascade' }),
    eventId: uuid('event_id')
      .notNull()
      .references(() => events.id, { onDelete: 'cascade' }),
    tickets: integer('tickets').notNull(),
    /** Price snapshot: later price changes must not alter past bookings. */
    unitPricePaise: integer('unit_price_paise').notNull(),
    totalPricePaise: bigint('total_price_paise', { mode: 'number' }).notNull(),
    status: bookingStatus('status').notNull().default('confirmed'),
    bookedAt: timestampTz('booked_at').notNull().defaultNow(),
    cancelledAt: timestampTz('cancelled_at'),
  },
  (table) => [
    check('bookings_tickets_at_least_one', sql`${table.tickets} >= 1`),
    check(
      'bookings_total_matches',
      sql`${table.totalPricePaise} = ${table.unitPricePaise}::bigint * ${table.tickets}`,
    ),
    index('bookings_user_booked_at_idx').on(table.userId, table.bookedAt),
    index('bookings_event_idx').on(table.eventId),
  ],
);
