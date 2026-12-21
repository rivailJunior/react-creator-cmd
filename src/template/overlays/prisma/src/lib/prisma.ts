import { PrismaClient } from '@prisma/client';

/**
 * Global Prisma client singleton.
 *
 * Reusing a single instance across Next.js dev hot-reloads prevents
 * exhausting the database connection pool.
 *
 * Requires DATABASE_URL in .env — see .env.example.
 */
const globalForPrisma = globalThis as unknown as { prisma?: PrismaClient };

export const prisma = globalForPrisma.prisma ?? new PrismaClient();

if (process.env.NODE_ENV !== 'production') {
  globalForPrisma.prisma = prisma;
}
