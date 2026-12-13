import { describe, it, expect, vi, beforeEach } from 'vitest';
import bcrypt from 'bcrypt';
import { AdminService } from '../../src/modules/admin/admin.service';
import { UnauthorizedError } from '../../src/utils/AppError';

describe('AdminService', () => {
  const mockRepo = {
    getDashboardData: vi.fn(),
    getAnalytics: vi.fn(),
    listEvents: vi.fn(),
    listBookings: vi.fn(),
    getBookingById: vi.fn(),
    listUsers: vi.fn(),
    getUserById: vi.fn(),
    findUserPasswordHash: vi.fn(),
    updateUserPasswordHash: vi.fn(),
  };

  let service: AdminService;

  beforeEach(() => {
    vi.clearAllMocks();
    service = new AdminService(mockRepo as never, 4);
  });

  it('returns dashboard data from repository', async () => {
    const payload = { stats: { totalEvents: 5, totalBookings: 12, totalUsers: 8, totalRevenue: 600 } };
    mockRepo.getDashboardData.mockResolvedValue(payload);

    const res = await service.getDashboardData();
    expect(res).toEqual(payload);
    expect(mockRepo.getDashboardData).toHaveBeenCalledTimes(1);
  });

  it('returns analytics for requested range', async () => {
    const payload = { range: '7d', summary: { totalBookings: 3, totalRevenue: 150 } };
    mockRepo.getAnalytics.mockResolvedValue(payload);

    const res = await service.getAnalytics('7d');
    expect(res).toEqual(payload);
    expect(mockRepo.getAnalytics).toHaveBeenCalledWith('7d');
  });

  it('rejects password change when current password is wrong', async () => {
    const hash = await bcrypt.hash('CorrectPass123', 4);
    mockRepo.findUserPasswordHash.mockResolvedValue({ id: 'u1', passwordHash: hash });

    await expect(
      service.changePassword('u1', 'WrongPass', 'NewPass123')
    ).rejects.toThrow(UnauthorizedError);
  });

  it('updates password hash when current password matches', async () => {
    const hash = await bcrypt.hash('CorrectPass123', 4);
    mockRepo.findUserPasswordHash.mockResolvedValue({ id: 'u1', passwordHash: hash });

    const res = await service.changePassword('u1', 'CorrectPass123', 'NewPass123');
    expect(res.message).toBe('Password updated successfully');
    expect(mockRepo.updateUserPasswordHash).toHaveBeenCalledTimes(1);
  });
});
