import { query } from "@/lib/db";
import { formatInr } from "@/lib/pricing";

export default async function AdminOverview() {
  let revenue = 0;
  let paidOrders = 0;
  let productCount = 0;
  try {
    const [stats] = await query<{ revenue: number; paidOrders: number; productCount: number }>(
      `SELECT
        COALESCE((SELECT SUM("totalPaise") FROM "Order" WHERE "status" = 'PAID'), 0)::int AS "revenue",
        (SELECT COUNT(*) FROM "Order" WHERE "status" = 'PAID')::int AS "paidOrders",
        (SELECT COUNT(*) FROM "Product")::int AS "productCount"`,
    );
    revenue = stats.revenue;
    paidOrders = stats.paidOrders;
    productCount = stats.productCount;
  } catch (error) {
    console.error("Unable to load Neon admin analytics", error);
  }
  return (
    <div><h1 className="font-[var(--font-space-grotesk)] text-3xl font-bold">Analytics</h1><div className="mt-8 grid gap-4 md:grid-cols-3">{[
      ["Revenue", formatInr(revenue)],
      ["Paid Orders", String(paidOrders)],
      ["Products", String(productCount)],
    ].map(([label, value]) => <div key={label} className="rounded-2xl bg-white p-6"><p className="text-sm text-zinc-500">{label}</p><strong className="mt-2 block font-mono text-2xl">{value}</strong></div>)}</div></div>
  );
}
