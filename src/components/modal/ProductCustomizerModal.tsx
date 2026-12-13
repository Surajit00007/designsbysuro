"use client";

import Image from "next/image";
import { ShoppingBag, X } from "lucide-react";
import { useEffect, useState } from "react";
import { getProductFormats, getVariantFormat, type CatalogProduct, type ProductFormat } from "@/lib/catalog";
import { formatInr } from "@/lib/pricing";
import { useBodyScrollLock } from "@/hooks/useBodyScrollLock";

export default function ProductCustomizerModal({ product, onClose }: { product: CatalogProduct; onClose: () => void }) {
  const [selectedVariantId, setSelectedVariantId] = useState(product.variants[0].id);
  const [quantity, setQuantity] = useState(1);
  useBodyScrollLock(true);

  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") onClose();
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [onClose]);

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
    <div className="product-modal-backdrop fixed inset-0 z-[60] flex items-end justify-center bg-black/55 p-0 sm:items-center sm:p-5" role="dialog" aria-modal="true" aria-labelledby="product-modal-title">
      <div className="product-modal-sheet flex max-h-[92dvh] w-full max-w-3xl flex-col overflow-hidden rounded-t-[26px] bg-white shadow-2xl sm:max-h-[min(88dvh,760px)] sm:rounded-[26px] md:grid md:grid-cols-[.9fr_1.1fr]">
        <div className="relative h-[clamp(130px,25svh,240px)] shrink-0 bg-[#F7F7F7] md:h-auto md:min-h-[560px]">
          <Image src={product.imageUrl} alt={product.title} fill unoptimized className="object-cover" />
          <span className="absolute left-4 top-4 rounded-full bg-white/90 px-3 py-1.5 font-mono text-[10px] font-bold uppercase tracking-wider text-zinc-700 shadow-sm backdrop-blur">{product.skuCode}</span>
          <button onClick={onClose} aria-label="Close product options" className="absolute right-3 top-3 grid h-11 w-11 place-items-center rounded-full bg-white/95 text-zinc-800 shadow-md transition hover:bg-white active:scale-95">
            <X className="h-5 w-5" />
          </button>
        </div>
        <div className="flex min-h-0 flex-1 flex-col">
          <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain px-5 pb-5 pt-4 sm:px-7 md:py-7">
            <h2 id="product-modal-title" className="font-[var(--font-space-grotesk)] text-2xl font-bold tracking-tight">{product.title}</h2>
            <p className="mt-2 text-sm leading-6 text-zinc-600">{product.description}</p>
            {formats.length > 1 && (
              <div className="mt-5">
                <p className="mb-2.5 text-xs font-bold uppercase tracking-wide text-zinc-500">Choose format</p>
                <div className="grid grid-cols-2 gap-2">
                  {formats.map((format) => (
                    <button key={format} aria-pressed={selectedFormat === format} onClick={() => chooseFormat(format)} className={`min-h-12 rounded-xl border px-3 py-3 text-sm font-bold transition active:scale-[.98] ${selectedFormat === format ? "border-[#E60023] bg-[#fff3f4] text-[#111111] shadow-sm" : "border-zinc-200 hover:border-zinc-400"}`}>
                      {format === "WALL_POSTER" ? "A4 Poster" : "T-shirt"}
                    </button>
                  ))}
                </div>
              </div>
            )}
            {selectedFormat === "WALL_POSTER" ? (
              <div className="mt-5">
                <p className="mb-2.5 text-xs font-bold uppercase tracking-wide text-zinc-500">A4 finish</p>
                <div className="grid gap-2">
                  {formatVariants.map((option) => (
                    <button
                      key={option.id}
                      aria-pressed={variant.id === option.id}
                      onClick={() => setSelectedVariantId(option.id)}
                      className={`min-h-14 rounded-xl border p-3 text-left transition active:scale-[.99] ${variant.id === option.id ? "border-[#E60023] bg-[#fff8f8] ring-1 ring-[#E60023]" : "border-zinc-200 hover:border-zinc-400"}`}
                    >
                      <span className="block text-sm font-semibold">{option.label}</span>
                      <span className="mt-0.5 block font-mono text-xs text-zinc-600">{formatInr(option.pricePaise)}</span>
                    </button>
                  ))}
                </div>
              </div>
            ) : (
              <div>
                <div className="mt-5">
                  <p className="mb-2.5 text-xs font-bold uppercase tracking-wide text-zinc-500">Size</p>
                  <div className="flex flex-wrap gap-2">
                    {["S", "M", "L", "XL", "XXL"]
                      .filter((size) => formatVariants.some((option) => option.size === size))
                      .map((size) => (
                        <button
                          key={size}
                          aria-pressed={variant.size === size}
                          onClick={() => {
                            const next = formatVariants.find((option) => option.size === size && option.colorName === variant.colorName)
                              ?? formatVariants.find((option) => option.size === size);
                            if (next) setSelectedVariantId(next.id);
                          }}
                          className={`h-11 min-w-11 rounded-full border px-3 text-sm font-bold transition active:scale-95 ${variant.size === size ? "border-[#111111] bg-[#111111] text-white" : "border-zinc-200 hover:border-zinc-500"}`}
                        >
                          {size}
                        </button>
                      ))}
                  </div>
                </div>
                <div className="mt-5">
                  <p className="mb-2.5 text-xs font-bold uppercase tracking-wide text-zinc-500">
                    Color <span className="normal-case font-medium text-zinc-400">· {variant.colorName}</span>
                  </p>
                  <div className="flex gap-3">
                    {Array.from(new Map(
                      formatVariants
                        .filter((option) => option.colorName && option.colorHex)
                        .map((option) => [option.colorName!, option.colorHex!]),
                    ).entries()).map(([name, hex]) => (
                      <button
                        key={name}
                        type="button"
                        aria-label={`${name} color`}
                        aria-pressed={variant.colorName === name}
                        onClick={() => {
                          const next = formatVariants.find((option) => option.size === variant.size && option.colorName === name);
                          if (next) setSelectedVariantId(next.id);
                        }}
                        className={`h-11 w-11 rounded-full border transition active:scale-95 ${variant.colorName === name ? "ring-2 ring-[#E60023] ring-offset-2" : "border-zinc-300"}`}
                        style={{ backgroundColor: hex }}
                      />
                    ))}
                  </div>
                </div>
              </div>
            )}
            </div>
            <div className="shrink-0 border-t border-zinc-100 bg-white px-4 py-3 pb-[calc(.75rem+env(safe-area-inset-bottom))] sm:px-7 md:py-4">
              <div className="flex items-center gap-3">
                <label className="sr-only" htmlFor="product-quantity">Quantity</label>
                <select id="product-quantity" value={quantity} onChange={(event) => setQuantity(Number(event.target.value))} className="h-12 min-w-16 rounded-xl border border-zinc-200 bg-white px-3 text-sm font-semibold focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#E60023]">{[1,2,3,4,5].map((value) => <option key={value} value={value}>{value}</option>)}</select>
                <button onClick={addToCart} className="inline-flex h-12 min-w-0 flex-1 items-center justify-center gap-2 rounded-full bg-[#E60023] px-4 text-sm font-bold text-white shadow-[0_6px_18px_rgba(230,0,35,.22)] transition hover:bg-[#AD081B] active:scale-[.98]">
                  <ShoppingBag className="h-4 w-4 shrink-0" /><span className="truncate">Add to bag · {formatInr(variant.pricePaise * quantity)}</span>
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
  );
}
