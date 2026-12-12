import Image from "next/image";
import { ArrowUpRight } from "lucide-react";
import { getPinterestCreatedPins } from "@/lib/pinterest";
import { env } from "@/lib/env";

function PinterestProfileLink({ message }: { message: string }) {
  return (
    <section id="original-pins" className="bg-white px-4 py-14 sm:px-6 sm:py-20">
      <div className="mx-auto max-w-[1320px] rounded-3xl border border-black/[.06] bg-[#f8f7f5] p-7 sm:p-10">
        <p className="mb-3 font-mono text-[10px] font-bold uppercase tracking-[.2em] text-[#E60023]">FROM THE STUDIO</p>
        <h2 className="text-4xl font-black tracking-[-.065em] sm:text-6xl">Original <span className="text-zinc-400">Pins.</span></h2>
        <p className="mt-3 text-sm text-zinc-500 sm:text-base">{message}</p>
        <a className="mt-5 inline-flex items-center gap-1 text-xs font-bold text-[#E60023] hover:underline" href="https://www.pinterest.com/surajit_unfiltered/" target="_blank" rel="noopener noreferrer">
          Visit @surajit_unfiltered on Pinterest <ArrowUpRight className="h-4 w-4" />
        </a>
      </div>
    </section>
  );
}

export default async function PinterestCreatedFeed() {
  const token = env.PINTEREST_ACCESS_TOKEN;
  if (!token) {
    return <PinterestProfileLink message="Explore original high-contrast designs and raw concepts on Pinterest." />;
  }

  let pins;
  try {
    pins = await getPinterestCreatedPins(token);
  } catch (error) {
    console.error("Unable to load original Pinterest Pins", error);
    return <PinterestProfileLink message="The Pins feed is temporarily unavailable. Visit Pinterest to see the original designs." />;
  }

  if (!pins.length) {
    return <PinterestProfileLink message="Browse the Pinterest profile for original Pins." />;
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
