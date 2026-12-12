import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { requireAdmin } from "@/lib/auth";

const schema = z.object({
  whatsappNumber: z.string().optional(),
  instagramHandle: z.string().optional(),
  instagramAvatarUrl: z.string().url().nullable().optional(),
  freeShippingThreshold: z.number().int().optional(),
  flatShippingFee: z.number().int().optional(),
});

export async function PATCH(request: NextRequest) {
  const denied = await requireAdmin();
  if (denied) return denied;
  const parsed = schema.safeParse(await request.json());
  if (!parsed.success) return NextResponse.json({ error: "Invalid settings" }, { status: 400 });
  const settings = await prisma.storeSettings.upsert({
    where: { id: 1 },
    update: parsed.data,
    create: { id: 1, ...parsed.data },
  });
  return NextResponse.json({ settings });
}
