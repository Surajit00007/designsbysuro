import StickyNavbar from "@/components/navbar/StickyNavbar";
import EditorialBentoHero from "@/components/hero/EditorialBentoHero";
import MasonryFeed from "@/components/feed/MasonryFeed";
import PinterestCreatedFeed from "@/components/feed/PinterestCreatedFeed";
import CartDrawer from "@/components/cart/CartDrawer";
import SiteFooter from "@/components/footer/SiteFooter";
import type { CatalogProduct } from "@/lib/catalog";
import { prisma } from "@/lib/prisma";

export const revalidate = 60;

export default async function StorefrontPage({ searchParams }: { searchParams: Promise<{ type?: string }> }) {
  const { type } = await searchParams;
  const initialFilter = type === "WALL_POSTER"
    ? "Wall Posters (A4)"
    : type === "GRAPHIC_TEE"
      ? "Graphic Art (T-Shirts)"
      : "All";
  let products: CatalogProduct[] = [];
  try {
    const dbProducts = await prisma.product.findMany({
      where: { isActive: true, pinterestPinId: { not: null } },
      include: { variants: true },
      orderBy: [{ isFeatured: "desc" }, { createdAt: "desc" }],
      take: 24,
    });
    products = dbProducts as CatalogProduct[];
  } catch (error) {
    console.error("Unable to load Pinterest-linked store products", error);
  }

  return (
    <>
      <StickyNavbar />
      <main>
        <EditorialBentoHero />
        <MasonryFeed products={products} initialFilter={initialFilter} />
        <PinterestCreatedFeed />
        <section id="how-to-order" className="scroll-mt-32 bg-white px-4 py-14 sm:px-6 sm:py-20">
          <div id="how-it-works" className="mx-auto max-w-[1320px]">
            <div className="mb-9 max-w-2xl">
              <p className="mb-3 font-mono text-[10px] font-bold uppercase tracking-[.2em] text-[#E60023]">NO COMPLICATED STUFF</p>
              <h2 className="text-4xl font-black tracking-[-.06em] sm:text-6xl">How to make <span className="font-serif-italic font-normal">it yours.</span></h2>
              <p className="mt-4 text-sm leading-6 text-zinc-500 sm:text-base">Three quick steps from “that’s so me” to making it yours.</p>
            </div>
            <div className="grid gap-3 sm:grid-cols-3 sm:gap-4">
              {[
                ["01", "Find your thing", "Browse the collection and tap a design to see its options."],
                ["02", "Make it yours", "Posters are A4. For tees, choose your colour and size from S to XXL."],
                ["03", "Place your order", "Add your picks to the bag and follow the checkout steps to send your order."],
              ].map(([number, title, description]) => (
                <article key={number} className="rounded-[24px] border border-black/[.07] bg-[#f8f7f5] p-6 sm:p-7">
                  <span className="grid h-9 w-9 place-items-center rounded-full bg-[#ffe8eb] font-mono text-xs font-bold text-[#E60023]">{number}</span>
                  <h3 className="mt-7 text-xl font-extrabold tracking-[-.04em]">{title}</h3>
                  <p className="mt-2 text-sm leading-6 text-zinc-500">{description}</p>
                </article>
              ))}
            </div>
            <div className="mt-4 flex flex-col justify-between gap-4 rounded-[22px] bg-[#111111] px-6 py-5 text-white sm:flex-row sm:items-center sm:px-8">
              <p className="text-sm text-white/75">Shipping is ₹59 under ₹499. Spend ₹499 or more and it’s on us.</p>
              <a href="/terms" className="shrink-0 text-xs font-bold underline decoration-white/40 underline-offset-4 hover:decoration-white">Read the details</a>
            </div>
          </div>
        </section>
        <section className="bg-[#f8f7f5] px-4 py-14 sm:px-6 sm:py-20">
          <div className="mx-auto grid max-w-[1320px] items-center gap-8 rounded-[28px] border border-black/[.05] bg-white p-7 sm:p-10 md:grid-cols-[1fr_auto] md:p-14">
            <div>
              <p className="mb-3 font-mono text-[10px] font-bold uppercase tracking-[.2em] text-[#E60023]">A LITTLE ABOUT US</p>
              <h2 className="max-w-3xl text-3xl font-black leading-tight tracking-[-.06em] sm:text-5xl">Made for people who like their spaces with <span className="font-serif-bold-italic font-normal text-[#E60023]">a point of view.</span></h2>
              <p className="mt-4 max-w-2xl text-sm leading-6 text-zinc-500">designsbySURO brings together graphic art, automotive-inspired posters and heavyweight tees. No endless scrolling for your next favourite — just a collection with character.</p>
            </div>
            <a href="/about" className="inline-flex h-12 items-center justify-center rounded-full border border-black/15 px-5 text-sm font-bold transition hover:bg-[#111111] hover:text-white">Meet designsbySURO <span className="ml-2">↗</span></a>
          </div>
        </section>
      </main>
      <CartDrawer />
      <SiteFooter />
    </>
  );
}
