import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import Razorpay from "razorpay";
import { buildOrderItems, createOrderWithItems, getNextOrderNumber, getVariantsWithProducts, query } from "@/lib/db";
import { env } from "@/lib/env";
import { calculateCartTotal } from "@/lib/pricing";
import { limitByIp } from "@/lib/redis";

const schema = z.object({
  items: z.array(z.object({
    variantId: z.string().min(1),
    quantity: z.number().int().min(1).max(50),
  })).min(1),
  customerName: z.string().trim().min(1).max(120),
  customerPhone: z.string().trim().min(1).max(20),
  shippingAddress: z.object({
    line1: z.string().optional(),
    city: z.string().trim().min(1),
    pincode: z.string().trim().min(1),
  }),
});

export async function POST(request: NextRequest) {
  if (!(await limitByIp(request))) return NextResponse.json({ error: "Too many requests" }, { status: 429 });
  const parsed = schema.safeParse(await request.json());
  if (!parsed.success) return NextResponse.json({ error: "Invalid checkout" }, { status: 400 });
  if (!env.RAZORPAY_KEY_ID || !env.RAZORPAY_KEY_SECRET) {
    return NextResponse.json({ error: "Razorpay is not configured" }, { status: 503 });
  }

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
  const order = await createOrderWithItems({
    orderNumber,
    customerName: parsed.data.customerName,
    customerPhone: parsed.data.customerPhone,
    shippingAddress: parsed.data.shippingAddress,
    channel: "ONLINE_RAZORPAY",
    status: "PENDING",
    subtotalPaise: totals.subtotalPaise,
    shippingPaise: totals.shippingPaise,
    totalPaise: totals.totalPaise,
  }, buildOrderItems(parsed.data.items, variants));

  const razorpay = new Razorpay({ key_id: env.RAZORPAY_KEY_ID, key_secret: env.RAZORPAY_KEY_SECRET });
  const razorpayOrder = await razorpay.orders.create({
    amount: totals.totalPaise,
    currency: "INR",
    receipt: orderNumber,
  });
  await query(
    `UPDATE "Order" SET "razorpayOrderId" = $1, "updatedAt" = now() WHERE "id" = $2`,
    [razorpayOrder.id, order.id],
  );
  return NextResponse.json({
    orderNumber,
    razorpayOrderId: razorpayOrder.id,
    amountPaise: totals.totalPaise,
    keyId: env.RAZORPAY_KEY_ID,
  }, { status: 201 });
}
