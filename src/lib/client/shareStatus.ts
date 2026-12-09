"use client";

import { useEffect, useState } from "react";
import type { Share } from "@/lib/share/types";
import type { VerdictView } from "@/lib/share/verdicts";

export type ShareStatus = VerdictView | "gone" | "unknown";

export async function fetchShareStatus(id: string): Promise<ShareStatus> {
  try {
    const res = await fetch(`/api/share/${id}`, { cache: "no-store" });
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
  const [view, setView] = useState<VerdictView | null>(null);
  useEffect(() => {
    if (!id) return;
    setView("waiting");
    let stopped = false;
    let timer: ReturnType<typeof setInterval> | undefined;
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
    const stop = () => {
      stopped = true;
      if (timer) clearInterval(timer);
    };
    tick();
    timer = setInterval(tick, 10_000);
    return stop;
  }, [id]);
  return view;
}
