import "server-only";
import { randomUUID } from "node:crypto";
import { neon } from "@neondatabase/serverless";
import { env } from "@/lib/env";
import { getVariantFormat, type CatalogProduct, type CatalogProductType, type ProductFormat } from "@/lib/catalog";

let sqlClient: ReturnType<typeof neon> | undefined;

function getSqlClient() {
  if (!sqlClient) {
    if (!env.DATABASE_URL) throw new Error("DATABASE_URL is required for Neon Postgres");
    sqlClient = neon(env.DATABASE_URL);
  }
  return sqlClient;
}

export async function query<Row = Record<string, unknown>>(statement: string, params: unknown[] = []): Promise<Row[]> {
  return await getSqlClient().query(statement, params) as Row[];
}

export type ProductVariantRow = {
  id: string;
  productId: string;
  variantSku: string;
  label: string;
  size: string;
  colorName: string | null;
  colorHex: string | null;
  format: ProductFormat | null;
  finishType: string;
  pricePaise: number;
  stockQty: number;
  isAvailable: boolean;
};

export type ProductRow = CatalogProduct & {
  description: string;
  pinterestPinId: string | null;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
};

export type ProductWithVariants = ProductRow & { variants: ProductVariantRow[] };

export type VariantWithProduct = ProductVariantRow & {
  productTitle: string;
  productType: CatalogProductType;
  productIsActive: boolean;
};

export type OrderRow = {
  id: string;
  orderNumber: string;
  userId: string | null;
  customerName: string;
  customerPhone: string;
  shippingAddress: unknown;
  channel: "WHATSAPP_MANUAL" | "ONLINE_RAZORPAY" | "DIRECT_UPI";
  status: "PENDING" | "PAID" | "PRINTING" | "PACKED" | "SHIPPED" | "DELIVERED" | "CANCELLED";
  paymentStatus: "PENDING_PAYMENT" | "AWAITING_VERIFICATION" | "VERIFIED" | "REJECTED";
  paymentReference: string | null;
  paymentVerifiedAt: string | null;
  subtotalPaise: number;
  shippingPaise: number;
  totalPaise: number;
  razorpayOrderId: string | null;
  razorpayPaymentId: string | null;
  awbTrackingCode: string | null;
  courierName: string | null;
  createdAt: string;
  updatedAt: string;
};

export type StoreSettingsRow = {
  id: number;
  whatsappNumber: string;
  instagramHandle: string;
  instagramAvatarUrl: string | null;
  freeShippingThreshold: number;
  flatShippingFee: number;
  updatedAt: string;
};

type ProductFilters = {
  activeOnly?: boolean;
  pinterestOnly?: boolean;
  type?: "WALL_POSTER" | "GRAPHIC_TEE";
  q?: string;
  cursor?: string;
  sort?: "featured" | "recent" | "asc" | "desc";
  limit?: number;
};

function normalizeProduct(product: ProductWithVariants): ProductWithVariants {
  return {
    ...product,
    variants: typeof product.variants === "string"
      ? JSON.parse(product.variants) as ProductVariantRow[]
      : product.variants,
  };
}

export async function listProducts(filters: ProductFilters = {}): Promise<ProductWithVariants[]> {
  const params: unknown[] = [];
  const conditions: string[] = [];
  const addParam = (value: unknown) => {
    params.push(value);
    return `$${params.length}`;
  };

  if (filters.activeOnly) conditions.push('p."isActive" = TRUE');
  if (filters.pinterestOnly) conditions.push('p."pinterestPinId" IS NOT NULL');
  if (filters.type) {
    const type = addParam(filters.type);
    conditions.push(`(p."productType" = ${type}::"ProductType" OR p."productType" = 'BOTH')`);
  }
  if (filters.q) {
    const term = addParam(filters.q);
    conditions.push(`(p."title" ILIKE '%' || ${term} || '%' OR p."tags" @> ARRAY[${term}]::text[])`);
  }
  if (filters.cursor) conditions.push(`p."id" > ${addParam(filters.cursor)}`);

  const orderBy = filters.sort === "asc"
    ? 'p."title" ASC'
    : filters.sort === "desc"
      ? 'p."title" DESC'
      : filters.sort === "recent"
        ? 'p."createdAt" DESC'
        : 'p."isFeatured" DESC, p."createdAt" DESC';
  const limit = filters.limit === undefined ? "" : `LIMIT ${addParam(filters.limit)}`;
  const where = conditions.length ? `WHERE ${conditions.join(" AND ")}` : "";
  const rows = await query<ProductWithVariants>(
    `SELECT p.*,
      COALESCE((
        SELECT json_agg(v ORDER BY v."variantSku")
        FROM "ProductVariant" v
        WHERE v."productId" = p."id"
      ), '[]'::json) AS "variants"
    FROM "Product" p
    ${where}
    ORDER BY ${orderBy}
    ${limit}`,
    params,
  );
  return rows.map(normalizeProduct);
}

export async function getProductBySlug(slug: string, activeOnly = true): Promise<ProductWithVariants | null> {
  const conditions = activeOnly ? 'AND p."isActive" = TRUE' : "";
  const rows = await query<ProductWithVariants>(
    `SELECT p.*,
      COALESCE((
        SELECT json_agg(v ORDER BY v."variantSku")
        FROM "ProductVariant" v
        WHERE v."productId" = p."id"
      ), '[]'::json) AS "variants"
    FROM "Product" p
    WHERE p."slug" = $1 ${conditions}
    LIMIT 1`,
    [slug],
  );
  return rows[0] ? normalizeProduct(rows[0]) : null;
}

export async function getVariantsWithProducts(ids: string[]): Promise<VariantWithProduct[]> {
  if (ids.length === 0) return [];
  const placeholders = ids.map((_, index) => `$${index + 1}`).join(", ");
  return query<VariantWithProduct>(
    `SELECT v.*, p."title" AS "productTitle", p."productType" AS "productType",
      p."isActive" AS "productIsActive"
    FROM "ProductVariant" v
    JOIN "Product" p ON p."id" = v."productId"
    WHERE v."id" IN (${placeholders})`,
    ids,
  );
}

export function createId() {
  return randomUUID();
}

export async function getNextOrderNumber() {
  const rows = await query<{ value: string | number }>(
    `SELECT nextval('"Order_number_seq"') AS "value"`,
  );
  const year = new Date().getUTCFullYear();
  return `DBS-${year}-${String(rows[0].value).padStart(6, "0")}`;
}

export async function createProductWithVariants(input: {
  skuCode: string;
  slug: string;
  title: string;
  description: string;
  productType: CatalogProductType;
  tags: string[];
  imageUrl: string;
  pinterestPinId?: string;
  printMasterKey?: string;
  isActive: boolean;
  variants: Array<Omit<ProductVariantRow, "id" | "productId" | "stockQty" | "isAvailable">>;
}) {
  const id = createId();
  const params: unknown[] = [];
  const variantRows = input.variants.map((variant) => {
    const values = [
      createId(), id, variant.variantSku, variant.label, variant.size,
      variant.colorName, variant.colorHex, variant.format, variant.finishType,
      variant.pricePaise,
    ];
    const placeholders = values.map((value) => {
      params.push(value);
      return `$${params.length}`;
    });
    return `(${placeholders.join(", ")})`;
  });

  await getSqlClient().transaction((tx) => [
    tx.query(
      `INSERT INTO "Product" (
        "id", "skuCode", "slug", "title", "description", "productType", "tags",
        "imageUrl", "printMasterKey", "pinterestPinId", "isActive", "isFeatured"
      ) VALUES ($1, $2, $3, $4, $5, $6::"ProductType", $7::text[], $8, $9, $10, $11, FALSE)`,
      [
        id, input.skuCode, input.slug, input.title, input.description,
        input.productType, input.tags, input.imageUrl, input.printMasterKey ?? null,
        input.pinterestPinId ?? null, input.isActive,
      ],
    ),
    tx.query(
      `INSERT INTO "ProductVariant" (
        "id", "productId", "variantSku", "label", "size", "colorName", "colorHex",
        "format", "finishType", "pricePaise"
      ) VALUES ${variantRows.join(", ")}`,
      params,
    ),
  ]);
  return getProductBySlug(input.slug, false);
}

export type NewOrder = Pick<OrderRow,
  "orderNumber" | "customerName" | "customerPhone" | "shippingAddress" | "channel" |
  "status" | "subtotalPaise" | "shippingPaise" | "totalPaise"
> & {
  paymentStatus?: OrderRow["paymentStatus"];
  paymentConfirmationTokenHash?: string | null;
};

export type NewOrderItem = {
  productId: string | null;
  variantId: string | null;
  titleSnapshot: string;
  specSnapshot: string;
  unitPricePaise: number;
  quantity: number;
  lineTotalPaise: number;
};

export function buildOrderItems(
  items: Array<{ variantId: string; quantity: number }>,
  variants: VariantWithProduct[],
): NewOrderItem[] {
  return items.map((item) => {
    const variant = variants.find((value) => value.id === item.variantId);
    if (!variant) throw new Error(`Missing Neon catalog variant: ${item.variantId}`);
    const format = getVariantFormat(variant.format, variant.productType);
    return {
      productId: variant.productId,
      variantId: variant.id,
      titleSnapshot: variant.productTitle,
      specSnapshot: format === "WALL_POSTER"
        ? `Wall Poster • ${variant.size} • ${variant.label}`
        : `Graphic Tee • ${variant.size}${variant.colorName ? ` • ${variant.colorName}` : ""}`,
      unitPricePaise: variant.pricePaise,
      quantity: item.quantity,
      lineTotalPaise: variant.pricePaise * item.quantity,
    };
  });
}

export async function createOrderWithItems(order: NewOrder, items: NewOrderItem[]) {
  const orderId = createId();
  const params: unknown[] = [];
  const rows = items.map((item) => {
    const id = createId();
    const values = [
      id, orderId, item.productId, item.variantId, item.titleSnapshot,
      item.specSnapshot, item.unitPricePaise, item.quantity, item.lineTotalPaise,
    ];
    const placeholders = values.map((value) => {
      params.push(value);
      return `$${params.length}`;
    });
    return `(${placeholders.join(", ")})`;
  });
  const itemInsert = `INSERT INTO "OrderItem" (
    "id", "orderId", "productId", "variantId", "titleSnapshot", "specSnapshot",
    "unitPricePaise", "quantity", "lineTotalPaise"
  ) VALUES ${rows.join(", ")}`;

  await getSqlClient().transaction((tx) => [
    tx.query(
      `INSERT INTO "Order" (
        "id", "orderNumber", "customerName", "customerPhone", "shippingAddress",
        "channel", "status", "subtotalPaise", "shippingPaise", "totalPaise",
        "paymentStatus", "paymentConfirmationTokenHash"
      ) VALUES ($1, $2, $3, $4, $5::jsonb, $6::"OrderChannel", $7::"OrderStatus", $8, $9, $10, $11, $12)`,
      [
        orderId, order.orderNumber, order.customerName, order.customerPhone,
        JSON.stringify(order.shippingAddress), order.channel, order.status,
        order.subtotalPaise, order.shippingPaise, order.totalPaise,
        order.paymentStatus ?? "PENDING_PAYMENT", order.paymentConfirmationTokenHash ?? null,
      ],
    ),
    tx.query(itemInsert, params),
  ]);
  return { id: orderId, orderNumber: order.orderNumber };
}
