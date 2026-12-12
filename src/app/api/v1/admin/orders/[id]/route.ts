import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { query, type OrderRow } from "@/lib/db";
import { requireAdmin } from "@/lib/auth";

const schema = z.object({
  status: z.enum(["PENDING", "PAID", "PRINTING", "PACKED", "SHIPPED", "DELIVERED", "CANCELLED"]).optional(),
  awbTrackingCode: z.string().optional(),
  courierName: z.string().optional(),
  paymentStatus: z.enum(["VERIFIED", "REJECTED"]).optional(),
});

export async function PATCH(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const denied = await requireAdmin();
  if (denied) return denied;
  const parsed = schema.safeParse(await request.json());
  if (!parsed.success) return NextResponse.json({ error: "Invalid update" }, { status: 400 });
  const { id } = await params;
  if (parsed.data.paymentStatus) {
    if (parsed.data.status || parsed.data.awbTrackingCode || parsed.data.courierName) {
      return NextResponse.json({ error: "Update payment verification separately from fulfillment details" }, { status: 400 });
    }
    const [order] = await query<OrderRow>(
      `WITH updated AS (
        UPDATE "Order"
        SET "paymentStatus" = $2,
            "paymentVerifiedAt" = CASE WHEN $2 = 'VERIFIED' THEN now() ELSE NULL END,
            "status" = CASE WHEN $2 = 'VERIFIED' THEN 'PAID'::"OrderStatus" ELSE 'CANCELLED'::"OrderStatus" END,
            "updatedAt" = now()
        WHERE "id" = $1 AND "paymentStatus" = 'AWAITING_VERIFICATION'
          AND ($2 <> 'VERIFIED' OR NOT EXISTS (
            SELECT 1
            FROM "OrderItem" i
            JOIN "ProductVariant" v ON v."id" = i."variantId"
            WHERE i."orderId" = $1 AND v."stockQty" < i."quantity"
          ))
        RETURNING *
      ), stock_updates AS (
        UPDATE "ProductVariant" v
        SET "stockQty" = v."stockQty" - i."quantity"
        FROM "OrderItem" i
        JOIN updated u ON u."id" = i."orderId"
        WHERE u."paymentStatus" = 'VERIFIED' AND v."id" = i."variantId"
        RETURNING v."id"
      )
      SELECT * FROM updated`,
      [id, parsed.data.paymentStatus],
    );
    if (!order) return NextResponse.json({ error: "Order is unavailable for this update. It may already be handled or have insufficient stock." }, { status: 409 });
    return NextResponse.json({ order });
  }

  const columns = {
    status: '"status"',
    awbTrackingCode: '"awbTrackingCode"',
    courierName: '"courierName"',
  } as const;
  const entries = Object.entries(parsed.data) as Array<[keyof typeof columns, string]>;
  const updates = entries.map(([key], index) => `${columns[key]} = $${index + 2}`);
  updates.push('"updatedAt" = now()');
  const values = [id, ...entries.map(([, value]) => value)];
  const statusCast = parsed.data.status ? '::"OrderStatus"' : "";
  const statusIndex = entries.findIndex(([key]) => key === "status");
  if (statusIndex >= 0) updates[statusIndex] = `"status" = $${statusIndex + 2}${statusCast}`;
  const [order] = await query<OrderRow>(
    `UPDATE "Order" SET ${updates.join(", ")} WHERE "id" = $1 RETURNING *`,
    values,
  );
  if (!order) return NextResponse.json({ error: "Order not found" }, { status: 404 });
  return NextResponse.json({ order });
}
