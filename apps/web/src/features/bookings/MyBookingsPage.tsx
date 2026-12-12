import { useQuery } from '@tanstack/react-query';
import { api } from '../../lib/api/client';

export function MyBookingsPage() {
  useQuery({ queryKey: ['bookings'], queryFn: () => api('/bookings/me') });
  return <h1 className="text-3xl">My bookings</h1>;
}
