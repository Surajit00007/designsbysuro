import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { listProducts } from "@/lib/db";

const querySchema = z.object({
  type: z.enum(["WALL_POSTER", "GRAPHIC_TEE"]).optional(),
  q: z.string().optional(),
  sort: z.enum(["featured", "asc", "desc"]).optional(),
  cursor: z.string().optional(),
  limit: z.coerce.number().int().min(1).max(100).optional().default(24),
});

export async function GET(request: NextRequest) {
  const parsed = querySchema.safeParse(Object.fromEntries(request.nextUrl.searchParams));
  if (!parsed.success) return NextResponse.json({ error: "Invalid query" }, { status: 400 });

  const { type, q, sort, cursor, limit } = parsed.data;
  try {
    const products = await listProducts({ activeOnly: true, type, q, sort, cursor, limit: limit + 1 });
    const hasNext = products.length > limit;
    const page = hasNext ? products.slice(0, limit) : products;
    return NextResponse.json({ products: page, nextCursor: hasNext ? page[page.length - 1].id : null });
  } catch {
    return NextResponse.json({ error: "Database unavailable" }, { status: 503 });
  }
}
