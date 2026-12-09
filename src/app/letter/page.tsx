"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { LetterCard } from "@/components/LetterCard";
import { ReadAloud } from "@/components/ReadAloud";
import { cardRows } from "@/lib/card/sentences";
import { loadCurrent, type Current } from "@/lib/client/submitLetter";

export default function LetterPage() {
  const [current, setCurrent] = useState<Current | null | undefined>(undefined);
  const [highlight, setHighlight] = useState<number | null>(null);
  useEffect(() => setCurrent(loadCurrent()), []);

  return (
    <main className="mx-auto flex w-full max-w-xl flex-col gap-5 p-5">
      <nav className="flex items-center justify-between">
        <Link href="/" className="min-h-12 rounded-lg px-2 py-2 text-xl font-bold underline">◀ Back</Link>
        {current?.card.readable && (
          <ReadAloud sentences={cardRows(current.card).map((r) => r.text)} onSentence={setHighlight} />
        )}
      </nav>
      {current === null && <p>There is no letter here yet. Go back and take a photo.</p>}
      {current && <LetterCard card={current.card} highlight={highlight} />}
    </main>
  );
}
