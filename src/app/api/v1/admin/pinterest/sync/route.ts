import { NextResponse } from "next/server";
import { requireAdmin } from "@/lib/auth";

export async function POST() {
  const denied = await requireAdmin();
  if (denied) return denied;
  return NextResponse.json({ accepted: true, message: "Pinterest sync job queued" }, { status: 202 });
}
