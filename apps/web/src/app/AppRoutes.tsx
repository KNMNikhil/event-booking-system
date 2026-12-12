import { lazy, Suspense, type ReactNode } from 'react';
import { Route, Routes } from 'react-router';
import { Skeleton } from '../components/ui/States';
import { AuthRedirect, RequireAdmin, RequireAuth } from '../features/auth/guards';
import { DiscoverPage } from '../features/events/DiscoverPage';
import { EventDetailPage } from '../features/events/EventDetailPage';
import { Layout } from './Layout';
import { NotFoundPage } from './NotFoundPage';

// Loaded on demand: most visitors never open the admin console, and tickets carry the QR library.
const AdminEventsPage = lazy(async () => ({
  default: (await import('../features/admin/AdminEventsPage')).AdminEventsPage,
}));
const MyBookingsPage = lazy(async () => ({
  default: (await import('../features/bookings/MyBookingsPage')).MyBookingsPage,
}));

const later = (page: ReactNode) => (
  <Suspense fallback={<Skeleton className="h-64" />}>{page}</Suspense>
);

export function AppRoutes() {
  return (
    <Routes>
      <Route path="/login" element={<AuthRedirect mode="login" />} />
      <Route path="/register" element={<AuthRedirect mode="register" />} />
      <Route element={<Layout />}>
        <Route index element={<DiscoverPage />} />
        <Route path="events/:id" element={<EventDetailPage />} />
        <Route element={<RequireAuth />}>
          <Route path="bookings" element={later(<MyBookingsPage />)} />
          <Route element={<RequireAdmin />}>
            <Route path="admin/events" element={later(<AdminEventsPage />)} />
          </Route>
        </Route>
        <Route path="*" element={<NotFoundPage />} />
      </Route>
    </Routes>
  );
}
