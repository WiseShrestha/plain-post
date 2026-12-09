"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { LetterCard } from "@/components/LetterCard";
import { ReadAloud } from "@/components/ReadAloud";
import { SupporterSetup } from "@/components/SupporterSetup";
import { cardRows } from "@/lib/card/sentences";
import { loadCurrent, saveCurrent, type Current } from "@/lib/client/submitLetter";
import { loadNames, saveNames, shareLetter, type Names } from "@/lib/client/share";
import { useShareStatus } from "@/lib/client/shareStatus";
import { bannerFor } from "@/lib/share/verdicts";

export default function LetterPage() {
  const [current, setCurrent] = useState<Current | null | undefined>(undefined);
  const [names, setNames] = useState<Names | null>(null);
  const [highlight, setHighlight] = useState<number | null>(null);
  const [asking, setAsking] = useState(false);
  const [copyUrl, setCopyUrl] = useState<string | null>(null);
  const [shareError, setShareError] = useState(false);

  useEffect(() => {
    setCurrent(loadCurrent());
    setNames(loadNames());
  }, []);

  const view = useShareStatus(current?.shareId);
  const supporter = names?.supporter ?? "someone you trust";
  const { banner, notes, hideCall } = bannerFor(view, supporter);

  async function doShare(n: Names) {
    if (!current) return;
    setShareError(false);
    const result = await shareLetter(current, n, window.location.origin);
    if (!result.ok) {
      setShareError(true);
      return;
    }
    const next = { ...current, shareId: result.id };
    saveCurrent(next);
    setCurrent(next);
    setCopyUrl(result.shared ? null : result.url);
  }

  function onShare() {
    if (names) doShare(names);
    else setAsking(true);
  }

  return (
    <main className="mx-auto flex w-full max-w-xl flex-col gap-5 p-5">
      <nav className="flex items-center justify-between">
        <Link href="/" className="min-h-12 rounded-lg px-2 py-2 text-xl font-bold underline">◀ Back</Link>
        {current?.card.readable && (
          <ReadAloud
            sentences={cardRows(current.card, banner && { text: banner.text, icon: banner.icon }).map((r) => r.text)}
            onSentence={setHighlight}
          />
        )}
      </nav>
      {current === null && <p>There is no letter here yet. Go back and take a photo.</p>}
      {current && (
        <LetterCard
          card={current.card}
          banner={banner}
          bannerNotes={notes}
          hideCall={hideCall}
          highlight={highlight}
          supporterName={names?.supporter}
          onShare={current.card.readable ? onShare : undefined}
        />
      )}
      {asking && !names && (
        <SupporterSetup
          onSave={(n) => {
            saveNames(n);
            setNames(n);
            setAsking(false);
            doShare(n);
          }}
        />
      )}
      {copyUrl && (
        <div className="flex flex-col gap-2 rounded-2xl border-2 border-gray-700 p-4">
          <p className="font-bold">Send this link to {supporter}:</p>
          <p className="break-all">{copyUrl}</p>
          <button
            type="button"
            className="min-h-12 rounded-xl bg-blue-800 px-5 py-3 text-xl font-bold text-white"
            onClick={() => navigator.clipboard?.writeText(copyUrl)}
          >
            Copy link
          </button>
        </div>
      )}
      {shareError && (
        <p role="alert" className="font-bold text-red-900">I couldn&apos;t send this right now. Please try again.</p>
      )}
    </main>
  );
}
