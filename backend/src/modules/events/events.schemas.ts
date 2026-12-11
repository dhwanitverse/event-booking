import { z } from 'zod';
import { EventCategory } from '@prisma/client';

const categoryEnum = z.preprocess(
  (val) => (typeof val === 'string' ? val.trim().toUpperCase() : val),
  z.nativeEnum(EventCategory, {
    errorMap: () => ({ message: 'Category must be CONCERT, CONFERENCE, SPORTS, or THEATRE' }),
  })
);

export const eventIdParamSchema = z.object({
  id: z.string().regex(/^[a-f\d]{24}$/i, 'Invalid event id'),
});

export const createEventSchema = z.object({
  eventCode: z
    .string()
    .trim()
    .min(3, 'Event code must be 3-20 characters')
    .max(20, 'Event code must be 3-20 characters')
    .regex(/^[A-Za-z0-9-]+$/, 'Event code may only contain letters, digits, and hyphens'),
  name: z.string().trim().min(1, 'Name is required').max(200),
  venue: z.string().trim().min(1, 'Venue is required').max(200),
  category: categoryEnum,
  dateTime: z.coerce.date({ invalid_type_error: 'Valid ISO dateTime is required' }),
  ticketPrice: z.number().finite().min(0, 'Ticket price must be >= 0'),
  seatsAvailable: z.number().int('Seats must be a whole number').min(1, 'Seats must be >= 1'),
  description: z.string().trim().max(2000).optional(),
});

export const updateEventSchema = createEventSchema
  .partial()
  .extend({
    seatsAvailable: z.number().int('Seats must be a whole number').min(0).optional(),
    description: z.string().trim().max(2000).nullable().optional(),
  });

export const addSeatsSchema = z.object({
  seats: z.number().int('Seats must be a whole number').min(1, 'Seats must be >= 1'),
});

export const listEventsQuerySchema = z.object({
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(50).default(12),
});

export const searchEventsQuerySchema = z
  .object({
    name: z.string().trim().optional(),
    venue: z.string().trim().optional(),
    category: categoryEnum.optional(),
    startDate: z.coerce.date().optional(),
    endDate: z.coerce.date().optional(),
    minPrice: z.coerce.number().min(0).optional(),
    maxPrice: z.coerce.number().min(0).optional(),
    page: z.coerce.number().int().min(1).default(1),
    limit: z.coerce.number().int().min(1).max(50).default(12),
    sort: z.enum(['dateTime_asc', 'dateTime_desc', 'price_asc', 'price_desc']).optional(),
  })
  .refine(
    (data) =>
      data.minPrice === undefined || data.maxPrice === undefined || data.minPrice <= data.maxPrice,
    { message: 'minPrice cannot be greater than maxPrice', path: ['minPrice'] }
  )
  .refine(
    (data) =>
      data.startDate === undefined || data.endDate === undefined || data.startDate <= data.endDate,
    { message: 'startDate cannot be after endDate', path: ['startDate'] }
  );
