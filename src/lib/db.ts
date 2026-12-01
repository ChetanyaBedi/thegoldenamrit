import { Pool, type PoolClient, type QueryResultRow } from "pg";

/**
 * PostgreSQL connection (server only).
 *
 * The database is the source of truth for the catalogue, orders, coupons,
 * reviews, content settings and admin users once DATABASE_URL is set.
 * Without it, the storefront previews the seed catalogue and `npm run dev`
 * keeps test orders in memory (see lib/repos/orders.ts).
 */

const g = globalThis as unknown as { __tgaPool?: Pool };

export function isDatabaseConfigured(): boolean {
  return Boolean(process.env.DATABASE_URL);
}

export class DatabaseNotConfiguredError extends Error {
  constructor() {
    super("The database is not configured (DATABASE_URL is missing).");
    this.name = "DatabaseNotConfiguredError";
  }
}

export function pool(): Pool {
  if (!isDatabaseConfigured()) throw new DatabaseNotConfiguredError();
  if (!g.__tgaPool) {
    g.__tgaPool = new Pool({
      connectionString: process.env.DATABASE_URL,
      ssl: process.env.DATABASE_SSL === "true" ? { rejectUnauthorized: true } : undefined,
      max: Number(process.env.DATABASE_POOL_MAX ?? 5),
    });
  }
  return g.__tgaPool;
}

export async function query<T extends QueryResultRow = QueryResultRow>(text: string, params: unknown[] = []): Promise<T[]> {
  const { rows } = await pool().query<T>(text, params);
  return rows;
}

/** Run `fn` inside a transaction; rolls back on any thrown error. */
export async function withTransaction<T>(fn: (client: PoolClient) => Promise<T>): Promise<T> {
  const client = await pool().connect();
  try {
    await client.query("BEGIN");
    const result = await fn(client);
    await client.query("COMMIT");
    return result;
  } catch (err) {
    await client.query("ROLLBACK").catch(() => undefined);
    throw err;
  } finally {
    client.release();
  }
}

export const toPaise = (rupees: number) => Math.round(rupees * 100);
export const toRupees = (paise: number) => paise / 100;
