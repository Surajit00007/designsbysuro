import { ArrowDownRight, ArrowRight, Sparkles } from "lucide-react";
import Link from "next/link";

export default function EditorialBentoHero() {
  const benefits = ["High-contrast designs", "Original Pins by @surajit_unfiltered", "Raw concepts, made to stand out"];

  return (
    <section className="relative overflow-hidden px-3 pb-10 pt-5 sm:px-6 sm:pb-16 sm:pt-8">
      <div className="pointer-events-none absolute -right-36 -top-32 h-[440px] w-[440px] rounded-full bg-[#E60023]/[.07] blur-[110px]" />
      <div className="mx-auto grid max-w-[1320px] items-center gap-8 lg:min-h-[590px] lg:grid-cols-[.9fr_1.1fr] lg:gap-14">
        <div className="relative z-10 py-8 sm:py-12 lg:py-0">
          <div className="mb-6 inline-flex items-center gap-2 rounded-full border border-black/[.08] bg-white/80 px-3.5 py-2 text-[11px] font-bold text-zinc-600 shadow-sm">
            <Sparkles className="h-3.5 w-3.5 text-[#E60023]" /> GOOD TASTE, GREAT WALLS
          </div>
          <h1 className="max-w-[680px] text-[clamp(3.35rem,8vw,7.3rem)] font-bold leading-[.86] tracking-[-.075em]">
            NOT YOUR<br /><span className="font-geometric-italic text-[#E60023]">AVERAGE</span> <span>FEED.</span>
          </h1>
          <p className="mt-7 max-w-[490px] text-[15px] leading-7 text-zinc-600 sm:text-base">
            High-contrast art for your walls. Graphic energy for your everyday fits. Pick the one that feels like you.
          </p>
          <div className="mt-8 flex flex-wrap items-center gap-3">
            <Link href="#original-pins" className="inline-flex h-12 items-center gap-3 rounded-full bg-[#E60023] px-6 text-sm font-bold text-white shadow-[0_10px_24px_rgba(230,0,35,.2)] transition hover:-translate-y-0.5 hover:bg-[#AD081B]">
              Explore the collection <ArrowRight className="h-4 w-4" />
            </Link>
            <Link href="#how-to-order" className="inline-flex h-12 items-center gap-2 rounded-full border border-black/15 bg-white/70 px-5 text-sm font-bold transition hover:bg-white">
              How to order <ArrowDownRight className="h-4 w-4" />
            </Link>
          </div>
        </div>

        <div className="relative mx-auto grid h-[420px] w-full max-w-[680px] grid-cols-[1.05fr_.8fr] grid-rows-2 gap-3 sm:h-[520px] sm:gap-4">
          <div className="relative row-span-2 flex flex-col justify-between overflow-hidden rounded-[26px] bg-[#111111] p-6 text-white shadow-[0_24px_60px_rgba(17,17,17,.16)] sm:rounded-[34px] sm:p-9">
            <div className="pointer-events-none absolute -right-20 -top-16 h-64 w-64 rounded-full bg-[#E60023]/40 blur-[80px]" />
            <span className="relative w-fit rounded-full border border-white/15 bg-white/10 px-3 py-1.5 font-mono text-[10px] font-bold uppercase tracking-widest text-white/75">ORIGINAL ART · @surajit_unfiltered</span>
            <div className="relative">
              <p className="font-mono text-[10px] font-bold uppercase tracking-[.2em] text-[#ff435b]">MADE TO STAND OUT</p>
              <h2 className="mt-3 text-5xl font-black leading-[.9] tracking-[-.07em] sm:text-7xl">RAW<br /><span className="font-geometric-italic font-normal text-[#ff435b]">concepts.</span></h2>
              <p className="mt-5 max-w-xs text-xs leading-5 text-white/60 sm:text-sm">High-contrast ideas, created by designsbySURO.</p>
            </div>
          </div>
          <div className="flex flex-col justify-end rounded-[24px] bg-[#f0ede8] p-4 sm:rounded-[30px] sm:p-6">
            <span className="font-mono text-[9px] font-bold uppercase tracking-[.18em] text-zinc-500 sm:text-[10px]">NO COPIES</span>
            <p className="mt-2 text-2xl font-black leading-none tracking-[-.06em] sm:text-4xl">HIGH<br />CONTRAST</p>
          </div>
          <div className="flex flex-col justify-between rounded-[24px] bg-[#E60023] p-4 text-white shadow-[0_16px_40px_rgba(17,17,17,.12)] sm:rounded-[30px] sm:p-6">
            <span className="font-mono text-[9px] font-bold uppercase tracking-[.18em] text-white/70 sm:text-[10px]">THE GOOD STUFF</span>
            <p className="text-2xl font-black leading-none tracking-[-.06em] sm:text-4xl">NOT YOUR<br />AVERAGE<br />FEED.</p>
          </div>
          <span className="absolute -bottom-4 right-[42%] hidden -rotate-6 rounded-full bg-[#E60023] px-4 py-2 font-mono text-[10px] font-bold uppercase tracking-widest text-white shadow-lg sm:block">made to stand out</span>
        </div>
      </div>
      <div className="benefits-filmstrip -ml-3 mt-9 w-[calc(100%+1.5rem)] overflow-hidden px-4 py-3 shadow-[0_8px_24px_rgba(17,17,17,.14)] sm:-ml-6 sm:w-[calc(100%+3rem)] sm:px-5">
        <p className="sr-only">{benefits.join(". ")}</p>
        <div aria-hidden="true" className="benefits-marquee-track flex w-max">
          {[0, 1].map((copy) => (
            <div key={copy} className="flex shrink-0 items-center gap-7 pr-7">
              {benefits.map((benefit) => (
                <span key={benefit} className="flex items-center gap-7 whitespace-nowrap font-mono text-[10px] font-semibold uppercase tracking-wide text-white sm:text-[11px]">
                  {benefit}
                  <span className="h-1.5 w-1.5 rounded-full bg-[#E60023]" />
                </span>
              ))}
            </div>
          ))}
        </div>
        <p aria-hidden="true" className="benefits-marquee-static font-mono text-[10px] font-semibold uppercase tracking-wide text-white sm:text-[11px]">
          {benefits.join(" · ")}
        </p>
      </div>
    </section>
  );
}
