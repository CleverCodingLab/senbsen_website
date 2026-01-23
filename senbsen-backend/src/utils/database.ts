import { PrismaClient } from '@prisma/client';

const globalForPrisma = globalThis as unknown as {
  prisma: PrismaClient | undefined;
};

// Prisma client configuration with connection pooling
const prismaConfig = process.env.NODE_ENV === 'production' ? {
  log: ['error', 'warn'] as any,
  datasources: {
    db: {
      url: process.env.DATABASE_URL,
    },
  },
} : {
  log: ['query', 'error', 'warn'] as any,
  datasources: {
    db: {
      url: process.env.DATABASE_URL,
    },
  },
};

export const prisma = globalForPrisma.prisma ?? new PrismaClient(prismaConfig);

// Ensure IST time zone for every connection (session-level)
let timezoneSetPromise: Promise<unknown> | null = null;
export const ensureISTTimezone = (): Promise<unknown> => {
  if (!timezoneSetPromise) {
    timezoneSetPromise = prisma.$executeRaw`SET time_zone = '+05:30'`;
  }
  return timezoneSetPromise;
};

// Graceful shutdown handling
process.on('beforeExit', async () => {
  await prisma.$disconnect();
});

// Keep connection alive in development, disconnect in production
if (process.env.NODE_ENV !== 'production') {
  globalForPrisma.prisma = prisma;
} else {
  // In production, disconnect on process exit
  process.on('SIGINT', async () => {
    await prisma.$disconnect();
    process.exit(0);
  });

  process.on('SIGTERM', async () => {
    await prisma.$disconnect();
    process.exit(0);
  });
}