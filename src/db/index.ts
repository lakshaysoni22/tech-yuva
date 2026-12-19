import "dotenv/config";
import { drizzle } from "drizzle-orm/node-postgres";
import pkg from "pg";
const { Pool } = pkg;
import * as schema from "./schema.ts";

export function isDbConfigured(): boolean {
  const url = process.env.DATABASE_URL?.trim();
  if (!url) return false;
  if (url.includes("user:password@endpoint.neon.tech")) return false;
  return true;
}

export const createPool = () => {
  const isServerless = Boolean(process.env.VERCEL);
  const url = process.env.DATABASE_URL?.trim();
  const isLocal = url ? /@(localhost|127\.0\.0\.1)(:|\/|$)/.test(url) : true;

  return new Pool({
    connectionString: url || undefined,
    max: isServerless ? 5 : 10,
    idleTimeoutMillis: isServerless ? 15000 : 30000,
    connectionTimeoutMillis: 8000,
    allowExitOnIdle: isServerless,
    ssl: isLocal ? false : { rejectUnauthorized: false },
  });
};

const pool = createPool();

pool.on("error", (err) => {
  console.error("Unexpected error on idle SQL pool client:", err);
});

export const db = drizzle(pool, { schema });
