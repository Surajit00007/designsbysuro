import "server-only";
import { createNeonAuth } from "@neon/auth/next/server";
import { env } from "@/lib/env";

let neonAuth: ReturnType<typeof createNeonAuth> | undefined;

export function getNeonAuth() {
  if (!neonAuth) {
    if (!env.NEON_AUTH_BASE_URL || !env.NEON_AUTH_COOKIE_SECRET) {
      throw new Error("NEON_AUTH_BASE_URL and NEON_AUTH_COOKIE_SECRET are required to use Neon Auth");
    }

    neonAuth = createNeonAuth({
      baseUrl: env.NEON_AUTH_BASE_URL,
      cookies: { secret: env.NEON_AUTH_COOKIE_SECRET },
    });
  }
  return neonAuth;
}
