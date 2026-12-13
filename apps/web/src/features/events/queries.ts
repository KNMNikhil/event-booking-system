import type { BookingDto, EventDto, Page } from '@ebs/shared';
import {
  keepPreviousData,
  useMutation,
  useQuery,
  useQueryClient,
  type QueryClient,
} from '@tanstack/react-query';
import { api } from '../../lib/api/client';
import { useAuth } from '../auth/AuthProvider';

/** Signed-in users call the protected routes; visitors call the read-only public ones. */
function eventsPath(signedIn: boolean, filterQuery: string) {
  if (!signedIn) return filterQuery ? `/public/events?${filterQuery}` : '/public/events';
  return filterQuery ? `/events/search?${filterQuery}` : '/events';
}

/**
 * A section or city can be shown at once from the full list already held, so switching tabs never
 * flashes the previous section's pictures while the request is on its way.
 */
function fromFullList(client: QueryClient, filterQuery: string, signedIn: boolean) {
  const wanted = new URLSearchParams(filterQuery);
  if ([...wanted.keys()].some((key) => key !== 'category' && key !== 'city')) return undefined;
  const all = client.getQueryData<Page<EventDto>>(['events', '', signedIn]);
  if (!all) return undefined;
  const category = wanted.get('category');
  const city = wanted.get('city')?.toLowerCase();
  const data = all.data.filter(
    (event) =>
      (!category || event.category === category) &&
      (!city || event.venue.toLowerCase().endsWith(`, ${city}`)),
  );
  return { ...all, data };
}

export function useEvents(filterQuery: string) {
  const signedIn = !!useAuth().user;
  const client = useQueryClient();
  return useQuery({
    queryKey: ['events', filterQuery, signedIn],
    queryFn: () => api<Page<EventDto>>(eventsPath(signedIn, filterQuery)),
    placeholderData: (previous) => fromFullList(client, filterQuery, signedIn) ?? previous,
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
