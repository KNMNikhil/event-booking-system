import type {
  CreateEventInput,
  EventDto,
  Page,
  PageQuery,
  SearchQuery,
  UserRole,
  UpdateEventInput,
} from '@ebs/shared';
import type { Clock } from '../../shared/clock';
import { ConflictError, ForbiddenError, NotFoundError, ValidationError } from '../../shared/errors';
import { toPaise } from '../../shared/money';
import { toEventDto } from './event.mapper';
import type { EventFilters, EventRepository } from './event.repository';

const codeTaken = (code: string) =>
  new ConflictError(`An event with code ${code} already exists.`, 'EVENT_CODE_TAKEN');

export const eventNotFound = () => new NotFoundError('Event not found.', 'EVENT_NOT_FOUND');

export function createEventService(events: EventRepository, clock: Clock) {
  const assertInFuture = (startsAt: Date) => {
    if (startsAt <= clock.now()) {
      const message = 'The event must start in the future.';
      throw new ValidationError(message, 'EVENT_IN_PAST', [{ field: 'startsAt', message }]);
    }
  };

  const list = async (filters: EventFilters, { page, limit }: PageQuery) => {
    const { rows, total } = await events.list(filters, { limit, offset: (page - 1) * limit });
    return { data: rows.map(toEventDto), meta: { page, limit, total } };
  };

  return {
    listUpcoming: (query: PageQuery): Promise<Page<EventDto>> =>
      list({ startsAfter: clock.now() }, query),

    search(query: SearchQuery, role: UserRole): Promise<Page<EventDto>> {
      const includePast = query.includePast === 'true';
      if (includePast && role !== 'admin') throw new ForbiddenError();

      const { q, minPrice, maxPrice, name, venue, city, category, from, to } = query;
      return list(
        {
          startsAfter: includePast ? undefined : clock.now(),
          q,
          name,
          venue,
          city,
          category,
          from,
          to,
          minPricePaise: minPrice === undefined ? undefined : toPaise(minPrice),
          maxPricePaise: maxPrice === undefined ? undefined : toPaise(maxPrice),
        },
        query,
      );
    },

    async getById(id: string): Promise<EventDto> {
      const event = await events.findById(id);
      if (!event) throw eventNotFound();
      return toEventDto(event);
    },

    async update(id: string, input: UpdateEventInput): Promise<EventDto> {
      const { ticketPrice, ...changes } = input;
      if (changes.startsAt) assertInFuture(changes.startsAt);

      const result = await events.update(id, {
        ...changes,
        ...(ticketPrice === undefined ? {} : { ticketPricePaise: toPaise(ticketPrice) }),
        updatedAt: clock.now(),
      });
      if (result === 'code-taken') throw codeTaken(changes.code!);
      if (!result) throw eventNotFound();
      return toEventDto(result);
    },

    async remove(id: string): Promise<void> {
      const outcome = await events.remove(id, clock.now());
      if (outcome === 'not-found') throw eventNotFound();
      if (outcome === 'has-bookings') {
        const message = 'This event has confirmed bookings and cannot be deleted before it starts.';
        throw new ConflictError(message, 'EVENT_HAS_ACTIVE_BOOKINGS');
      }
    },

    async addSeats(id: string, seats: number): Promise<EventDto> {
      const event = await events.addSeats(id, seats, clock.now());
      if (!event) throw eventNotFound();
      return toEventDto(event);
    },

    async create({ ticketPrice, ...input }: CreateEventInput): Promise<EventDto> {
      assertInFuture(input.startsAt);
      const event = await events.create({ ...input, ticketPricePaise: toPaise(ticketPrice) });
      if (!event) throw codeTaken(input.code);
      return toEventDto(event);
    },
  };
}

export type EventService = ReturnType<typeof createEventService>;
