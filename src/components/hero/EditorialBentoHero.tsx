import Image from "next/image";
import { ArrowDownRight, ArrowRight, Sparkles } from "lucide-react";
import Link from "next/link";
import { catalog } from "@/lib/catalog";

export default function EditorialBentoHero() {
  const poster = catalog[0];
  const tee = catalog[6];
  const teeAlt = catalog[12];
  const benefits = ["A4 posters from ₹99", "240 GSM tees from ₹799", "Free Pan India shipping ₹499+"];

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
            <Link href="#the-feed" className="inline-flex h-12 items-center gap-3 rounded-full bg-[#E60023] px-6 text-sm font-bold text-white shadow-[0_10px_24px_rgba(230,0,35,.2)] transition hover:-translate-y-0.5 hover:bg-[#AD081B]">
              Explore the collection <ArrowRight className="h-4 w-4" />
            </Link>
            <Link href="#how-to-order" className="inline-flex h-12 items-center gap-2 rounded-full border border-black/15 bg-white/70 px-5 text-sm font-bold transition hover:bg-white">
              How to order <ArrowDownRight className="h-4 w-4" />
            </Link>
          </div>
        </div>

        <div className="relative mx-auto grid h-[420px] w-full max-w-[680px] grid-cols-[1.05fr_.8fr] grid-rows-2 gap-3 sm:h-[520px] sm:gap-4">
          <Link href="/?type=WALL_POSTER#the-feed" className="group relative row-span-2 overflow-hidden rounded-[26px] bg-[#e8e4d8] shadow-[0_24px_60px_rgba(17,17,17,.16)] sm:rounded-[34px]">
            <Image src={poster.imageUrl} alt={poster.title} fill unoptimized loading="eager" sizes="(max-width: 768px) 55vw, 35vw" className="object-cover transition duration-700 group-hover:scale-[1.04]" />
            <span className="absolute left-3 top-3 rounded-full bg-white/90 px-3 py-1.5 text-[10px] font-bold shadow-sm backdrop-blur sm:left-4 sm:top-4 sm:text-xs">WALL ART · A4</span>
            <span className="absolute inset-x-3 bottom-3 flex items-center justify-between rounded-2xl bg-white/95 p-3 shadow-lg backdrop-blur sm:inset-x-4 sm:bottom-4 sm:p-4">
              <span><b className="block text-xs sm:text-sm">{poster.title}</b><small className="mt-1 block font-mono text-[10px] text-zinc-500">GLOSSY ₹99 · FRAMED ₹180</small></span>
              <span className="grid h-9 w-9 place-items-center rounded-full bg-[#E60023] text-white"><ArrowRight className="h-4 w-4" /></span>
            </span>
          </Link>
          {[tee, teeAlt].map((product, index) => (
            <Link key={product.id} href="/?type=GRAPHIC_TEE#the-feed" className={`group relative overflow-hidden rounded-[24px] bg-zinc-200 shadow-[0_16px_40px_rgba(17,17,17,.12)] sm:rounded-[30px] ${index === 1 ? "translate-x-2 sm:translate-x-4" : ""}`}>
              <Image src={product.imageUrl} alt={product.title} fill unoptimized sizes="(max-width: 768px) 42vw, 25vw" className="object-cover transition duration-700 group-hover:scale-[1.06]" />
              <span className="absolute left-2.5 top-2.5 rounded-full bg-white/90 px-2.5 py-1 text-[9px] font-bold backdrop-blur sm:left-3 sm:top-3 sm:text-[10px]">GRAPHIC ART · TEE</span>
              <span className="absolute inset-x-2 bottom-2 rounded-xl bg-[#111111]/90 px-3 py-2 text-[11px] font-bold text-white backdrop-blur sm:inset-x-3 sm:bottom-3 sm:text-xs">{product.title}<span className="float-right text-[#ff435b]">₹799+</span></span>
            </Link>
          ))}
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
