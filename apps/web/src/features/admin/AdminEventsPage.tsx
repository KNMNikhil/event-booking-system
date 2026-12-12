import type { EventDto } from '@ebs/shared';
import { Pencil, Plus, Trash2, UserPlus } from 'lucide-react';
import { useState } from 'react';
import { Button } from '../../components/ui/Button';
import { Field } from '../../components/ui/Field';
import { EmptyState, ErrorState, Skeleton } from '../../components/ui/States';
import { capitalise, formatDateTime, formatPrice } from '../../lib/format';
import { useDebounced } from '../../lib/useDebounced';
import { EventFormDialog } from './EventFormDialog';
import { useAdminEvents } from './queries';
import { AddSeatsDialog, DeleteEventDialog } from './SeatsAndDelete';

type Action = { type: 'create' } | { type: 'edit' | 'seats' | 'delete'; event: EventDto } | null;

const iconButton = 'text-ink-muted hover:bg-accent-soft hover:text-ink rounded-full p-2';

export function AdminEventsPage() {
  const [search, setSearch] = useState('');
  const events = useAdminEvents(useDebounced(search));
  const [action, setAction] = useState<Action>(null);
  const close = () => setAction(null);
  const rows = events.data?.data ?? [];

  return (
    <>
      <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
        <h1 className="text-3xl">Manage events</h1>
        <div className="flex items-end gap-3">
          <Field
            label="Filter by name"
            value={search}
            onChange={(event) => setSearch(event.target.value)}
          />
          <Button onClick={() => setAction({ type: 'create' })}>
            <Plus className="size-4" aria-hidden /> Add event
          </Button>
        </div>
      </div>

      {events.isPending ? (
        <Skeleton className="h-64" />
      ) : events.isError ? (
        <ErrorState message={events.error.message} onRetry={() => void events.refetch()} />
      ) : rows.length === 0 ? (
        <EmptyState title="No events" body="Add the first event to get started." />
      ) : (
        <div className="border-line bg-surface overflow-x-auto rounded-2xl border">
          <table className="w-full min-w-[46rem] text-sm">
            <thead className="text-ink-muted border-line border-b text-left text-xs">
              <tr>
                {['Event', 'When', 'Price', 'Seats left', ''].map((heading) => (
                  <th key={heading} className="px-4 py-3 font-medium">
                    {heading || <span className="sr-only">Actions</span>}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-line divide-y">
              {rows.map((event) => (
                <tr key={event.id}>
                  <td className="px-4 py-3">
                    <p className="font-medium">{event.name}</p>
                    <p className="text-ink-muted text-xs">
                      {event.code} · {capitalise(event.category)} · {event.venue}
                    </p>
                  </td>
                  <td className="px-4 py-3">
                    {formatDateTime(event.startsAt)}
                    {new Date(event.startsAt) <= new Date() && (
                      <span className="text-ink-muted block text-xs">Finished or started</span>
                    )}
                  </td>
                  <td className="tabular px-4 py-3">{formatPrice(event.ticketPrice)}</td>
                  <td className="tabular px-4 py-3">{event.seatsAvailable}</td>
                  <td className="px-4 py-3">
                    <div className="flex justify-end gap-1">
                      {(
                        [
                          ['edit', `Edit ${event.name}`, Pencil],
                          ['seats', `Add seats to ${event.name}`, UserPlus],
                          ['delete', `Delete ${event.name}`, Trash2],
                        ] as const
                      ).map(([type, label, Icon]) => (
                        <button
                          key={type}
                          type="button"
                          aria-label={label}
                          title={label}
                          className={iconButton}
                          onClick={() => setAction({ type, event })}
                        >
                          <Icon className="size-4" aria-hidden />
                        </button>
                      ))}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {action?.type === 'create' && <EventFormDialog onClose={close} />}
      {action?.type === 'edit' && <EventFormDialog event={action.event} onClose={close} />}
      {action?.type === 'seats' && <AddSeatsDialog event={action.event} onClose={close} />}
      {action?.type === 'delete' && <DeleteEventDialog event={action.event} onClose={close} />}
    </>
  );
}
