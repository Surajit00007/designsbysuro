"use client";

import { useState } from "react";
import StickyNavbar from "@/components/navbar/StickyNavbar";
import SiteFooter from "@/components/footer/SiteFooter";

export default function TrackPage() {
  const [orderNumber, setOrderNumber] = useState("");
  const [phone, setPhone] = useState("");
  const [result, setResult] = useState<{ status?: string; awbTrackingCode?: string | null; courierName?: string | null } | null>(null);
  const [error, setError] = useState("");

  async function submit(event: React.FormEvent) {
    event.preventDefault();
    setError("");
    setResult(null);
    const response = await fetch(`/api/v1/orders/track?orderNumber=${encodeURIComponent(orderNumber)}&phone=${encodeURIComponent(phone)}`);
    const data = await response.json();
    if (!response.ok) setError(data.error ?? "Order not found");
    else setResult(data);
  }

  return (
    <>
      <StickyNavbar />
      <main className="mx-auto min-h-[70vh] max-w-md px-6 py-16">
        <h1 className="font-[var(--font-space-grotesk)] text-3xl font-bold">Track your order</h1>
        <form onSubmit={submit} className="mt-8 space-y-4">
          <input required value={orderNumber} onChange={(event) => setOrderNumber(event.target.value)} placeholder="Order number" className="h-12 w-full rounded-xl border border-zinc-200 px-4" />
          <input required value={phone} onChange={(event) => setPhone(event.target.value)} placeholder="Phone number" className="h-12 w-full rounded-xl border border-zinc-200 px-4" />
          <button className="h-12 w-full rounded-full bg-[#111111] text-sm font-bold text-white">Track order</button>
        </form>
        {error && <p className="mt-5 text-sm text-[#E60023]">{error}</p>}
        {result && <div className="mt-6 rounded-2xl bg-[#F7F7F7] p-5"><p className="font-mono text-xs text-zinc-500">Status</p><strong>{result.status}</strong>{result.courierName && <p className="mt-3 text-sm">{result.courierName} · {result.awbTrackingCode}</p>}</div>}
      </main>
      <SiteFooter />
    </>
  );
}
