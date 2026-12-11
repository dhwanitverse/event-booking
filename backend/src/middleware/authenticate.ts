import { Request, Response, NextFunction } from 'express';
import { PrismaClient, Role } from '@prisma/client';
import { UnauthorizedError } from '../utils/AppError';
import { verifyToken } from '../utils/jwt';

export interface AuthenticatedUser {
  id: string;
  name: string;
  email: string;
  role: Role;
}

declare global {
  namespace Express {
    interface Request {
      user?: AuthenticatedUser;
    }
  }
}

export function createAuthenticate(prisma: PrismaClient, jwtSecret: string) {
  return async (req: Request, _res: Response, next: NextFunction): Promise<void> => {
    try {
      const authHeader = req.headers.authorization;
      if (!authHeader || !authHeader.startsWith('Bearer ')) {
        return next(new UnauthorizedError('Authentication token is required'));
      }

      const token = authHeader.slice(7).trim();
      if (!token) {
        return next(new UnauthorizedError('Authentication token is required'));
      }

      const payload = verifyToken(token, jwtSecret);
      const user = await prisma.user.findUnique({
        where: { id: payload.sub },
        select: { id: true, name: true, email: true, role: true },
      });

      if (!user) {
        return next(new UnauthorizedError('Invalid or expired token'));
      }

      req.user = user;
      next();
    } catch {
      next(new UnauthorizedError('Invalid or expired token'));
    }
  };
}
