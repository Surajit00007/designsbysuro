import type { NeonAuth } from "@neon/auth/next/server";
import { getNeonAuth } from "@/lib/neon-auth-server";

type AuthHandlers = ReturnType<NeonAuth["handler"]>;
type AuthRequest = Parameters<AuthHandlers["GET"]>[0];
type AuthContext = Parameters<AuthHandlers["GET"]>[1];

function handle(method: keyof AuthHandlers) {
  return (request: AuthRequest, context: AuthContext) =>
    getNeonAuth().handler()[method](request, context);
}

export const GET = handle("GET");
export const POST = handle("POST");
export const PUT = handle("PUT");
export const PATCH = handle("PATCH");
export const DELETE = handle("DELETE");
