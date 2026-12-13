"use client";

import Image from "next/image";
import { ShoppingBag } from "lucide-react";
import type { CatalogProduct } from "@/lib/catalog";
import { formatInr } from "@/lib/pricing";

export default function PinCard({ product, onOpen }: { product: CatalogProduct; onOpen: (product: CatalogProduct) => void }) {
  const price = Math.min(...product.variants.map((variant) => variant.pricePaise));
  return (
    <article className="group overflow-hidden rounded-[22px] border border-black/[.06] bg-white p-2.5 shadow-[0_6px_24px_rgba(17,17,17,.045)] transition duration-300 hover:-translate-y-1 hover:shadow-[0_18px_42px_rgba(17,17,17,.12)] sm:rounded-[26px] sm:p-3">
      <button onClick={() => onOpen(product)} className="w-full text-left focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#E60023]">
        <div className="relative aspect-[4/5] overflow-hidden rounded-[16px] bg-[#f3f1ed] sm:rounded-[19px]">
          <Image src={product.imageUrl} alt={product.title} fill unoptimized sizes="(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 25vw" className="object-cover transition-transform duration-700 group-hover:scale-[1.045]" />
          <span className="absolute left-2.5 top-2.5 rounded-full bg-white/90 px-2.5 py-1.5 text-[9px] font-bold uppercase tracking-wide text-[#111111] shadow-sm backdrop-blur sm:left-3 sm:top-3 sm:text-[10px]">
            {product.productType === "WALL_POSTER" ? "A4 wall poster" : product.productType === "GRAPHIC_TEE" ? "240 GSM oversized" : "Poster or tee"}
          </span>
          <span className="absolute bottom-2.5 right-2.5 grid h-9 w-9 translate-y-0 place-items-center rounded-full bg-[#E60023] text-white opacity-100 shadow-lg transition duration-300 sm:translate-y-2 sm:opacity-0 sm:group-hover:translate-y-0 sm:group-hover:opacity-100">
            <ShoppingBag className="h-4 w-4" />
          </span>
        </div>
        <div className="flex items-start justify-between gap-2 px-1 pb-1 pt-3">
          <span className="min-w-0">
            <h2 className="truncate text-[13px] font-extrabold tracking-[-.025em] sm:text-[15px]">{product.title}</h2>
            <p className="mt-1 text-[10px] text-zinc-500 sm:text-xs">{product.productType === "WALL_POSTER" ? "Glossy or framed · A4" : product.productType === "GRAPHIC_TEE" ? "S–XXL · 3 colourways" : "Choose A4 poster or tee"}</p>
          </span>
          <span className="shrink-0 text-right">
            <b className="block font-mono text-[11px] sm:text-xs">{formatInr(price)}</b>
            <small className="text-[9px] text-zinc-400">starting at</small>
          </span>
        </div>
      </button>
    </article>
  );
}
