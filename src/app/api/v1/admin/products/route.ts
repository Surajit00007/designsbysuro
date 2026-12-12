import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { createProductWithVariants, listProducts } from "@/lib/db";
import { requireAdmin } from "@/lib/auth";
import { createProductVariantDefinitions } from "@/lib/product-variants";

const schema = z.object({
  skuCode: z.string().min(1),
  title: z.string().min(1),
  description: z.string().min(1),
  productType: z.enum(["WALL_POSTER", "GRAPHIC_TEE", "BOTH"]),
  imageUrl: z.string().url(),
  pinterestPinId: z.string().regex(/^\d+$/).optional(),
  printMasterKey: z.string().optional(),
  isActive: z.boolean().optional().default(true),
});

export async function GET() {
  const denied = await requireAdmin();
  if (denied) return denied;
  return NextResponse.json({ products: await listProducts({ sort: "recent" }) });
}

export async function POST(request: NextRequest) {
  const denied = await requireAdmin();
  if (denied) return denied;
  const parsed = schema.safeParse(await request.json());
  if (!parsed.success) return NextResponse.json({ error: "Invalid product" }, { status: 400 });
  const data = parsed.data;
  const slug = data.title.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)/g, "");
  const product = await createProductWithVariants({
    ...data,
    slug,
    tags: data.productType === "WALL_POSTER"
      ? ["poster", "A4"]
      : data.productType === "GRAPHIC_TEE"
        ? ["graphic", "tee"]
        : ["poster", "A4", "graphic", "tee"],
    variants: createProductVariantDefinitions(data.skuCode, data.productType),
  });
  if (!product) throw new Error("Created product could not be loaded from Neon");
  return NextResponse.json({ product }, { status: 201 });
}
