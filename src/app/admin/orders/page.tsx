import { query, type OrderRow } from "@/lib/db";

type AdminOrder = OrderRow & { items: Array<Record<string, unknown>> };

export default async function AdminOrdersPage() {
  let orders: AdminOrder[] = [];
  try {
    orders = await query<AdminOrder>(
      `SELECT o.*,
        COALESCE(json_agg(i) FILTER (WHERE i."id" IS NOT NULL), '[]'::json) AS "items"
      FROM "Order" o
      LEFT JOIN "OrderItem" i ON i."orderId" = o."id"
      GROUP BY o."id"
      ORDER BY o."createdAt" DESC
      LIMIT 100`,
    );
  } catch (error) {
    console.error("Unable to load Neon orders", error);
  }
  return (
    <div><h1 className="font-[var(--font-space-grotesk)] text-3xl font-bold">Orders</h1><div className="mt-8 space-y-3">{orders.map((order) => <article key={order.id} className="rounded-2xl bg-white p-5"><div className="flex justify-between"><strong>{order.orderNumber}</strong><span className="font-mono text-sm">₹{(order.totalPaise / 100).toFixed(0)}</span></div><p className="mt-2 text-sm text-zinc-500">{order.status} · {order.channel} · {order.customerName}</p></article>)}</div></div>
  );
}
