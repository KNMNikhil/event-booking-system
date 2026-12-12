import { z } from 'zod';
import type { BookingStatus } from './enums';

export const bookTicketsSchema = z.strictObject({
  tickets: z
    .number('Choose how many tickets to book.')
    .int('Tickets must be a whole number.')
    .min(1, 'Book at least one ticket.')
    .max(1_000_000, 'That is more tickets than any event has.'),
});

export interface BookingDto {
  id: string;
  userId: string;
  eventId: string;
  tickets: number;
  /** Price of one ticket at the moment of booking. */
  unitPrice: number;
  totalPrice: number;
  status: BookingStatus;
  bookedAt: string;
  cancelledAt: string | null;
}
