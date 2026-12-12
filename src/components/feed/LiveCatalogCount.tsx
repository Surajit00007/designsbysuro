"use client";

import { createRealtimeClient, type SealedLiveQuery } from "@neon/realtime/client";
import { RealtimeProvider, useLiveQuery } from "@neon/realtime-react";
import { useEffect, useMemo, useState } from "react";

type CatalogCount = { id: number; designCount: number };

function LiveCount({ query, initialCount }: { query: SealedLiveQuery<CatalogCount>; initialCount: number }) {
  const { data, status, error } = useLiveQuery(query, {
    initialData: [{ id: 1, designCount: initialCount }],
  });

  if (status === "error") {
    console.error("Neon Realtime catalog subscription failed", error);
    return <span>{initialCount} designs · live updates unavailable</span>;
  }

  return <span>{data?.[0]?.designCount ?? initialCount} designs · live</span>;
}

export default function LiveCatalogCount({ url, initialCount }: { url: string; initialCount: number }) {
  const client = useMemo(() => createRealtimeClient({ url }), [url]);
  const [query, setQuery] = useState<SealedLiveQuery<CatalogCount> | null>(null);
  const [error, setError] = useState(false);

  useEffect(() => {
    const controller = new AbortController();
    fetch("/api/neon/realtime/catalog-count", { signal: controller.signal })
      .then(async (response) => {
        if (!response.ok) throw new Error(`Realtime query request failed (${response.status})`);
        setQuery(await response.json() as SealedLiveQuery<CatalogCount>);
      })
      .catch((cause: unknown) => {
        if (controller.signal.aborted) return;
        console.error("Unable to load the Neon Realtime catalog query", cause);
        setError(true);
      });
    return () => controller.abort();
  }, []);

  if (error) return <span>{initialCount} designs · live updates unavailable</span>;
  if (!query) return <span>{initialCount} designs · connecting live feed</span>;

  return (
    <RealtimeProvider client={client}>
      <LiveCount query={query} initialCount={initialCount} />
    </RealtimeProvider>
  );
}
