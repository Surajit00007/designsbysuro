import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { sendWhatsAppTemplate } from "@/lib/whatsapp";

export async function POST(request: NextRequest) {
  const body = await request.json() as { awb?: string; courier_name?: string; shipment_status?: string };
  if (!body.awb) return NextResponse.json({ error: "Missing AWB" }, { status: 400 });
  const status = body.shipment_status?.toLowerCase() === "delivered" ? "DELIVERED"
    : body.shipment_status?.toLowerCase().includes("shipped") ? "SHIPPED"
    : "PACKED";
  await prisma.order.updateMany({
    where: { awbTrackingCode: body.awb },
    data: { status, courierName: body.courier_name },
  });
  const order = await prisma.order.findFirst({ where: { awbTrackingCode: body.awb } });
  if (order) await sendWhatsAppTemplate(order.customerPhone, "order_shipped", [order.orderNumber, body.awb ?? ""]);
  return NextResponse.json({ received: true });
}
