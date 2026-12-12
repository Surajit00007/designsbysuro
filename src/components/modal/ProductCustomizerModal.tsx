"use client";

import Image from "next/image";
import { X } from "lucide-react";
import { useState } from "react";
import type { CatalogProduct, CatalogVariant } from "@/lib/catalog";
import { formatInr } from "@/lib/pricing";

export default function ProductCustomizerModal({ product, onClose }: { product: CatalogProduct; onClose: () => void }) {
  const [variant, setVariant] = useState<CatalogVariant>(product.variants[0]);
  const [quantity, setQuantity] = useState(1);

  const addToCart = () => {
    const cart = JSON.parse(localStorage.getItem("dbs-cart") ?? "[]") as Array<{ variantId: string; title: string; spec: string; quantity: number; pricePaise: number }>;
    const spec = product.productType === "WALL_POSTER" ? `Wall Poster • A4 • ${variant.label}` : `Graphic Art • ${variant.size} • ${variant.colorName}`;
    const existing = cart.find((line) => line.variantId === variant.id);
    if (existing) existing.quantity = Math.min(existing.quantity + quantity, 50);
    else cart.push({ variantId: variant.id, title: product.title, spec, quantity, pricePaise: variant.pricePaise });
    localStorage.setItem("dbs-cart", JSON.stringify(cart));
    window.dispatchEvent(new CustomEvent("cart-updated"));
    window.dispatchEvent(new CustomEvent("cart-item-added", { detail: { title: product.title } }));
    onClose();
  };

  return (
    <div className="fixed inset-0 z-[60] flex items-end justify-center bg-black/50 p-0 sm:items-center sm:p-6" role="dialog" aria-modal="true">
      <div className="max-h-[92vh] w-full max-w-3xl overflow-y-auto rounded-t-[24px] bg-white sm:rounded-[24px]">
        <div className="grid md:grid-cols-2">
          <div className="relative min-h-[320px] bg-[#F7F7F7]"><Image src={product.imageUrl} alt={product.title} fill unoptimized className="object-cover" /><button onClick={onClose} aria-label="Close" className="absolute right-3 top-3 rounded-full bg-white p-2"><X className="h-5 w-5" /></button></div>
          <div className="p-6">
            <p className="font-mono text-xs text-zinc-500">{product.skuCode}</p><h2 className="mt-2 font-[var(--font-space-grotesk)] text-2xl font-bold">{product.title}</h2><p className="mt-3 text-sm text-zinc-600">{product.description}</p>
            {product.productType === "WALL_POSTER" ? (
              <div className="mt-6"><p className="mb-2 text-xs font-bold uppercase">A4 finish</p><div className="grid gap-2">{product.variants.map((option) => <button key={option.id} onClick={() => setVariant(option)} className={`rounded-xl border p-3 text-left ${variant.id === option.id ? "border-[#111111] ring-1 ring-[#111111]" : "border-zinc-200"}`}><span className="block text-sm font-semibold">{option.label}</span><span className="font-mono text-sm">{formatInr(option.pricePaise)}</span></button>)}</div></div>
            ) : (
              <><div className="mt-6"><p className="mb-2 text-xs font-bold uppercase">Size</p><div className="flex flex-wrap gap-2">{["S", "M", "L", "XL", "XXL"].map((size) => <button key={size} onClick={() => setVariant(product.variants.find((option) => option.size === size && option.colorName === (variant.colorName ?? "Jet Black")) ?? product.variants.find((option) => option.size === size)!)} className={`h-10 w-12 rounded-full border text-sm font-bold ${variant.size === size ? "bg-[#111111] text-white" : "border-zinc-200"}`}>{size}</button>)}</div></div><div className="mt-5"><p className="mb-2 text-xs font-bold uppercase">Color</p><div className="flex gap-3">{[{ name: "Jet Black", hex: "#111111" }, { name: "Off-White", hex: "#F4F4F0" }, { name: "Washed Charcoal", hex: "#3A3A3E" }].map((color) => <button key={color.name} title={color.name} onClick={() => setVariant(product.variants.find((option) => option.size === variant.size && option.colorName === color.name)!)} className={`h-10 w-10 rounded-full border ${variant.colorName === color.name ? "ring-2 ring-[#111111] ring-offset-2" : "border-zinc-300"}`} style={{ backgroundColor: color.hex }} />)}</div></div></>
            )}
            <div className="mt-6 flex items-center gap-3"><select value={quantity} onChange={(event) => setQuantity(Number(event.target.value))} className="h-12 rounded-xl border border-zinc-200 px-3">{[1,2,3,4,5].map((value) => <option key={value} value={value}>{value}</option>)}</select><button onClick={addToCart} className="h-12 flex-1 rounded-full bg-[#E60023] px-5 text-sm font-bold text-white hover:bg-[#AD081B]">Add · {formatInr(variant.pricePaise * quantity)}</button></div>
          </div>
        </div>
      </div>
    </div>
  );
}
