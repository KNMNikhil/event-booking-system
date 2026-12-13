import type { BookingDto, EventDto } from '@ebs/shared';
import { capitalise, formatDate, formatPrice, formatTime } from '../../../lib/format';
import { CATEGORY_PHOTOS, sized } from '../../../lib/photos';
import { Barcode } from '../../bookings/Barcode';
import { bookingReference } from '../../bookings/reference';
import { DitheredPhoto } from './DitheredPhoto';

const Rule = () => <div className="my-3 border-t border-dashed border-current opacity-45" />;

const Line = ({ left, right }: { left: string; right: string }) => (
  <p className="flex justify-between gap-3">
    <span>{left}</span>
    <span className="text-right">{right}</span>
  </p>
);

/** The ticket as it comes off the printer. */
export function TicketPaper({ event, booking }: { event: EventDto; booking: BookingDto }) {
  const reference = bookingReference(booking.id);
  const photo = sized(event.imageUrl ?? CATEGORY_PHOTOS[event.category], 400);

  return (
    <div className="paper ticket-paper px-4 pt-4 pb-7 font-mono text-[11px] leading-[1.6] uppercase">
      <DitheredPhoto src={photo} width={240} height={104} className="aspect-[12/5] w-full" />
      <p className="mt-3 text-center text-sm font-bold tracking-[0.45em]">CUE</p>
      <p className="text-ink-muted text-center text-[10px] tracking-[0.2em]">
        {capitalise(event.category)} ticket
      </p>
      <Rule />
      <Line left={formatDate(event.startsAt)} right={formatTime(event.startsAt)} />
      <Line left={reference} right={`Admit ${booking.tickets}`} />
      <Rule />
      <p className="text-[13px] leading-snug font-bold">{event.name}</p>
      <p>{event.venue}</p>
      <div className="mt-2">
        <Line
          left={`${booking.tickets} × ${booking.tickets === 1 ? 'ticket' : 'tickets'}`}
          right={formatPrice(booking.totalPrice)}
        />
      </div>
      <Rule />
      <p data-testid="total-paid" className="flex justify-between text-[15px] font-bold">
        <span>Total paid</span> <span>{formatPrice(booking.totalPrice)}</span>
      </p>
      <div className="mt-2 mb-3">
        <Line left="Confirmed" right="Free cancellation" />
      </div>
      <Barcode value={reference} />
      <p className="mt-2 text-center">Enjoy the show!</p>
    </div>
  );
}
