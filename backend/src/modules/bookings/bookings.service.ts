import { BookingStatus, Prisma } from '@prisma/client';

export interface BookingRecord {
  id: string;
  userId?: string;
  eventId?: string;
  tickets: number;
  unitPrice: Prisma.Decimal | { toFixed: (digits: number) => string };
  totalPrice: Prisma.Decimal | { toFixed: (digits: number) => string };
  bookedAt: Date;
  cancelledAt: Date | null;
  status: BookingStatus;
  event: {
    id: string;
    eventCode: string;
    name: string;
    venue: string;
    dateTime: Date;
  };
}

export interface BookingsRepositoryPort {
  bookTicketsAtomic(userId: string, eventId: string, tickets: number): Promise<BookingRecord>;
  findUserBookings(userId: string, status?: BookingStatus): Promise<BookingRecord[]>;
  cancelBookingAtomic(userId: string, bookingId: string): Promise<BookingRecord>;
  findBookingForVerification?(bookingId: string): Promise<(BookingRecord & {
    user?: { name: string; email: string };
  }) | null>;
}

function serializeBooking(booking: BookingRecord, includeCanCancel = false) {
  const base = {
    id: booking.id,
    tickets: booking.tickets,
    unitPrice: booking.unitPrice.toFixed(2),
    totalPrice: booking.totalPrice.toFixed(2),
    bookedAt: booking.bookedAt,
    cancelledAt: booking.cancelledAt,
    status: booking.status,
    event: {
      id: booking.event.id,
      eventCode: booking.event.eventCode,
      name: booking.event.name,
      venue: booking.event.venue,
      dateTime: booking.event.dateTime,
    },
  };

  if (includeCanCancel) {
    const canCancel =
      booking.status === BookingStatus.CONFIRMED && booking.event.dateTime > new Date();
    return { ...base, canCancel };
  }

  return base;
}

/**
 * Business rules for ticket booking, listing, and cancellation.
 */
export class BookingsService {
  constructor(private readonly bookingsRepo: BookingsRepositoryPort) {}

  async bookTickets(userId: string, eventId: string, tickets: number) {
    const booking = await this.bookingsRepo.bookTicketsAtomic(userId, eventId, tickets);
    return serializeBooking(booking);
  }

  async getMyBookings(userId: string, status?: BookingStatus) {
    const bookings = await this.bookingsRepo.findUserBookings(userId, status);
    return bookings.map((b) => serializeBooking(b, true));
  }

  async cancelBooking(userId: string, bookingId: string) {
    const cancelled = await this.bookingsRepo.cancelBookingAtomic(userId, bookingId);
    return serializeBooking(cancelled);
  }

  async verifyTicket(rawCode: string) {
    const trimmed = rawCode.trim();
    const parts = trimmed.startsWith('TICKETVERSE:') ? trimmed.split(':') : [trimmed];
    const bookingId = (parts[1] || parts[0] || '').trim();

    if (!/^[a-f\d]{24}$/i.test(bookingId) || !this.bookingsRepo.findBookingForVerification) {
      return {
        valid: false,
        status: 'INVALID',
        message: 'Invalid QR code or booking ID format.',
      };
    }

    const booking = await this.bookingsRepo.findBookingForVerification(bookingId);
    if (!booking) {
      return {
        valid: false,
        status: 'NOT_FOUND',
        message: 'No booking found for this ticket.',
      };
    }

    const isConfirmed = booking.status === BookingStatus.CONFIRMED;
    return {
      valid: isConfirmed,
      status: booking.status,
      message: isConfirmed
        ? `Valid pass for ${booking.tickets} ${booking.tickets === 1 ? 'attendee' : 'attendees'}.`
        : 'This booking has been cancelled.',
      booking: {
        ...serializeBooking(booking, false),
        holder: booking.user || null,
      },
    };
  }
}
