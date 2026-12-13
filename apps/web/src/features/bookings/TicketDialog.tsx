import * as Radix from '@radix-ui/react-dialog';
import type { MyBookingDto } from '@ebs/shared';
import { Printer, X } from 'lucide-react';
import { Button } from '../../components/ui/Button';
import { TicketPaper } from '../events/booking/TicketPaper';
import '../events/booking/booking.css';

interface Props {
  booking: MyBookingDto;
  open: boolean;
  onClose: () => void;
}

export function TicketDialog({ booking, open, onClose }: Props) {
  const cancelled = booking.status === 'cancelled';

  return (
    <Radix.Root open={open} onOpenChange={(next) => !next && onClose()}>
      <Radix.Portal>
        <Radix.Overlay className="animate-overlay fixed inset-0 z-40 bg-black/65 backdrop-blur-md" />
        <Radix.Content
          aria-describedby={undefined}
          className="animate-modal fixed top-1/2 left-1/2 z-50 max-h-[96dvh] w-[min(23rem,94vw)] -translate-x-1/2 -translate-y-1/2 overflow-y-auto"
        >
          <div>
            <div className="mb-3 flex items-center justify-between text-white">
              <Radix.Title className="font-display text-lg">Your ticket</Radix.Title>
              <Radix.Close aria-label="Close" className="rounded-full border border-white/25 p-2">
                <X className="size-4" aria-hidden />
              </Radix.Close>
            </div>

            {/* The same paper that was torn off the printer, so there is only ever one ticket. */}
            <div
              data-print
              data-testid="ticket-paper"
              className="book-paper-torn mx-auto w-64 pb-1"
            >
              <TicketPaper event={booking.event} booking={booking} />
            </div>

            {!cancelled && (
              <Button variant="secondary" className="mt-3 w-full" onClick={() => window.print()}>
                <Printer className="size-4" aria-hidden /> Print ticket
              </Button>
            )}
          </div>
        </Radix.Content>
      </Radix.Portal>
    </Radix.Root>
  );
}
