import { BookingStatus, Prisma, PrismaClient } from '@prisma/client';
import { BookingsRepositoryPort } from './bookings.service';
import { ConflictError, ForbiddenError, NotFoundError } from '../../utils/AppError';

async function withWriteConflictRetry<T>(fn: () => Promise<T>, maxRetries = 15): Promise<T> {
  for (let attempt = 0; attempt <= maxRetries; attempt++) {
    try {
      return await fn();
    } catch (err) {
      const isWriteConflict =
        err instanceof Prisma.PrismaClientKnownRequestError && err.code === 'P2034';
      if (!isWriteConflict || attempt === maxRetries) {
        throw err;
      }
      const backoffMs = Math.min(500, 30 * Math.pow(1.4, attempt)) + Math.random() * 50;
      await new Promise((r) => setTimeout(r, backoffMs));
    }
  }
  throw new Error('Unreachable');
}

/**
 * Prisma-backed repository using atomic conditional updates inside $transaction
 * to prevent overbooking and double seat restoration under concurrent requests.
 */
export class BookingsRepository implements BookingsRepositoryPort {
  constructor(private readonly prisma: PrismaClient) {}

  async bookTicketsAtomic(userId: string, eventId: string, tickets: number) {
    return withWriteConflictRetry(() =>
      this.prisma.$transaction(async (tx) => {
      const event = await tx.event.findUnique({ where: { id: eventId } });
      if (!event) {
        throw new NotFoundError('Event not found');
      }

      if (event.dateTime <= new Date()) {
        throw new ConflictError('Event has already started or ended');
      }

      // Conditional atomic decrement prevents read-then-write race conditions
      const updated = await tx.event.updateMany({
        where: {
          id: eventId,
          seatsAvailable: { gte: tickets },
        },
        data: {
          seatsAvailable: { decrement: tickets },
        },
      });

      if (updated.count === 0) {
        throw new ConflictError(`Only ${event.seatsAvailable} seats remaining`);
      }

      const unitPrice = event.ticketPrice;
      const totalPrice = Number((unitPrice * tickets).toFixed(2));

      return tx.booking.create({
        data: {
          userId,
          eventId,
          tickets,
          unitPrice,
          totalPrice,
          status: BookingStatus.CONFIRMED,
        },
        include: {
          event: {
            select: {
              id: true,
              eventCode: true,
              name: true,
              venue: true,
              dateTime: true,
            },
          },
        },
      });
      })
    );
  }

  async findUserBookings(userId: string, status?: BookingStatus) {
    return this.prisma.booking.findMany({
      where: {
        userId,
        ...(status ? { status } : {}),
      },
      orderBy: { bookedAt: 'desc' },
      include: {
        event: {
          select: {
            id: true,
            eventCode: true,
            name: true,
            venue: true,
            dateTime: true,
          },
        },
      },
    });
  }

  async findBookingForVerification(bookingId: string) {
    return this.prisma.booking.findUnique({
      where: { id: bookingId },
      include: {
        event: {
          select: {
            id: true,
            eventCode: true,
            name: true,
            venue: true,
            dateTime: true,
          },
        },
        user: {
          select: {
            name: true,
            email: true,
          },
        },
      },
    });
  }

  async cancelBookingAtomic(userId: string, bookingId: string) {
    return withWriteConflictRetry(() =>
      this.prisma.$transaction(async (tx) => {
      const booking = await tx.booking.findUnique({
        where: { id: bookingId },
        include: {
          event: {
            select: {
              id: true,
              eventCode: true,
              name: true,
              venue: true,
              dateTime: true,
            },
          },
        },
      });

      if (!booking) {
        throw new NotFoundError('Booking not found');
      }

      if (booking.userId !== userId) {
        throw new ForbiddenError('You can only cancel your own bookings');
      }

      if (booking.event.dateTime <= new Date()) {
        throw new ConflictError('Cannot cancel after the event has started');
      }

      // Atomic status flip prevents double cancellation and double seat restoration
      const flipped = await tx.booking.updateMany({
        where: {
          id: bookingId,
          status: BookingStatus.CONFIRMED,
        },
        data: {
          status: BookingStatus.CANCELLED,
          cancelledAt: new Date(),
        },
      });

      if (flipped.count === 0) {
        throw new ConflictError('Booking is already cancelled');
      }

      await tx.event.update({
        where: { id: booking.eventId },
        data: {
          seatsAvailable: { increment: booking.tickets },
        },
      });

      const updated = await tx.booking.findUniqueOrThrow({
        where: { id: bookingId },
        include: {
          event: {
            select: {
              id: true,
              eventCode: true,
              name: true,
              venue: true,
              dateTime: true,
            },
          },
        },
      });

      return updated;
      })
    );
  }
}
