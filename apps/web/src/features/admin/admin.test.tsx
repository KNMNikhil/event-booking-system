import { screen, waitFor, within } from '@testing-library/react';
import { http, HttpResponse } from 'msw';
import { describe, expect, it } from 'vitest';
import { anEvent, apiError, eventHandlers, pageOf } from '../../test/fixtures';
import { renderApp } from '../../test/renderApp';
import { server } from '../../test/server';

const open = async () => {
  const view = renderApp('/admin/events', { role: 'admin' });
  await screen.findByRole('row', { name: /The Lantern Keeper/ });
  return view;
};
const dialog = () => within(screen.getByRole('dialog'));

describe('admin console', () => {
  const listing = () => server.use(...eventHandlers([anEvent()]));

  it('has its own header, without the shop search, bookings link or account name', async () => {
    listing();
    await open();

    expect(screen.getByRole('link', { name: 'View website' })).toHaveAttribute('href', '/');
    expect(screen.queryByRole('searchbox', { name: 'Search events' })).not.toBeInTheDocument();
    expect(screen.queryByRole('link', { name: 'My Bookings' })).not.toBeInTheDocument();
    expect(screen.queryByText('Asha')).not.toBeInTheDocument();
  });

  it('narrows the events being managed by section and city', async () => {
    server.use(
      ...eventHandlers([
        anEvent(),
        anEvent({ id: 'e2', name: 'The Last Reel', category: 'movies', venue: 'Lumen, Chennai' }),
      ]),
    );
    const { user } = await open();
    const sections = within(screen.getByRole('navigation', { name: 'Sections' }));

    await user.click(sections.getByRole('link', { name: 'Movies' }));
    expect(screen.queryByRole('row', { name: /Lantern/ })).not.toBeInTheDocument();
    expect(screen.getByRole('row', { name: /The Last Reel/ })).toBeInTheDocument();

    await user.click(sections.getByRole('link', { name: 'All events' }));
    await user.selectOptions(screen.getByLabelText('City'), 'Hyderabad');
    expect(screen.getByRole('row', { name: /Lantern/ })).toBeInTheDocument();
    expect(screen.queryByRole('row', { name: /The Last Reel/ })).not.toBeInTheDocument();
  });

  it('starts a new event in the section that is open', async () => {
    listing();
    const { user } = renderApp('/admin/events?category=movies', { role: 'admin' });
    await user.click(await screen.findByRole('button', { name: 'Add event' }));

    expect(dialog().getByLabelText('Category')).toHaveValue('movies');
  });

  it('lists every event, including past ones', async () => {
    let query = '';
    server.use(
      http.get('*/api/events/search', ({ request }) => {
        query = new URL(request.url).search;
        return HttpResponse.json(pageOf([anEvent()]));
      }),
    );
    await open();
    expect(query).toContain('includePast=true');
  });

  it('adds an event', async () => {
    listing();
    let sent: Record<string, unknown> = {};
    server.use(
      http.post('*/api/events', async ({ request }) => {
        sent = (await request.json()) as Record<string, unknown>;
        return HttpResponse.json(anEvent(), { status: 201 });
      }),
    );
    const { user } = await open();
    await user.click(screen.getByRole('button', { name: 'Add event' }));

    await user.type(dialog().getByLabelText('Event code'), 'new-1');
    await user.type(dialog().getByLabelText('Name'), 'New Play');
    await user.type(dialog().getByLabelText('Venue'), 'Town Hall');
    await user.type(dialog().getByLabelText('Date and time'), '2099-05-01T19:30');
    await user.type(dialog().getByLabelText('Ticket price (₹)'), '250');
    await user.type(dialog().getByLabelText('Seats available'), '40');
    await user.click(dialog().getByRole('button', { name: 'Save event' }));

    await waitFor(() => expect(screen.queryByRole('dialog')).not.toBeInTheDocument());
    expect(sent).toMatchObject({
      code: 'NEW-1',
      name: 'New Play',
      category: 'theatre',
      ticketPrice: 250,
      seatsAvailable: 40,
      startsAt: new Date('2099-05-01T19:30').toISOString(),
    });
  });

  it('shows a duplicate code error in the form', async () => {
    listing();
    server.use(
      http.put('*/api/events/e1', () =>
        apiError(409, 'EVENT_CODE_TAKEN', 'An event with code THE-102 already exists.'),
      ),
    );
    const { user } = await open();
    await user.click(screen.getByRole('button', { name: 'Edit The Lantern Keeper' }));

    await user.clear(dialog().getByLabelText('Event code'));
    await user.type(dialog().getByLabelText('Event code'), 'THE-102');
    await user.click(dialog().getByRole('button', { name: 'Save event' }));

    expect(await dialog().findByRole('alert')).toHaveTextContent('already exists');
  });

  it('edits without sending the seat count, and keeps an unchanged date out of the request', async () => {
    listing();
    let sent: Record<string, unknown> = {};
    server.use(
      http.put('*/api/events/e1', async ({ request }) => {
        sent = (await request.json()) as Record<string, unknown>;
        return HttpResponse.json(anEvent());
      }),
    );
    const { user } = await open();
    await user.click(screen.getByRole('button', { name: 'Edit The Lantern Keeper' }));

    expect(dialog().getByLabelText('Name')).toHaveValue('The Lantern Keeper');
    expect(dialog().queryByLabelText('Seats available')).not.toBeInTheDocument();
    await user.clear(dialog().getByLabelText('Venue'));
    await user.type(dialog().getByLabelText('Venue'), 'New Hall');
    await user.click(dialog().getByRole('button', { name: 'Save event' }));

    await waitFor(() => expect(screen.queryByRole('dialog')).not.toBeInTheDocument());
    expect(sent.venue).toBe('New Hall');
    expect(sent).not.toHaveProperty('seatsAvailable');
    expect(sent).not.toHaveProperty('startsAt');
  });

  it('validates the form before sending', async () => {
    listing();
    const { user } = await open();
    await user.click(screen.getByRole('button', { name: 'Add event' }));
    await user.click(dialog().getByRole('button', { name: 'Save event' }));

    expect(await dialog().findByText('Enter the event code.')).toBeInTheDocument();
    expect(dialog().getByText('Enter the ticket price.')).toBeInTheDocument();
  });

  it('adds seats', async () => {
    listing();
    let sent: unknown;
    server.use(
      http.post('*/api/events/e1/add-seats', async ({ request }) => {
        sent = await request.json();
        return HttpResponse.json(anEvent({ seatsAvailable: 130 }));
      }),
    );
    const { user } = await open();
    await user.click(screen.getByRole('button', { name: 'Add seats to The Lantern Keeper' }));
    await user.type(dialog().getByLabelText('Seats to add'), '50');
    await user.click(dialog().getByRole('button', { name: 'Add seats' }));

    await waitFor(() => expect(screen.queryByRole('dialog')).not.toBeInTheDocument());
    expect(sent).toEqual({ seats: 50 });
  });

  it('deletes after confirmation, and explains a refusal', async () => {
    listing();
    server.use(
      http.delete('*/api/events/e1', () =>
        apiError(409, 'EVENT_HAS_ACTIVE_BOOKINGS', 'This event has confirmed bookings.'),
      ),
    );
    const { user } = await open();
    await user.click(screen.getByRole('button', { name: 'Delete The Lantern Keeper' }));
    await user.click(dialog().getByRole('button', { name: 'Delete event' }));
    expect(await dialog().findByRole('alert')).toHaveTextContent('confirmed bookings');

    server.use(http.delete('*/api/events/e1', () => new HttpResponse(null, { status: 204 })));
    await user.click(dialog().getByRole('button', { name: 'Delete event' }));
    await waitFor(() => expect(screen.queryByRole('dialog')).not.toBeInTheDocument());
  });
});
