import { fireEvent, screen, waitFor, within } from '@testing-library/react';
import { http, HttpResponse } from 'msw';
import { describe, expect, it, vi } from 'vitest';
import { anEvent, apiError, eventHandlers } from '../../test/fixtures';
import { renderApp } from '../../test/renderApp';
import { server } from '../../test/server';

const openDialog = async (seatsAvailable = 3) => {
  server.use(
    ...eventHandlers([anEvent({ seatsAvailable })]),
    // The list behind "View ticket" is fetched ahead once a booking succeeds.
    http.get('*/api/bookings/me', () =>
      HttpResponse.json({ data: [], meta: { page: 1, limit: 100, total: 0 } }),
    ),
  );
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

  const booked = async () => {
    server.use(
      http.post('*/api/events/e1/book', () =>
        HttpResponse.json({ id: 'b1', tickets: 2, totalPrice: 900 }, { status: 201 }),
      ),
    );
    const view = await openDialog();
    await view.user.click(view.dialog.getByRole('button', { name: 'Confirm booking' }));
    return view;
  };

  it('prints a ticket showing the event and how much was paid', async () => {
    await booked();

    expect(await screen.findByTestId('total-paid')).toHaveTextContent('Total paid ₹900');
    const paper = within(screen.getByTestId('ticket-paper'));
    expect(paper.getByText('The Lantern Keeper')).toBeInTheDocument();
    expect(paper.getByText('Enjoy the show!')).toBeInTheDocument();
  });

  /** The torn ticket is on its own in the middle, with the card gone behind it. */
  const expectTicketInCentre = () => {
    expect(screen.getByRole('button', { name: 'Print ticket' })).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'View ticket' })).toBeInTheDocument();
    expect(screen.getByTestId('booking-card')).toHaveAttribute('inert');
    expect(screen.getAllByTestId('ticket-paper')).toHaveLength(1);
  };

  const printedPaper = async () => {
    await booked();
    await screen.findByRole('button', { name: 'Tear off ticket' });
    return screen.getByTestId('ticket-paper');
  };

  it('brings the ticket to the centre when it is torn off with the button', async () => {
    const { user } = await booked();

    await user.click(await screen.findByRole('button', { name: 'Tear off ticket' }));

    expectTicketInCentre();
  });

  it('brings the ticket to the centre when the paper is tapped', async () => {
    const paper = await printedPaper();

    fireEvent.pointerDown(paper, { pointerId: 1, clientX: 200, clientY: 200 });
    fireEvent.pointerUp(paper, { pointerId: 1, clientX: 201, clientY: 200 });

    expectTicketInCentre();
  });

  it('brings the ticket to the centre when it is pulled off', async () => {
    const paper = await printedPaper();

    fireEvent.pointerDown(paper, { pointerId: 1, clientX: 200, clientY: 200 });
    fireEvent.pointerMove(paper, { pointerId: 1, clientX: 230, clientY: 60 });
    fireEvent.pointerUp(paper, { pointerId: 1, clientX: 230, clientY: 60 });

    expectTicketInCentre();
  });

  it('leaves the ticket in the printer when it is only nudged', async () => {
    const paper = await printedPaper();

    fireEvent.pointerDown(paper, { pointerId: 1, clientX: 200, clientY: 200 });
    fireEvent.pointerMove(paper, { pointerId: 1, clientX: 200, clientY: 175 });
    fireEvent.pointerUp(paper, { pointerId: 1, clientX: 200, clientY: 175 });

    expect(screen.queryByRole('button', { name: 'Print ticket' })).not.toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Tear off ticket' })).toBeEnabled();
  });

  it('prints the ticket from the centre of the screen', async () => {
    const print = vi.fn();
    window.print = print;
    const { user } = await booked();
    await user.click(await screen.findByRole('button', { name: 'Tear off ticket' }));

    await user.click(screen.getByRole('button', { name: 'Print ticket' }));

    expect(print).toHaveBeenCalledOnce();
  });

  it('goes through booking, booked and printing when motion is allowed', async () => {
    window.matchMedia = (query) => ({ matches: true, media: query }) as MediaQueryList;
    await booked();

    for (const name of ['Booking', 'Booked', 'Printing ticket', 'Tear off ticket']) {
      expect(await screen.findByRole('button', { name }, { timeout: 8000 })).toBeInTheDocument();
    }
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
