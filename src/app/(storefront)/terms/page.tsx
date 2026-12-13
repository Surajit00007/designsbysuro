import type { Metadata } from "next";
import StickyNavbar from "@/components/navbar/StickyNavbar";
import SiteFooter from "@/components/footer/SiteFooter";

export const metadata: Metadata = {
  title: "Terms & Conditions — designsbySURO",
  description: "Important information about product options, pricing, shipping and orders.",
};

const terms = [
  {
    title: "Products & options",
    body: "Wall posters are A4 (210 × 297 mm) and are offered as a Glossy 300 GSM Photopaper Print or With Frame. Graphic tees are 240 GSM oversized drop-shoulder T-shirts, available in sizes S, M, L, XL and XXL. Product photos are representative; colours may look slightly different across screens.",
  },
  {
    title: "Prices & payment",
    body: "Prices are shown in Indian rupees. The applicable price is the one shown for the selected option when you place your order. Any shipping charge is shown separately. Do not send payment details through social media messages; use the payment method presented during checkout.",
  },
  {
    title: "Shipping",
    body: "A zero subtotal has no shipping charge. For an order below INR 499, shipping is INR 59; shipping is free when the merchandise subtotal is INR 499 or more. The final amount is calculated from the items and quantities in your order. Delivery timelines can vary by destination and carrier.",
  },
  {
    title: "Order confirmation & changes",
    body: "A WhatsApp order request is not confirmed until the store replies and confirms availability and order details. Online payment orders are subject to payment confirmation. If you need to change or cancel an order, contact the store as soon as possible; changes may not be possible once an order is being prepared or dispatched.",
  },
  {
    title: "Issues, returns & refunds",
    body: "Orders are prepaid; cash on delivery is not available. Refunds are not offered for change of mind. This policy does not limit any rights or remedies available under applicable law, including where an item arrives damaged or incorrect. Contact the store with your order number and clear photos as soon as possible so the issue can be reviewed.",
  },
  {
    title: "Artwork & use",
    body: "Artwork, product imagery, names and other store content are provided for personal shopping use. They may not be copied, redistributed, modified or used commercially without permission from the rights holder.",
  },
];

export default function TermsPage() {
  return (
    <>
      <StickyNavbar />
      <main className="bg-[#f8f7f5] px-4 py-10 sm:px-6 sm:py-16">
        <div className="mx-auto max-w-[1000px]">
          <div className="mb-8 rounded-[28px] bg-[#111111] px-6 py-10 text-white sm:px-10 sm:py-14">
            <p className="font-mono text-[10px] font-bold uppercase tracking-[.2em] text-[#ff435b]">THE IMPORTANT BITS</p>
            <h1 className="mt-4 text-4xl font-black tracking-[-.065em] sm:text-6xl">Terms & conditions.</h1>
            <p className="mt-4 max-w-2xl text-sm leading-6 text-white/60">Please read these basics before placing an order. They explain product options, prices, shipping and what to do if something goes wrong.</p>
          </div>
          <div className="space-y-3">
            {terms.map((term, index) => (
              <section key={term.title} className="grid gap-3 rounded-[22px] border border-black/[.06] bg-white p-5 sm:grid-cols-[54px_1fr] sm:gap-5 sm:p-7">
                <span className="font-mono text-xs font-bold text-[#E60023]">0{index + 1}</span>
                <div><h2 className="text-lg font-extrabold tracking-[-.03em]">{term.title}</h2><p className="mt-2 text-sm leading-6 text-zinc-500">{term.body}</p></div>
              </section>
            ))}
          </div>
          <p className="mt-6 px-1 text-xs leading-5 text-zinc-500">Questions about an order? Message <a href="https://instagram.com/surajit_unfiltered" target="_blank" rel="noreferrer" className="font-bold text-[#111111] underline underline-offset-2">@surajit_unfiltered</a> and include your order number.</p>
        </div>
      </main>
      <SiteFooter />
    </>
  );
}
