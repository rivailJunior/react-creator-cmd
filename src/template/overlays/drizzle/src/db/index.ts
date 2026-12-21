import { drizzle } from 'drizzle-orm/postgres-js';
import postgres from 'postgres';
import * as schema from './schema';

/**
 * Drizzle client backed by the postgres.js driver.
 *
 * The globalThis singleton prevents Next.js dev hot-reloads from
 * opening a new connection pool on every reload.
 *
 * Requires DATABASE_URL in .env — see .env.example.
 */
const globalForDb = globalThis as unknown as { conn?: postgres.Sql };

const conn = globalForDb.conn ?? postgres(process.env.DATABASE_URL!);

if (process.env.NODE_ENV !== 'production') {
  globalForDb.conn = conn;
}

export const db = drizzle(conn, { schema });
export { schema };
