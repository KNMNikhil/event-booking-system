import { createEventSchema, type EventCategory, type EventDto } from '@ebs/shared';

/** What the inputs hold: everything is a string until it is turned into an API request. */
export interface EventFormValues {
  code: string;
  name: string;
  venue: string;
  category: string;
  startsAt: string;
  ticketPrice: string;
  seatsAvailable: string;
  description: string;
  imageUrl: string;
}

/** An ISO instant as the local "YYYY-MM-DDTHH:mm" a datetime-local input expects. */
function toLocalInput(iso: string): string {
  const date = new Date(iso);
  const local = new Date(date.getTime() - date.getTimezoneOffset() * 60_000);
  return local.toISOString().slice(0, 16);
}

export const initialValues = (
  event?: EventDto,
  category: EventCategory = 'theatre',
): EventFormValues => ({
  code: event?.code ?? '',
  name: event?.name ?? '',
  venue: event?.venue ?? '',
  category: event?.category ?? category,
  startsAt: event ? toLocalInput(event.startsAt) : '',
  ticketPrice: event ? String(event.ticketPrice) : '',
  seatsAvailable: '',
  description: event?.description ?? '',
  imageUrl: event?.imageUrl ?? '',
});

const number = (value: string) => (value.trim() === '' ? undefined : Number(value));

/**
 * Validates the form with the same schema the API uses and builds the request body.
 * An edit never sends the seat count, and sends the date only if it was changed.
 */
export function toRequest(values: EventFormValues, editing?: EventDto) {
  const dateUnchanged = editing && values.startsAt === toLocalInput(editing.startsAt);
  const date = new Date(values.startsAt);
  const body: Record<string, unknown> = {
    code: values.code.trim().toUpperCase(),
    name: values.name,
    venue: values.venue,
    category: values.category,
    startsAt: dateUnchanged
      ? editing.startsAt
      : Number.isNaN(date.getTime())
        ? ''
        : date.toISOString(),
    ticketPrice: number(values.ticketPrice),
    seatsAvailable: editing ? 0 : number(values.seatsAvailable),
    description: values.description.trim() || null,
    imageUrl: values.imageUrl.trim() || null,
  };

  const result = createEventSchema.safeParse(body);
  const errors: [keyof EventFormValues, string][] = result.success
    ? []
    : result.error.issues.map((issue) => [issue.path[0] as keyof EventFormValues, issue.message]);

  if (editing) delete body.seatsAvailable;
  if (dateUnchanged) delete body.startsAt;
  return { body, errors };
}
