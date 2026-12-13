"use client";

import { ArrowUpRight, Camera, Search, ShoppingBag } from "lucide-react";
import { useEffect, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { formatInr } from "@/lib/pricing";

type CartLine = { quantity: number; pricePaise: number };

export default function StickyNavbar() {
  const [count, setCount] = useState(0);
  const [subtotal, setSubtotal] = useState(0);

  useEffect(() => {
    const update = () => {
      const lines = JSON.parse(localStorage.getItem("dbs-cart") ?? "[]") as CartLine[];
      setCount(lines.reduce((sum, line) => sum + line.quantity, 0));
      setSubtotal(lines.reduce((sum, line) => sum + line.quantity * line.pricePaise, 0));
    };
    update();
    window.addEventListener("cart-updated", update);
    window.addEventListener("storage", update);
    return () => {
      window.removeEventListener("cart-updated", update);
      window.removeEventListener("storage", update);
    };
  }, []);

  return (
    <header className="sticky top-0 z-40 px-3 pt-3 sm:px-6">
      <div className="glass-nav mx-auto max-w-[1440px] rounded-2xl border border-white/70 bg-white/80 shadow-[0_10px_40px_rgba(17,17,17,.08)] backdrop-blur-xl backdrop-saturate-150">
        <div className="flex h-[66px] items-center gap-3 px-3 sm:px-5">
          <Link href="/" className="flex shrink-0 items-center gap-2.5" aria-label="designsbySURO home">
            <Image src="/designsbysuro-wordmark-transparent.png" alt="designsbySURO" width={175} height={25} priority className="h-auto w-[132px] sm:w-[158px]" />
          </Link>
          <nav aria-label="Primary navigation" className="mx-auto hidden items-center gap-1 rounded-full bg-black/[.045] p-1 lg:flex">
            {[
              ["Shop", "/#the-feed"],
              ["How to order", "/#how-to-order"],
              ["About us", "/about"],
              ["Terms & Conditions", "/terms"],
            ].map(([label, href], index) => (
              <Link key={label} href={href} className={`whitespace-nowrap rounded-full px-4 py-2 text-[12px] font-bold transition-colors hover:bg-white ${index === 0 ? "bg-white shadow-sm" : "text-zinc-600"}`}>{label}</Link>
            ))}
          </nav>
          <label className="relative hidden min-w-32 max-w-[260px] flex-1 md:block">
            <Search className="absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-zinc-400" />
            <input id="catalog-search" onInput={(event) => window.dispatchEvent(new CustomEvent("catalog-search", { detail: event.currentTarget.value }))} placeholder="Find your next favourite" className="h-10 w-full rounded-full border border-black/[.06] bg-white/70 pl-10 pr-4 text-xs outline-none transition focus:border-black/20 focus:bg-white focus:ring-4 focus:ring-black/[.04]" />
          </label>
          <div className="ml-auto flex shrink-0 items-center gap-2 lg:ml-0">
            <a href="https://instagram.com/surajit_unfiltered" target="_blank" rel="noreferrer" aria-label="Instagram @surajit_unfiltered" className="hidden h-10 items-center gap-2 rounded-full border border-black/[.07] bg-white/60 px-3 text-[11px] font-semibold transition hover:bg-white xl:flex"><Camera className="h-4 w-4 text-[#E60023]" /><span className="font-mono">@surajit_unfiltered</span><ArrowUpRight className="h-3 w-3 text-zinc-400" /></a>
            <button onClick={() => window.dispatchEvent(new CustomEvent("open-cart"))} className="flex h-10 items-center gap-2 rounded-full bg-[#111111] px-3.5 text-xs font-bold text-white transition hover:bg-[#E60023] sm:px-4">
              <ShoppingBag className="h-4 w-4" /><span>Bag</span><span className="grid min-h-5 min-w-5 place-items-center rounded-full bg-[#E60023] px-1.5 font-mono text-[10px] text-white">{count}</span><span className="hidden font-mono text-[11px] text-white/75 sm:inline">{formatInr(subtotal)}</span>
            </button>
          </div>
        </div>
        <nav aria-label="Mobile navigation" className="flex items-center gap-1 overflow-x-auto border-t border-black/[.05] px-3 py-2 lg:hidden">
          {[["Shop", "/#the-feed"], ["How to order", "/#how-to-order"], ["About us", "/about"], ["Terms & Conditions", "/terms"]].map(([label, href]) => (
            <Link key={label} href={href} className="shrink-0 rounded-full px-3 py-1.5 text-[11px] font-bold text-zinc-600 hover:bg-black/[.05]">{label}</Link>
          ))}
        </nav>
        <label className="relative block px-3 pb-3 md:hidden">
          <Search className="absolute left-6 top-5 h-4 w-4 -translate-y-1/2 text-zinc-400" />
          <input onInput={(event) => window.dispatchEvent(new CustomEvent("catalog-search", { detail: event.currentTarget.value }))} placeholder="Find your next favourite" className="h-10 w-full rounded-full border border-black/[.06] bg-white/70 pl-10 pr-4 text-xs outline-none transition focus:border-black/20 focus:bg-white focus:ring-4 focus:ring-black/[.04]" />
        </label>
      </div>
    </header>
  );
}
