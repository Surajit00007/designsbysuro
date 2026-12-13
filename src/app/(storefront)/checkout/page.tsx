"use client";

import Link from "next/link";
import { QRCodeSVG } from "qrcode.react";
import { useMemo, useState, useSyncExternalStore, type FormEvent } from "react";
import SiteFooter from "@/components/footer/SiteFooter";
import StickyNavbar from "@/components/navbar/StickyNavbar";
import { calculateCartTotal, formatInr } from "@/lib/pricing";

type CartLine = {
  variantId: string;
  title: string;
  spec: string;
  quantity: number;
  pricePaise: number;
};

type CheckoutOrder = {
  orderId: string;
  orderNumber: string;
  confirmationToken: string;
  totalPaise: number;
  upiId: string;
};

type OrderConfirmation = {
  orderNumber: string;
  paymentStatus: "AWAITING_VERIFICATION";
  notificationSent: boolean;
  notificationMessage: string | null;
  whatsappUrl: string | null;
};

const pendingOrderKey = "dbs-pending-upi-order";

function subscribeToCheckout(onChange: () => void) {
  window.addEventListener("cart-updated", onChange);
  window.addEventListener("storage", onChange);
  window.addEventListener("checkout-session-updated", onChange);
  return () => {
    window.removeEventListener("cart-updated", onChange);
    window.removeEventListener("storage", onChange);
    window.removeEventListener("checkout-session-updated", onChange);
  };
}

function getCartSnapshot() {
  return localStorage.getItem("dbs-cart") ?? "[]";
}

function getPendingOrderSnapshot() {
  return sessionStorage.getItem(pendingOrderKey) ?? "";
}

function parseCart(snapshot: string) {
  try {
    const savedCart: unknown = JSON.parse(snapshot);
    if (!Array.isArray(savedCart)) throw new Error("Stored cart is not an array");
    const lines = savedCart.filter((line): line is CartLine =>
      typeof line === "object" && line !== null &&
      typeof line.variantId === "string" && typeof line.title === "string" &&
      typeof line.spec === "string" && Number.isInteger(line.quantity) &&
      line.quantity > 0 && Number.isInteger(line.pricePaise) && line.pricePaise >= 0,
    );
    if (lines.length !== savedCart.length) throw new Error("Stored cart contains invalid items");
    return { lines, error: "" };
  } catch (cause) {
    console.error("Could not read the saved cart", cause);
    return { lines: [], error: "Your saved bag could not be read. Return to the collection and add your items again." };
  }
}

function parsePendingOrder(snapshot: string): CheckoutOrder | null {
  if (!snapshot) return null;
  try {
    const parsed: unknown = JSON.parse(snapshot);
    if (typeof parsed !== "object" || parsed === null) throw new Error("Saved checkout is invalid");
    const candidate = parsed as Partial<CheckoutOrder>;
    if (
      typeof candidate.orderId !== "string" || typeof candidate.orderNumber !== "string" ||
      typeof candidate.confirmationToken !== "string" || typeof candidate.totalPaise !== "number" ||
      typeof candidate.upiId !== "string"
    ) throw new Error("Saved checkout is incomplete");
    return candidate as CheckoutOrder;
  } catch (cause) {
    console.error("Could not restore the pending checkout", cause);
    return null;
  }
}

export default function CheckoutPage() {
  const [createdOrder, setCreatedOrder] = useState<CheckoutOrder | null>(null);
  const [confirmation, setConfirmation] = useState<OrderConfirmation | null>(null);
  const [paymentReference, setPaymentReference] = useState("");
  const [busy, setBusy] = useState(false);
  const [copied, setCopied] = useState(false);
  const [error, setError] = useState("");
  const cartSnapshot = useSyncExternalStore(subscribeToCheckout, getCartSnapshot, () => "[]");
  const pendingOrderSnapshot = useSyncExternalStore(subscribeToCheckout, getPendingOrderSnapshot, () => "");
  const { lines, error: cartError } = useMemo(() => parseCart(cartSnapshot), [cartSnapshot]);
  const storedOrder = useMemo(() => parsePendingOrder(pendingOrderSnapshot), [pendingOrderSnapshot]);
  const order = createdOrder ?? storedOrder;
  const localSubtotal = lines.reduce((sum, line) => sum + line.quantity * line.pricePaise, 0);
  const localTotal = calculateCartTotal(localSubtotal).totalPaise;

  const upiLink = useMemo(() => {
    if (!order) return "";
    const params = new URLSearchParams({
      pa: order.upiId,
      pn: "designsbySURO",
      am: (order.totalPaise / 100).toFixed(2),
      cu: "INR",
      tn: `Order ${order.orderNumber}`,
    });
    return `upi://pay?${params.toString()}`;
  }, [order]);

  async function createOrder(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setBusy(true);
    setError("");

    const formData = new FormData(event.currentTarget);
    const body = {
      items: lines.map(({ variantId, quantity }) => ({ variantId, quantity })),
      customerName: formData.get("customerName"),
      customerPhone: formData.get("customerPhone"),
      shippingAddress: {
        line1: formData.get("line1"),
        line2: formData.get("line2"),
        city: formData.get("city"),
        state: formData.get("state"),
        pincode: formData.get("pincode"),
      },
      acceptNoRefunds: formData.get("acceptNoRefunds") === "on",
    };

    try {
      const response = await fetch("/api/v1/checkout/upi", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body),
      });
      const data = await response.json() as CheckoutOrder & { error?: string };
      if (!response.ok) {
        setError(data.error ?? "Unable to start checkout. Please try again.");
        return;
      }
      try {
        sessionStorage.setItem(pendingOrderKey, JSON.stringify(data));
      } catch (cause) {
        console.error("Could not save the pending checkout in this browser session", cause);
        setError("Order created. Keep this page open while you complete payment.");
      }
      setCreatedOrder(data);
      window.dispatchEvent(new Event("checkout-session-updated"));
    } catch (cause) {
      console.error("Could not start UPI checkout", cause);
      setError("Could not connect to checkout. Please check your connection and try again.");
    } finally {
      setBusy(false);
    }
  }

  async function copyUpiId() {
    if (!order) return;
    try {
      await navigator.clipboard.writeText(order.upiId);
      setCopied(true);
    } catch (cause) {
      console.error("Could not copy the UPI ID", cause);
      setError("Copy is unavailable in this browser. You can select and copy the UPI ID.");
    }
  }

  async function submitPaymentReference(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!order) return;
    setBusy(true);
    setError("");
    try {
      const response = await fetch("/api/v1/checkout/upi/confirm", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          orderId: order.orderId,
          confirmationToken: order.confirmationToken,
          paymentReference,
        }),
      });
      const data = await response.json() as OrderConfirmation & { error?: string };
      if (!response.ok) {
        setError(data.error ?? "Unable to submit your payment reference.");
        return;
      }
      setConfirmation(data);
      setCreatedOrder(null);
      sessionStorage.removeItem(pendingOrderKey);
      localStorage.removeItem("dbs-cart");
      window.dispatchEvent(new CustomEvent("cart-updated"));
      window.dispatchEvent(new Event("checkout-session-updated"));
    } catch (cause) {
      console.error("Could not submit UPI payment reference", cause);
      setError("Could not submit your payment reference. Please try again.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <>
      <StickyNavbar />
      <main className="min-h-[70vh] bg-[#f8f7f5] px-4 py-10 sm:px-6 sm:py-16">
        <div className="mx-auto max-w-3xl">
          <p className="font-mono text-[10px] font-bold uppercase tracking-[.2em] text-[#E60023]">SECURE YOUR ORDER</p>
          <h1 className="mt-3 text-4xl font-black tracking-[-.06em] sm:text-5xl">
            {confirmation ? "Payment submitted." : order ? "Pay by UPI." : "Delivery details."}
          </h1>

          {confirmation ? (
            <section className="mt-8 rounded-3xl bg-white p-6 shadow-sm sm:p-8">
              <p className="text-sm leading-6 text-zinc-600">
                Order <strong>{confirmation.orderNumber}</strong> is awaiting manual payment verification. We won’t process it until the UPI payment is verified.
              </p>
              {!confirmation.notificationSent && confirmation.whatsappUrl && (
                <div className="mt-5 rounded-2xl border border-amber-200 bg-amber-50 p-4">
                  <p className="text-sm text-amber-950">
                    Automatic WhatsApp notification is not set up yet. {confirmation.notificationMessage}
                  </p>
                  <a
                    href={confirmation.whatsappUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="mt-3 inline-flex h-11 items-center rounded-full bg-[#111111] px-5 text-sm font-bold text-white"
                  >
                    Send order details on WhatsApp
                  </a>
                </div>
              )}
              {confirmation.notificationSent && (
                <p className="mt-4 text-sm font-semibold text-emerald-700">Order details were sent to the store on WhatsApp.</p>
              )}
              <p className="mt-5 text-xs text-zinc-500">Keep your UPI receipt until the store confirms your order.</p>
              <Link href="/#the-feed" className="mt-6 inline-block text-sm font-bold underline underline-offset-4">Back to the collection</Link>
            </section>
          ) : order ? (
            <section className="mt-8 space-y-5 rounded-3xl bg-white p-6 shadow-sm sm:p-8">
              <div>
                <p className="text-sm text-zinc-500">Order {order.orderNumber} · amount due</p>
                <p className="mt-1 font-mono text-3xl font-bold">{formatInr(order.totalPaise)}</p>
              </div>
              <div className="rounded-2xl bg-[#f8f7f5] p-4">
                <p className="text-xs font-bold uppercase tracking-wide text-zinc-500">Pay to this UPI ID</p>
                <div className="mt-2 flex flex-wrap items-center gap-3">
                  <code className="break-all text-sm font-bold sm:text-base">{order.upiId}</code>
                  <button type="button" onClick={copyUpiId} className="text-xs font-bold text-[#E60023] underline underline-offset-4">
                    {copied ? "Copied" : "Copy UPI ID"}
                  </button>
                </div>
              </div>
              <div className="flex flex-col items-center gap-3 rounded-2xl border border-zinc-100 p-5 text-center">
                <QRCodeSVG value={upiLink} size={192} level="M" includeMargin title={`UPI payment QR for order ${order.orderNumber}`} />
                <p className="text-xs text-zinc-500">Scan with any UPI app to pay the exact order amount.</p>
              </div>
              <a href={upiLink} className="inline-flex h-12 w-full items-center justify-center rounded-full bg-[#E60023] px-5 text-sm font-bold text-white hover:bg-[#AD081B]">
                Open UPI app and pay {formatInr(order.totalPaise)}
              </a>
              <form onSubmit={submitPaymentReference} className="space-y-3 border-t border-zinc-100 pt-5">
                <label htmlFor="paymentReference" className="block text-sm font-bold">After paying, enter the UPI transaction reference (UTR)</label>
                <input
                  id="paymentReference"
                  name="paymentReference"
                  required
                  minLength={8}
                  maxLength={40}
                  pattern="[A-Za-z0-9-]{8,40}"
                  value={paymentReference}
                  onChange={(event) => setPaymentReference(event.target.value.trim())}
                  autoComplete="off"
                  placeholder="Reference from your UPI receipt"
                  className="h-12 w-full rounded-xl border border-zinc-200 px-4"
                />
                <p className="text-xs leading-5 text-zinc-500">Submitting your UTR does not mark the payment as verified. The store will check the payment before processing.</p>
                <button disabled={busy} className="h-12 w-full rounded-full bg-[#111111] text-sm font-bold text-white disabled:opacity-50">
                  {busy ? "Submitting…" : "Submit payment reference"}
                </button>
              </form>
            </section>
          ) : lines.length === 0 ? (
            <section className="mt-8 rounded-3xl bg-white p-6 shadow-sm">
              <p className="text-sm text-zinc-600">Your bag is empty.</p>
              <Link href="/#the-feed" className="mt-4 inline-block text-sm font-bold text-[#E60023] underline underline-offset-4">Browse the collection</Link>
            </section>
          ) : (
            <div className="mt-8 grid gap-6 lg:grid-cols-[1fr_320px]">
              <form onSubmit={createOrder} className="space-y-5 rounded-3xl bg-white p-6 shadow-sm sm:p-8">
                <div className="grid gap-4 sm:grid-cols-2">
                  <label className="text-sm font-semibold sm:col-span-2">Full name
                    <input name="customerName" required minLength={2} maxLength={120} autoComplete="name" className="mt-2 h-12 w-full rounded-xl border border-zinc-200 px-4 font-normal" />
                  </label>
                  <label className="text-sm font-semibold sm:col-span-2">Mobile number
                    <input name="customerPhone" type="tel" inputMode="tel" autoComplete="tel" required placeholder="+91 98765 43210" className="mt-2 h-12 w-full rounded-xl border border-zinc-200 px-4 font-normal" />
                    <span className="mt-1 block text-xs font-normal text-zinc-500">Enter a valid Indian 10-digit mobile number.</span>
                  </label>
                  <label className="text-sm font-semibold sm:col-span-2">Address
                    <input name="line1" required minLength={4} maxLength={200} autoComplete="address-line1" placeholder="House/flat, street, area" className="mt-2 h-12 w-full rounded-xl border border-zinc-200 px-4 font-normal" />
                  </label>
                  <label className="text-sm font-semibold sm:col-span-2">Apartment, landmark (optional)
                    <input name="line2" maxLength={200} autoComplete="address-line2" className="mt-2 h-12 w-full rounded-xl border border-zinc-200 px-4 font-normal" />
                  </label>
                  <label className="text-sm font-semibold">City
                    <input name="city" required minLength={2} maxLength={100} autoComplete="address-level2" className="mt-2 h-12 w-full rounded-xl border border-zinc-200 px-4 font-normal" />
                  </label>
                  <label className="text-sm font-semibold">State
                    <input name="state" required minLength={2} maxLength={100} autoComplete="address-level1" className="mt-2 h-12 w-full rounded-xl border border-zinc-200 px-4 font-normal" />
                  </label>
                  <label className="text-sm font-semibold sm:col-span-2">PIN code
                    <input name="pincode" required inputMode="numeric" pattern="[1-9][0-9]{5}" minLength={6} maxLength={6} autoComplete="postal-code" placeholder="6-digit PIN code" className="mt-2 h-12 w-full rounded-xl border border-zinc-200 px-4 font-normal" />
                  </label>
                </div>
                <label className="flex items-start gap-3 rounded-xl bg-[#f8f7f5] p-4 text-xs leading-5 text-zinc-600">
                  <input name="acceptNoRefunds" type="checkbox" required className="mt-0.5 accent-[#E60023]" />
                  <span>I understand checkout is prepaid only (no COD) and refunds are not offered except where required by applicable law. My order will be processed only after UPI payment is verified. <Link href="/terms" className="font-bold underline">Terms</Link></span>
                </label>
                <button disabled={busy} className="h-12 w-full rounded-full bg-[#E60023] text-sm font-bold text-white hover:bg-[#AD081B] disabled:opacity-50">
                  {busy ? "Preparing order…" : `Continue to UPI payment · ${formatInr(localTotal)}`}
                </button>
              </form>

              <aside className="h-fit rounded-3xl bg-white p-6 shadow-sm">
                <h2 className="font-bold">Order summary</h2>
                <ul className="mt-4 space-y-3">
                  {lines.map((line) => (
                    <li key={line.variantId} className="flex justify-between gap-3 text-sm">
                      <span className="min-w-0"><strong>{line.quantity} × {line.title}</strong><span className="block text-xs text-zinc-500">{line.spec}</span></span>
                      <span className="shrink-0">{formatInr(line.quantity * line.pricePaise)}</span>
                    </li>
                  ))}
                </ul>
                <div className="mt-5 space-y-2 border-t border-zinc-100 pt-4 text-sm">
                  <div className="flex justify-between"><span>Subtotal</span><span>{formatInr(localSubtotal)}</span></div>
                  <div className="flex justify-between"><span>Shipping</span><span>{formatInr(calculateCartTotal(localSubtotal).shippingPaise)}</span></div>
                  <div className="flex justify-between font-bold"><span>Total</span><span>{formatInr(localTotal)}</span></div>
                </div>
              </aside>
            </div>
          )}
          {(error || cartError) && <p role="alert" className="mt-4 rounded-xl bg-red-50 p-4 text-sm text-red-700">{error || cartError}</p>}
        </div>
      </main>
      <SiteFooter />
    </>
  );
}
