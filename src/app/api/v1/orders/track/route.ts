import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { limitByIp } from "@/lib/redis";

const schema = z.object({
  orderNumber: z.string().trim().min(1),
  phone: z.string().trim().min(1),
});

export async function GET(request: NextRequest) {
  if (!(await limitByIp(request))) return NextResponse.json({ error: "Too many requests" }, { status: 429 });
  const parsed = schema.safeParse({
    orderNumber: request.nextUrl.searchParams.get("orderNumber"),
    phone: request.nextUrl.searchParams.get("phone"),
  });
  if (!parsed.success) return NextResponse.json({ error: "Invalid tracking details" }, { status: 400 });
  const order = await prisma.order.findFirst({
    where: { orderNumber: parsed.data.orderNumber, customerPhone: parsed.data.phone },
  });
  return order
    ? NextResponse.json({ orderNumber: order.orderNumber, status: order.status, awbTrackingCode: order.awbTrackingCode, courierName: order.courierName })
    : NextResponse.json({ error: "Order not found" }, { status: 404 });
}
