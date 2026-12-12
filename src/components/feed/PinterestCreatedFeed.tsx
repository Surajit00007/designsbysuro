import Image from "next/image";
import { ArrowUpRight } from "lucide-react";
import Link from "next/link";
import { getPinterestCreatedPins } from "@/lib/pinterest";
import { env } from "@/lib/env";
import { manualPinGroups } from "@/lib/manual-pinterest-pins";

function PinterestManualFeed({ message }: { message: string }) {
  return (
    <section id="original-pins" className="bg-white px-4 py-14 sm:px-6 sm:py-20">
      <div className="mx-auto max-w-[1320px]">
        <div className="mb-8 flex flex-col justify-between gap-5 sm:flex-row sm:items-end">
          <div>
            <p className="mb-3 font-mono text-[10px] font-bold uppercase tracking-[.2em] text-[#E60023]">FROM THE STUDIO</p>
            <h2 className="text-4xl font-black tracking-[-.065em] sm:text-6xl">Original <span className="text-zinc-400">Pins.</span></h2>
            <p className="mt-3 text-sm text-zinc-500 sm:text-base">{message}</p>
          </div>
          <a className="inline-flex items-center gap-1 text-xs font-bold text-[#E60023] hover:underline" href="https://www.pinterest.com/surajit_unfiltered/" target="_blank" rel="noopener noreferrer">
            Visit @surajit_unfiltered on Pinterest <ArrowUpRight className="h-4 w-4" />
          </a>
        </div>
        {manualPinGroups.map((group) => (
          <div key={group.title} className="mb-9 last:mb-0">
            <h3 className="mb-4 text-lg font-extrabold tracking-[-.035em]">{group.title}</h3>
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 sm:gap-4 lg:grid-cols-4">
              {group.pins.map((pin) => (
                <article key={pin.href} className="group overflow-hidden rounded-[22px] border border-black/[.06] bg-[#f8f7f5] p-2.5 transition hover:-translate-y-1 hover:shadow-lg sm:rounded-[26px] sm:p-3">
                  <Link href={`/design/${pin.slug}`} aria-label={`Choose a format for ${pin.title}`}>
                    <div className="relative aspect-[4/5] overflow-hidden rounded-[16px] bg-[#f3f1ed] sm:rounded-[19px]">
                      <Image src={pin.imageUrl} alt={pin.title} fill unoptimized sizes="(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 25vw" className="object-cover transition-transform duration-700 group-hover:scale-[1.045]" />
                      <span className="absolute left-2.5 top-2.5 rounded-full bg-white/90 px-2.5 py-1 font-mono text-[8px] font-bold tracking-wide backdrop-blur sm:left-3 sm:top-3 sm:text-[9px]">
                        {pin.productType === "BOTH" ? "POSTER OR TEE" : "A4 POSTER"}
                      </span>
                    </div>
                    <p className="truncate px-1 pb-1 pt-3 text-[13px] font-extrabold tracking-[-.025em] sm:text-[15px]">{pin.title}</p>
                  </Link>
                  <div className="flex items-center justify-between gap-2 px-1 pb-1 pt-1">
                    <Link href={`/design/${pin.slug}`} className="text-[10px] font-bold text-[#E60023] hover:underline sm:text-xs">
                      Choose format <ArrowUpRight className="ml-0.5 inline h-3 w-3" />
                    </Link>
                    <a href={pin.href} target="_blank" rel="noopener noreferrer" className="text-[10px] font-semibold text-zinc-500 hover:underline sm:text-xs">
                      View Pin
                    </a>
                  </div>
                </article>
              ))}
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}

export default async function PinterestCreatedFeed() {
  const token = env.PINTEREST_ACCESS_TOKEN;
  if (!token) {
    return <PinterestManualFeed message="Hand-picked Pins added manually while Pinterest API access is being set up." />;
  }

  let pins;
  try {
    pins = await getPinterestCreatedPins(token);
  } catch (error) {
    console.error("Unable to load original Pinterest Pins", error);
    return <PinterestManualFeed message="The Pinterest feed is temporarily unavailable, so these hand-added Pins are shown in the meantime." />;
  }

  if (!pins.length) {
    return <PinterestManualFeed message="No API Pins are available yet, so these hand-added Pins are shown in the meantime." />;
  }

  return (
    <section id="original-pins" className="bg-white px-4 py-14 sm:px-6 sm:py-20">
      <div className="mx-auto max-w-[1320px]">
        <div className="mb-8 flex flex-col justify-between gap-5 sm:flex-row sm:items-end">
          <div>
            <p className="mb-3 font-mono text-[10px] font-bold uppercase tracking-[.2em] text-[#E60023]">FROM THE STUDIO</p>
            <h2 className="text-4xl font-black tracking-[-.065em] sm:text-6xl">Original <span className="text-zinc-400">Pins.</span></h2>
            <p className="mt-3 text-sm text-zinc-500 sm:text-base">Artwork created by us, straight from Pinterest.</p>
          </div>
          <a className="inline-flex items-center gap-1 text-xs font-bold text-[#E60023] hover:underline" href="https://www.pinterest.com/surajit_unfiltered/" target="_blank" rel="noopener noreferrer">
            Follow on Pinterest <ArrowUpRight className="h-4 w-4" />
          </a>
        </div>
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 sm:gap-4 lg:grid-cols-4">
          {pins.map((pin) => (
            <a key={pin.id} href={`https://www.pinterest.com/pin/${pin.id}/`} target="_blank" rel="noopener noreferrer" className="group overflow-hidden rounded-[22px] border border-black/[.06] bg-[#f8f7f5] p-2.5 transition hover:-translate-y-1 hover:shadow-lg sm:rounded-[26px] sm:p-3">
              <div className="relative aspect-[4/5] overflow-hidden rounded-[16px] bg-[#f3f1ed] sm:rounded-[19px]">
                <Image src={pin.imageUrl} alt={pin.title} fill unoptimized sizes="(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 25vw" className="object-cover transition-transform duration-700 group-hover:scale-[1.045]" />
              </div>
              <p className="truncate px-1 pb-1 pt-3 text-[13px] font-extrabold tracking-[-.025em] sm:text-[15px]">{pin.title}</p>
            </a>
          ))}
        </div>
      </div>
    </section>
  );
}
