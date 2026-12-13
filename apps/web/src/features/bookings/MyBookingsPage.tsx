import * as Tabs from '@radix-ui/react-tabs';
import type { MyBookingDto } from '@ebs/shared';
import { useState } from 'react';
import { Link, useLocation, useSearchParams } from 'react-router';
import { EmptyState, ErrorState, Skeleton } from '../../components/ui/States';
import { BookingRow } from './BookingRow';
import { useMyBookings } from './queries';
import { TicketDialog } from './TicketDialog';

type Group = 'upcoming' | 'past' | 'cancelled';
const GROUPS: { value: Group; label: string }[] = [
  { value: 'upcoming', label: 'Upcoming' },
  { value: 'past', label: 'Past' },
  { value: 'cancelled', label: 'Cancelled' },
];

function groupOf(booking: MyBookingDto): Group {
  if (booking.status === 'cancelled') return 'cancelled';
  return new Date(booking.event.startsAt) > new Date() ? 'upcoming' : 'past';
}

export function MyBookingsPage() {
  const query = useMyBookings();
  const [params, setParams] = useSearchParams();
  const bookings = query.data?.data ?? [];
  // The open ticket lives in the URL, so "View ticket" links work from anywhere.
  const shown = bookings.find((booking) => booking.id === params.get('ticket'));
  // Arriving straight from a booking, the backdrop is already there and only the ticket moves.
  const fromBooking = !!(useLocation().state as { fromBooking?: boolean } | null)?.fromBooking;
  // Remembered so the ticket can animate away after it leaves the URL.
  const [last, setLast] = useState(shown);
  if (shown && shown !== last) setLast(shown);
  const ticket = shown ?? last;

  return (
    <div className="mx-auto max-w-4xl">
      <h1 className="text-4xl">My bookings</h1>
      <p className="text-ink-muted mt-2 mb-8 text-sm">Your tickets, past and upcoming.</p>
      {query.isPending ? (
        <Skeleton className="h-40" />
      ) : query.isError ? (
        <ErrorState message={query.error.message} onRetry={() => void query.refetch()} />
      ) : (
        <Tabs.Root defaultValue={shown ? groupOf(shown) : 'upcoming'}>
          <Tabs.List className="border-line mb-5 flex gap-6 border-b">
            {GROUPS.map(({ value, label }) => (
              <Tabs.Trigger
                key={value}
                value={value}
                className="text-ink-muted data-[state=active]:border-ink data-[state=active]:text-ink -mb-px border-b-2 border-transparent py-2 text-sm font-medium"
              >
                {label} ({bookings.filter((booking) => groupOf(booking) === value).length})
              </Tabs.Trigger>
            ))}
          </Tabs.List>
          {GROUPS.map(({ value, label }) => {
            const items = bookings.filter((booking) => groupOf(booking) === value);
            return (
              <Tabs.Content key={value} value={value}>
                {items.length === 0 ? (
                  <EmptyState
                    title={`No ${label.toLowerCase()} bookings`}
                    body="Tickets you book will appear here."
                    action={
                      <Link
                        to="/"
                        className="text-ink text-sm font-semibold underline underline-offset-4"
                      >
                        Browse events
                      </Link>
                    }
                  />
                ) : (
                  <ul className="space-y-4">
                    {items.map((booking) => (
                      <BookingRow
                        key={booking.id}
                        booking={booking}
                        onView={() => setParams({ ticket: booking.id })}
                      />
                    ))}
                  </ul>
                )}
              </Tabs.Content>
            );
          })}
        </Tabs.Root>
      )}
      {ticket && (
        <TicketDialog
          key={ticket.id}
          booking={ticket}
          open={!!shown}
          instant={fromBooking}
          onClose={() => setParams({}, { replace: true })}
        />
      )}
    </div>
  );
}
