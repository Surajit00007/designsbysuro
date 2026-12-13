"use client";

import { Check, Minus, Plus, Trash2, X } from "lucide-react";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import { calculateCartTotal, formatInr } from "@/lib/pricing";
import { useBodyScrollLock } from "@/hooks/useBodyScrollLock";

type CartLine = { variantId: string; title: string; spec: string; quantity: number; pricePaise: number };

function subscribeToCart(onChange: () => void) {
  window.addEventListener("cart-updated", onChange);
  window.addEventListener("storage", onChange);
  return () => {
    window.removeEventListener("cart-updated", onChange);
    window.removeEventListener("storage", onChange);
  };
}

function getCartSnapshot() {
  return localStorage.getItem("dbs-cart") ?? "[]";
}

export default function CartDrawer() {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [addedItem, setAddedItem] = useState<string | null>(null);
  const toastTimer = useRef<number | null>(null);
  const cartSnapshot = useSyncExternalStore(subscribeToCart, getCartSnapshot, () => "[]");
  const lines = JSON.parse(cartSnapshot) as CartLine[];
  useBodyScrollLock(open);

  useEffect(() => {
    const openHandler = () => setOpen(true);
    const itemAddedHandler = (event: Event) => {
      const { title } = (event as CustomEvent<{ title: string }>).detail;
      setAddedItem(title);
      if (toastTimer.current !== null) window.clearTimeout(toastTimer.current);
      toastTimer.current = window.setTimeout(() => {
        setAddedItem(null);
        toastTimer.current = null;
      }, 3000);
    };
    window.addEventListener("open-cart", openHandler);
    window.addEventListener("cart-item-added", itemAddedHandler);
    return () => {
      window.removeEventListener("open-cart", openHandler);
      window.removeEventListener("cart-item-added", itemAddedHandler);
      if (toastTimer.current !== null) window.clearTimeout(toastTimer.current);
    };
  }, []);

  useEffect(() => {
    if (!open) return;
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") setOpen(false);
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [open]);

  const save = (next: CartLine[]) => {
    localStorage.setItem("dbs-cart", JSON.stringify(next));
    window.dispatchEvent(new CustomEvent("cart-updated"));
  };
  const subtotal = lines.reduce((sum, line) => sum + line.quantity * line.pricePaise, 0);
  const totals = calculateCartTotal(subtotal);
  const progress = Math.min(100, (subtotal / 49900) * 100);
  return (
    <>
      {addedItem && (
        <div className="pointer-events-none fixed inset-x-4 bottom-5 z-[80] flex justify-center">
          <div role="status" aria-live="polite" aria-atomic="true" className="pointer-events-auto flex w-full max-w-sm items-center gap-3 rounded-2xl bg-[#111111] px-4 py-3 text-white shadow-2xl ring-1 ring-white/10">
            <span className="grid h-9 w-9 shrink-0 place-items-center rounded-full bg-[#E60023]">
              <Check className="h-4 w-4" />
            </span>
            <span className="min-w-0 flex-1">
              <strong className="block truncate text-sm">{addedItem}</strong>
              <span className="block text-xs text-white/65">Added to your cart successfully</span>
            </span>
            <button onClick={() => setAddedItem(null)} aria-label="Dismiss notification" className="rounded-full p-1 text-white/65 transition hover:bg-white/10 hover:text-white">
              <X className="h-4 w-4" />
            </button>
          </div>
        </div>
      )}
      {open && (
        <div className="fixed inset-0 z-[70] bg-black/40" onMouseDown={() => setOpen(false)}>
          <aside
            onMouseDown={(event) => event.stopPropagation()}
            role="dialog"
            aria-modal="true"
            aria-labelledby="cart-drawer-title"
            className="ml-auto flex h-full w-full max-w-md flex-col bg-white p-4 pb-[calc(1rem+env(safe-area-inset-bottom))] shadow-2xl sm:p-5 sm:pb-5"
          >
            <div className="flex items-center justify-between">
              <h2 id="cart-drawer-title" className="font-[var(--font-space-grotesk)] text-xl font-bold">Your Cart</h2>
              <button onClick={() => setOpen(false)} aria-label="Close cart" className="grid h-11 w-11 place-items-center rounded-full hover:bg-zinc-100"><X /></button>
            </div>
            <div className="mt-5">
              <div className="mb-2 flex justify-between text-xs">
                <span>{subtotal >= 49900 ? "Free shipping unlocked" : `${formatInr(49900 - subtotal)} away from free shipping`}</span>
                <span>{Math.round(progress)}%</span>
              </div>
              <div className="h-2 overflow-hidden rounded-full bg-[#F2F2F2]">
                <div className="h-full rounded-full bg-[#E60023]" style={{ width: `${progress}%` }} />
              </div>
            </div>
            <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain py-5">
              {lines.length === 0 ? (
                <p className="text-sm text-zinc-500">Your cart is empty.</p>
              ) : (
                lines.map((line) => (
                  <div key={line.variantId} className="mb-4 flex items-center justify-between gap-2 border-b border-zinc-100 pb-4">
                    <div className="min-w-0 flex-1">
                      <strong className="block break-words text-sm">{line.title}</strong>
                      <p className="break-words text-xs text-zinc-500">{line.spec}</p>
                      <p className="mt-1 font-mono text-sm">{formatInr(line.pricePaise)}</p>
                    </div>
                    <div className="flex shrink-0 items-center gap-1.5 sm:gap-2">
                      <button
                        onClick={() => save(lines.map((value) =>
                          value.variantId === line.variantId
                            ? { ...value, quantity: Math.max(1, value.quantity - 1) }
                            : value,
                        ))}
                        className="rounded-full border p-1"
                        aria-label={`Decrease quantity of ${line.title}`}
                      >
                        <Minus className="h-3 w-3" />
                      </button>
                      <span className="text-sm">{line.quantity}</span>
                      <button
                        onClick={() => save(lines.map((value) =>
                          value.variantId === line.variantId
                            ? { ...value, quantity: Math.min(50, value.quantity + 1) }
                            : value,
                        ))}
                        className="rounded-full border p-1"
                        aria-label={`Increase quantity of ${line.title}`}
                      >
                        <Plus className="h-3 w-3" />
                      </button>
                      <button
                        onClick={() => save(lines.filter((value) => value.variantId !== line.variantId))}
                        className="ml-1 rounded-full border border-zinc-200 p-1.5 text-zinc-500 transition hover:border-[#E60023] hover:text-[#E60023] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#E60023]"
                        aria-label={`Remove ${line.title} from cart`}
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </div>
                ))
              )}
            </div>
            <div className="border-t pt-4">
              <div className="flex justify-between text-sm"><span>Subtotal</span><span className="font-mono">{formatInr(totals.subtotalPaise)}</span></div>
              <div className="mt-2 flex justify-between text-sm"><span>Shipping</span><span className="font-mono">{formatInr(totals.shippingPaise)}</span></div>
              <div className="mt-4 flex justify-between font-bold"><span>Total</span><span className="font-mono">{formatInr(totals.totalPaise)}</span></div>
              <button
                onClick={() => { setOpen(false); router.push("/checkout"); }}
                disabled={lines.length === 0}
                className="mt-5 h-12 w-full rounded-full bg-[#111111] text-sm font-bold text-white disabled:cursor-not-allowed disabled:opacity-40"
              >
                Continue to checkout
              </button>
            </div>
          </aside>
        </div>
      )}
    </>
  );
}
