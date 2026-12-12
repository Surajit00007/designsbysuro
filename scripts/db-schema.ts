import "dotenv/config";
import { neon } from "@neondatabase/serverless";

const connectionString = process.env.DATABASE_URL;
if (!connectionString) throw new Error("DATABASE_URL is required");

const sql = neon(connectionString);
const enumStatements = [
  `DO $$ BEGIN CREATE TYPE "UserRole" AS ENUM ('CUSTOMER', 'ADMIN'); EXCEPTION WHEN duplicate_object THEN NULL; END $$`,
  `DO $$ BEGIN CREATE TYPE "ProductType" AS ENUM ('WALL_POSTER', 'GRAPHIC_TEE', 'BOTH'); EXCEPTION WHEN duplicate_object THEN NULL; END $$`,
  `DO $$ BEGIN CREATE TYPE "ProductFormat" AS ENUM ('WALL_POSTER', 'GRAPHIC_TEE'); EXCEPTION WHEN duplicate_object THEN NULL; END $$`,
  `DO $$ BEGIN CREATE TYPE "OrderChannel" AS ENUM ('WHATSAPP_MANUAL', 'ONLINE_RAZORPAY'); EXCEPTION WHEN duplicate_object THEN NULL; END $$`,
  `DO $$ BEGIN ALTER TYPE "OrderChannel" ADD VALUE IF NOT EXISTS 'DIRECT_UPI'; EXCEPTION WHEN duplicate_object THEN NULL; END $$`,
  `DO $$ BEGIN CREATE TYPE "OrderStatus" AS ENUM ('PENDING', 'PAID', 'PRINTING', 'PACKED', 'SHIPPED', 'DELIVERED', 'CANCELLED'); EXCEPTION WHEN duplicate_object THEN NULL; END $$`,
];

const tableStatements = [
  `CREATE TABLE IF NOT EXISTS "User" (
    "id" text PRIMARY KEY,
    "name" text,
    "email" text UNIQUE,
    "phone" text UNIQUE,
    "role" "UserRole" NOT NULL DEFAULT 'CUSTOMER',
    "createdAt" timestamptz NOT NULL DEFAULT now()
  )`,
  `CREATE TABLE IF NOT EXISTS "Product" (
    "id" text PRIMARY KEY,
    "skuCode" text NOT NULL UNIQUE,
    "slug" text NOT NULL UNIQUE,
    "title" text NOT NULL,
    "description" text NOT NULL,
    "productType" "ProductType" NOT NULL,
    "tags" text[] NOT NULL DEFAULT '{}',
    "imageUrl" text NOT NULL,
    "printMasterKey" text,
    "aspectRatio" double precision NOT NULL DEFAULT 0.75,
    "pinterestPinId" text UNIQUE,
    "isActive" boolean NOT NULL DEFAULT true,
    "isFeatured" boolean NOT NULL DEFAULT false,
    "createdAt" timestamptz NOT NULL DEFAULT now(),
    "updatedAt" timestamptz NOT NULL DEFAULT now()
  )`,
  `CREATE TABLE IF NOT EXISTS "ProductVariant" (
    "id" text PRIMARY KEY,
    "productId" text NOT NULL REFERENCES "Product"("id") ON DELETE CASCADE,
    "variantSku" text NOT NULL UNIQUE,
    "label" text NOT NULL,
    "size" text NOT NULL,
    "colorName" text,
    "colorHex" text,
    "format" "ProductFormat",
    "finishType" text NOT NULL,
    "pricePaise" integer NOT NULL,
    "stockQty" integer NOT NULL DEFAULT 100,
    "isAvailable" boolean NOT NULL DEFAULT true
  )`,
  `CREATE TABLE IF NOT EXISTS "Order" (
    "id" text PRIMARY KEY,
    "orderNumber" text NOT NULL UNIQUE,
    "userId" text REFERENCES "User"("id") ON DELETE SET NULL,
    "customerName" text NOT NULL,
    "customerPhone" text NOT NULL,
    "shippingAddress" jsonb NOT NULL,
    "channel" "OrderChannel" NOT NULL,
    "status" "OrderStatus" NOT NULL DEFAULT 'PENDING',
    "subtotalPaise" integer NOT NULL,
    "shippingPaise" integer NOT NULL,
    "totalPaise" integer NOT NULL,
    "razorpayOrderId" text UNIQUE,
    "razorpayPaymentId" text,
    "paymentStatus" text NOT NULL DEFAULT 'PENDING_PAYMENT',
    "paymentReference" text,
    "paymentConfirmationTokenHash" text,
    "paymentVerifiedAt" timestamptz,
    "awbTrackingCode" text,
    "courierName" text,
    "createdAt" timestamptz NOT NULL DEFAULT now(),
    "updatedAt" timestamptz NOT NULL DEFAULT now()
  )`,
  `CREATE TABLE IF NOT EXISTS "OrderItem" (
    "id" text PRIMARY KEY,
    "orderId" text NOT NULL REFERENCES "Order"("id") ON DELETE CASCADE,
    "productId" text REFERENCES "Product"("id") ON DELETE SET NULL,
    "variantId" text REFERENCES "ProductVariant"("id") ON DELETE SET NULL,
    "titleSnapshot" text NOT NULL,
    "specSnapshot" text NOT NULL,
    "unitPricePaise" integer NOT NULL,
    "quantity" integer NOT NULL,
    "lineTotalPaise" integer NOT NULL
  )`,
  `CREATE TABLE IF NOT EXISTS "StoreSettings" (
    "id" integer PRIMARY KEY DEFAULT 1,
    "whatsappNumber" text NOT NULL DEFAULT '919876543210',
    "instagramHandle" text NOT NULL DEFAULT 'surajit_unfiltered',
    "instagramAvatarUrl" text,
    "freeShippingThreshold" integer NOT NULL DEFAULT 49900,
    "flatShippingFee" integer NOT NULL DEFAULT 5900,
    "updatedAt" timestamptz NOT NULL DEFAULT now()
  )`,
  `ALTER TABLE "Order" ADD COLUMN IF NOT EXISTS "paymentStatus" text NOT NULL DEFAULT 'PENDING_PAYMENT'`,
  `ALTER TABLE "Order" ADD COLUMN IF NOT EXISTS "paymentReference" text`,
  `ALTER TABLE "Order" ADD COLUMN IF NOT EXISTS "paymentConfirmationTokenHash" text`,
  `ALTER TABLE "Order" ADD COLUMN IF NOT EXISTS "paymentVerifiedAt" timestamptz`,
  `DO $$ BEGIN ALTER TABLE "Order" ADD CONSTRAINT "Order_paymentStatus_check" CHECK ("paymentStatus" IN ('PENDING_PAYMENT', 'AWAITING_VERIFICATION', 'VERIFIED', 'REJECTED')); EXCEPTION WHEN duplicate_object THEN NULL; END $$`,
  `CREATE UNIQUE INDEX IF NOT EXISTS "Order_paymentReference_key" ON "Order" ("paymentReference") WHERE "paymentReference" IS NOT NULL`,
  `CREATE INDEX IF NOT EXISTS "Product_productType_isActive_idx" ON "Product" ("productType", "isActive")`,
  `CREATE INDEX IF NOT EXISTS "ProductVariant_productId_idx" ON "ProductVariant" ("productId")`,
  `CREATE INDEX IF NOT EXISTS "Order_orderNumber_customerPhone_idx" ON "Order" ("orderNumber", "customerPhone")`,
  `CREATE INDEX IF NOT EXISTS "Order_status_createdAt_idx" ON "Order" ("status", "createdAt")`,
  `CREATE SEQUENCE IF NOT EXISTS "Order_number_seq" START WITH 1`,
];

async function main() {
  for (const statement of [...enumStatements, ...tableStatements]) {
    await sql.query(statement);
  }
  console.log(`Applied ${enumStatements.length + tableStatements.length} Neon schema statements.`);
}

main().catch((error: unknown) => {
  console.error("Neon schema setup failed", error);
  process.exitCode = 1;
});
