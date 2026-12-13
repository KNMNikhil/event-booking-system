import { z } from 'zod';
import { EVENT_CATEGORIES, type EventCategory } from './enums';

export const MAX_SEATS = 100_000;
export const MAX_TICKET_PRICE = 100_000;

const text = (label: string, max: number) =>
  z.string().trim().min(1, `Enter the ${label}.`).max(max, `The ${label} is too long.`);

export const eventCategorySchema = z.preprocess(
  (value) => (typeof value === 'string' ? value.trim().toLowerCase() : value),
  z.enum(EVENT_CATEGORIES, `Category must be one of: ${EVENT_CATEGORIES.join(', ')}.`),
);

export const createEventSchema = z.strictObject({
  code: text('event code', 32).toUpperCase(),
  name: text('name', 150),
  description: z.string().trim().max(2000).nullish(),
  venue: text('venue', 150),
  category: eventCategorySchema,
  startsAt: z.iso
    .datetime({ offset: true, message: 'Enter the date and time in ISO 8601 format.' })
    .transform((value) => new Date(value)),
  ticketPrice: z
    .number('Enter the ticket price.')
    .min(0, 'The price cannot be negative.')
    .max(MAX_TICKET_PRICE, 'The price is too high.')
    .multipleOf(0.01, 'Use at most two decimal places.'),
  seatsAvailable: z
    .number('Enter the number of seats.')
    .int('Seats must be a whole number.')
    .min(0, 'Seats cannot be negative.')
    .max(MAX_SEATS, 'That is too many seats.'),
  imageUrl: z
    .union(
      [
        z.url({ protocol: /^https$/ }).max(500),
        // A picture that ships with the site.
        z.string().regex(/^\/photos\/[\w-]+\.webp$/),
      ],
      { error: 'Use an https image link.' },
    )
    .nullish(),
});
export type CreateEventInput = z.infer<typeof createEventSchema>;

export const pageSchema = z.object({
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(100).default(100),
});
export type PageQuery = z.infer<typeof pageSchema>;

export const updateEventSchema = createEventSchema
  .omit({ seatsAvailable: true })
  .partial()
  // Seats change through bookings and add-seats only; overwriting the count could lose a booking.
  .extend({ seatsAvailable: z.never('Use add-seats to change the seat count.').optional() })
  .refine((changes) => Object.keys(changes).length > 0, 'Send at least one field to change.');
export type UpdateEventInput = z.infer<typeof updateEventSchema>;

export const addSeatsSchema = z.strictObject({
  seats: z
    .number('Enter the number of seats to add.')
    .int('Seats must be a whole number.')
    .min(1, 'Add at least one seat.')
    .max(MAX_SEATS, 'That is too many seats.'),
});

/** Empty query parameters (`?name=`) mean "no filter". */
const optional = <T extends z.ZodType>(schema: T) =>
  z.preprocess((value) => (value === '' ? undefined : value), schema.optional());

/** A date-only value covers the whole (UTC) day, so both ends of a range are inclusive. */
const rangeEnd = (timeOfDay: string) =>
  z
    .union([z.iso.date(), z.iso.datetime({ offset: true })], 'Use a date such as 2027-03-31.')
    .transform((value) => new Date(value.length === 10 ? `${value}T${timeOfDay}Z` : value));

const priceBound = z.coerce.number().min(0, 'Prices cannot be negative.');

export const searchSchema = pageSchema
  .extend({
    /** Free text matched against everything a visitor might type: name, place, kind, date. */
    q: optional(z.string().trim().max(150)),
    name: optional(z.string().trim().max(150)),
    venue: optional(z.string().trim().max(150)),
    /** Venues are written "Name, City". */
    city: optional(z.string().trim().max(60)),
    category: optional(eventCategorySchema),
    from: optional(rangeEnd('00:00:00.000')),
    to: optional(rangeEnd('23:59:59.999')),
    minPrice: optional(priceBound),
    maxPrice: optional(priceBound),
    includePast: optional(z.enum(['true', 'false'])),
  })
  .refine((q) => !q.from || !q.to || q.from <= q.to, {
    path: ['to'],
    message: 'The end date is before the start date.',
  })
  .refine((q) => q.minPrice === undefined || q.maxPrice === undefined || q.minPrice <= q.maxPrice, {
    path: ['maxPrice'],
    message: 'The maximum price is below the minimum price.',
  });
export type SearchQuery = z.infer<typeof searchSchema>;

export interface Page<T> {
  data: T[];
  meta: { page: number; limit: number; total: number };
}

export interface EventDto {
  id: string;
  code: string;
  name: string;
  description: string | null;
  venue: string;
  category: EventCategory;
  startsAt: string;
  ticketPrice: number;
  seatsAvailable: number;
  imageUrl: string | null;
}
