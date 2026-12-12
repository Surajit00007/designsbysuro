import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { requireAdmin } from "@/lib/auth";

const schema = z.object({
  skuCode: z.string().min(1),
  title: z.string().min(1),
  description: z.string().min(1),
  productType: z.enum(["WALL_POSTER", "GRAPHIC_TEE"]),
  imageUrl: z.string().url(),
  printMasterKey: z.string().optional(),
  isActive: z.boolean().optional().default(true),
});

export async function GET() {
  const denied = await requireAdmin();
  if (denied) return denied;
  return NextResponse.json({ products: await prisma.product.findMany({ include: { variants: true }, orderBy: { createdAt: "desc" } }) });
}

export async function POST(request: NextRequest) {
  const denied = await requireAdmin();
  if (denied) return denied;
  const parsed = schema.safeParse(await request.json());
  if (!parsed.success) return NextResponse.json({ error: "Invalid product" }, { status: 400 });
  const data = parsed.data;
  const slug = data.title.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)/g, "");
  const product = await prisma.product.create({
    data: {
      ...data,
      slug,
      tags: data.productType === "WALL_POSTER" ? ["poster", "A4"] : ["graphic", "tee"],
      variants: {
        create: data.productType === "WALL_POSTER"
          ? [
              { variantSku: `${data.skuCode}-A4-GLOSSY`, label: "Glossy 300 GSM Photopaper Print", size: "A4", finishType: "GLOSSY_300GSM", pricePaise: 9900 },
              { variantSku: `${data.skuCode}-A4-FRAMED`, label: "With Frame", size: "A4", finishType: "FRAMED_A4", pricePaise: 18000 },
            ]
          : ["S", "M", "L", "XL", "XXL"].flatMap((size) => [
              { variantSku: `${data.skuCode}-${size}-JET-BLACK`, label: "240 GSM Oversized Drop-Shoulder T-Shirt", size, colorName: "Jet Black", colorHex: "#111111", finishType: "DTF_240GSM", pricePaise: 79900 },
              { variantSku: `${data.skuCode}-${size}-OFF-WHITE`, label: "240 GSM Oversized Drop-Shoulder T-Shirt", size, colorName: "Off-White", colorHex: "#F4F4F0", finishType: "DTF_240GSM", pricePaise: 79900 },
              { variantSku: `${data.skuCode}-${size}-WASHED-CHARCOAL`, label: "240 GSM Oversized Drop-Shoulder T-Shirt", size, colorName: "Washed Charcoal", colorHex: "#3A3A3E", finishType: "DTF_240GSM", pricePaise: 84900 },
            ]),
      },
    },
    include: { variants: true },
  });
  return NextResponse.json({ product }, { status: 201 });
}
