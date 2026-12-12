import { inngest } from "@/jobs/inngest";

export const syncInstagram = inngest.createFunction(
  { id: "sync-instagram", triggers: [{ cron: "0 */6 * * *" }] },
  async () => ({ refreshed: false, message: "Instagram avatar cache is ready for R2 upload" }),
);
