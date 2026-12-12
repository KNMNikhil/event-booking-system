import type { BookingDto, EventDto, Page } from '@ebs/shared';
import { keepPreviousData, useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { api } from '../../lib/api/client';

export const useEvents = (filterQuery: string) =>
  useQuery({
    queryKey: ['events', filterQuery],
    queryFn: () => api<Page<EventDto>>(filterQuery ? `/events/search?${filterQuery}` : '/events'),
    placeholderData: keepPreviousData,
  });

export const useEvent = (id: string) =>
  useQuery({ queryKey: ['event', id], queryFn: () => api<EventDto>(`/events/${id}`) });

/** Seat counts change with every booking or cancellation, so everything showing them refetches. */
export function useRefreshBookingData() {
  const queryClient = useQueryClient();
  return () =>
    Promise.all(
      ['events', 'event', 'bookings'].map((key) =>
        queryClient.invalidateQueries({ queryKey: [key] }),
      ),
    );
}

export function useBook(eventId: string) {
  const refresh = useRefreshBookingData();
  return useMutation({
    mutationFn: (tickets: number) =>
      api<BookingDto>(`/events/${eventId}/book`, { method: 'POST', body: { tickets } }),
    // Also after a failure: the seat count on screen is evidently out of date.
    onSettled: refresh,
  });
}
