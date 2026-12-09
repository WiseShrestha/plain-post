"use client";

import { useEffect, useState } from "react";
import type { Share } from "@/lib/share/types";
import type { VerdictView } from "@/lib/share/verdicts";

export type ShareStatus = VerdictView | "gone" | "unknown";

export async function fetchShareStatus(id: string): Promise<ShareStatus> {
  try {
    const res = await fetch(`/api/share/${id}?status=1`, { cache: "no-store" });
    if (res.status === 404) return "gone";
    if (!res.ok) return "unknown";
    const share = (await res.json()) as Pick<Share, "response">;
    if (!share.response) return "waiting";
    const { verdict, note } = share.response;
    return note ? { verdict, note } : { verdict };
  } catch {
    return "unknown";
  }
}

/** Polls every 10 s while the page is visible, until a verdict arrives or the share is gone. */
export function useShareStatus(id: string | undefined): VerdictView | null {
  // Result for the id it was fetched for; a new id starts as "waiting" until its first answer.
  const [state, setState] = useState<{ id: string; view: VerdictView | null } | null>(null);
  const setView = (view: VerdictView | null) => id && setState({ id, view });
  useEffect(() => {
    if (!id) return;
    let stopped = false;
    const tick = async () => {
      if (document.visibilityState === "hidden") return;
      const s = await fetchShareStatus(id);
      if (stopped || s === "unknown") return;
      if (s === "gone") {
        setView(null);
        stop();
      } else {
        setView(s);
        if (s !== "waiting") stop();
      }
    };
    const timer = setInterval(tick, 10_000);
    const stop = () => {
      stopped = true;
      clearInterval(timer);
    };
    tick();
    return stop;
    // eslint-disable-next-line react-hooks/exhaustive-deps -- setView only closes over id
  }, [id]);
  if (!id) return null;
  return state?.id === id ? state.view : "waiting";
}
