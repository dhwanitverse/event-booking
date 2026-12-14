import crypto from 'crypto';
import bcrypt from 'bcrypt';
import { Role } from '@prisma/client';
import { ConflictError, UnauthorizedError } from '../../utils/AppError';
import { signToken } from '../../utils/jwt';
import {
  isMailerConfigured,
  sendLoginNotificationEmail,
  sendPasswordResetEmail,
} from '../../utils/mailer';

export interface AuthRepositoryPort {
  findByEmail(email: string): Promise<{
    id: string;
    name: string;
    email: string;
    passwordHash: string;
    role: Role;
  } | null>;
  create(data: {
    name: string;
    email: string;
    passwordHash: string;
    role: Role;
  }): Promise<{
    id: string;
    name: string;
    email: string;
    role: Role;
  }>;
  updatePassword?(userId: string, passwordHash: string): Promise<void>;
  invalidateUnusedResetTokens?(userId: string): Promise<void>;
  createPasswordResetToken?(data: {
    userId: string;
    tokenHash: string;
    expiresAt: Date;
  }): Promise<void>;
  findResetTokenByHash?(tokenHash: string): Promise<{
    id: string;
    userId: string;
    expiresAt: Date;
    usedAt: Date | null;
  } | null>;
  markResetTokenUsed?(id: string): Promise<void>;
}

export interface AuthConfig {
  jwtSecret: string;
  jwtExpiresIn: string;
  bcryptCost: number;
}

/**
 * Handles user registration and authentication.
 * Public registration always assigns Role.USER regardless of input.
 */
export class AuthService {
  constructor(
    private readonly authRepo: AuthRepositoryPort,
    private readonly config: AuthConfig
  ) {}

  async register(input: {
    name: string;
    email: string;
    password: string;
    turnstileToken?: string;
  }) {
    const turnstileSecret = process.env.TURNSTILE_SECRET_KEY;
    if (turnstileSecret) {
      if (!input.turnstileToken) {
        throw new UnauthorizedError('Please complete the CAPTCHA verification');
      }
      const verifyRes = await fetch('https://challenges.cloudflare.com/turnstile/v0/siteverify', {
        method: 'POST',
        headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
        body: new URLSearchParams({
          secret: turnstileSecret,
          response: input.turnstileToken,
        }),
      });
      const verifyData = (await verifyRes.json()) as { success?: boolean };
      if (!verifyData.success) {
        throw new UnauthorizedError('CAPTCHA verification failed. Please try again.');
      }
    }

    const normalizedEmail = input.email.trim().toLowerCase();
    const existing = await this.authRepo.findByEmail(normalizedEmail);
    if (existing) {
      throw new ConflictError('Email is already registered');
    }

    const passwordHash = await bcrypt.hash(input.password, this.config.bcryptCost);
    const user = await this.authRepo.create({
      name: input.name.trim(),
      email: normalizedEmail,
      passwordHash,
      role: Role.USER,
    });

    const token = signToken(
      { sub: user.id, role: user.role },
      this.config.jwtSecret,
      this.config.jwtExpiresIn
    );

    if (isMailerConfigured()) {
      void sendLoginNotificationEmail(
        user.email,
        user.name,
        process.env.FRONTEND_URL || 'https://event-booking-hazel.vercel.app'
      ).catch(
        (err) => {
          console.error('Failed to send login notification email:', err);
        }
      );
    }

    return {
      user: {
        id: user.id,
        name: user.name,
        email: user.email,
        role: user.role,
      },
      token,
    };
  }

  async login(input: { email: string; password: string }) {
    const normalizedEmail = input.email.trim().toLowerCase();
    const user = await this.authRepo.findByEmail(normalizedEmail);
    if (!user) {
      throw new UnauthorizedError('Invalid email or password');
    }

    const isValid = await bcrypt.compare(input.password, user.passwordHash);
    if (!isValid) {
      throw new UnauthorizedError('Invalid email or password');
    }

    const token = signToken(
      { sub: user.id, role: user.role },
      this.config.jwtSecret,
      this.config.jwtExpiresIn
    );

    if (isMailerConfigured()) {
      void sendLoginNotificationEmail(
        user.email,
        user.name,
        process.env.FRONTEND_URL || 'https://event-booking-hazel.vercel.app'
      ).catch(
        (err) => {
          console.error('Failed to send login notification email:', err);
        }
      );
    }

    return {
      user: {
        id: user.id,
        name: user.name,
        email: user.email,
        role: user.role,
      },
      token,
    };
  }

  async forgotPassword(email: string) {
    const genericMessage =
      'If an account exists with this email, you will receive a password reset link shortly.';
    const normalizedEmail = email.trim().toLowerCase();
    const user = await this.authRepo.findByEmail(normalizedEmail);
    if (!user) {
      return { message: genericMessage };
    }

    const rawToken = crypto.randomBytes(32).toString('hex');
    const tokenHash = crypto.createHash('sha256').update(rawToken).digest('hex');
    const expiresAt = new Date(Date.now() + 15 * 60 * 1000);

    if (this.authRepo.invalidateUnusedResetTokens) {
      await this.authRepo.invalidateUnusedResetTokens(user.id);
    }
    if (this.authRepo.createPasswordResetToken) {
      await this.authRepo.createPasswordResetToken({
        userId: user.id,
        tokenHash,
        expiresAt,
      });
    }

    const frontendUrl = process.env.FRONTEND_URL || 'http://localhost:5173';
    const resetUrl = `${frontendUrl}/reset-password?token=${encodeURIComponent(rawToken)}`;

    if (isMailerConfigured()) {
      await sendPasswordResetEmail(user.email, resetUrl);
    }

    return { message: genericMessage };
  }

  async resetPassword(token: string, newPassword: string) {
    const tokenHash = crypto.createHash('sha256').update(token).digest('hex');
    const record = this.authRepo.findResetTokenByHash
      ? await this.authRepo.findResetTokenByHash(tokenHash)
      : null;

    if (!record || record.usedAt || record.expiresAt <= new Date()) {
      throw new UnauthorizedError('Invalid, expired, or already-used password reset token');
    }

    if (!this.authRepo.updatePassword || !this.authRepo.markResetTokenUsed) {
      throw new UnauthorizedError('Password reset is not available');
    }

    const passwordHash = await bcrypt.hash(newPassword, this.config.bcryptCost);
    await this.authRepo.updatePassword(record.userId, passwordHash);
    await this.authRepo.markResetTokenUsed(record.id);

    if (this.authRepo.invalidateUnusedResetTokens) {
      await this.authRepo.invalidateUnusedResetTokens(record.userId);
    }

    return { message: 'Password updated successfully. You can now sign in.' };
  }
}
