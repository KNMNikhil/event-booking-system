/** A short, readable form of the booking id for the ticket. */
export const bookingReference = (bookingId: string) => `MQ-${bookingId.slice(0, 8).toUpperCase()}`;
