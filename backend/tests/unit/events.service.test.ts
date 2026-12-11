import { describe, it, expect, vi, beforeEach } from 'vitest';
import { EventsService } from '../../src/modules/events/events.service';
import { ConflictError, NotFoundError, BadRequestError } from '../../src/utils/AppError';
import { EventCategory } from '@prisma/client';

describe('EventsService', () => {
  const mockRepo = {
    findByCode: vi.fn(),
    findById: vi.fn(),
    create: vi.fn(),
    update: vi.fn(),
    delete: vi.fn(),
    countBookings: vi.fn(),
    listUpcoming: vi.fn(),
    searchUpcoming: vi.fn(),
    addSeats: vi.fn(),
  };

  let service: EventsService;
  const futureDate = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000);

  beforeEach(() => {
    vi.clearAllMocks();
    service = new EventsService(mockRepo as any);
  });

  it('creates an event with uppercase eventCode and totalSeats equal to seatsAvailable', async () => {
    mockRepo.findByCode.mockResolvedValue(null);
    mockRepo.create.mockImplementation(async (data: any) => ({
      id: 'ev-1',
      ...data,
      ticketPrice: { toFixed: () => '49.99' },
    }));

    const created = await service.createEvent(
      {
        eventCode: 'conc-01',
        name: 'Jazz Night',
        venue: 'Blue Note',
        category: EventCategory.CONCERT,
        dateTime: futureDate,
        ticketPrice: 49.99,
        seatsAvailable: 100,
      },
      'admin-1'
    );

    expect(mockRepo.findByCode).toHaveBeenCalledWith('CONC-01');
    expect(mockRepo.create).toHaveBeenCalledWith(
      expect.objectContaining({
        eventCode: 'CONC-01',
        seatsAvailable: 100,
        totalSeats: 100,
        createdById: 'admin-1',
      })
    );
    expect(created.ticketPrice).toBe('49.99');
  });

  it('throws ConflictError when creating an event with duplicate eventCode', async () => {
    mockRepo.findByCode.mockResolvedValue({ id: 'ev-existing', eventCode: 'CONC-01' });

    await expect(
      service.createEvent(
        {
          eventCode: 'conc-01',
          name: 'Jazz Night',
          venue: 'Blue Note',
          category: EventCategory.CONCERT,
          dateTime: futureDate,
          ticketPrice: 49.99,
          seatsAvailable: 100,
        },
        'admin-1'
      )
    ).rejects.toThrow(ConflictError);
  });

  it('allows updating an event while keeping its own eventCode', async () => {
    mockRepo.findById.mockResolvedValue({
      id: 'ev-1',
      eventCode: 'CONC-01',
      seatsAvailable: 50,
      totalSeats: 100,
    });
    mockRepo.findByCode.mockResolvedValue({ id: 'ev-1', eventCode: 'CONC-01' });
    mockRepo.update.mockResolvedValue({
      id: 'ev-1',
      eventCode: 'CONC-01',
      seatsAvailable: 60,
      totalSeats: 110,
      ticketPrice: { toFixed: () => '55.00' },
    });

    const updated = await service.updateEvent('ev-1', {
      eventCode: 'conc-01',
      seatsAvailable: 60,
    });

    expect(mockRepo.update).toHaveBeenCalledWith(
      'ev-1',
      expect.objectContaining({
        eventCode: 'CONC-01',
        seatsAvailable: 60,
        totalSeats: 110,
      })
    );
    expect(updated.seatsAvailable).toBe(60);
  });

  it('throws ConflictError when updating eventCode to one used by another event', async () => {
    mockRepo.findById.mockResolvedValue({
      id: 'ev-1',
      eventCode: 'CONC-01',
      seatsAvailable: 50,
      totalSeats: 100,
    });
    mockRepo.findByCode.mockResolvedValue({ id: 'ev-2', eventCode: 'CONC-02' });

    await expect(service.updateEvent('ev-1', { eventCode: 'conc-02' })).rejects.toThrow(
      ConflictError
    );
  });

  it('throws ConflictError when deleting an event that has bookings', async () => {
    mockRepo.findById.mockResolvedValue({ id: 'ev-1' });
    mockRepo.countBookings.mockResolvedValue(2);

    await expect(service.deleteEvent('ev-1')).rejects.toThrow(ConflictError);
  });

  it('throws NotFoundError when adding seats to unknown event', async () => {
    mockRepo.findById.mockResolvedValue(null);

    await expect(service.addSeats('missing', 10)).rejects.toThrow(NotFoundError);
  });

  it('rejects past dateTime on create', async () => {
    const pastDate = new Date(Date.now() - 60_000);
    await expect(
      service.createEvent(
        {
          eventCode: 'PAST-01',
          name: 'Past Event',
          venue: 'Hall',
          category: EventCategory.CONCERT,
          dateTime: pastDate,
          ticketPrice: 10,
          seatsAvailable: 10,
        },
        'admin-1'
      )
    ).rejects.toThrow(BadRequestError);
  });
});
