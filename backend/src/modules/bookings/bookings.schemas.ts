import { z } from 'zod';
import { BookingStatus } from '@prisma/client';

export const bookTicketsBodySchema = z.object({
  tickets: z
    .number({
      required_error: 'tickets is required',
      invalid_type_error: 'tickets must be a number',
    })
    .int('tickets must be a whole number')
    .min(1, 'tickets must be at least 1'),
});

export const bookingIdParamSchema = z.object({
  id: z.string().regex(/^[a-f\d]{24}$/i, 'Invalid booking id'),
});

export const myBookingsQuerySchema = z.object({
  status: z
    .preprocess(
      (val) => (typeof val === 'string' ? val.trim().toUpperCase() : val),
      z.nativeEnum(BookingStatus)
    )
    .optional(),
});
