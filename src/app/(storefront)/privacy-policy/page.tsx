import type { Metadata } from "next";
import Link from "next/link";
import StickyNavbar from "@/components/navbar/StickyNavbar";
import SiteFooter from "@/components/footer/SiteFooter";

export const metadata: Metadata = {
  title: "Privacy Policy — designsbySURO",
  description: "How designsbySURO handles Pinterest data and information submitted with orders.",
};

const sections = [
  {
    title: "Pinterest data",
    body: (
      <>
        The site connects to the Pinterest account <a href="https://www.pinterest.com/surajit_unfiltered/" target="_blank" rel="noreferrer" className="font-bold text-[#111111] underline underline-offset-2">@surajit_unfiltered</a> using a server-side access token. It reads that account’s public boards and Pins, then displays only Pins Pinterest identifies as created by the account. The feed can show Pin titles, descriptions, images, dates, and links to Pinterest. It does not access other Pinners’ Pins or publish Pins. Pinterest feed data may be cached for up to 30 minutes. Visitors do not need to connect a Pinterest account.
      </>
    ),
  },
  {
    title: "Orders and checkout",
    body: "If you place an order, the site processes the information needed to fulfil it, such as your name, phone number, shipping details, selected products and quantities, order number, and order totals. Order details are stored so the shop can fulfil, support, and track the order. The tracking page uses your order number and phone number to find its status.",
  },
  {
    title: "Payments and WhatsApp",
    body: "If online payment is available, payment processing is handled by Razorpay. The site stores order and payment-reference information needed to manage the order; payment-card or bank credentials are handled by the payment provider. If you choose WhatsApp checkout, the order request is prepared for you to send to the shop through WhatsApp. WhatsApp and payment providers process information under their own privacy terms.",
  },
  {
    title: "How information is used and shared",
    body: "Information is used to display the Pinterest feed, process and deliver orders, provide customer support, prevent abuse, and meet legal or accounting obligations. The site does not sell personal information. Information may be processed by service providers that host the site, store orders, deliver payments, or support the services you choose to use.",
  },
  {
    title: "Retention and security",
    body: "Order records are kept for as long as needed to fulfil orders, provide support, and meet applicable recordkeeping obligations. The Pinterest access token is kept in server-side configuration and is not included in the public page. Reasonable safeguards are used, but no internet service can guarantee absolute security.",
  },
  {
    title: "Your choices and contact",
    body: "You can choose not to place an order or use WhatsApp checkout. For questions or requests about personal information, including access, correction, or deletion where applicable, contact the shop using the email below. Some order records may need to be retained where required by law.",
  },
];

export default function PrivacyPolicyPage() {
  return (
    <>
      <StickyNavbar />
      <main className="bg-[#f8f7f5] px-4 py-10 sm:px-6 sm:py-16">
        <div className="mx-auto max-w-[1000px]">
          <div className="mb-8 rounded-[28px] bg-[#111111] px-6 py-10 text-white sm:px-10 sm:py-14">
            <p className="font-mono text-[10px] font-bold uppercase tracking-[.2em] text-[#ff435b]">YOUR INFORMATION</p>
            <h1 className="mt-4 text-4xl font-black tracking-[-.065em] sm:text-6xl">Privacy policy.</h1>
            <p className="mt-4 max-w-2xl text-sm leading-6 text-white/60">This notice explains how designsbySURO handles Pinterest data and information you provide when placing or tracking an order.</p>
            <p className="mt-4 font-mono text-[10px] uppercase tracking-widest text-white/40">Last updated December 12, 2026</p>
          </div>
          <div className="space-y-3">
            {sections.map((section, index) => (
              <section key={section.title} className="grid gap-3 rounded-[22px] border border-black/[.06] bg-white p-5 sm:grid-cols-[54px_1fr] sm:gap-5 sm:p-7">
                <span className="font-mono text-xs font-bold text-[#E60023]">{String(index + 1).padStart(2, "0")}</span>
                <div><h2 className="text-lg font-extrabold tracking-[-.03em]">{section.title}</h2><p className="mt-2 text-sm leading-6 text-zinc-500">{section.body}</p></div>
              </section>
            ))}
          </div>
          <p className="mt-6 px-1 text-xs leading-5 text-zinc-500">
            Privacy contact: <a href="mailto:surajitcoc121@gmail.com" className="font-bold text-[#111111] underline underline-offset-2">surajitcoc121@gmail.com</a>.
            {" "}See also our <Link href="/terms" className="font-bold text-[#111111] underline underline-offset-2">Terms & Conditions</Link>.
          </p>
        </div>
      </main>
      <SiteFooter />
    </>
  );
}
