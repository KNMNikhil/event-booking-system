import type { MyBookingDto } from '@ebs/shared';
import { screen, waitFor, within } from '@testing-library/react';
import { http, HttpResponse } from 'msw';
import { describe, expect, it } from 'vitest';
import { aBooking, anEvent, apiError, pageOf } from '../../test/fixtures';
import { renderApp } from '../../test/renderApp';
import { server } from '../../test/server';

const startedEvent = { ...aBooking().event, name: 'Old Show', startsAt: '2001-01-01T10:00:00Z' };
const upcoming = aBooking();
const past = aBooking({ id: 'b-past', cancellable: false, event: startedEvent });
const cancelled = aBooking({
  id: 'b-cancelled',
  status: 'cancelled',
  cancellable: false,
  event: { ...aBooking().event, name: 'Dropped Plans' },
});

const withBookings = (bookings: MyBookingDto[]) =>
  server.use(http.get('*/api/bookings/me', () => HttpResponse.json(pageOf(bookings))));
const open = (path = '/bookings') => renderApp(path, { role: 'user' });

describe('my bookings', () => {
  it('separates upcoming, past and cancelled bookings', async () => {
    withBookings([upcoming, past, cancelled]);
    const { user } = open();

    expect(await screen.findByText('The Lantern Keeper')).toBeInTheDocument();
    expect(screen.queryByText('Old Show')).not.toBeInTheDocument();

    await user.click(screen.getByRole('tab', { name: 'Past (1)' }));
    expect(screen.getByText('Old Show')).toBeInTheDocument();

    await user.click(screen.getByRole('tab', { name: 'Cancelled (1)' }));
    expect(screen.getByText('Dropped Plans')).toBeInTheDocument();
  });

  it('offers cancel only on bookings that can still be cancelled', async () => {
    withBookings([upcoming, past, cancelled]);
    const { user } = open();

    expect(await screen.findByRole('button', { name: 'Cancel booking' })).toBeInTheDocument();
    await user.click(screen.getByRole('tab', { name: 'Past (1)' }));
    expect(screen.queryByRole('button', { name: 'Cancel booking' })).not.toBeInTheDocument();
    await user.click(screen.getByRole('tab', { name: 'Cancelled (1)' }));
    expect(screen.queryByRole('button', { name: 'Cancel booking' })).not.toBeInTheDocument();
  });

  it('cancels after confirmation', async () => {
    let current = [upcoming];
    server.use(
      http.get('*/api/bookings/me', () => HttpResponse.json(pageOf(current))),
      http.post(`*/api/bookings/${upcoming.id}/cancel`, () => {
        current = [aBooking({ status: 'cancelled', cancellable: false })];
        return HttpResponse.json(current[0]);
      }),
    );
    const { user } = open();

    await user.click(await screen.findByRole('button', { name: 'Cancel booking' }));
    const dialog = within(screen.getByRole('dialog'));
    await user.click(dialog.getByRole('button', { name: 'Yes, cancel it' }));

    expect(await screen.findByRole('tab', { name: 'Cancelled (1)' })).toBeInTheDocument();
    await waitFor(() => expect(screen.queryByRole('dialog')).not.toBeInTheDocument());
  });

  it('keeps the dialog open and explains a refused cancellation', async () => {
    withBookings([upcoming]);
    server.use(
      http.post(`*/api/bookings/${upcoming.id}/cancel`, () =>
        apiError(409, 'EVENT_ALREADY_STARTED', 'This event has already started.'),
      ),
    );
    const { user } = open();

    await user.click(await screen.findByRole('button', { name: 'Cancel booking' }));
    await user.click(screen.getByRole('button', { name: 'Yes, cancel it' }));

    expect(await screen.findByRole('alert')).toHaveTextContent('This event has already started.');
  });

  it('invites a first booking when there are none', async () => {
    withBookings([]);
    open();
    expect(await screen.findByText('No upcoming bookings')).toBeInTheDocument();
  });
});

describe('e-ticket', () => {
  it('is the same ticket that was torn off the printer', async () => {
    withBookings([upcoming]);
    const { user } = open();

    await user.click(await screen.findByRole('button', { name: 'View ticket' }));
    const paper = within(screen.getByTestId('ticket-paper'));

    expect(paper.getByText('Enjoy the show!')).toBeInTheDocument();
    expect(paper.getByTestId('total-paid')).toHaveTextContent('Total paid');
  });

  it('opens with the details, a barcode reference and no QR option', async () => {
    withBookings([upcoming]);
    const { user } = open();

    await user.click(await screen.findByRole('button', { name: 'View ticket' }));
    const ticket = within(screen.getByRole('dialog'));

    expect(ticket.getByText('Admit 2')).toBeInTheDocument();
    expect(ticket.getByText('CUE-7F3A9C21')).toBeInTheDocument();
    expect(ticket.queryByRole('button', { name: /QR|barcode/i })).not.toBeInTheDocument();
    expect(ticket.getByRole('button', { name: 'Print ticket' })).toBeInTheDocument();
  });

  it('opens straight from the link shown after booking', async () => {
    withBookings([upcoming]);
    open(`/bookings?ticket=${upcoming.id}`);
    expect(await screen.findByRole('dialog')).toHaveTextContent(anEvent().name);
  });

  it('stamps a cancelled booking and offers no printing', async () => {
    withBookings([cancelled]);
    open('/bookings?ticket=b-cancelled');

    const ticket = within(await screen.findByRole('dialog'));
    expect(ticket.getByText('Cancelled')).toBeInTheDocument();
    expect(ticket.queryByRole('button', { name: 'Print ticket' })).not.toBeInTheDocument();
  });
});
