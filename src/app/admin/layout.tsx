import { redirect } from "next/navigation";
import { auth } from "@/lib/auth";
import Link from "next/link";

export const dynamic = "force-dynamic";

export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  const session = await auth();
  if (!session) redirect("/api/auth/signin");
  if (session.user?.role !== "ADMIN") redirect("/");
  return (
    <div className="min-h-screen bg-[#F7F7F7]">
      <aside className="fixed left-0 top-0 h-full w-60 bg-[#111111] p-6 text-white">
        <strong className="font-[var(--font-space-grotesk)]">designsbySURO</strong>
        <nav className="mt-10 flex flex-col gap-3 text-sm">
          <Link href="/admin">Overview</Link><Link href="/admin/products">Products</Link><Link href="/admin/orders">Orders</Link><Link href="/admin/settings">Settings</Link>
        </nav>
      </aside>
      <main className="ml-60 min-h-screen p-8">{children}</main>
    </div>
  );
}
