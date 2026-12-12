import * as Radix from '@radix-ui/react-dialog';
import type { MyBookingDto } from '@ebs/shared';
import { Printer, QrCode, X } from 'lucide-react';
import { QRCodeSVG } from 'qrcode.react';
import { useState } from 'react';
import { Button } from '../../components/ui/Button';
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
  <div className="relative my-4" aria-hidden>
    <div className="border-line border-t border-dashed" />
    <span className="absolute -top-3 -left-9 size-6 rounded-full bg-neutral-950" />
    <span className="absolute -top-3 -right-9 size-6 rounded-full bg-neutral-950" />
  </div>
);

export function TicketDialog({ booking, onClose }: { booking: MyBookingDto; onClose: () => void }) {
  const [showQr, setShowQr] = useState(false);
  const { event } = booking;
  const reference = bookingReference(booking.id);
  const cancelled = booking.status === 'cancelled';

  return (
    <Radix.Root open onOpenChange={(open) => !open && onClose()}>
      <Radix.Portal>
        <Radix.Overlay className="fixed inset-0 z-40 bg-neutral-950" />
        <Radix.Content
          aria-describedby={undefined}
          className="animate-rise fixed inset-0 z-50 overflow-y-auto px-4 py-6"
        >
          <div className="mx-auto max-w-sm">
            <div className="mb-4 flex items-center justify-between text-white">
              <Radix.Title className="font-display text-lg">Your ticket</Radix.Title>
              <Radix.Close aria-label="Close" className="rounded-full border border-white/20 p-2.5">
                <X className="size-4" aria-hidden />
              </Radix.Close>
            </div>

            {/* A ticket is paper: it stays light in both themes, so codes scan and print well. */}
            <div
              data-theme="light"
              data-print
              className="bg-surface relative overflow-hidden rounded-3xl px-6 pt-3 pb-6"
            >
              <div className="ring-line -mx-3 aspect-[16/9] overflow-hidden rounded-2xl ring-1">
                <Poster name={event.name} category={event.category} imageUrl={event.imageUrl} />
              </div>
              <h2 className="mt-5 text-center text-2xl leading-tight">{event.name}</h2>
              <Perforation />
              <dl className="grid grid-cols-2 gap-4">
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
              <div className="mt-4 flex gap-3">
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
