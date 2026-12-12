import type { BookingDto, EventDto, Page } from '@ebs/shared';
import { keepPreviousData, useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { api } from '../../lib/api/client';
import { useAuth } from '../auth/AuthProvider';

/** Signed-in users call the protected routes; visitors call the read-only public ones. */
function eventsPath(signedIn: boolean, filterQuery: string) {
  if (!signedIn) return filterQuery ? `/public/events?${filterQuery}` : '/public/events';
  return filterQuery ? `/events/search?${filterQuery}` : '/events';
}

export function useEvents(filterQuery: string) {
  const signedIn = !!useAuth().user;
  return useQuery({
    queryKey: ['events', filterQuery, signedIn],
    queryFn: () => api<Page<EventDto>>(eventsPath(signedIn, filterQuery)),
    placeholderData: keepPreviousData,
  });
}

export function useEvent(id: string) {
  const signedIn = !!useAuth().user;
  return useQuery({
    queryKey: ['event', id, signedIn],
    queryFn: () => api<EventDto>(`${signedIn ? '' : '/public'}/events/${id}`),
    placeholderData: keepPreviousData,
  });
}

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
