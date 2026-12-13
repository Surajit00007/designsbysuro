import { query, type OrderRow } from "@/lib/db";
import VerifyUpiPayment from "@/components/admin/VerifyUpiPayment";
import { formatInr } from "@/lib/pricing";

type AdminOrderItem = {
  titleSnapshot: string;
  specSnapshot: string;
  quantity: number;
  lineTotalPaise: number;
};
type AdminOrder = OrderRow & { items: AdminOrderItem[] };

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
    <div>
      <h1 className="font-[var(--font-space-grotesk)] text-3xl font-bold">Orders</h1>
      <div className="mt-8 space-y-3">
        {orders.map((order) => (
          <article key={order.id} className="rounded-2xl bg-white p-5">
            <div className="flex justify-between"><strong>{order.orderNumber}</strong><span className="font-mono text-sm">{formatInr(order.totalPaise)}</span></div>
            <p className="mt-2 text-sm text-zinc-500">{order.status} · {order.channel} · {order.customerName} · {order.customerPhone}</p>
            <p className="mt-2 text-xs font-semibold">Payment: {order.paymentStatus}</p>
            {order.paymentReference && <p className="mt-1 text-xs text-zinc-600">UPI reference: <code>{order.paymentReference}</code></p>}
            <p className="mt-2 text-xs text-zinc-600">Ship to: {JSON.stringify(order.shippingAddress)}</p>
            <ul className="mt-3 space-y-1 text-xs text-zinc-600">
              {order.items.map((item, index) => <li key={`${order.id}-${index}`}>{item.quantity} × {item.titleSnapshot} · {item.specSnapshot}</li>)}
            </ul>
            {order.paymentStatus === "AWAITING_VERIFICATION" && <VerifyUpiPayment orderId={order.id} />}
          </article>
        ))}
      </div>
    </div>
  );
}
