import { PrismaClient } from '@prisma/client';
import { env } from './config/env';
import { createApp } from './app';

const prisma = new PrismaClient();

const app = createApp({
  prisma,
  jwtSecret: env.JWT_SECRET,
  jwtExpiresIn: env.JWT_EXPIRES_IN,
  bcryptCost: env.BCRYPT_COST,
  frontendUrl: env.FRONTEND_URL,
  nodeEnv: env.NODE_ENV,
});

const server = app.listen(env.PORT, () => {
  console.log(`Server listening on http://localhost:${env.PORT}`);
});

async function shutdown() {
  server.close(async () => {
    await prisma.$disconnect();
    process.exit(0);
  });
}

process.on('SIGINT', shutdown);
process.on('SIGTERM', shutdown);
