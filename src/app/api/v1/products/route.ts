import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";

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
    const products = await prisma.product.findMany({
      where: {
        isActive: true,
        ...(type ? { productType: type } : {}),
        ...(q ? { OR: [{ title: { contains: q, mode: "insensitive" } }, { tags: { has: q } }] } : {}),
        ...(cursor ? { id: { gt: cursor } } : {}),
      },
      include: { variants: true },
      orderBy: sort === "asc" ? { title: "asc" } : sort === "desc" ? { title: "desc" } : [{ isFeatured: "desc" }, { createdAt: "desc" }],
      take: limit + 1,
    });
    const hasNext = products.length > limit;
    const page = hasNext ? products.slice(0, limit) : products;
    return NextResponse.json({ products: page, nextCursor: hasNext ? page[page.length - 1].id : null });
  } catch {
    return NextResponse.json({ error: "Database unavailable" }, { status: 503 });
  }
}
