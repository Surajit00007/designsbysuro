import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { buildOrderItems, createOrderWithItems, getNextOrderNumber, getVariantsWithProducts } from "@/lib/db";
import { env } from "@/lib/env";
import { calculateCartTotal, formatInr } from "@/lib/pricing";
import { buildWhatsAppUrl, formatWhatsAppOrder } from "@/lib/whatsapp";
import { limitByIp } from "@/lib/redis";

const schema = z.object({
  items: z.array(z.object({
    variantId: z.string().min(1),
    quantity: z.number().int().min(1).max(50),
  })).min(1),
  customerName: z.string().trim().max(120).optional().default("Guest"),
  customerPhone: z.string().trim().max(20).optional().default(""),
  cityOrPincode: z.string().trim().max(120).optional().default(""),
});

export async function POST(request: NextRequest) {
  if (!(await limitByIp(request))) return NextResponse.json({ error: "Too many requests" }, { status: 429 });
  const parsed = schema.safeParse(await request.json());
  if (!parsed.success) return NextResponse.json({ error: "Invalid checkout", details: parsed.error.flatten() }, { status: 400 });

  const variants = await getVariantsWithProducts(parsed.data.items.map((item) => item.variantId));
  if (variants.length !== parsed.data.items.length || variants.some((variant) => !variant.isAvailable)) {
    return NextResponse.json({ error: "A variant is missing or unavailable" }, { status: 400 });
  }

  const subtotalPaise = parsed.data.items.reduce((sum, item) => {
    const variant = variants.find((value) => value.id === item.variantId)!;
    return sum + variant.pricePaise * item.quantity;
  }, 0);
  const totals = calculateCartTotal(subtotalPaise);
  const orderNumber = await getNextOrderNumber();
  await createOrderWithItems({
    orderNumber,
    customerName: parsed.data.customerName,
    customerPhone: parsed.data.customerPhone,
    shippingAddress: { city: parsed.data.cityOrPincode, pincode: parsed.data.cityOrPincode },
    channel: "WHATSAPP_MANUAL",
    status: "PENDING",
    subtotalPaise: totals.subtotalPaise,
    shippingPaise: totals.shippingPaise,
    totalPaise: totals.totalPaise,
  }, buildOrderItems(parsed.data.items, variants));

  const lines = parsed.data.items.map((item) => {
    const variant = variants.find((value) => value.id === item.variantId)!;
    return `${item.quantity}x ${variant.productTitle} — ${variant.label} — ${formatInr(variant.pricePaise)}`;
  });
  const messagePreview = formatWhatsAppOrder(orderNumber, parsed.data.customerName, lines, totals.totalPaise);
  const whatsappUrl = buildWhatsAppUrl(orderNumber, env.DEFAULT_WHATSAPP_NUMBER, messagePreview);
  return NextResponse.json({ orderNumber, totalPaise: totals.totalPaise, whatsappUrl, messagePreview }, { status: 201 });
}
