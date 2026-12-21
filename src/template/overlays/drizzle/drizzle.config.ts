import { defineConfig } from 'drizzle-kit';

/**
 * Drizzle Kit configuration.
 *
 * Reads DATABASE_URL from .env (drizzle-kit loads .env automatically).
 * Generate migrations: npm run db:generate
 * Apply schema:        npm run db:push    (dev, no migration files)
 *                      npm run db:migrate (migration files)
 */
export default defineConfig({
  schema: './src/db/schema.ts',
  out: './drizzle',
  dialect: 'postgresql',
  dbCredentials: {
    url: process.env.DATABASE_URL!,
  },
});
