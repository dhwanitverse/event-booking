import bcrypt from 'bcrypt';
import { Role } from '@prisma/client';
import { ConflictError, UnauthorizedError } from '../../utils/AppError';
import { signToken } from '../../utils/jwt';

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

  async register(input: { name: string; email: string; password: string }) {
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
}
