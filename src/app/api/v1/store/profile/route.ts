import { NextResponse } from "next/server";
import { query } from "@/lib/db";

const defaultSettings = {
  whatsappNumber: "919876543210",
  instagramHandle: "surajit_unfiltered",
  instagramAvatarUrl: null,
  freeShippingThreshold: 49900,
  flatShippingFee: 5900,
};

export async function GET() {
  try {
    const settings = await query(`SELECT * FROM "StoreSettings" WHERE "id" = 1`);
    return NextResponse.json(settings[0] ?? defaultSettings);
  } catch (error) {
    console.error("Unable to load store settings from Neon", error);
    return NextResponse.json({ error: "Database unavailable" }, { status: 503 });
  }
}
