"use client";

export default function AdminSettingsPage() {
  async function save(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    await fetch("/api/v1/admin/settings", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        whatsappNumber: form.get("whatsappNumber"),
        instagramHandle: form.get("instagramHandle"),
        freeShippingThreshold: Number(form.get("freeShippingThreshold")),
        flatShippingFee: Number(form.get("flatShippingFee")),
      }),
    });
  }
  return (
    <div><h1 className="font-[var(--font-space-grotesk)] text-3xl font-bold">Settings</h1><form onSubmit={save} className="mt-8 max-w-xl space-y-3 rounded-2xl bg-white p-6"><input name="whatsappNumber" placeholder="919876543210" className="h-11 w-full rounded-lg border px-3" /><input name="instagramHandle" placeholder="surajit_unfiltered" className="h-11 w-full rounded-lg border px-3" /><input name="freeShippingThreshold" type="number" defaultValue={49900} className="h-11 w-full rounded-lg border px-3" /><input name="flatShippingFee" type="number" defaultValue={5900} className="h-11 w-full rounded-lg border px-3" /><button className="h-11 w-full rounded-full bg-[#111111] text-sm font-bold text-white">Save settings</button></form></div>
  );
}
