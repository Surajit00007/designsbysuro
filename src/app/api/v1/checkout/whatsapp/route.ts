import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { env } from "@/lib/env";
import { calculateCartTotal } from "@/lib/pricing";
import { buildWhatsAppUrl, formatWhatsAppOrder } from "@/lib/whatsapp";
import { limitByIp } from "@/lib/redis";

const schema = z.object({
  items: z.array(z.object({
    variantId: z.string().cuid(),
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

  const variants = await prisma.productVariant.findMany({
    where: { id: { in: parsed.data.items.map((item) => item.variantId) } },
    include: { product: true },
  });
  if (variants.length !== parsed.data.items.length || variants.some((variant) => !variant.isAvailable)) {
    return NextResponse.json({ error: "A variant is missing or unavailable" }, { status: 400 });
  }

  const subtotalPaise = parsed.data.items.reduce((sum, item) => {
    const variant = variants.find((value) => value.id === item.variantId)!;
    return sum + variant.pricePaise * item.quantity;
  }, 0);
  const totals = calculateCartTotal(subtotalPaise);
  const year = new Date().getUTCFullYear();
  const count = await prisma.order.count({ where: { createdAt: { gte: new Date(`${year}-01-01T00:00:00.000Z`) } } });
  const orderNumber = `DBS-${year}-${String(count + 1).padStart(4, "0")}`;

  const order = await prisma.$transaction(async (tx) => {
    return tx.order.create({
      data: {
        orderNumber,
        customerName: parsed.data.customerName,
        customerPhone: parsed.data.customerPhone,
        shippingAddress: { city: parsed.data.cityOrPincode, pincode: parsed.data.cityOrPincode },
        channel: "WHATSAPP_MANUAL",
        status: "PENDING",
        subtotalPaise: totals.subtotalPaise,
        shippingPaise: totals.shippingPaise,
        totalPaise: totals.totalPaise,
        items: {
          create: parsed.data.items.map((item) => {
            const variant = variants.find((value) => value.id === item.variantId)!;
            return {
              productId: variant.productId,
              variantId: variant.id,
              titleSnapshot: variant.product.title,
              specSnapshot: `${variant.product.productType === "WALL_POSTER" ? "Wall Poster" : "Graphic Art"} • ${variant.size}${variant.colorName ? ` • ${variant.colorName}` : ""}`,
              unitPricePaise: variant.pricePaise,
              quantity: item.quantity,
              lineTotalPaise: variant.pricePaise * item.quantity,
            };
          }),
        },
      },
    });
  });

  const lines = parsed.data.items.map((item) => {
    const variant = variants.find((value) => value.id === item.variantId)!;
    return `${item.quantity}x ${variant.product.title} — ${variant.label} — ₹${variant.pricePaise / 100}`;
  });
  const messagePreview = formatWhatsAppOrder(order.orderNumber, parsed.data.customerName, lines, totals.totalPaise);
  const whatsappUrl = buildWhatsAppUrl(order.orderNumber, env.DEFAULT_WHATSAPP_NUMBER, messagePreview);
  return NextResponse.json({ orderNumber: order.orderNumber, totalPaise: totals.totalPaise, whatsappUrl, messagePreview }, { status: 201 });
}
