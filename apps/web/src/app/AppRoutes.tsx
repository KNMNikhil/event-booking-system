import { lazy, Suspense, type ReactNode } from 'react';
import { Navigate, Route, Routes } from 'react-router';
import { ErrorBoundary } from '../components/ui/ErrorBoundary';
import { Skeleton } from '../components/ui/States';
import { AuthRedirect, CustomersOnly, RequireAdmin, RequireAuth } from '../features/auth/guards';
import { DiscoverPage } from '../features/events/DiscoverPage';
import { AdminLayout } from './AdminLayout';
import { Layout } from './Layout';
import { NotFoundPage } from './NotFoundPage';
import { loadAdmin, loadEventDetail, loadMyBookings } from './pages';

const AdminEventsPage = lazy(loadAdmin);
const EventDetailPage = lazy(loadEventDetail);
const MyBookingsPage = lazy(loadMyBookings);

const later = (page: ReactNode) => (
  <ErrorBoundary>
    <Suspense fallback={<Skeleton className="h-64" />}>{page}</Suspense>
  </ErrorBoundary>
);

export function AppRoutes() {
  return (
    <Routes>
      <Route path="/login" element={<AuthRedirect mode="login" />} />
      <Route path="/register" element={<AuthRedirect mode="register" />} />
      <Route path="/admin" element={<Navigate to="/admin/events" replace />} />
      <Route element={<RequireAuth />}>
        <Route element={<RequireAdmin />}>
          <Route element={<AdminLayout />}>
            <Route path="admin/events" element={later(<AdminEventsPage />)} />
          </Route>
        </Route>
      </Route>
      <Route element={<Layout />}>
        <Route index element={<DiscoverPage />} />
        <Route path="events/:id" element={later(<EventDetailPage />)} />
        <Route element={<RequireAuth />}>
          <Route element={<CustomersOnly />}>
            <Route path="bookings" element={later(<MyBookingsPage />)} />
          </Route>
        </Route>
        <Route path="*" element={<NotFoundPage />} />
      </Route>
    </Routes>
  );
}
