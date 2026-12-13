import bcrypt from 'bcrypt';
import { BookingStatus, EventCategory, Role } from '@prisma/client';
import { AdminRepository } from './admin.repository';
import { UnauthorizedError } from '../../utils/AppError';

export class AdminService {
  constructor(
    private readonly repo: AdminRepository,
    private readonly bcryptCost: number
  ) {}

  getDashboardData() {
    return this.repo.getDashboardData();
  }

  getAnalytics(range: '7d' | '30d' | '90d' | 'all') {
    return this.repo.getAnalytics(range);
  }

  listEvents(params: {
    page: number;
    limit: number;
    search?: string;
    category?: EventCategory;
    status?: 'UPCOMING' | 'PAST' | 'SOLD_OUT';
    sortOrder: 'asc' | 'desc';
  }) {
    return this.repo.listEvents(params);
  }

  listBookings(params: {
    page: number;
    limit: number;
    search?: string;
    eventId?: string;
    status?: BookingStatus;
    sortOrder: 'asc' | 'desc';
  }) {
    return this.repo.listBookings(params);
  }

  getBookingById(id: string) {
    return this.repo.getBookingById(id);
  }

  listUsers(params: { page: number; limit: number; search?: string; role?: Role }) {
    return this.repo.listUsers(params);
  }

  getUserById(id: string) {
    return this.repo.getUserById(id);
  }

  async changePassword(userId: string, currentPassword: string, newPassword: string) {
    const user = await this.repo.findUserPasswordHash(userId);
    if (!user) {
      throw new UnauthorizedError('User not found');
    }
    const valid = await bcrypt.compare(currentPassword, user.passwordHash);
    if (!valid) {
      throw new UnauthorizedError('Current password is incorrect');
    }
    const newHash = await bcrypt.hash(newPassword, this.bcryptCost);
    await this.repo.updateUserPasswordHash(userId, newHash);
    return { message: 'Password updated successfully' };
  }
}
