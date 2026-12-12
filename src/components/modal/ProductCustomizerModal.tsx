"use client";

import Image from "next/image";
import { ShoppingBag, X } from "lucide-react";
import { useState } from "react";
import { getProductFormats, getVariantFormat, type CatalogProduct, type ProductFormat } from "@/lib/catalog";
import { formatInr } from "@/lib/pricing";

export default function ProductCustomizerModal({ product, onClose }: { product: CatalogProduct; onClose: () => void }) {
  const [selectedVariantId, setSelectedVariantId] = useState(product.variants[0].id);
  const [quantity, setQuantity] = useState(1);
  const formats = getProductFormats(product);
  const selectedVariant = product.variants.find((option) => option.id === selectedVariantId) ?? product.variants[0];
  const selectedFormat = getVariantFormat(selectedVariant.format, product.productType) ?? "WALL_POSTER";
  const formatVariants = product.variants.filter((option) => getVariantFormat(option.format, product.productType) === selectedFormat);
  const variant = formatVariants.find((option) => option.id === selectedVariantId) ?? formatVariants[0];

  const chooseFormat = (format: ProductFormat) => {
    const firstOption = product.variants.find((option) => getVariantFormat(option.format, product.productType) === format);
    if (firstOption) setSelectedVariantId(firstOption.id);
  };

  const addToCart = () => {
    const cart = JSON.parse(localStorage.getItem("dbs-cart") ?? "[]") as Array<{ variantId: string; title: string; spec: string; quantity: number; pricePaise: number }>;
    const spec = selectedFormat === "WALL_POSTER"
      ? `Wall Poster • A4 • ${variant.label}`
      : `Graphic Tee • ${variant.size} • ${variant.colorName}`;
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
            {formats.length > 1 && (
              <div className="mt-6">
                <p className="mb-2 text-xs font-bold uppercase">Choose format</p>
                <div className="grid grid-cols-2 gap-2">
                  {formats.map((format) => (
                    <button key={format} onClick={() => chooseFormat(format)} className={`rounded-xl border px-3 py-3 text-sm font-bold ${selectedFormat === format ? "border-[#111111] bg-[#111111] text-white" : "border-zinc-200"}`}>
                      {format === "WALL_POSTER" ? "A4 Poster" : "T-shirt"}
                    </button>
                  ))}
                </div>
              </div>
            )}
            {selectedFormat === "WALL_POSTER" ? (
              <div className="mt-6"><p className="mb-2 text-xs font-bold uppercase">A4 finish</p><div className="grid gap-2">{formatVariants.map((option) => <button key={option.id} onClick={() => setSelectedVariantId(option.id)} className={`rounded-xl border p-3 text-left ${variant.id === option.id ? "border-[#111111] ring-1 ring-[#111111]" : "border-zinc-200"}`}><span className="block text-sm font-semibold">{option.label}</span><span className="font-mono text-sm">{formatInr(option.pricePaise)}</span></button>)}</div></div>
            ) : (
              <><div className="mt-6"><p className="mb-2 text-xs font-bold uppercase">Size</p><div className="flex flex-wrap gap-2">{["S", "M", "L", "XL", "XXL"].filter((size) => formatVariants.some((option) => option.size === size)).map((size) => <button key={size} onClick={() => { const next = formatVariants.find((option) => option.size === size && option.colorName === variant.colorName) ?? formatVariants.find((option) => option.size === size); if (next) setSelectedVariantId(next.id); }} className={`h-10 w-12 rounded-full border text-sm font-bold ${variant.size === size ? "bg-[#111111] text-white" : "border-zinc-200"}`}>{size}</button>)}</div></div><div className="mt-5"><p className="mb-2 text-xs font-bold uppercase">Color</p><div className="flex gap-3">{Array.from(new Map(formatVariants.filter((option) => option.colorName && option.colorHex).map((option) => [option.colorName!, option.colorHex!])).entries()).map(([name, hex]) => <button key={name} title={name} onClick={() => { const next = formatVariants.find((option) => option.size === variant.size && option.colorName === name); if (next) setSelectedVariantId(next.id); }} className={`h-10 w-10 rounded-full border ${variant.colorName === name ? "ring-2 ring-[#111111] ring-offset-2" : "border-zinc-300"}`} style={{ backgroundColor: hex }} />)}</div></div></>
            )}
            <div className="mt-6 flex items-center gap-3"><select value={quantity} onChange={(event) => setQuantity(Number(event.target.value))} className="h-12 rounded-xl border border-zinc-200 px-3">{[1,2,3,4,5].map((value) => <option key={value} value={value}>{value}</option>)}</select><button onClick={addToCart} className="inline-flex h-12 flex-1 items-center justify-center gap-2 rounded-full bg-[#E60023] px-5 text-sm font-bold text-white hover:bg-[#AD081B]"><ShoppingBag className="h-4 w-4" />Add to bag · {formatInr(variant.pricePaise * quantity)}</button></div>
          </div>
        </div>
      </div>
    </div>
  );
}
