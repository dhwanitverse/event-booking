import { apiClient } from './client';
import { BookingItem, BookingStatus } from '../types';

export async function bookTickets(eventId: string, tickets: number): Promise<BookingItem> {
  const res = await apiClient.post<{ data: BookingItem }>(`/events/${eventId}/book`, { tickets });
  return res.data.data;
}

export async function fetchMyBookings(status?: BookingStatus): Promise<BookingItem[]> {
  const res = await apiClient.get<{ data: BookingItem[] }>('/bookings/me', {
    params: status ? { status } : undefined,
  });
  return res.data.data;
}

export async function cancelBooking(bookingId: string): Promise<BookingItem> {
  const res = await apiClient.post<{ data: BookingItem }>(`/bookings/${bookingId}/cancel`);
  return res.data.data;
}
