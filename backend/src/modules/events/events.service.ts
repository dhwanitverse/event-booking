import { EventCategory, Prisma } from '@prisma/client';
import { BadRequestError, ConflictError, NotFoundError } from '../../utils/AppError';

export interface EventRecord {
  id: string;
  eventCode: string;
  name: string;
  venue: string;
  category: EventCategory;
  dateTime: Date;
  ticketPrice: Prisma.Decimal | { toFixed: (digits: number) => string };
  seatsAvailable: number;
  totalSeats: number;
  description?: string | null;
  createdById: string;
  createdAt?: Date;
  updatedAt?: Date;
}

export interface EventsRepositoryPort {
  findByCode(eventCode: string): Promise<EventRecord | null>;
  findById(id: string): Promise<EventRecord | null>;
  create(data: {
    eventCode: string;
    name: string;
    venue: string;
    category: EventCategory;
    dateTime: Date;
    ticketPrice: number;
    seatsAvailable: number;
    totalSeats: number;
    description?: string;
    createdById: string;
  }): Promise<EventRecord>;
  update(
    id: string,
    data: Partial<{
      eventCode: string;
      name: string;
      venue: string;
      category: EventCategory;
      dateTime: Date;
      ticketPrice: number;
      seatsAvailable: number;
      totalSeats: number;
      description: string | null;
    }>
  ): Promise<EventRecord>;
  delete(id: string): Promise<void>;
  countBookings(eventId: string): Promise<number>;
  listUpcoming(params: { page: number; limit: number }): Promise<{
    items: EventRecord[];
    total: number;
  }>;
  searchUpcoming(params: {
    name?: string;
    venue?: string;
    category?: EventCategory;
    startDate?: Date;
    endDate?: Date;
    minPrice?: number;
    maxPrice?: number;
    page: number;
    limit: number;
    sort?: 'dateTime_asc' | 'dateTime_desc' | 'price_asc' | 'price_desc';
  }): Promise<{
    items: EventRecord[];
    total: number;
  }>;
  addSeats(id: string, seats: number): Promise<EventRecord>;
}

function serializeEvent(event: EventRecord) {
  return {
    id: event.id,
    eventCode: event.eventCode,
    name: event.name,
    venue: event.venue,
    category: event.category,
    dateTime: event.dateTime,
    ticketPrice: event.ticketPrice.toFixed(2),
    seatsAvailable: event.seatsAvailable,
    totalSeats: event.totalSeats,
    description: event.description ?? null,
    createdById: event.createdById,
  };
}

/**
 * Business rules for event management, search, and seat capacity.
 */
export class EventsService {
  constructor(private readonly eventsRepo: EventsRepositoryPort) {}

  async createEvent(
    input: {
      eventCode: string;
      name: string;
      venue: string;
      category: EventCategory;
      dateTime: Date;
      ticketPrice: number;
      seatsAvailable: number;
      description?: string;
    },
    createdById: string
  ) {
    if (input.dateTime <= new Date()) {
      throw new BadRequestError('Event dateTime must be in the future');
    }

    const normalizedCode = input.eventCode.trim().toUpperCase();
    const existing = await this.eventsRepo.findByCode(normalizedCode);
    if (existing) {
      throw new ConflictError('Event code already exists');
    }

    const created = await this.eventsRepo.create({
      ...input,
      eventCode: normalizedCode,
      totalSeats: input.seatsAvailable,
      createdById,
    });

    return serializeEvent(created);
  }

  async listUpcoming(page: number, limit: number) {
    const { items, total } = await this.eventsRepo.listUpcoming({ page, limit });
    return {
      items: items.map(serializeEvent),
      meta: {
        page,
        limit,
        total,
        totalPages: Math.max(1, Math.ceil(total / limit)),
      },
    };
  }

  async searchUpcoming(params: {
    name?: string;
    venue?: string;
    category?: EventCategory;
    startDate?: Date;
    endDate?: Date;
    minPrice?: number;
    maxPrice?: number;
    page: number;
    limit: number;
    sort?: 'dateTime_asc' | 'dateTime_desc' | 'price_asc' | 'price_desc';
  }) {
    const { items, total } = await this.eventsRepo.searchUpcoming(params);
    return {
      items: items.map(serializeEvent),
      meta: {
        page: params.page,
        limit: params.limit,
        total,
        totalPages: Math.max(1, Math.ceil(total / params.limit)),
      },
    };
  }

  async getEventById(id: string) {
    const event = await this.eventsRepo.findById(id);
    if (!event) {
      throw new NotFoundError('Event not found');
    }
    return serializeEvent(event);
  }

  async updateEvent(
    id: string,
    input: Partial<{
      eventCode: string;
      name: string;
      venue: string;
      category: EventCategory;
      dateTime: Date;
      ticketPrice: number;
      seatsAvailable: number;
      description: string | null;
    }>
  ) {
    const existing = await this.eventsRepo.findById(id);
    if (!existing) {
      throw new NotFoundError('Event not found');
    }

    const updateData: Record<string, unknown> = { ...input };

    if (input.eventCode !== undefined) {
      const normalizedCode = input.eventCode.trim().toUpperCase();
      const codeOwner = await this.eventsRepo.findByCode(normalizedCode);
      if (codeOwner && codeOwner.id !== id) {
        throw new ConflictError('Event code already exists');
      }
      updateData.eventCode = normalizedCode;
    }

    if (input.seatsAvailable !== undefined) {
      // Adjust totalSeats by the same delta so totalSeats = seatsAvailable + confirmedBookings holds.
      const delta = input.seatsAvailable - existing.seatsAvailable;
      const newTotalSeats = existing.totalSeats + delta;
      if (newTotalSeats <= 0) {
        throw new BadRequestError('Total seats must remain positive');
      }
      updateData.totalSeats = newTotalSeats;
    }

    const updated = await this.eventsRepo.update(id, updateData);
    return serializeEvent(updated);
  }

  async deleteEvent(id: string): Promise<void> {
    const existing = await this.eventsRepo.findById(id);
    if (!existing) {
      throw new NotFoundError('Event not found');
    }

    const bookingCount = await this.eventsRepo.countBookings(id);
    if (bookingCount > 0) {
      throw new ConflictError('Event has bookings and cannot be deleted');
    }

    await this.eventsRepo.delete(id);
  }

  async addSeats(id: string, seats: number) {
    const existing = await this.eventsRepo.findById(id);
    if (!existing) {
      throw new NotFoundError('Event not found');
    }

    const updated = await this.eventsRepo.addSeats(id, seats);
    return serializeEvent(updated);
  }
}
