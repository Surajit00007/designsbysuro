import { NextRequest, NextResponse } from "next/server";
import { query, type OrderRow } from "@/lib/db";
import { sendWhatsAppTemplate } from "@/lib/whatsapp";

export async function POST(request: NextRequest) {
  const body = await request.json() as { awb?: string; courier_name?: string; shipment_status?: string };
  if (!body.awb) return NextResponse.json({ error: "Missing AWB" }, { status: 400 });
  const status = body.shipment_status?.toLowerCase() === "delivered" ? "DELIVERED"
    : body.shipment_status?.toLowerCase().includes("shipped") ? "SHIPPED"
    : "PACKED";
  const [order] = await query<Pick<OrderRow, "customerPhone" | "orderNumber" | "awbTrackingCode">>(
    `UPDATE "Order"
    SET "status" = $1::"OrderStatus",
        "courierName" = COALESCE($2, "courierName"),
        "updatedAt" = now()
    WHERE "awbTrackingCode" = $3
    RETURNING "customerPhone", "orderNumber", "awbTrackingCode"`,
    [status, body.courier_name ?? null, body.awb],
  );
  if (order) await sendWhatsAppTemplate(order.customerPhone, "order_shipped", [order.orderNumber, body.awb ?? ""]);
  return NextResponse.json({ received: true });
}
