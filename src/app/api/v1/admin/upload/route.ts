import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { requireAdmin } from "@/lib/auth";
import { createPresignedUpload } from "@/lib/r2";
import { env } from "@/lib/env";

const schema = z.object({
  kind: z.enum(["public", "master"]),
  key: z.string()
    .min(1)
    .max(900)
    .regex(/^[A-Za-z0-9][A-Za-z0-9._/-]*$/)
    .refine((key) => !key.split("/").some((segment) => segment === "." || segment === "..")),
  contentType: z.string().min(1),
});

export async function POST(request: NextRequest) {
  const denied = await requireAdmin();
  if (denied) return denied;
  const parsed = schema.safeParse(await request.json());
  if (!parsed.success) return NextResponse.json({ error: "Invalid upload" }, { status: 400 });
  const bucket = parsed.data.kind === "public" ? env.R2_PUBLIC_BUCKET : env.R2_PRIVATE_BUCKET;
  if (!bucket) return NextResponse.json({ error: "R2 bucket is not configured" }, { status: 503 });
  if (parsed.data.kind === "master" && bucket === env.R2_PUBLIC_BUCKET && env.R2_PUBLIC_CDN_URL) {
    return NextResponse.json(
      { error: "Configure a separate private R2 bucket before uploading print masters" },
      { status: 503 },
    );
  }
  try {
    const prefix = parsed.data.kind === "public" ? "public" : "private";
    const key = `${prefix}/${parsed.data.key}`;
    const uploadUrl = await createPresignedUpload(key, bucket, parsed.data.contentType);
    const publicUrl = parsed.data.kind === "public" && env.R2_PUBLIC_CDN_URL
      ? `${env.R2_PUBLIC_CDN_URL.replace(/\/$/, "")}/${key.split("/").map(encodeURIComponent).join("/")}`
      : null;
    return NextResponse.json({ uploadUrl, key, publicUrl });
  } catch (error) {
    return NextResponse.json({ error: error instanceof Error ? error.message : "R2 upload failed" }, { status: 503 });
  }
}
