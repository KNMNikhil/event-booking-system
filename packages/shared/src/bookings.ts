import { z } from 'zod';
import type { BookingStatus } from './enums';

export const bookTicketsSchema = z.strictObject({
  tickets: z.number(),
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
