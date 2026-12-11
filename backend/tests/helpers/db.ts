import { PrismaClient } from '@prisma/client';

const testDbUrl = process.env.TEST_DATABASE_URL || process.env.DATABASE_URL;

export const testPrisma = new PrismaClient({
  datasources: {
    db: {
      url: testDbUrl,
    },
  },
});

export async function resetDatabase(): Promise<void> {
  await testPrisma.$executeRawUnsafe(
    'TRUNCATE TABLE "bookings", "events", "users" RESTART IDENTITY CASCADE;'
  );
}
