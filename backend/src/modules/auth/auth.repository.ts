import { PrismaClient, Role } from '@prisma/client';
import { AuthRepositoryPort } from './auth.service';

export class AuthRepository implements AuthRepositoryPort {
  constructor(private readonly prisma: PrismaClient) {}

  async findByEmail(email: string) {
    return this.prisma.user.findUnique({
      where: { email },
      select: {
        id: true,
        name: true,
        email: true,
        passwordHash: true,
        role: true,
      },
    });
  }

  async create(data: { name: string; email: string; passwordHash: string; role: Role }) {
    return this.prisma.user.create({
      data,
      select: {
        id: true,
        name: true,
        email: true,
        role: true,
      },
    });
  }
}
