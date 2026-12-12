import type { EventDto, Page } from '@ebs/shared';
import { keepPreviousData, useMutation, useQuery } from '@tanstack/react-query';
import { api } from '../../lib/api/client';
import { useRefreshBookingData } from '../events/queries';

export const useAdminEvents = (name: string) =>
  useQuery({
    queryKey: ['events', 'admin', name],
    queryFn: () => {
      const query = new URLSearchParams({ includePast: 'true', limit: '100' });
      if (name) query.set('name', name);
      return api<Page<EventDto>>(`/events/search?${query}`);
    },
    placeholderData: keepPreviousData,
  });

function useAdminMutation<Input>(mutationFn: (input: Input) => Promise<unknown>) {
  const refresh = useRefreshBookingData();
  return useMutation({ mutationFn, onSuccess: refresh });
}

export const useSaveEvent = (id?: string) =>
  useAdminMutation((body: Record<string, unknown>) =>
    api(id ? `/events/${id}` : '/events', { method: id ? 'PUT' : 'POST', body }),
  );

export const useDeleteEvent = () =>
  useAdminMutation((id: string) => api(`/events/${id}`, { method: 'DELETE' }));

export const useAddSeats = (id: string) =>
  useAdminMutation((seats: number) =>
    api(`/events/${id}/add-seats`, { method: 'POST', body: { seats } }),
  );
