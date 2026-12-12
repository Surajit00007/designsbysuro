import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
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
  await prisma.$transaction(async (tx) => {
    const order = await tx.order.findUnique({ where: { razorpayOrderId: payment.order_id } });
    if (!order) return;
    if (order.status === "PAID") return;
    await tx.order.update({
      where: { id: order.id },
      data: { status: "PAID", razorpayPaymentId: payment.id },
    });
    const items = await tx.orderItem.findMany({ where: { orderId: order.id } });
    for (const item of items) {
      if (item.variantId) {
        await tx.productVariant.update({
          where: { id: item.variantId },
          data: { stockQty: { decrement: item.quantity } },
        });
      }
    }
  });
  await sendWhatsAppTemplate(
    (await prisma.order.findUnique({ where: { razorpayOrderId: payment.order_id } }))?.customerPhone ?? "",
    "order_paid",
    [payment.order_id],
  );
  return NextResponse.json({ received: true });
}
