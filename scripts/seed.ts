import "dotenv/config";
import { randomUUID } from "node:crypto";
import { neon } from "@neondatabase/serverless";
import { manualPinGroups } from "../src/lib/manual-pinterest-pins";
import { createProductVariantDefinitions } from "../src/lib/product-variants";
import type { CatalogProductType } from "../src/lib/catalog";

const connectionString = process.env.DATABASE_URL;
if (!connectionString) throw new Error("DATABASE_URL is required");

const sql = neon(connectionString);
async function query<Row>(statement: string, params: unknown[] = []): Promise<Row[]> {
  return await sql.query(statement, params) as Row[];
}

const posterNames = [
  "Apex Midnight GT",
  "Street Spec Coupe",
  "Turbo Silhouette",
  "Track Edition Poster",
  "Super Sport Concept I",
  "Super Sport Concept II",
];
const posterImages = [
  "https://i.pinimg.com/736x/91/6c/22/916c2274ab4d45cef8ae7712b94f7462.jpg",
  "https://i.pinimg.com/736x/da/c8/7d/dac87d4eb83c86374e39f81540b77593.jpg",
  "https://i.pinimg.com/736x/2f/19/c1/2f19c18ef79e9bf571c347a4b7b63e62.jpg",
  "https://i.pinimg.com/736x/47/6d/e4/476de4b03f46d7923137fb5d9d7aff35.jpg",
  "https://i.pinimg.com/736x/9a/87/6b/9a876bbd2d06781d5c636aa206914b58.jpg",
  "https://i.pinimg.com/736x/29/a3/a7/29a3a7ff53a2571c4a16ffcad018dbcb.jpg",
];
const teeNames = [
  "Raw Contrast Study 01",
  "Monochrome Graphic 02",
  "Editorial Print 03",
  "Kinetic Type Tee 04",
  "Shadow Form 05",
  "Unfiltered Cut 06",
  "Streetwear Graphic I",
  "Streetwear Graphic II",
];
const teeImages = [
  "https://i.pinimg.com/736x/c8/c0/25/c8c02530ebb2f21782cea7ca5e190e86.jpg",
  "https://i.pinimg.com/736x/23/e7/e3/23e7e34de07cd4b75f66581df23e71b2.jpg",
  "https://i.pinimg.com/736x/d9/b0/be/d9b0be32ca3e33b95841df2fe9cdf337.jpg",
  "https://i.pinimg.com/736x/2d/fb/03/2dfb039569406d67be340fc98f2caf06.jpg",
  "https://i.pinimg.com/736x/76/75/05/7675050e97857b37e03e41aa4a7a0b1f.jpg",
  "https://i.pinimg.com/736x/92/16/3d/92163de0e7690b9b914211d698e3247b.jpg",
  "https://i.pinimg.com/736x/07/5e/80/075e8041893a336e2a45bdeffc64c3e3.jpg",
  "https://i.pinimg.com/736x/e3/03/21/e30321c8046ef6ada610af9b65489302.jpg",
];

type ProductInput = {
  skuCode: string;
  slug: string;
  title: string;
  description: string;
  productType: CatalogProductType;
  tags: string[];
  imageUrl: string;
  pinterestPinId?: string;
  isActive: boolean;
  isFeatured: boolean;
};

async function ensureProduct(product: ProductInput, byPin = false) {
  const id = randomUUID();
  const conflict = byPin
    ? `ON CONFLICT ("pinterestPinId") DO UPDATE SET
        "skuCode" = EXCLUDED."skuCode", "slug" = EXCLUDED."slug",
        "title" = EXCLUDED."title", "description" = EXCLUDED."description",
        "productType" = EXCLUDED."productType", "tags" = EXCLUDED."tags",
        "imageUrl" = EXCLUDED."imageUrl", "isActive" = TRUE,
        "isFeatured" = TRUE, "updatedAt" = now()`
    : `ON CONFLICT ("skuCode") DO NOTHING`;
  const rows = await query<{ id: string }>(
    `INSERT INTO "Product" (
      "id", "skuCode", "slug", "title", "description", "productType",
      "tags", "imageUrl", "pinterestPinId", "isActive", "isFeatured"
    ) VALUES ($1, $2, $3, $4, $5, $6::"ProductType", $7::text[], $8, $9, $10, $11)
    ${conflict}
    RETURNING "id"`,
    [
      id, product.skuCode, product.slug, product.title, product.description,
      product.productType, product.tags, product.imageUrl, product.pinterestPinId ?? null,
      product.isActive, product.isFeatured,
    ],
  );
  if (rows[0]) return rows[0].id;

  const match = byPin
    ? await query<{ id: string }>(`SELECT "id" FROM "Product" WHERE "pinterestPinId" = $1`, [product.pinterestPinId])
    : await query<{ id: string }>(`SELECT "id" FROM "Product" WHERE "skuCode" = $1`, [product.skuCode]);
  if (!match[0]) throw new Error(`Could not load seeded product ${product.skuCode}`);
  return match[0].id;
}

async function ensureVariants(productId: string, skuCode: string, productType: CatalogProductType) {
  for (const variant of createProductVariantDefinitions(skuCode, productType)) {
    await query(
      `INSERT INTO "ProductVariant" (
        "id", "productId", "variantSku", "label", "size", "colorName",
        "colorHex", "format", "finishType", "pricePaise"
      ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8::"ProductFormat", $9, $10)
      ON CONFLICT ("variantSku") DO UPDATE SET
        "productId" = EXCLUDED."productId", "label" = EXCLUDED."label",
        "size" = EXCLUDED."size", "colorName" = EXCLUDED."colorName",
        "colorHex" = EXCLUDED."colorHex", "format" = EXCLUDED."format",
        "finishType" = EXCLUDED."finishType", "pricePaise" = EXCLUDED."pricePaise",
        "isAvailable" = TRUE`,
      [
        randomUUID(), productId, variant.variantSku, variant.label, variant.size,
        variant.colorName, variant.colorHex, variant.format, variant.finishType,
        variant.pricePaise,
      ],
    );
  }
}

async function main() {
  await query(`INSERT INTO "StoreSettings" ("id") VALUES (1) ON CONFLICT ("id") DO NOTHING`);

  for (let index = 0; index < posterNames.length; index++) {
    const sku = `SU-${String(index + 1).padStart(2, "0")}`;
    const productType = "WALL_POSTER";
    const id = await ensureProduct({
      skuCode: sku,
      slug: posterNames[index].toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)/g, ""),
      title: posterNames[index],
      description: `${posterNames[index]} — A4 wall poster printed in high resolution.`,
      productType,
      tags: ["cars", "poster", "wall poster", "A4"],
      imageUrl: posterImages[index],
      isActive: true,
      isFeatured: index < 3,
    });
    await ensureVariants(id, sku, productType);
  }

  for (let index = 0; index < teeNames.length; index++) {
    const sku = `SU-${String(index + 7).padStart(2, "0")}`;
    const productType = "GRAPHIC_TEE";
    const id = await ensureProduct({
      skuCode: sku,
      slug: teeNames[index].toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)/g, ""),
      title: teeNames[index],
      description: `${teeNames[index]} — 240 GSM oversized drop-shoulder T-shirt.`,
      productType,
      tags: ["graphic art", "t-shirt", "tee", "oversized"],
      imageUrl: teeImages[index],
      isActive: true,
      isFeatured: index < 4,
    });
    await ensureVariants(id, sku, productType);
  }

  for (const group of manualPinGroups) {
    for (const pin of group.pins) {
      const description = pin.productType === "BOTH"
        ? `${pin.title} — choose an A4 poster or a 240 GSM oversized tee.`
        : `${pin.title} — A4 wall poster printed in high resolution.`;
      const productId = await ensureProduct({
        ...pin,
        description,
        tags: pin.productType === "BOTH"
          ? ["poster", "A4", "graphic", "tee", "pinterest"]
          : ["poster", "A4", "pinterest"],
        isActive: true,
        isFeatured: true,
      }, true);
      await ensureVariants(productId, pin.skuCode, pin.productType);
    }
  }

  console.log("Neon store settings, products, and variants are ready.");
}

main().catch((error: unknown) => {
  console.error("Neon seed failed", error);
  process.exitCode = 1;
});
