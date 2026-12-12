"use client";

import { useEffect, useMemo, useState } from "react";
import type { CatalogProduct } from "@/lib/catalog";
import PinCard from "./PinCard";
import ProductCustomizerModal from "../modal/ProductCustomizerModal";
import LiveCatalogCount from "./LiveCatalogCount";

export default function MasonryFeed({ products, initialFilter = "All", realtimeUrl }: { products: CatalogProduct[]; initialFilter?: string; realtimeUrl?: string }) {
  const [filter, setFilter] = useState(initialFilter);
  const [query, setQuery] = useState("");
  const [selected, setSelected] = useState<CatalogProduct | null>(null);

  useEffect(() => {
    const handler = (event: Event) => setQuery((event as CustomEvent<string>).detail);
    window.addEventListener("catalog-search", handler);
    return () => window.removeEventListener("catalog-search", handler);
  }, []);

  const visible = useMemo(() => products.filter((product) => {
    const matchesFilter = filter === "All"
      || (filter === "Wall Posters (A4)" && (product.productType === "WALL_POSTER" || product.productType === "BOTH"))
      || (filter === "Graphic Art (T-Shirts)" && (product.productType === "GRAPHIC_TEE" || product.productType === "BOTH"));
    const matchesQuery = !query || `${product.title} ${product.tags.join(" ")}`.toLowerCase().includes(query.toLowerCase());
    return matchesFilter && matchesQuery;
  }), [filter, query, products]);

  return (
    <section id="the-feed" className="scroll-mt-32 border-y border-black/[.05] bg-[#f8f7f5] px-4 py-14 sm:px-6 sm:py-20">
      <div className="mx-auto max-w-[1320px]">
        <div className="mb-8 flex flex-col justify-between gap-5 sm:mb-10 sm:flex-row sm:items-end">
          <div>
            <p className="mb-3 font-mono text-[10px] font-bold uppercase tracking-[.2em] text-[#E60023]">THE GOOD STUFF</p>
            <h2 className="text-4xl font-black tracking-[-.065em] sm:text-6xl">Pick your <span className="text-zinc-400">favourite.</span></h2>
            <p className="mt-3 text-sm text-zinc-500 sm:text-base">Art for your space. Graphics for your rotation.</p>
          </div>
          <div className="font-mono text-[10px] font-bold uppercase tracking-widest text-zinc-400">
            {realtimeUrl ? <LiveCatalogCount url={realtimeUrl} initialCount={products.length} /> : `${visible.length} designs · made to be seen`}
          </div>
        </div>
        <div className="mb-7 flex gap-2 overflow-x-auto pb-1">
          {["All", "Wall Posters (A4)", "Graphic Art (T-Shirts)"].map((label) => (
            <button key={label} onClick={() => setFilter(label)} className={`shrink-0 rounded-full border px-4 py-2.5 text-[11px] font-bold transition sm:px-5 sm:text-xs ${filter === label ? "border-[#111111] bg-[#111111] text-white shadow-sm" : "border-black/[.08] bg-white text-zinc-600 hover:border-black/25 hover:text-black"}`}>{label}</button>
          ))}
        </div>
        {visible.length ? (
          <div className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-3 xl:grid-cols-4">{visible.map((product) => <PinCard key={product.id} product={product} onOpen={setSelected} />)}</div>
        ) : (
          <div className="rounded-3xl border border-dashed border-black/15 bg-white px-6 py-16 text-center">
            <p className="text-sm font-bold">{products.length ? "No designs match your search." : "No Pinterest-linked shop items are available yet."}</p>
            {products.length ? (
              <button onClick={() => { setQuery(""); setFilter("All"); }} className="mt-3 text-xs font-bold text-[#E60023] underline underline-offset-4">Clear filters</button>
            ) : (
              <a href="#original-pins" className="mt-3 inline-block text-xs font-bold text-[#E60023] underline underline-offset-4">Browse original Pins</a>
            )}
          </div>
        )}
      </div>
      {selected && <ProductCustomizerModal key={selected.id} product={selected} onClose={() => setSelected(null)} />}
    </section>
  );
}
