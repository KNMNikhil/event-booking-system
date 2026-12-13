import { Check } from 'lucide-react';
import { useState } from 'react';
import { TIMING, type Phase } from './useBookingSequence';

export type Status = Phase | 'taken';

const LABELS: Record<Status, string> = {
  choose: 'Confirm booking',
  booking: 'Booking',
  booked: 'Booked',
  printing: 'Printing ticket',
  ready: 'Tear off ticket',
  taken: 'Ticket taken',
};

function Label({ status }: { status: Status }) {
  return (
    <span className="flex items-center justify-center gap-2">
      {status === 'booking' && <span className="book-spinner" aria-hidden />}
      {(status === 'booked' || status === 'taken') && <Check className="size-4" aria-hidden />}
      {LABELS[status]}
    </span>
  );
}

interface Props {
  status: Status;
  disabled: boolean;
  onClick: () => void;
}

/** The one button that tells the whole story, its label blurring from step to step. */
export function StatusButton({ status, disabled, onClick }: Props) {
  // The label being replaced is kept long enough to leave as the new one arrives.
  const [{ now, before }, setLabels] = useState<{ now: Status; before?: Status }>({ now: status });
  if (status !== now) setLabels({ now: status, before: now });

  return (
    <button
      type="button"
      aria-label={LABELS[status]}
      disabled={disabled}
      onClick={onClick}
      className="book-button relative h-12 w-full overflow-hidden rounded-full text-sm font-medium"
    >
      {before && (
        <span
          key={`out-${before}`}
          className="book-label-out absolute inset-0 grid place-items-center"
          aria-hidden
        >
          <Label status={before} />
        </span>
      )}
      <span key={status} className="book-label-in relative block">
        <Label status={status} />
      </span>
      {status === 'printing' && (
        <span
          aria-hidden
          style={{ animationDuration: `${TIMING.print}ms` }}
          className="book-progress"
        >
          <span className="book-progress-fill" />
          <span className="book-progress-label">{LABELS.printing}</span>
        </span>
      )}
      {status === 'ready' && <span className="book-dissolve" aria-hidden />}
    </button>
  );
}
