import { ArrowDownRight, ArrowRight, Sparkles } from "lucide-react";
import Link from "next/link";
import Image from "next/image";

export default function EditorialBentoHero() {
  const benefits = ["High-contrast designs", "Original Pins by @surajit_unfiltered", "Raw concepts, made to stand out"];
  const heroPins = [
    {
      title: "Apex Midnight GT",
      label: "WALL ART · A4",
      imageUrl: "https://i.pinimg.com/736x/91/6c/22/916c2274ab4d45cef8ae7712b94f7462.jpg",
      className: "row-span-2",
    },
    {
      title: "Raw Contrast Study 01",
      label: "GRAPHIC ART · TEE",
      imageUrl: "https://i.pinimg.com/736x/c8/c0/25/c8c02530ebb2f21782cea7ca5e190e86.jpg",
      className: "",
    },
    {
      title: "Streetwear Graphic I",
      label: "GRAPHIC ART · TEE",
      imageUrl: "https://i.pinimg.com/736x/07/5e/80/075e8041893a336e2a45bdeffc64c3e3.jpg",
      className: "translate-x-2 sm:translate-x-4",
    },
  ];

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
          {heroPins.map((pin, index) => (
            <Link
              key={pin.title}
              href="#original-pins"
              className={`group relative overflow-hidden rounded-[24px] bg-[#e8e4d8] shadow-[0_16px_40px_rgba(17,17,17,.12)] sm:rounded-[30px] ${pin.className}`}
            >
              <Image
                src={pin.imageUrl}
                alt={pin.title}
                fill
                unoptimized
                loading={index === 0 ? "eager" : "lazy"}
                sizes="(max-width: 768px) 55vw, 35vw"
                className="object-cover transition duration-700 group-hover:scale-[1.05]"
              />
              <span className="absolute left-2.5 top-2.5 rounded-full bg-white/90 px-2.5 py-1 font-mono text-[9px] font-bold tracking-wide backdrop-blur sm:left-3 sm:top-3 sm:text-[10px]">{pin.label}</span>
              <span className="absolute inset-x-2 bottom-2 rounded-xl bg-white/95 px-3 py-2 text-[11px] font-extrabold tracking-[-.025em] shadow-lg backdrop-blur sm:inset-x-3 sm:bottom-3 sm:text-xs">{pin.title}</span>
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
