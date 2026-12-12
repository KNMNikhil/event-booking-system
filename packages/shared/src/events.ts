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
    .url({ protocol: /^https$/, message: 'Use an https image link.' })
    .max(500)
    .nullish(),
});
export type CreateEventInput = z.infer<typeof createEventSchema>;

export const pageSchema = z.object({
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(100).default(100),
});
export type PageQuery = z.infer<typeof pageSchema>;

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
