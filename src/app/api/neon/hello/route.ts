import { functionBaseUrl } from "@neon/env";

export async function GET() {
  const response = await fetch(functionBaseUrl("hello"), { cache: "no-store" });
  const body = await response.text();

  return new Response(body, {
    status: response.status,
    headers: { "content-type": response.headers.get("content-type") ?? "text/plain" },
  });
}
