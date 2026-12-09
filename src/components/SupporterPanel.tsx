"use client";

import { useState } from "react";
import { LetterCard } from "./LetterCard";
import type { Share } from "@/lib/share/types";
import { allowedVerdicts, type Verdict } from "@/lib/share/verdicts";

export const VERDICT_BUTTON: Record<Verdict, string> = {
  scam: "🚫 It's a scam — don't pay",
  real: "✓ It's real — go ahead",
  go_ahead: "✓ The card is right — go ahead",
  wait: "✋ Wait — talk to me first",
};

const STYLE: Record<Verdict, string> = {
  scam: "bg-red-800 text-white",
  real: "bg-green-800 text-white",
  go_ahead: "bg-green-800 text-white",
  wait: "border-2 border-amber-700 bg-amber-50 text-amber-950",
};

export function SupporterPanel({ id, share }: { id: string; share: Share | null }) {
  const [note, setNote] = useState("");
  const [state, setState] = useState<"idle" | "sending" | "sent" | "answered" | "failed">(
    share?.response ? "answered" : "idle",
  );

  if (!share) {
    return <p className="text-2xl font-bold">This link has expired. Ask the person who sent it to send it again.</p>;
  }

  async function send(verdict: Verdict) {
    setState("sending");
    try {
      const res = await fetch(`/api/share/${id}/respond`, {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify(note.trim() ? { verdict, note: note.trim() } : { verdict }),
      });
      setState(res.ok ? "sent" : res.status === 409 ? "answered" : "failed");
    } catch {
      setState("failed");
    }
  }

  return (
    <div className="flex flex-col gap-5">
      <h1 className="text-3xl font-bold">{share.personName} asked you to check this letter.</h1>
      {/* eslint-disable-next-line @next/next/no-img-element -- data URL from the share */}
      <img
        src={`data:image/jpeg;base64,${share.imageBase64}`}
        alt={`The letter ${share.personName} photographed`}
        className="w-full rounded-xl border-2 border-gray-300"
      />
      <h2 className="text-2xl font-bold">What Plain Post told {share.personName}</h2>
      {/* A flagged letter's number may be the scammer's: no one-tap call from here either. */}
      <LetterCard card={share.card} hideCall={share.card.scam.level !== "no_signs"} />

      {state === "answered" && <p className="text-2xl font-bold">{share.supporterName} already answered.</p>}
      {state === "sent" && <p className="text-2xl font-bold">Thank you. {share.personName} will see your answer.</p>}
      {(state === "idle" || state === "sending" || state === "failed") && (
        <>
          <label className="flex flex-col gap-2">
            <span className="font-bold">Add a note (optional)</span>
            <textarea
              value={note}
              onChange={(e) => setNote(e.target.value)}
              maxLength={500}
              rows={3}
              className="rounded-xl border-2 border-gray-700 p-3"
            />
          </label>
          <div className="flex flex-col gap-3">
            {allowedVerdicts(share.card.scam.level).map((v) => (
              <button
                key={v}
                type="button"
                disabled={state === "sending"}
                onClick={() => send(v)}
                className={`min-h-12 rounded-xl px-5 py-4 text-xl font-bold disabled:opacity-60 ${STYLE[v]}`}
              >
                {VERDICT_BUTTON[v]}
              </button>
            ))}
          </div>
          {state === "failed" && <p role="alert" className="font-bold text-red-900">That didn&apos;t send. Please try again.</p>}
        </>
      )}
    </div>
  );
}
