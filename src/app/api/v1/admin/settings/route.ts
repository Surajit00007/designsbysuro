import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { query, type StoreSettingsRow } from "@/lib/db";
import { requireAdmin } from "@/lib/auth";

const schema = z.object({
  whatsappNumber: z.string().optional(),
  instagramHandle: z.string().optional(),
  instagramAvatarUrl: z.string().url().nullable().optional(),
  freeShippingThreshold: z.number().int().optional(),
  flatShippingFee: z.number().int().optional(),
});

export async function PATCH(request: NextRequest) {
  const denied = await requireAdmin();
  if (denied) return denied;
  const parsed = schema.safeParse(await request.json());
  if (!parsed.success) return NextResponse.json({ error: "Invalid settings" }, { status: 400 });
  const values = {
    whatsappNumber: parsed.data.whatsappNumber ?? "919876543210",
    instagramHandle: parsed.data.instagramHandle ?? "surajit_unfiltered",
    instagramAvatarUrl: parsed.data.instagramAvatarUrl ?? null,
    freeShippingThreshold: parsed.data.freeShippingThreshold ?? 49900,
    flatShippingFee: parsed.data.flatShippingFee ?? 5900,
  };
  const columns = {
    whatsappNumber: '"whatsappNumber"',
    instagramHandle: '"instagramHandle"',
    instagramAvatarUrl: '"instagramAvatarUrl"',
    freeShippingThreshold: '"freeShippingThreshold"',
    flatShippingFee: '"flatShippingFee"',
  } as const;
  const entries = Object.entries(parsed.data) as Array<[keyof typeof columns, unknown]>;
  const updates = entries.map(([key]) => `${columns[key]} = EXCLUDED.${columns[key]}`);
  if (updates.length) updates.push('"updatedAt" = now()');
  const conflict = updates.length ? `DO UPDATE SET ${updates.join(", ")}` : "DO NOTHING";
  let [settings] = await query<StoreSettingsRow>(
    `INSERT INTO "StoreSettings" (
      "id", "whatsappNumber", "instagramHandle", "instagramAvatarUrl",
      "freeShippingThreshold", "flatShippingFee"
    ) VALUES (1, $1, $2, $3, $4, $5)
    ON CONFLICT ("id") ${conflict}
    RETURNING *`,
    [
      values.whatsappNumber, values.instagramHandle, values.instagramAvatarUrl,
      values.freeShippingThreshold, values.flatShippingFee,
    ],
  );
  if (!settings) {
    [settings] = await query<StoreSettingsRow>(`SELECT * FROM "StoreSettings" WHERE "id" = 1`);
  }
  if (!settings) throw new Error("Unable to load store settings from Neon");
  return NextResponse.json({ settings });
}
