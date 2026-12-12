import type { EventDto } from '@ebs/shared';
import { toRupees } from '../../shared/money';
import type { EventRecord } from './event.repository';

/** The public shape of an event: rupees instead of paise, ISO strings instead of Dates. */
export const toEventDto = (event: EventRecord): EventDto => ({
  id: event.id,
  code: event.code,
  name: event.name,
  description: event.description,
  venue: event.venue,
  category: event.category,
  startsAt: event.startsAt.toISOString(),
  ticketPrice: toRupees(event.ticketPricePaise),
  seatsAvailable: event.seatsAvailable,
  imageUrl: event.imageUrl,
});
