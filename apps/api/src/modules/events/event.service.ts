import type { CreateEventInput, EventDto } from '@ebs/shared';
import type { Clock } from '../../shared/clock';
import { ConflictError, ValidationError } from '../../shared/errors';
import { toPaise } from '../../shared/money';
import { toEventDto } from './event.mapper';
import type { EventRepository } from './event.repository';

const codeTaken = (code: string) =>
  new ConflictError(`An event with code ${code} already exists.`, 'EVENT_CODE_TAKEN');

export function createEventService(events: EventRepository, clock: Clock) {
  const assertInFuture = (startsAt: Date) => {
    if (startsAt <= clock.now()) {
      const message = 'The event must start in the future.';
      throw new ValidationError(message, 'EVENT_IN_PAST', [{ field: 'startsAt', message }]);
    }
  };

  return {
    async create({ ticketPrice, ...input }: CreateEventInput): Promise<EventDto> {
      assertInFuture(input.startsAt);
      const event = await events.create({ ...input, ticketPricePaise: toPaise(ticketPrice) });
      if (!event) throw codeTaken(input.code);
      return toEventDto(event);
    },
  };
}

export type EventService = ReturnType<typeof createEventService>;
