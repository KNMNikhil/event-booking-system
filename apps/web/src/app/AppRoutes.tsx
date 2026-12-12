import { Route, Routes } from 'react-router';
import { AdminEventsPage } from '../features/admin/AdminEventsPage';
import { AuthPage } from '../features/auth/AuthPage';
import { GuestOnly, RequireAdmin, RequireAuth } from '../features/auth/guards';
import { MyBookingsPage } from '../features/bookings/MyBookingsPage';
import { DiscoverPage } from '../features/events/DiscoverPage';
import { EventDetailPage } from '../features/events/EventDetailPage';
import { Layout } from './Layout';
import { NotFoundPage } from './NotFoundPage';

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
          <Route path="bookings" element={<MyBookingsPage />} />
          <Route element={<RequireAdmin />}>
            <Route path="admin/events" element={<AdminEventsPage />} />
          </Route>
          <Route path="*" element={<NotFoundPage />} />
        </Route>
      </Route>
    </Routes>
  );
}
