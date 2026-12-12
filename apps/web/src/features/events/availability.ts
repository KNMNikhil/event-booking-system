import type { EventDto } from '@ebs/shared';

export const LOW_STOCK = 10;

/** Why an event cannot be booked, or null if it can. The API enforces the same rules. */
export function unavailableReason(event: Pick<EventDto, 'startsAt' | 'seatsAvailable'>) {
  if (new Date(event.startsAt) <= new Date()) return 'Event started';
  if (event.seatsAvailable === 0) return 'Sold out';
  return null;
}
