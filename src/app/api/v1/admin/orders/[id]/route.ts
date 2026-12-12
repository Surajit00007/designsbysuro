import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { query, type OrderRow } from "@/lib/db";
import { requireAdmin } from "@/lib/auth";

const schema = z.object({
  status: z.enum(["PENDING", "PAID", "PRINTING", "PACKED", "SHIPPED", "DELIVERED", "CANCELLED"]).optional(),
  awbTrackingCode: z.string().optional(),
  courierName: z.string().optional(),
});

export async function PATCH(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const denied = await requireAdmin();
  if (denied) return denied;
  const parsed = schema.safeParse(await request.json());
  if (!parsed.success) return NextResponse.json({ error: "Invalid update" }, { status: 400 });
  const { id } = await params;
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
