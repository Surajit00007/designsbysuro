import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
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
  const order = await prisma.order.update({ where: { id }, data: parsed.data });
  return NextResponse.json({ order });
}
