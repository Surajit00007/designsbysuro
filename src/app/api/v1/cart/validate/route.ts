import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { calculateCartTotal } from "@/lib/pricing";

const schema = z.object({
  items: z.array(z.object({
    variantId: z.string().cuid(),
    quantity: z.number().int().min(1).max(50),
  })).min(1),
});

export async function POST(request: NextRequest) {
  const parsed = schema.safeParse(await request.json());
  if (!parsed.success) return NextResponse.json({ error: "Invalid cart" }, { status: 400 });

  try {
    const variants = await prisma.productVariant.findMany({
      where: { id: { in: parsed.data.items.map((item) => item.variantId) } },
      include: { product: true },
    });
    if (variants.length !== parsed.data.items.length) {
      return NextResponse.json({ error: "A cart variant was not found" }, { status: 400 });
    }
    const subtotalPaise = parsed.data.items.reduce((sum, item) => {
      const variant = variants.find((value) => value.id === item.variantId);
      if (!variant || !variant.isAvailable) throw new Error("Unavailable");
      return sum + variant.pricePaise * item.quantity;
    }, 0);
    return NextResponse.json(calculateCartTotal(subtotalPaise));
  } catch {
    return NextResponse.json({ error: "A cart variant is unavailable" }, { status: 400 });
  }
}
