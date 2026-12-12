import { prisma } from "@/lib/prisma";

export default async function AdminOverview() {
  let revenue = 0;
  let paidOrders = 0;
  let productCount = 0;
  try {
    const [orderCount, products] = await Promise.all([
      prisma.order.aggregate({ _sum: { totalPaise: true }, where: { status: "PAID" } }),
      prisma.product.count(),
    ]);
    revenue = orderCount._sum.totalPaise ?? 0;
    paidOrders = await prisma.order.count({ where: { status: "PAID" } });
    productCount = products;
  } catch {}
  return (
    <div><h1 className="font-[var(--font-space-grotesk)] text-3xl font-bold">Analytics</h1><div className="mt-8 grid gap-4 md:grid-cols-3">{[
      ["Revenue", `₹${(revenue / 100).toFixed(0)}`],
      ["Paid Orders", String(paidOrders)],
      ["Products", String(productCount)],
    ].map(([label, value]) => <div key={label} className="rounded-2xl bg-white p-6"><p className="text-sm text-zinc-500">{label}</p><strong className="mt-2 block font-mono text-2xl">{value}</strong></div>)}</div></div>
  );
}
