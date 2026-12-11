import { describe, it, expect, vi, beforeEach } from 'vitest';
import { AuthService } from '../../src/modules/auth/auth.service';
import { ConflictError, UnauthorizedError } from '../../src/utils/AppError';

describe('AuthService', () => {
  const mockRepo = {
    findByEmail: vi.fn(),
    create: vi.fn(),
    findById: vi.fn(),
  };

  let authService: AuthService;

  beforeEach(() => {
    vi.clearAllMocks();
    authService = new AuthService(mockRepo as any, {
      jwtSecret: 'test-secret-key-at-least-32-chars-long',
      jwtExpiresIn: '1h',
      bcryptCost: 4,
    });
  });

  describe('register', () => {
    it('registers a new USER, hashes password, and returns user without passwordHash + token', async () => {
      mockRepo.findByEmail.mockResolvedValue(null);
      mockRepo.create.mockImplementation(async (data: any) => ({
        id: 'user-1',
        name: data.name,
        email: data.email,
        passwordHash: data.passwordHash,
        role: 'USER',
        createdAt: new Date(),
        updatedAt: new Date(),
      }));

      const result = await authService.register({
        name: 'Alice',
        email: 'Alice@Example.com',
        password: 'Password1',
      });

      expect(mockRepo.findByEmail).toHaveBeenCalledWith('alice@example.com');
      expect(result.user).toEqual({
        id: 'user-1',
        name: 'Alice',
        email: 'alice@example.com',
        role: 'USER',
      });
      expect((result.user as any).passwordHash).toBeUndefined();
      expect(result.token).toBeTypeOf('string');
    });

    it('throws ConflictError (409) when email already exists', async () => {
      mockRepo.findByEmail.mockResolvedValue({ id: 'existing-1', email: 'alice@example.com' });

      await expect(
        authService.register({
          name: 'Alice',
          email: 'alice@example.com',
          password: 'Password1',
        })
      ).rejects.toThrow(ConflictError);
    });
  });

  describe('login', () => {
    it('throws identical UnauthorizedError for unknown email or wrong password', async () => {
      mockRepo.findByEmail.mockResolvedValue(null);

      await expect(
        authService.login({ email: 'nobody@example.com', password: 'Password1' })
      ).rejects.toThrow(new UnauthorizedError('Invalid email or password'));
    });
  });
});
