import { createApp } from '../../src/app';
import { testPrisma } from './db';

export const testJwtSecret = 'test-jwt-secret-key-at-least-32-chars';

export function createTestApp() {
  return createApp({
    prisma: testPrisma,
    jwtSecret: testJwtSecret,
    jwtExpiresIn: '1h',
    bcryptCost: 4,
    frontendUrl: 'http://localhost:5173',
    nodeEnv: 'test',
  });
}
