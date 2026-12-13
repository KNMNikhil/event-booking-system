import { screen, waitFor, within } from '@testing-library/react';
import { http, HttpResponse } from 'msw';
import { describe, expect, it } from 'vitest';
import { anEvent, apiError, eventHandlers } from '../../test/fixtures';
import { renderApp } from '../../test/renderApp';
import { server } from '../../test/server';

const openDialog = async (seatsAvailable = 3) => {
  server.use(...eventHandlers([anEvent({ seatsAvailable })]));
  const view = renderApp('/', { role: 'user' });
  await view.user.click(await screen.findByRole('button', { name: 'Book' }));
  const dialog = within(await screen.findByRole('dialog'));
  return { ...view, dialog };
};

describe('booking dialog', () => {
  it('lets the user choose between one ticket and the seats available', async () => {
    const { user, dialog } = await openDialog(3);
    const fewer = dialog.getByRole('button', { name: 'Fewer tickets' });
    const more = dialog.getByRole('button', { name: 'More tickets' });

    expect(fewer).toBeDisabled();
    await user.click(more);
    await user.click(more);

    expect(dialog.getByTestId('ticket-count')).toHaveTextContent('3');
    expect(dialog.getByTestId('total-price')).toHaveTextContent('₹1,350');
    expect(more).toBeDisabled();
  });

  it('books the chosen number of tickets and offers the ticket', async () => {
    let sent: unknown;
    server.use(
      http.post('*/api/events/e1/book', async ({ request }) => {
        sent = await request.json();
        return HttpResponse.json({ id: 'b1', tickets: 2, totalPrice: 900 }, { status: 201 });
      }),
    );
    const { user, dialog } = await openDialog();

    await user.click(dialog.getByRole('button', { name: 'More tickets' }));
    await user.click(dialog.getByRole('button', { name: 'Confirm booking' }));

    expect(await screen.findByText('Your seats are booked')).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'View ticket' })).toHaveAttribute(
      'href',
      '/bookings?ticket=b1',
    );
    expect(sent).toEqual({ tickets: 2 });
  });

  it('confirms how much was paid', async () => {
    server.use(
      http.post('*/api/events/e1/book', () =>
        HttpResponse.json({ id: 'b1', tickets: 2, totalPrice: 900 }, { status: 201 }),
      ),
    );
    const { user, dialog } = await openDialog();
    await user.click(dialog.getByRole('button', { name: 'Confirm booking' }));

    expect(await screen.findByTestId('total-paid')).toHaveTextContent('Total paid ₹900');
  });

  it('shows the reason when the server refuses', async () => {
    server.use(
      http.post('*/api/events/e1/book', () =>
        apiError(409, 'INSUFFICIENT_SEATS', 'Only 1 seat left for this event.'),
      ),
    );
    const { user, dialog } = await openDialog();

    await user.click(dialog.getByRole('button', { name: 'Confirm booking' }));

    expect(await dialog.findByRole('alert')).toHaveTextContent('Only 1 seat left for this event.');
  });

  it('closes without booking', async () => {
    const { user, dialog } = await openDialog();
    await user.click(dialog.getByRole('button', { name: 'Close' }));
    await waitFor(() => expect(screen.queryByRole('dialog')).not.toBeInTheDocument());
  });
});

describe('event page', () => {
  it('shows the details and a book button', async () => {
    server.use(
      ...eventHandlers([]),
      http.get('*/api/events/e1', () => HttpResponse.json(anEvent())),
    );
    renderApp('/events/e1', { role: 'user' });

    expect(await screen.findByRole('heading', { name: 'The Lantern Keeper' })).toBeInTheDocument();
    expect(screen.getByText('A lighthouse keeper receives letters.')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Book' })).toBeEnabled();
  });

  it('explains an unknown event', async () => {
    server.use(
      http.get('*/api/events/nope', () => apiError(404, 'EVENT_NOT_FOUND', 'Event not found.')),
    );
    renderApp('/events/nope', { role: 'user' });
    expect(await screen.findByText('Event not found.')).toBeInTheDocument();
  });
});
