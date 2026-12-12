import { createHash } from "node:crypto";
import { NextRequest, NextResponse } from "next/server";
import { limitByIp } from "@/lib/redis";
import { upiConfirmationSchema } from "@/lib/checkout-validation";
import { query } from "@/lib/db";
import { env } from "@/lib/env";
import {
  buildWhatsAppUrl,
  formatNewOrderWhatsAppMessage,
  sendNewOrderWhatsAppTemplate,
  type NewOrderWhatsAppMessage,
} from "@/lib/whatsapp";

type ConfirmedOrder = {
  id: string;
  orderNumber: string;
  customerName: string;
  customerPhone: string;
  shippingAddress: NewOrderWhatsAppMessage["address"];
  totalPaise: number;
};

type OrderLine = {
  titleSnapshot: string;
  specSnapshot: string;
  quantity: number;
  lineTotalPaise: number;
};

export async function POST(request: NextRequest) {
  if (!(await limitByIp(request))) return NextResponse.json({ error: "Too many requests" }, { status: 429 });
  const parsed = upiConfirmationSchema.safeParse(await request.json());
  if (!parsed.success) {
    return NextResponse.json({ error: "Enter the UPI reference shown on your payment receipt." }, { status: 400 });
  }

  const tokenHash = createHash("sha256").update(parsed.data.confirmationToken).digest("hex");
  const [updatedOrder] = await query<ConfirmedOrder>(
    `UPDATE "Order"
    SET "paymentReference" = $1,
        "paymentStatus" = 'AWAITING_VERIFICATION',
        "updatedAt" = now()
    WHERE "id" = $2
      AND "paymentConfirmationTokenHash" = $3
      AND "paymentStatus" = 'PENDING_PAYMENT'
    RETURNING "id", "orderNumber", "customerName", "customerPhone", "shippingAddress", "totalPaise"`,
    [parsed.data.paymentReference, parsed.data.orderId, tokenHash],
  );
  let order = updatedOrder;
  let isRetry = false;
  if (!order) {
    const [existingOrder] = await query<ConfirmedOrder>(
      `SELECT "id", "orderNumber", "customerName", "customerPhone", "shippingAddress", "totalPaise"
      FROM "Order"
      WHERE "id" = $1
        AND "paymentConfirmationTokenHash" = $2
        AND "paymentStatus" = 'AWAITING_VERIFICATION'
        AND "paymentReference" = $3`,
      [parsed.data.orderId, tokenHash, parsed.data.paymentReference],
    );
    if (!existingOrder) {
      return NextResponse.json({ error: "This order is already submitted or its payment session has expired." }, { status: 409 });
    }
    isRetry = true;
    order = existingOrder;
  }

  const orderItems = await query<OrderLine>(
    `SELECT "titleSnapshot", "specSnapshot", "quantity", "lineTotalPaise"
    FROM "OrderItem" WHERE "orderId" = $1 ORDER BY "id"`,
    [order.id],
  );
  const notification: NewOrderWhatsAppMessage = {
    orderNumber: order.orderNumber,
    customerName: order.customerName,
    customerPhone: order.customerPhone,
    address: order.shippingAddress,
    items: orderItems.map((item) => ({
      title: item.titleSnapshot,
      spec: item.specSnapshot,
      quantity: item.quantity,
      lineTotalPaise: item.lineTotalPaise,
    })),
    totalPaise: order.totalPaise,
    paymentReference: parsed.data.paymentReference,
  };
  const message = formatNewOrderWhatsAppMessage(notification);
  const whatsappUrl = buildWhatsAppUrl(order.orderNumber, env.ORDER_NOTIFICATION_WHATSAPP, message);

  let notificationResult: Awaited<ReturnType<typeof sendNewOrderWhatsAppTemplate>> = {
    sent: false,
    reason: "Order already submitted; use the WhatsApp message if you still need to notify the store.",
  };
  if (!isRetry) {
    try {
      notificationResult = await sendNewOrderWhatsAppTemplate(notification);
    } catch (error) {
      console.error("WhatsApp order notification request failed", error);
      notificationResult = { sent: false, reason: "WhatsApp could not be reached; use the fallback message." };
    }
  }

  return NextResponse.json({
    orderNumber: order.orderNumber,
    paymentStatus: "AWAITING_VERIFICATION",
    notificationSent: notificationResult.sent,
    notificationMessage: notificationResult.sent ? null : notificationResult.reason,
    whatsappUrl: notificationResult.sent ? null : whatsappUrl,
  });
}
