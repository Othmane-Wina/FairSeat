/**
 * Centralised React Query key factory.
 * Import this instead of writing inline string arrays.
 */

export const queryKeys = {
  auth: {
    me: () => ['auth', 'me'] as const,
  },
  events: {
    all: () => ['events'] as const,
    list: (params?: Record<string, unknown>) =>
      ['events', 'list', params] as const,
    detail: (id: string) => ['events', 'detail', id] as const,
    categories: (id: string) => ['events', 'categories', id] as const,
    seats: (eventId: string, categoryId: string) =>
      ['events', 'seats', eventId, categoryId] as const,
  },
  queue: {
    status: (queueId: string) => ['queue', queueId, 'status'] as const,
  },
  marketplace: {
    list: (params?: Record<string, unknown>) =>
      ['marketplace', 'listings', params] as const,
    detail: (id: string) => ['marketplace', 'listings', id] as const,
  },
  profile: {
    me: () => ['profile', 'me'] as const,
    tickets: () => ['profile', 'tickets'] as const,
    ticket: (id: string) => ['profile', 'tickets', id] as const,
  },
  order: {
    detail: (id: string) => ['order', id] as const,
  },
} as const;
