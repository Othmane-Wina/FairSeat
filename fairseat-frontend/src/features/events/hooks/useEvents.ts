import { useQuery } from '@tanstack/react-query'; // Removed useInfiniteQuery
import eventsApi, { type GetEventsParams } from '../api/eventsApi';

export const eventKeys = {
  all: ['events'] as const,
  lists: () => [...eventKeys.all, 'list'] as const,
  list: (params: GetEventsParams) => [...eventKeys.lists(), params] as const,
  detail: (id: string) => [...eventKeys.all, 'detail', id] as const,
  categories: (id: string) => [...eventKeys.all, 'categories', id] as const,
  seats: (id: string, categoryId: string) =>
    [...eventKeys.all, 'seats', id, categoryId] as const,
};

// 💡 Simplified to a standard useQuery that expects a flat array!
export const useEvents = (params: GetEventsParams = {}) =>
  useQuery({
    queryKey: eventKeys.list(params),
    queryFn: () => eventsApi.getEvents(params),
    staleTime: 30_000,
  });

export const useEvent = (eventId: string) =>
  useQuery({
    queryKey: eventKeys.detail(eventId),
    queryFn: () => eventsApi.getEvent(eventId),
    enabled: Boolean(eventId),
    staleTime: 30_000,
  });

export const useEventCategories = (eventId: string) =>
  useQuery({
    queryKey: eventKeys.categories(eventId),
    queryFn: () => eventsApi.getEventCategories(eventId),
    enabled: Boolean(eventId),
    staleTime: 30_000,
  });

export const useSeats = (eventId: string, categoryId: string) =>
  useQuery({
    queryKey: eventKeys.seats(eventId, categoryId),
    queryFn: () => eventsApi.getSeatsForCategory(eventId, categoryId),
    enabled: Boolean(eventId && categoryId),
    staleTime: 10_000,
  });