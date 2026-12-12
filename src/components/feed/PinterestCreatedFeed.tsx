import Image from "next/image";
import { ArrowUpRight } from "lucide-react";
import { getPinterestCreatedPins } from "@/lib/pinterest";
import { env } from "@/lib/env";

const manualPinGroups = [
  {
    title: "Poster + tees",
    pins: [
      {
        title: "Dodge Challenger Hellcat",
        imageUrl: "https://i.pinimg.com/736x/28/61/b4/2861b4e1cbe4261a08f0baf4f0b0aaf2.jpg",
        href: "https://pin.it/59wDzU8t4",
      },
      {
        title: "Porsche poster",
        imageUrl: "https://i.pinimg.com/736x/ce/88/26/ce88263b3203373a17292940f3a5bd1b.jpg",
        href: "https://pin.it/7Bhz9xAuu",
      },
      {
        title: "Mustang Boss 429",
        imageUrl: "https://i.pinimg.com/736x/a6/6c/cc/a66cccd1c925cd46cbdf0a7ce3e6d7dc.jpg",
        href: "https://pin.it/1VIN8Y59f",
      },
      {
        title: "Dodge Challenger SRT",
        imageUrl: "https://i.pinimg.com/736x/78/cb/d0/78cbd057a574498eb97b445f46dfc3f4.jpg",
        href: "https://pin.it/12YSoZV1s",
      },
      {
        title: "Gravity Defies the Speed",
        imageUrl: "https://i.pinimg.com/736x/49/f3/fb/49f3fb86c3fffb23b19457ad0cee999e.jpg",
        href: "https://pin.it/2wSXtLHgO",
      },
    ],
  },
  {
    title: "Posters",
    pins: [
      {
        title: "John Wick — Baba Yaga",
        imageUrl: "https://i.pinimg.com/736x/8e/17/ed/8e17edca42ed9fe5a3476f606462ff17.jpg",
        href: "https://pin.it/1RjJuwWXp",
      },
      {
        title: "Spider-Man poster collage",
        imageUrl: "https://i.pinimg.com/736x/9e/3c/71/9e3c71cec47e2874a4447f26e0625474.jpg",
        href: "https://pin.it/3OZ3UVM7d",
      },
    ],
  },
] as const;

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
                <a key={pin.href} href={pin.href} target="_blank" rel="noopener noreferrer" className="group overflow-hidden rounded-[22px] border border-black/[.06] bg-[#f8f7f5] p-2.5 transition hover:-translate-y-1 hover:shadow-lg sm:rounded-[26px] sm:p-3">
                  <div className="relative aspect-[4/5] overflow-hidden rounded-[16px] bg-[#f3f1ed] sm:rounded-[19px]">
                    <Image src={pin.imageUrl} alt={pin.title} fill unoptimized sizes="(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 25vw" className="object-cover transition-transform duration-700 group-hover:scale-[1.045]" />
                  </div>
                  <p className="truncate px-1 pb-1 pt-3 text-[13px] font-extrabold tracking-[-.025em] sm:text-[15px]">{pin.title}</p>
                </a>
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
