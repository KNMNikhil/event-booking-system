import { lazy, Suspense, type ReactNode } from 'react';
import { Route, Routes } from 'react-router';
import { Skeleton } from '../components/ui/States';
import { AuthPage } from '../features/auth/AuthPage';
import { GuestOnly, RequireAdmin, RequireAuth } from '../features/auth/guards';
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
      <Route element={<GuestOnly />}>
        <Route path="/login" element={<AuthPage key="login" mode="login" />} />
        <Route path="/register" element={<AuthPage key="register" mode="register" />} />
      </Route>
      <Route element={<RequireAuth />}>
        <Route element={<Layout />}>
          <Route index element={<DiscoverPage />} />
          <Route path="events/:id" element={<EventDetailPage />} />
          <Route path="bookings" element={later(<MyBookingsPage />)} />
          <Route element={<RequireAdmin />}>
            <Route path="admin/events" element={later(<AdminEventsPage />)} />
          </Route>
          <Route path="*" element={<NotFoundPage />} />
        </Route>
      </Route>
    </Routes>
  );
}
