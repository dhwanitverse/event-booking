import { BookingStatus, EventCategory, Prisma, PrismaClient, Role } from '@prisma/client';
import { NotFoundError } from '../../utils/AppError';

function getRangeStartDate(range: '7d' | '30d' | '90d' | 'all'): Date | null {
  if (range === 'all') return null;
  const days = range === '7d' ? 7 : range === '30d' ? 30 : 90;
  return new Date(Date.now() - days * 24 * 60 * 60 * 1000);
}

export class AdminRepository {
  constructor(private readonly prisma: PrismaClient) {}

  async getDashboardData() {
    const now = new Date();
    const [
      totalEvents,
      confirmedBookings,
      totalUsers,
      recentBookings,
      recentUsers,
      recentEvents,
      upcomingEvents,
      allEvents,
    ] = await Promise.all([
      this.prisma.event.count(),
      this.prisma.booking.findMany({
        where: { status: BookingStatus.CONFIRMED },
        select: {
          id: true,
          tickets: true,
          totalPrice: true,
          bookedAt: true,
          eventId: true,
          event: { select: { id: true, name: true, category: true } },
        },
      }),
      this.prisma.user.count(),
      this.prisma.booking.findMany({
        take: 6,
        orderBy: { bookedAt: 'desc' },
        select: {
          id: true,
          tickets: true,
          totalPrice: true,
          status: true,
          bookedAt: true,
          cancelledAt: true,
          user: { select: { id: true, name: true, email: true } },
          event: { select: { id: true, name: true, eventCode: true } },
        },
      }),
      this.prisma.user.findMany({
        take: 4,
        orderBy: { createdAt: 'desc' },
        select: { id: true, name: true, email: true, role: true, createdAt: true },
      }),
      this.prisma.event.findMany({
        take: 4,
        orderBy: { createdAt: 'desc' },
        select: { id: true, name: true, eventCode: true, category: true, createdAt: true },
      }),
      this.prisma.event.findMany({
        where: { dateTime: { gt: now } },
        take: 5,
        orderBy: { dateTime: 'asc' },
        select: {
          id: true,
          eventCode: true,
          name: true,
          venue: true,
          category: true,
          dateTime: true,
          ticketPrice: true,
          seatsAvailable: true,
          totalSeats: true,
        },
      }),
      this.prisma.event.findMany({
        select: { id: true, name: true, category: true },
      }),
    ]);

    const totalBookings = confirmedBookings.length;
    const totalRevenue = Number(
      confirmedBookings.reduce((sum, b) => sum + b.totalPrice, 0).toFixed(2)
    );

    const categoryMap = new Map<string, { category: string; bookings: number; revenue: number }>();
    for (const ev of allEvents) {
      if (!categoryMap.has(ev.category)) {
        categoryMap.set(ev.category, { category: ev.category, bookings: 0, revenue: 0 });
      }
    }

    const eventPerfMap = new Map<string, { id: string; name: string; bookings: number; tickets: number; revenue: number }>();
    const trendMap = new Map<string, { date: string; bookings: number; revenue: number }>();

    for (const b of confirmedBookings) {
      const cat = b.event.category;
      const catEntry = categoryMap.get(cat) ?? { category: cat, bookings: 0, revenue: 0 };
      catEntry.bookings += 1;
      catEntry.revenue = Number((catEntry.revenue + b.totalPrice).toFixed(2));
      categoryMap.set(cat, catEntry);

      const evEntry = eventPerfMap.get(b.event.id) ?? {
        id: b.event.id,
        name: b.event.name,
        bookings: 0,
        tickets: 0,
        revenue: 0,
      };
      evEntry.bookings += 1;
      evEntry.tickets += b.tickets;
      evEntry.revenue = Number((evEntry.revenue + b.totalPrice).toFixed(2));
      eventPerfMap.set(b.event.id, evEntry);

      const dayKey = b.bookedAt.toISOString().slice(0, 10);
      const dayEntry = trendMap.get(dayKey) ?? { date: dayKey, bookings: 0, revenue: 0 };
      dayEntry.bookings += 1;
      dayEntry.revenue = Number((dayEntry.revenue + b.totalPrice).toFixed(2));
      trendMap.set(dayKey, dayEntry);
    }

    const trends = Array.from(trendMap.values())
      .sort((a, b) => a.date.localeCompare(b.date))
      .slice(-14);

    const topEvents = Array.from(eventPerfMap.values())
      .sort((a, b) => b.revenue - a.revenue)
      .slice(0, 5);

    return {
      stats: {
        totalEvents,
        totalBookings,
        totalUsers,
        totalRevenue,
      },
      trends,
      categoryDistribution: Array.from(categoryMap.values()),
      topEvents,
      recentActivity: {
        bookings: recentBookings,
        users: recentUsers,
        events: recentEvents,
      },
      upcomingEvents: upcomingEvents.map((ev) => ({
        ...ev,
        ticketsSold: Math.max(0, ev.totalSeats - ev.seatsAvailable),
        status: ev.seatsAvailable === 0 ? 'SOLD_OUT' : 'UPCOMING',
      })),
    };
  }

  async getAnalytics(range: '7d' | '30d' | '90d' | 'all') {
    const startDate = getRangeStartDate(range);
    const where: Prisma.BookingWhereInput = startDate ? { bookedAt: { gte: startDate } } : {};

    const bookings = await this.prisma.booking.findMany({
      where,
      select: {
        id: true,
        tickets: true,
        totalPrice: true,
        status: true,
        bookedAt: true,
        cancelledAt: true,
        event: { select: { id: true, name: true, category: true } },
      },
      orderBy: { bookedAt: 'asc' },
    });

    const confirmed = bookings.filter((b) => b.status === BookingStatus.CONFIRMED);
    const cancelled = bookings.filter((b) => b.status === BookingStatus.CANCELLED);

    const totalRevenue = Number(confirmed.reduce((s, b) => s + b.totalPrice, 0).toFixed(2));
    const totalTicketsSold = confirmed.reduce((s, b) => s + b.tickets, 0);
    const averageBookingValue =
      confirmed.length > 0 ? Number((totalRevenue / confirmed.length).toFixed(2)) : 0;

    const trendMap = new Map<
      string,
      { date: string; bookings: number; revenue: number; cancellations: number }
    >();
    const categoryMap = new Map<
      string,
      { category: string; bookings: number; tickets: number; revenue: number }
    >();
    const eventMap = new Map<
      string,
      { id: string; name: string; bookings: number; tickets: number; revenue: number }
    >();

    for (const b of bookings) {
      const dayKey = b.bookedAt.toISOString().slice(0, 10);
      const day = trendMap.get(dayKey) ?? {
        date: dayKey,
        bookings: 0,
        revenue: 0,
        cancellations: 0,
      };
      if (b.status === BookingStatus.CONFIRMED) {
        day.bookings += 1;
        day.revenue = Number((day.revenue + b.totalPrice).toFixed(2));

        const cat = categoryMap.get(b.event.category) ?? {
          category: b.event.category,
          bookings: 0,
          tickets: 0,
          revenue: 0,
        };
        cat.bookings += 1;
        cat.tickets += b.tickets;
        cat.revenue = Number((cat.revenue + b.totalPrice).toFixed(2));
        categoryMap.set(b.event.category, cat);

        const ev = eventMap.get(b.event.id) ?? {
          id: b.event.id,
          name: b.event.name,
          bookings: 0,
          tickets: 0,
          revenue: 0,
        };
        ev.bookings += 1;
        ev.tickets += b.tickets;
        ev.revenue = Number((ev.revenue + b.totalPrice).toFixed(2));
        eventMap.set(b.event.id, ev);
      } else {
        day.cancellations += 1;
      }
      trendMap.set(dayKey, day);
    }

    return {
      range,
      revenueDefinition: 'Sum of totalPrice across all CONFIRMED bookings within the selected range.',
      summary: {
        totalBookings: confirmed.length,
        cancelledBookings: cancelled.length,
        totalRevenue,
        averageBookingValue,
        totalTicketsSold,
      },
      trends: Array.from(trendMap.values()).sort((a, b) => a.date.localeCompare(b.date)),
      categoryPerformance: Array.from(categoryMap.values()).sort((a, b) => b.revenue - a.revenue),
      popularEvents: Array.from(eventMap.values())
        .sort((a, b) => b.tickets - a.tickets)
        .slice(0, 8),
    };
  }

  async listEvents(params: {
    page: number;
    limit: number;
    search?: string;
    category?: EventCategory;
    status?: 'UPCOMING' | 'PAST' | 'SOLD_OUT';
    sortOrder: 'asc' | 'desc';
  }) {
    const now = new Date();
    const where: Prisma.EventWhereInput = {};
    if (params.category) where.category = params.category;
    if (params.search) {
      where.OR = [
        { name: { contains: params.search, mode: 'insensitive' } },
        { venue: { contains: params.search, mode: 'insensitive' } },
        { eventCode: { contains: params.search, mode: 'insensitive' } },
      ];
    }
    if (params.status === 'UPCOMING') {
      where.dateTime = { gt: now };
      where.seatsAvailable = { gt: 0 };
    } else if (params.status === 'PAST') {
      where.dateTime = { lte: now };
    } else if (params.status === 'SOLD_OUT') {
      where.seatsAvailable = 0;
    }

    const skip = (params.page - 1) * params.limit;
    const [data, total] = await Promise.all([
      this.prisma.event.findMany({
        where,
        skip,
        take: params.limit,
        orderBy: { dateTime: params.sortOrder },
        include: { _count: { select: { bookings: true } } },
      }),
      this.prisma.event.count({ where }),
    ]);

    return {
      data: data.map((ev) => ({
        ...ev,
        status:
          ev.dateTime <= now ? 'PAST' : ev.seatsAvailable === 0 ? 'SOLD_OUT' : 'UPCOMING',
      })),
      meta: {
        page: params.page,
        limit: params.limit,
        total,
        totalPages: Math.max(1, Math.ceil(total / params.limit)),
      },
    };
  }

  async listBookings(params: {
    page: number;
    limit: number;
    search?: string;
    eventId?: string;
    status?: BookingStatus;
    sortOrder: 'asc' | 'desc';
  }) {
    const where: Prisma.BookingWhereInput = {};
    if (params.eventId) where.eventId = params.eventId;
    if (params.status) where.status = params.status;
    if (params.search) {
      const isObjectId = /^[a-f\d]{24}$/i.test(params.search);
      where.OR = [
        ...(isObjectId ? [{ id: params.search }] : []),
        { user: { name: { contains: params.search, mode: 'insensitive' } } },
        { user: { email: { contains: params.search, mode: 'insensitive' } } },
        { event: { name: { contains: params.search, mode: 'insensitive' } } },
      ];
    }

    const skip = (params.page - 1) * params.limit;
    const [data, total] = await Promise.all([
      this.prisma.booking.findMany({
        where,
        skip,
        take: params.limit,
        orderBy: { bookedAt: params.sortOrder },
        select: {
          id: true,
          tickets: true,
          unitPrice: true,
          totalPrice: true,
          status: true,
          bookedAt: true,
          cancelledAt: true,
          user: { select: { id: true, name: true, email: true, role: true } },
          event: { select: { id: true, eventCode: true, name: true, venue: true, dateTime: true } },
        },
      }),
      this.prisma.booking.count({ where }),
    ]);

    return {
      data,
      meta: {
        page: params.page,
        limit: params.limit,
        total,
        totalPages: Math.max(1, Math.ceil(total / params.limit)),
      },
    };
  }

  async getBookingById(id: string) {
    const booking = await this.prisma.booking.findUnique({
      where: { id },
      select: {
        id: true,
        tickets: true,
        unitPrice: true,
        totalPrice: true,
        status: true,
        bookedAt: true,
        cancelledAt: true,
        user: { select: { id: true, name: true, email: true, role: true } },
        event: {
          select: {
            id: true,
            eventCode: true,
            name: true,
            venue: true,
            category: true,
            dateTime: true,
          },
        },
      },
    });
    if (!booking) throw new NotFoundError('Booking not found');
    return booking;
  }

  async listUsers(params: { page: number; limit: number; search?: string; role?: Role }) {
    const where: Prisma.UserWhereInput = {};
    if (params.role) where.role = params.role;
    if (params.search) {
      where.OR = [
        { name: { contains: params.search, mode: 'insensitive' } },
        { email: { contains: params.search, mode: 'insensitive' } },
      ];
    }

    const skip = (params.page - 1) * params.limit;
    const [data, total] = await Promise.all([
      this.prisma.user.findMany({
        where,
        skip,
        take: params.limit,
        orderBy: { createdAt: 'desc' },
        select: {
          id: true,
          name: true,
          email: true,
          role: true,
          createdAt: true,
          _count: { select: { bookings: true } },
        },
      }),
      this.prisma.user.count({ where }),
    ]);

    return {
      data,
      meta: {
        page: params.page,
        limit: params.limit,
        total,
        totalPages: Math.max(1, Math.ceil(total / params.limit)),
      },
    };
  }

  async getUserById(id: string) {
    const user = await this.prisma.user.findUnique({
      where: { id },
      select: {
        id: true,
        name: true,
        email: true,
        role: true,
        createdAt: true,
        _count: { select: { bookings: true } },
        bookings: {
          take: 10,
          orderBy: { bookedAt: 'desc' },
          select: {
            id: true,
            tickets: true,
            totalPrice: true,
            status: true,
            bookedAt: true,
            event: { select: { id: true, name: true, eventCode: true } },
          },
        },
      },
    });
    if (!user) throw new NotFoundError('User not found');
    return user;
  }

  async findUserPasswordHash(id: string) {
    return this.prisma.user.findUnique({
      where: { id },
      select: { id: true, passwordHash: true },
    });
  }

  async updateUserPasswordHash(id: string, passwordHash: string) {
    await this.prisma.user.update({
      where: { id },
      data: { passwordHash },
    });
  }
}
