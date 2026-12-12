import { serve } from "inngest/next";
import { inngest } from "@/jobs/inngest";
import { syncPinterest } from "@/jobs/sync-pinterest";
import { syncInstagram } from "@/jobs/sync-instagram";

export const { GET, POST, PUT } = serve({
  client: inngest,
  functions: [syncPinterest, syncInstagram],
});
