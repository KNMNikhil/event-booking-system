import { z } from 'zod';
import type { BookingStatus } from './enums';
import type { EventDto } from './events';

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

/** A booking as listed for its owner, with enough of the event to display a ticket. */
export interface MyBookingDto extends BookingDto {
  event: Pick<EventDto, 'id' | 'code' | 'name' | 'venue' | 'category' | 'startsAt' | 'imageUrl'>;
  /** True while the booking is confirmed and the event has not started. */
  cancellable: boolean;
}
