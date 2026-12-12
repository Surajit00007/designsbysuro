import { ArrowUpRight, Camera, Heart } from "lucide-react";
import Link from "next/link";
import Image from "next/image";

export default function SiteFooter() {
  return (
    <footer className="bg-[#111111] px-4 text-white sm:px-6">
      <div className="mx-auto max-w-[1320px] py-12 sm:py-16">
        <div className="grid gap-10 border-b border-white/10 pb-10 md:grid-cols-[1.4fr_.7fr_.7fr] md:gap-16">
          <div>
            <Link href="/" className="inline-flex items-center gap-2.5">
              <Image src="/designsbysuro-logo-footer.png" alt="designsbySURO" width={177} height={135} className="h-auto w-[150px] rounded-xl" />
            </Link>
            <p className="mt-5 max-w-sm text-sm leading-6 text-white/55">A little more personality for your walls. A little more art in your everyday rotation.</p>
            <a href="https://instagram.com/surajit_unfiltered" target="_blank" rel="noreferrer" className="mt-6 inline-flex items-center gap-3 rounded-2xl border border-white/10 bg-white/[.04] p-3 pr-5 transition hover:bg-white/[.08]">
              <span className="grid h-11 w-11 place-items-center rounded-full bg-gradient-to-br from-[#833AB4] via-[#FD1D1D] to-[#FCAF45] p-[2px]"><span className="grid h-full w-full place-items-center rounded-full bg-[#111111]"><Camera className="h-4 w-4" /></span></span>
              <span><small className="block text-[10px] text-white/45">FOLLOW THE ART</small><b className="mt-0.5 block font-mono text-xs">@surajit_unfiltered</b></span>
              <ArrowUpRight className="ml-1 h-4 w-4 text-white/40" />
            </a>
          </div>
          <div>
            <h2 className="font-mono text-[10px] font-bold uppercase tracking-[.2em] text-[#ff334f]">THE STORE</h2>
            <nav className="mt-5 flex flex-col items-start gap-3 text-sm text-white/65">
              <Link className="transition hover:text-white" href="/#the-feed">All designs</Link>
              <Link className="transition hover:text-white" href="/?type=WALL_POSTER#the-feed">Wall posters · A4</Link>
              <Link className="transition hover:text-white" href="/?type=GRAPHIC_TEE#the-feed">Graphic tees · 240 GSM</Link>
              <Link className="transition hover:text-white" href="/#how-to-order">How to order</Link>
            </nav>
          </div>
          <div>
            <h2 className="font-mono text-[10px] font-bold uppercase tracking-[.2em] text-[#ff334f]">GOOD TO KNOW</h2>
            <nav className="mt-5 flex flex-col items-start gap-3 text-sm text-white/65">
              <Link className="transition hover:text-white" href="/about">About us</Link>
              <Link className="transition hover:text-white" href="/terms">Terms & conditions</Link>
              <Link className="transition hover:text-white" href="/privacy-policy">Privacy policy</Link>
              <Link className="transition hover:text-white" href="/track">Track an order</Link>
              <a className="transition hover:text-white" href="https://www.pinterest.com/surajit_unfiltered/" target="_blank" rel="noreferrer">Pinterest <ArrowUpRight className="ml-1 inline h-3 w-3" /></a>
            </nav>
          </div>
        </div>
        <div className="flex flex-col gap-3 pt-6 text-[10px] text-white/40 sm:flex-row sm:items-center sm:justify-between">
          <span>© {new Date().getFullYear()} designsbySURO. Made with <Heart className="mx-0.5 inline h-3 w-3 fill-[#E60023] text-[#E60023]" /> and a point of view.</span>
          <span className="font-mono uppercase tracking-widest">A4 posters · 240 GSM tees · India</span>
        </div>
      </div>
    </footer>
  );
}
