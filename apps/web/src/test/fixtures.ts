import type { EventDto } from '@ebs/shared';
import { http, HttpResponse } from 'msw';

export const anEvent = (overrides: Partial<EventDto> = {}): EventDto => ({
  id: 'e1',
  code: 'THE-101',
  name: 'The Lantern Keeper',
  description: 'A lighthouse keeper receives letters.',
  venue: 'Marigold Playhouse, Hyderabad',
  category: 'theatre',
  startsAt: '2099-03-10T13:30:00.000Z',
  ticketPrice: 450,
  seatsAvailable: 80,
  imageUrl: null,
  ...overrides,
});

export const pageOf = <T>(data: T[]) => ({
  data,
  meta: { page: 1, limit: 100, total: data.length },
});

/** Both listing endpoints answering with the same events. */
export const eventHandlers = (events: EventDto[]) => [
  http.get('*/api/events', () => HttpResponse.json(pageOf(events))),
  http.get('*/api/events/search', () => HttpResponse.json(pageOf(events))),
];

export const apiError = (status: number, code: string, message: string) =>
  HttpResponse.json({ error: { code, message } }, { status });
