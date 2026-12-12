/** Values shared by the database schema, the API validators and the web forms. */
export const USER_ROLES = ['user', 'admin'] as const;
export type UserRole = (typeof USER_ROLES)[number];

export const EVENT_CATEGORIES = [
  'concert',
  'conference',
  'sports',
  'theatre',
  'comedy',
  'other',
] as const;
export type EventCategory = (typeof EVENT_CATEGORIES)[number];

export const BOOKING_STATUSES = ['confirmed', 'cancelled'] as const;
export type BookingStatus = (typeof BOOKING_STATUSES)[number];
