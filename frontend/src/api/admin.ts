import { apiClient } from './client';
import { EventCategory, Role } from '../types';

export interface AdminDashboardData {
  stats: {
    totalEvents: number;
    totalBookings: number;
    totalUsers: number;
    totalRevenue: number;
  };
  trends: Array<{ date: string; bookings: number; revenue: number }>;
  categoryDistribution: Array<{ category: string; bookings: number; revenue: number }>;
  topEvents: Array<{ id: string; name: string; bookings: number; tickets: number; revenue: number }>;
  recentActivity: {
    bookings: Array<{
      id: string;
      tickets: number;
      totalPrice: number;
      status: 'CONFIRMED' | 'CANCELLED';
      bookedAt: string;
      cancelledAt?: string | null;
      user: { id: string; name: string; email: string };
      event: { id: string; name: string; eventCode: string };
    }>;
    users: Array<{ id: string; name: string; email: string; role: Role; createdAt: string }>;
    events: Array<{
      id: string;
      name: string;
      eventCode: string;
      category: EventCategory;
      createdAt: string;
    }>;
  };
  upcomingEvents: Array<{
    id: string;
    eventCode: string;
    name: string;
    venue: string;
    category: EventCategory;
    dateTime: string;
    ticketPrice: number;
    seatsAvailable: number;
    totalSeats: number;
    ticketsSold: number;
    status: string;
  }>;
}

export interface AdminAnalyticsData {
  range: '7d' | '30d' | '90d' | 'all';
  revenueDefinition: string;
  summary: {
    totalBookings: number;
    cancelledBookings: number;
    totalRevenue: number;
    averageBookingValue: number;
    totalTicketsSold: number;
  };
  trends: Array<{ date: string; bookings: number; revenue: number; cancellations: number }>;
  categoryPerformance: Array<{ category: string; bookings: number; tickets: number; revenue: number }>;
  popularEvents: Array<{ id: string; name: string; bookings: number; tickets: number; revenue: number }>;
}

export interface PaginationMeta {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
}

export async function fetchAdminDashboard(): Promise<AdminDashboardData> {
  const res = await apiClient.get<{ data: AdminDashboardData }>('/admin/dashboard');
  return res.data.data;
}

export async function fetchAdminAnalytics(
  range: '7d' | '30d' | '90d' | 'all' = '30d'
): Promise<AdminAnalyticsData> {
  const res = await apiClient.get<{ data: AdminAnalyticsData }>('/admin/analytics', {
    params: { range },
  });
  return res.data.data;
}

export async function fetchAdminEvents(params: {
  page?: number;
  limit?: number;
  search?: string;
  category?: string;
  status?: string;
  sortOrder?: 'asc' | 'desc';
}) {
  const res = await apiClient.get<{ data: any[]; meta: PaginationMeta }>('/admin/events', {
    params,
  });
  return res.data;
}

export async function fetchAdminBookings(params: {
  page?: number;
  limit?: number;
  search?: string;
  eventId?: string;
  status?: string;
  sortOrder?: 'asc' | 'desc';
}) {
  const res = await apiClient.get<{ data: any[]; meta: PaginationMeta }>('/admin/bookings', {
    params,
  });
  return res.data;
}

export async function fetchAdminUsers(params: {
  page?: number;
  limit?: number;
  search?: string;
  role?: string;
}) {
  const res = await apiClient.get<{ data: any[]; meta: PaginationMeta }>('/admin/users', {
    params,
  });
  return res.data;
}

export async function changeAdminPassword(currentPassword: string, newPassword: string) {
  const res = await apiClient.post<{ data: { message: string } }>(
    '/admin/settings/change-password',
    { currentPassword, newPassword }
  );
  return res.data.data;
}
