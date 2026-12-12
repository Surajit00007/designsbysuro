import "server-only";
import { createRealtime } from "@neon/realtime/server";
import { env } from "@/lib/env";

function getRequired(value: string | undefined, key: string) {
  if (!value) throw new Error(`${key} is required for Neon Realtime`);
  return value;
}

let realtime: ReturnType<typeof createRealtime> | undefined;

export function getNeonRealtime() {
  if (!realtime) {
    const databaseUrl = getRequired(env.DATABASE_URL, "DATABASE_URL");
    const database = new URL(databaseUrl).pathname.slice(1);
    if (!database) throw new Error("DATABASE_URL must include a database name");

    realtime = createRealtime({
      url: getRequired(env.NEON_REALTIME_URL, "NEON_REALTIME_URL"),
      secret: getRequired(env.NEON_REALTIME_SECRET, "NEON_REALTIME_SECRET"),
      db: database,
      debugMode: process.env.NODE_ENV === "development",
    });
  }
  return realtime;
}
