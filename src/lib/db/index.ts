import { neon } from "@neondatabase/serverless";
import { drizzle } from "drizzle-orm/neon-http";
import * as schema from "./schema";

if (!process.env.DATABASE_URL) {
  // Don't crash in dev if the env isn't set yet — the dashboard renders sample data.
  // Real DB calls will throw with this message, which is clearer than a cryptic error.
  console.warn(
    "[db] DATABASE_URL not set. Real queries will fail until you configure .env"
  );
}

const sql = neon(process.env.DATABASE_URL ?? "postgres://invalid");

export const db = drizzle(sql, { schema });
export { schema };
