import { createHash, randomBytes } from "node:crypto";
import { NextRequest, NextResponse } from "next/server";
import { limitByIp } from "@/lib/redis";
import { upiCheckoutSchema } from "@/lib/checkout-validation";
import { buildOrderItems, createOrderWithItems, getNextOrderNumber, getVariantsWithProducts } from "@/lib/db";
import { env } from "@/lib/env";
import { calculateCartTotal } from "@/lib/pricing";

export async function POST(request: NextRequest) {
  if (!(await limitByIp(request))) return NextResponse.json({ error: "Too many requests" }, { status: 429 });

  const parsed = upiCheckoutSchema.safeParse(await request.json());
  if (!parsed.success) {
    return NextResponse.json({ error: "Check your contact, address, PIN code and checkout details.", details: parsed.error.flatten() }, { status: 400 });
  }

  const variants = await getVariantsWithProducts(parsed.data.items.map((item) => item.variantId));
  if (
    variants.length !== parsed.data.items.length ||
    variants.some((variant) => {
      const requested = parsed.data.items.find((item) => item.variantId === variant.id);
      return !variant.isAvailable || !variant.productIsActive || !requested || variant.stockQty < requested.quantity;
    })
  ) {
    return NextResponse.json({ error: "A selected item is unavailable or out of stock. Refresh your bag and try again." }, { status: 400 });
  }

  const subtotalPaise = parsed.data.items.reduce((sum, item) => {
    const variant = variants.find((value) => value.id === item.variantId)!;
    return sum + variant.pricePaise * item.quantity;
  }, 0);
  const totals = calculateCartTotal(subtotalPaise);
  const orderNumber = await getNextOrderNumber();
  const confirmationToken = randomBytes(32).toString("base64url");
  const confirmationTokenHash = createHash("sha256").update(confirmationToken).digest("hex");
  const order = await createOrderWithItems({
    orderNumber,
    customerName: parsed.data.customerName,
    customerPhone: parsed.data.customerPhone,
    shippingAddress: parsed.data.shippingAddress,
    channel: "DIRECT_UPI",
    status: "PENDING",
    paymentStatus: "PENDING_PAYMENT",
    paymentConfirmationTokenHash: confirmationTokenHash,
    subtotalPaise: totals.subtotalPaise,
    shippingPaise: totals.shippingPaise,
    totalPaise: totals.totalPaise,
  }, buildOrderItems(parsed.data.items, variants));

  return NextResponse.json({
    orderId: order.id,
    orderNumber,
    confirmationToken,
    totalPaise: totals.totalPaise,
    upiId: env.UPI_ID,
  }, { status: 201 });
}
