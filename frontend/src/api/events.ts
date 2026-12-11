import { apiClient } from './client';
import { EventCategory, EventItem, PaginationMeta } from '../types';

export interface EventsListResponse {
  data: EventItem[];
  meta: PaginationMeta;
}

export async function fetchUpcomingEvents(page = 1, limit = 12): Promise<EventsListResponse> {
  const res = await apiClient.get<EventsListResponse>('/events', { params: { page, limit } });
  return res.data;
}

export async function fetchEventById(id: string): Promise<EventItem> {
  const res = await apiClient.get<{ data: EventItem }>(`/events/${id}`);
  return res.data.data;
}

export async function searchEvents(params: {
  name?: string;
  venue?: string;
  category?: EventCategory | '';
  startDate?: string;
  endDate?: string;
  minPrice?: string;
  maxPrice?: string;
  page?: number;
  limit?: number;
  sort?: string;
}): Promise<EventsListResponse> {
  const cleanParams: Record<string, string | number> = {};
  Object.entries(params).forEach(([k, v]) => {
    if (v !== undefined && v !== '') {
      cleanParams[k] = v;
    }
  });
  const res = await apiClient.get<EventsListResponse>('/events/search', { params: cleanParams });
  return res.data;
}

export async function createEvent(payload: {
  eventCode: string;
  name: string;
  venue: string;
  category: EventCategory;
  dateTime: string;
  ticketPrice: number;
  seatsAvailable: number;
  description?: string;
}): Promise<EventItem> {
  const res = await apiClient.post<{ data: EventItem }>('/events', payload);
  return res.data.data;
}

export async function updateEvent(
  id: string,
  payload: Partial<{
    eventCode: string;
    name: string;
    venue: string;
    category: EventCategory;
    dateTime: string;
    ticketPrice: number;
    seatsAvailable: number;
    description: string | null;
  }>
): Promise<EventItem> {
  const res = await apiClient.put<{ data: EventItem }>(`/events/${id}`, payload);
  return res.data.data;
}

export async function deleteEvent(id: string): Promise<void> {
  await apiClient.delete(`/events/${id}`);
}

export async function addEventSeats(id: string, seats: number): Promise<EventItem> {
  const res = await apiClient.post<{ data: EventItem }>(`/events/${id}/add-seats`, { seats });
  return res.data.data;
}
