import { describe, it, expect, vi, beforeEach } from 'vitest';
import { BookingsService } from '../../src/modules/bookings/bookings.service';
import { ConflictError, ForbiddenError, NotFoundError } from '../../src/utils/AppError';
import { BookingStatus } from '@prisma/client';

describe('BookingsService', () => {
  const mockRepo = {
    bookTicketsAtomic: vi.fn(),
    findUserBookings: vi.fn(),
    cancelBookingAtomic: vi.fn(),
  };

  let service: BookingsService;

  beforeEach(() => {
    vi.clearAllMocks();
    service = new BookingsService(mockRepo as any);
  });

  it('delegates atomic booking and returns serialized booking', async () => {
    const now = new Date();
    mockRepo.bookTicketsAtomic.mockResolvedValue({
      id: 'b-1',
      userId: 'u-1',
      eventId: 'e-1',
      tickets: 2,
      unitPrice: { toFixed: () => '25.00' },
      totalPrice: { toFixed: () => '50.00' },
      bookedAt: now,
      cancelledAt: null,
      status: BookingStatus.CONFIRMED,
      event: {
        id: 'e-1',
        eventCode: 'CONC-01',
        name: 'Jazz Night',
        venue: 'Blue Note',
        dateTime: new Date(now.getTime() + 86400000),
      },
    });

    const result = await service.bookTickets('u-1', 'e-1', 2);
    expect(mockRepo.bookTicketsAtomic).toHaveBeenCalledWith('u-1', 'e-1', 2);
    expect(result.unitPrice).toBe('25.00');
    expect(result.totalPrice).toBe('50.00');
    expect(result.status).toBe(BookingStatus.CONFIRMED);
  });

  it('computes canCancel=true only when CONFIRMED and event has not started', async () => {
    const future = new Date(Date.now() + 86400000);
    const past = new Date(Date.now() - 86400000);

    mockRepo.findUserBookings.mockResolvedValue([
      {
        id: 'b-1',
        tickets: 1,
        unitPrice: { toFixed: () => '10.00' },
        totalPrice: { toFixed: () => '10.00' },
        bookedAt: new Date(),
        cancelledAt: null,
        status: BookingStatus.CONFIRMED,
        event: { id: 'e-1', eventCode: 'E1', name: 'Future', venue: 'V1', dateTime: future },
      },
      {
        id: 'b-2',
        tickets: 1,
        unitPrice: { toFixed: () => '10.00' },
        totalPrice: { toFixed: () => '10.00' },
        bookedAt: new Date(),
        cancelledAt: null,
        status: BookingStatus.CONFIRMED,
        event: { id: 'e-2', eventCode: 'E2', name: 'Past', venue: 'V2', dateTime: past },
      },
      {
        id: 'b-3',
        tickets: 1,
        unitPrice: { toFixed: () => '10.00' },
        totalPrice: { toFixed: () => '10.00' },
        bookedAt: new Date(),
        cancelledAt: new Date(),
        status: BookingStatus.CANCELLED,
        event: { id: 'e-1', eventCode: 'E1', name: 'Future', venue: 'V1', dateTime: future },
      },
    ]);

    const bookings = await service.getMyBookings('u-1');
    expect(bookings[0].canCancel).toBe(true);
    expect(bookings[1].canCancel).toBe(false);
    expect(bookings[2].canCancel).toBe(false);
  });

  it('propagates ForbiddenError, NotFoundError, and ConflictError from cancelBookingAtomic', async () => {
    mockRepo.cancelBookingAtomic.mockRejectedValueOnce(
      new ForbiddenError('You can only cancel your own bookings')
    );
    await expect(service.cancelBooking('u-2', 'b-1')).rejects.toThrow(ForbiddenError);

    mockRepo.cancelBookingAtomic.mockRejectedValueOnce(new NotFoundError('Booking not found'));
    await expect(service.cancelBooking('u-1', 'missing')).rejects.toThrow(NotFoundError);

    mockRepo.cancelBookingAtomic.mockRejectedValueOnce(
      new ConflictError('Booking is already cancelled')
    );
    await expect(service.cancelBooking('u-1', 'b-1')).rejects.toThrow(ConflictError);
  });
});
