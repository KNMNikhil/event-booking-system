import type { BookingDto, MyBookingDto, Page } from '@ebs/shared';
import { useMutation, useQuery } from '@tanstack/react-query';
import { api } from '../../lib/api/client';
import { useRefreshBookingData } from '../events/queries';

export const myBookingsQuery = {
  queryKey: ['bookings'],
  queryFn: () => api<Page<MyBookingDto>>('/bookings/me?limit=100'),
};

export const useMyBookings = () => useQuery(myBookingsQuery);

export function useCancelBooking() {
  const refresh = useRefreshBookingData();
  return useMutation({
    mutationFn: (bookingId: string) =>
      api<BookingDto>(`/bookings/${bookingId}/cancel`, { method: 'POST' }),
    onSettled: refresh,
  });
}
