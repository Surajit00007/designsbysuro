import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function GET() {
  try {
    const settings = await prisma.storeSettings.findUnique({ where: { id: 1 } });
    return NextResponse.json(settings ?? {
      whatsappNumber: "919876543210",
      instagramHandle: "surajit_unfiltered",
      instagramAvatarUrl: null,
      freeShippingThreshold: 49900,
      flatShippingFee: 5900,
    });
  } catch {
    return NextResponse.json({
      whatsappNumber: "919876543210",
      instagramHandle: "surajit_unfiltered",
      instagramAvatarUrl: null,
      freeShippingThreshold: 49900,
      flatShippingFee: 5900,
    });
  }
}
