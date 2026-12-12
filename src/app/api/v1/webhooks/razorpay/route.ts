import { NextRequest, NextResponse } from "next/server";
import { query } from "@/lib/db";
import { env } from "@/lib/env";
import { verifyRazorpayWebhook } from "@/lib/razorpay";
import { sendWhatsAppTemplate } from "@/lib/whatsapp";

export async function POST(request: NextRequest) {
  const rawBody = await request.text();
  const signature = request.headers.get("x-razorpay-signature") ?? "";
  if (!env.RAZORPAY_WEBHOOK_SECRET || !verifyRazorpayWebhook(rawBody, signature, env.RAZORPAY_WEBHOOK_SECRET)) {
    return NextResponse.json({ error: "Invalid signature" }, { status: 400 });
  }
  const event = JSON.parse(rawBody) as {
    event?: string;
    payload?: { payment?: { entity?: { id?: string; order_id?: string } } };
  };
  if (event.event !== "payment.captured") return NextResponse.json({ received: true });

  const payment = event.payload?.payment?.entity;
  if (!payment?.order_id) return NextResponse.json({ error: "Missing order" }, { status: 400 });
  const paidOrders = await query<{ customerPhone: string }>(
    `WITH paid AS (
      UPDATE "Order"
      SET "status" = 'PAID', "paymentStatus" = 'VERIFIED', "paymentVerifiedAt" = now(),
          "razorpayPaymentId" = $2, "updatedAt" = now()
      WHERE "razorpayOrderId" = $1 AND "status" <> 'PAID'
      RETURNING "id", "customerPhone"
    ), stock_updates AS (
      UPDATE "ProductVariant" v
      SET "stockQty" = v."stockQty" - i."quantity"
      FROM "OrderItem" i
      JOIN paid p ON p."id" = i."orderId"
      WHERE v."id" = i."variantId"
      RETURNING v."id"
    )
    SELECT "customerPhone" FROM paid`,
    [payment.order_id, payment.id ?? null],
  );
  if (paidOrders[0]) {
    await sendWhatsAppTemplate(paidOrders[0].customerPhone, "order_paid", [payment.order_id]);
  }
  return NextResponse.json({ received: true });
}
