import type { Metadata } from "next";
import { ArrowUpRight, Sparkles } from "lucide-react";
import Link from "next/link";
import StickyNavbar from "@/components/navbar/StickyNavbar";
import SiteFooter from "@/components/footer/SiteFooter";

export const metadata: Metadata = {
  title: "About designsbySURO",
  description: "The story and point of view behind designsbySURO.",
};

export default function AboutPage() {
  return (
    <>
      <StickyNavbar />
      <main className="bg-[#f8f7f5] px-4 py-10 sm:px-6 sm:py-16">
        <div className="mx-auto max-w-[1100px]">
          <div className="overflow-hidden rounded-[30px] bg-[#111111] px-6 py-12 text-white sm:px-12 sm:py-20">
            <p className="mb-5 inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/[.06] px-3 py-2 font-mono text-[10px] font-bold uppercase tracking-widest text-white/65"><Sparkles className="h-3.5 w-3.5 text-[#ff435b]" /> THE STORY</p>
            <h1 className="max-w-4xl text-5xl font-black leading-[.94] tracking-[-.07em] sm:text-7xl">A little more <span className="text-[#ff435b]">you</span> in your space.</h1>
            <p className="mt-7 max-w-2xl text-sm leading-7 text-white/65 sm:text-base">designsbySURO is a design-led corner for people who like their walls and wardrobes to say something. We bring together high-contrast visual ideas, automotive-inspired A4 posters and oversized graphic tees — with the art always doing the talking.</p>
          </div>
          <div className="grid gap-4 py-8 sm:grid-cols-2 sm:py-12">
            <article className="rounded-[24px] border border-black/[.06] bg-white p-6 sm:p-8">
              <p className="font-mono text-[10px] font-bold uppercase tracking-widest text-[#E60023]">WHAT WE MAKE</p>
              <h2 className="mt-4 text-2xl font-black tracking-[-.05em]">Two formats. One point of view.</h2>
              <p className="mt-3 text-sm leading-6 text-zinc-500">A4 wall posters in glossy or framed finishes, plus graphic art on 240 GSM oversized drop-shoulder tees. Clear options, no format confusion.</p>
            </article>
            <article className="rounded-[24px] border border-black/[.06] bg-white p-6 sm:p-8">
              <p className="font-mono text-[10px] font-bold uppercase tracking-widest text-[#E60023]">WHERE TO FIND US</p>
              <h2 className="mt-4 text-2xl font-black tracking-[-.05em]">Follow the inspiration.</h2>
              <div className="mt-4 flex flex-wrap gap-3">
                <a href="https://www.pinterest.com/surajit_unfiltered/" target="_blank" rel="noreferrer" className="inline-flex items-center gap-2 rounded-full bg-[#f3f2f0] px-4 py-2.5 text-xs font-bold hover:bg-[#e9e7e4]">Pinterest <ArrowUpRight className="h-3.5 w-3.5" /></a>
                <a href="https://instagram.com/surajit_unfiltered" target="_blank" rel="noreferrer" className="inline-flex items-center gap-2 rounded-full bg-[#f3f2f0] px-4 py-2.5 text-xs font-bold hover:bg-[#e9e7e4]">Instagram <ArrowUpRight className="h-3.5 w-3.5" /></a>
              </div>
            </article>
          </div>
          <Link href="/#the-feed" className="inline-flex h-12 items-center rounded-full bg-[#E60023] px-6 text-sm font-bold text-white transition hover:bg-[#AD081B]">Explore the collection <span className="ml-2">↗</span></Link>
        </div>
      </main>
      <SiteFooter />
    </>
  );
}
