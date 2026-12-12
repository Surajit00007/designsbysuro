import { inngest } from "@/jobs/inngest";
import { env } from "@/lib/env";

export const syncPinterest = inngest.createFunction(
  { id: "sync-pinterest", triggers: [{ cron: "0 */12 * * *" }] },
  async () => {
    if (!env.PINTEREST_ACCESS_TOKEN) return { synced: 0, reason: "PINTEREST_ACCESS_TOKEN missing" };
    return { synced: 0, message: "Pinterest sync is ready for board mapping" };
  },
);
