import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { query, type OrderRow } from "@/lib/db";
import { limitByIp } from "@/lib/redis";
import { indianPhoneSchema } from "@/lib/checkout-validation";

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
  const normalizedPhone = indianPhoneSchema.safeParse(parsed.data.phone);
  const phone = normalizedPhone.success ? normalizedPhone.data : parsed.data.phone;
  const [order] = await query<Pick<OrderRow, "orderNumber" | "status" | "awbTrackingCode" | "courierName">>(
    `SELECT "orderNumber", "status", "awbTrackingCode", "courierName"
    FROM "Order" WHERE "orderNumber" = $1 AND "customerPhone" IN ($2, $3) LIMIT 1`,
    [parsed.data.orderNumber, phone, parsed.data.phone],
  );
  return order
    ? NextResponse.json({ orderNumber: order.orderNumber, status: order.status, awbTrackingCode: order.awbTrackingCode, courierName: order.courierName })
    : NextResponse.json({ error: "Order not found" }, { status: 404 });
}
