import { prisma } from "@/lib/prisma";

export default async function AdminOrdersPage() {
  let orders: Awaited<ReturnType<typeof prisma.order.findMany>> = [];
  try { orders = await prisma.order.findMany({ include: { items: true }, orderBy: { createdAt: "desc" }, take: 100 }); } catch {}
  return (
    <div><h1 className="font-[var(--font-space-grotesk)] text-3xl font-bold">Orders</h1><div className="mt-8 space-y-3">{orders.map((order) => <article key={order.id} className="rounded-2xl bg-white p-5"><div className="flex justify-between"><strong>{order.orderNumber}</strong><span className="font-mono text-sm">₹{(order.totalPaise / 100).toFixed(0)}</span></div><p className="mt-2 text-sm text-zinc-500">{order.status} · {order.channel} · {order.customerName}</p></article>)}</div></div>
  );
}
