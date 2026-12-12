import { NextResponse } from "next/server";
import { rawSql } from "@neon/realtime/server";
import { getNeonRealtime } from "@/lib/neon-realtime";

type CatalogCount = { id: number; designCount: number };

export async function GET() {
  const query = rawSql<CatalogCount>(
    'SELECT 1::int AS id, COUNT(*)::int AS "designCount" FROM "Product" WHERE "isActive" = TRUE AND "pinterestPinId" IS NOT NULL',
  );
  const sealedQuery = await getNeonRealtime().seal({ query });
  return NextResponse.json(sealedQuery);
}
