import * as Radix from '@radix-ui/react-dialog';
import type { MyBookingDto } from '@ebs/shared';
import { Printer, QrCode, X } from 'lucide-react';
import { QRCodeSVG } from 'qrcode.react';
import { useState } from 'react';
import { Button } from '../../components/ui/Button';
import { cx } from '../../lib/cx';
import { formatDate, formatPrice, formatTime } from '../../lib/format';
import { Poster } from '../events/Poster';
import { Barcode } from './Barcode';
import { bookingReference } from './reference';

const Detail = ({ label, value, right }: { label: string; value: string; right?: boolean }) => (
  <div className={right ? 'text-right' : undefined}>
    <dt className="text-ink-muted text-xs">{label}</dt>
    <dd className="mt-0.5 text-sm font-semibold">{value}</dd>
  </div>
);

/** A perforation: a dashed rule with a notch bitten out of each side of the ticket. */
const Perforation = () => (
  <div className="relative my-3" aria-hidden>
    <div className="border-line border-t border-dashed" />
    <span className="absolute -top-3 -left-9 size-6 rounded-full bg-neutral-900" />
    <span className="absolute -top-3 -right-9 size-6 rounded-full bg-neutral-900" />
  </div>
);

interface Props {
  booking: MyBookingDto;
  open: boolean;
  /** Skip fading the backdrop in, when the previous window's backdrop was just there. */
  instant?: boolean;
  onClose: () => void;
}

export function TicketDialog({ booking, open, instant, onClose }: Props) {
  const [showQr, setShowQr] = useState(false);
  const { event } = booking;
  const reference = bookingReference(booking.id);
  const cancelled = booking.status === 'cancelled';

  return (
    <Radix.Root open={open} onOpenChange={(next) => !next && onClose()}>
      <Radix.Portal>
        <Radix.Overlay
          className={cx(
            'fixed inset-0 z-40 bg-black/65 backdrop-blur-md',
            !instant && 'animate-overlay',
          )}
        />
        <Radix.Content
          aria-describedby={undefined}
          className="animate-modal fixed top-1/2 left-1/2 z-50 max-h-[96dvh] w-[min(23rem,94vw)] -translate-x-1/2 -translate-y-1/2 overflow-y-auto rounded-3xl"
        >
          <div>
            <div className="mb-3 flex items-center justify-between text-white">
              <Radix.Title className="font-display text-lg">Your ticket</Radix.Title>
              <Radix.Close aria-label="Close" className="rounded-full border border-white/25 p-2">
                <X className="size-4" aria-hidden />
              </Radix.Close>
            </div>

            {/* A ticket is paper: it stays light in both themes, so codes scan and print well. */}
            <div
              data-theme="light"
              data-print
              className="bg-surface relative overflow-hidden rounded-3xl px-6 pt-3 pb-6"
            >
              <div className="ring-line -mx-3 aspect-[2/1] overflow-hidden rounded-2xl ring-1">
                <Poster name={event.name} category={event.category} imageUrl={event.imageUrl} />
              </div>
              <h2 className="mt-4 text-center text-2xl leading-tight">{event.name}</h2>
              <Perforation />
              <dl className="grid grid-cols-2 gap-3">
                <Detail label="Date" value={formatDate(event.startsAt)} />
                <Detail label="Time" value={formatTime(event.startsAt)} right />
                <Detail label="Venue" value={event.venue} />
                <Detail label="Seating" value="General admission" right />
                <Detail label="Guests" value={`Admits ${booking.tickets}`} />
                <Detail label="Total" value={formatPrice(booking.totalPrice)} right />
              </dl>
              <Perforation />

              {cancelled ? (
                <p className="border-danger text-danger font-display mx-auto w-fit -rotate-6 rounded-lg border-2 px-5 py-1 text-xl uppercase">
                  Cancelled
                </p>
              ) : showQr ? (
                <div className="flex justify-center">
                  <QRCodeSVG
                    value={reference}
                    size={148}
                    title="Ticket QR code"
                    fgColor="#0c0c0c"
                  />
                </div>
              ) : (
                <Barcode value={reference} />
              )}
              <p className="text-ink-muted tabular mt-2 text-center text-xs tracking-widest">
                {reference}
              </p>
            </div>

            {!cancelled && (
              <div className="mt-3 flex gap-3">
                <Button variant="secondary" className="flex-1" onClick={() => setShowQr((s) => !s)}>
                  <QrCode className="size-4" aria-hidden />
                  {showQr ? 'Show barcode' : 'Show QR code'}
                </Button>
                <Button
                  variant="secondary"
                  aria-label="Print ticket"
                  onClick={() => window.print()}
                >
                  <Printer className="size-4" aria-hidden />
                </Button>
              </div>
            )}
          </div>
        </Radix.Content>
      </Radix.Portal>
    </Radix.Root>
  );
}
