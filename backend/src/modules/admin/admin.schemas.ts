import { z } from 'zod';
import { BookingStatus, EventCategory, Role } from '@prisma/client';

export const adminEventsQuerySchema = z.object({
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(100).default(10),
  search: z.string().trim().optional(),
  category: z.nativeEnum(EventCategory).optional(),
  status: z.enum(['UPCOMING', 'PAST', 'SOLD_OUT']).optional(),
  sortOrder: z.enum(['asc', 'desc']).default('asc'),
});

export const adminBookingsQuerySchema = z.object({
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(100).default(10),
  search: z.string().trim().optional(),
  eventId: z.string().trim().optional(),
  status: z.nativeEnum(BookingStatus).optional(),
  sortOrder: z.enum(['asc', 'desc']).default('desc'),
});

export const adminUsersQuerySchema = z.object({
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(100).default(10),
  search: z.string().trim().optional(),
  role: z.nativeEnum(Role).optional(),
});

export const adminAnalyticsQuerySchema = z.object({
  range: z.enum(['7d', '30d', '90d', 'all']).default('30d'),
});

export const idParamSchema = z.object({
  id: z.string().regex(/^[a-f\d]{24}$/i, 'Invalid ID format'),
});

export const changePasswordSchema = z.object({
  currentPassword: z.string().min(1, 'Current password is required'),
  newPassword: z.string().min(8, 'New password must be at least 8 characters'),
});
