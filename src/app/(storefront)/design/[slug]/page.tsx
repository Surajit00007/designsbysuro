import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { catalog } from "@/lib/catalog";
import { prisma } from "@/lib/prisma";
import StickyNavbar from "@/components/navbar/StickyNavbar";
import SiteFooter from "@/components/footer/SiteFooter";
import CartDrawer from "@/components/cart/CartDrawer";
import ProductCustomizerModal from "@/components/modal/ProductCustomizerModal";

export const revalidate = 60;

async function getProduct(slug: string) {
  try {
    const product = await prisma.product.findUnique({ where: { slug, isActive: true }, include: { variants: true } });
    if (product) return product as typeof catalog[number];
  } catch {}
  return catalog.find((product) => product.slug === slug) ?? null;
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const product = await getProduct(slug);
  return product
    ? { title: `${product.title} — designsbySURO`, description: product.description, openGraph: { title: product.title, description: product.description, images: [product.imageUrl] } }
    : { title: "Design not found" };
}

export default async function ProductPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const product = await getProduct(slug);
  if (!product) notFound();
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "Product",
    name: product.title,
    description: product.description,
    image: product.imageUrl,
    brand: { "@type": "Brand", name: "designsbySURO" },
    offers: product.variants.map((variant) => ({
      "@type": "Offer",
      priceCurrency: "INR",
      price: (variant.pricePaise / 100).toFixed(2),
      availability: "https://schema.org/InStock",
    })),
  };
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
      <StickyNavbar />
      <main className="min-h-[70vh]">
        <div className="mx-auto max-w-4xl py-10">
          <ProductCustomizerModal product={product} onClose={() => undefined} />
        </div>
      </main>
      <CartDrawer />
      <SiteFooter />
    </>
  );
}
