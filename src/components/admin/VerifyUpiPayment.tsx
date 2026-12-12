"use client";

import { useState } from "react";

export default function VerifyUpiPayment({ orderId }: { orderId: string }) {
  const [message, setMessage] = useState("");
  const [busy, setBusy] = useState(false);

  async function updatePayment(paymentStatus: "VERIFIED" | "REJECTED") {
    setBusy(true);
    setMessage("");
    try {
      const response = await fetch(`/api/v1/admin/orders/${orderId}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ paymentStatus }),
      });
      const data = await response.json() as { error?: string };
      if (!response.ok) {
        setMessage(data.error ?? "Could not update payment status.");
        return;
      }
      window.location.reload();
    } catch (error) {
      console.error("Could not update UPI payment status", error);
      setMessage("Could not reach the server. Please try again.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="mt-3 flex flex-wrap items-center gap-2">
      <button disabled={busy} onClick={() => updatePayment("VERIFIED")} className="rounded-full bg-emerald-700 px-4 py-2 text-xs font-bold text-white disabled:opacity-50">
        Confirm payment received
      </button>
      <button disabled={busy} onClick={() => updatePayment("REJECTED")} className="rounded-full border border-red-200 px-4 py-2 text-xs font-bold text-red-700 disabled:opacity-50">
        Reject payment
      </button>
      {message && <p role="alert" className="w-full text-xs text-red-700">{message}</p>}
    </div>
  );
}
