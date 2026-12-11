import { EventCategory, Prisma, PrismaClient } from '@prisma/client';
import { EventsRepositoryPort } from './events.service';

export class EventsRepository implements EventsRepositoryPort {
  constructor(private readonly prisma: PrismaClient) {}

  async findByCode(eventCode: string) {
    return this.prisma.event.findUnique({ where: { eventCode } });
  }

  async findById(id: string) {
    return this.prisma.event.findUnique({ where: { id } });
  }

  async create(data: {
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
  }) {
    return this.prisma.event.create({
      data: {
        ...data,
        ticketPrice: new Prisma.Decimal(data.ticketPrice.toFixed(2)),
      },
    });
  }

  async update(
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
  ) {
    const { ticketPrice, ...rest } = data;
    return this.prisma.event.update({
      where: { id },
      data: {
        ...rest,
        ...(ticketPrice !== undefined
          ? { ticketPrice: new Prisma.Decimal(ticketPrice.toFixed(2)) }
          : {}),
      },
    });
  }

  async delete(id: string): Promise<void> {
    await this.prisma.event.delete({ where: { id } });
  }

  async countBookings(eventId: string): Promise<number> {
    return this.prisma.booking.count({ where: { eventId } });
  }

  async listUpcoming(params: { page: number; limit: number }) {
    const where: Prisma.EventWhereInput = { dateTime: { gt: new Date() } };
    const [items, total] = await Promise.all([
      this.prisma.event.findMany({
        where,
        orderBy: { dateTime: 'asc' },
        skip: (params.page - 1) * params.limit,
        take: params.limit,
      }),
      this.prisma.event.count({ where }),
    ]);
    return { items, total };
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
    const now = new Date();
    const dateFilter: Prisma.DateTimeFilter = {
      gt: params.startDate && params.startDate > now ? params.startDate : now,
      ...(params.endDate ? { lte: params.endDate } : {}),
    };

    const where: Prisma.EventWhereInput = {
      dateTime: dateFilter,
      ...(params.name ? { name: { contains: params.name, mode: 'insensitive' } } : {}),
      ...(params.venue ? { venue: { contains: params.venue, mode: 'insensitive' } } : {}),
      ...(params.category ? { category: params.category } : {}),
      ...(params.minPrice !== undefined || params.maxPrice !== undefined
        ? {
            ticketPrice: {
              ...(params.minPrice !== undefined ? { gte: params.minPrice } : {}),
              ...(params.maxPrice !== undefined ? { lte: params.maxPrice } : {}),
            },
          }
        : {}),
    };

    const orderByMap: Record<string, Prisma.EventOrderByWithRelationInput> = {
      dateTime_asc: { dateTime: 'asc' },
      dateTime_desc: { dateTime: 'desc' },
      price_asc: { ticketPrice: 'asc' },
      price_desc: { ticketPrice: 'desc' },
    };
    const orderBy = orderByMap[params.sort ?? 'dateTime_asc'] ?? { dateTime: 'asc' };

    const [items, total] = await Promise.all([
      this.prisma.event.findMany({
        where,
        orderBy,
        skip: (params.page - 1) * params.limit,
        take: params.limit,
      }),
      this.prisma.event.count({ where }),
    ]);

    return { items, total };
  }

  async addSeats(id: string, seats: number) {
    return this.prisma.event.update({
      where: { id },
      data: {
        seatsAvailable: { increment: seats },
        totalSeats: { increment: seats },
      },
    });
  }
}
