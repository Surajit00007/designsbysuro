"use client";

import { useState } from "react";

export default function AdminProductsPage() {
  const [message, setMessage] = useState("");
  async function createProduct(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    const response = await fetch("/api/v1/admin/products", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        skuCode: form.get("skuCode"),
        title: form.get("title"),
        description: form.get("description"),
        productType: form.get("productType"),
        imageUrl: form.get("imageUrl"),
        pinterestPinId: String(form.get("pinterestPinId") ?? "").trim() || undefined,
        isActive: true,
      }),
    });
    setMessage(response.ok ? "Product created and variants generated." : "Unable to create product.");
  }
  return (
    <div>
      <h1 className="font-[var(--font-space-grotesk)] text-3xl font-bold">Products</h1>
      <form onSubmit={createProduct} className="mt-8 max-w-xl space-y-3 rounded-2xl bg-white p-6">
        <input name="skuCode" required placeholder="SKU (SU-15)" className="h-11 w-full rounded-lg border px-3" />
        <input name="title" required placeholder="Title" className="h-11 w-full rounded-lg border px-3" />
        <textarea name="description" required placeholder="Description" className="min-h-24 w-full rounded-lg border px-3 py-2" />
        <input name="imageUrl" required type="url" placeholder="https://cdn..." className="h-11 w-full rounded-lg border px-3" />
        <input name="pinterestPinId" inputMode="numeric" placeholder="Pinterest Pin ID (optional)" className="h-11 w-full rounded-lg border px-3" />
        <select name="productType" className="h-11 w-full rounded-lg border px-3"><option value="WALL_POSTER">Wall Poster</option><option value="GRAPHIC_TEE">Graphic Tee</option><option value="BOTH">Poster or tee</option></select>
        <button className="h-11 w-full rounded-full bg-[#111111] text-sm font-bold text-white">Create product</button>
      </form>
      {message && <p className="mt-4 text-sm">{message}</p>}
    </div>
  );
}
