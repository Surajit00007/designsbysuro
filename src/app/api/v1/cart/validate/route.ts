import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { getVariantsWithProducts } from "@/lib/db";
import { calculateCartTotal } from "@/lib/pricing";

const schema = z.object({
  items: z.array(z.object({
    variantId: z.string().min(1),
    quantity: z.number().int().min(1).max(50),
  })).min(1),
});

export async function POST(request: NextRequest) {
  const parsed = schema.safeParse(await request.json());
  if (!parsed.success) return NextResponse.json({ error: "Invalid cart" }, { status: 400 });

  let variants;
  try {
    variants = await getVariantsWithProducts(parsed.data.items.map((item) => item.variantId));
  } catch (error) {
    console.error("Unable to validate cart against Neon", error);
    return NextResponse.json({ error: "Database unavailable" }, { status: 503 });
  }
  if (variants.length !== parsed.data.items.length || variants.some((variant) => !variant.isAvailable)) {
    return NextResponse.json({ error: "A cart variant is unavailable" }, { status: 400 });
  }
  const subtotalPaise = parsed.data.items.reduce((sum, item) => {
    const variant = variants.find((value) => value.id === item.variantId);
    return sum + (variant?.pricePaise ?? 0) * item.quantity;
  }, 0);
  return NextResponse.json(calculateCartTotal(subtotalPaise));
}
