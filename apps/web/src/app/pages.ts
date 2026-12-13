/**
 * Parts of the app that are downloaded only when first needed, so the home page
 * arrives sooner. Each loader can also be called ahead of time to avoid a wait.
 */
export const loadAuthModal = async () => ({
  default: (await import('../features/auth/AuthModal')).AuthModal,
});
export const loadBookDialog = async () => ({
  default: (await import('../features/events/BookDialog')).BookDialog,
});
export const loadEventDetail = async () => ({
  default: (await import('../features/events/EventDetailPage')).EventDetailPage,
});
export const loadMyBookings = async () => ({
  default: (await import('../features/bookings/MyBookingsPage')).MyBookingsPage,
});
export const loadAdmin = async () => ({
  default: (await import('../features/admin/AdminEventsPage')).AdminEventsPage,
});
