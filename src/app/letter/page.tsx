"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { LetterCard } from "@/components/LetterCard";
import { loadCurrent, type Current } from "@/lib/client/submitLetter";

export default function LetterPage() {
  const [current, setCurrent] = useState<Current | null | undefined>(undefined);
  useEffect(() => setCurrent(loadCurrent()), []);

  return (
    <main className="mx-auto flex w-full max-w-xl flex-col gap-5 p-5">
      <nav className="flex items-center justify-between">
        <Link href="/" className="min-h-12 rounded-lg px-2 py-2 text-xl font-bold underline">◀ Back</Link>
      </nav>
      {current === null && <p>There is no letter here yet. Go back and take a photo.</p>}
      {current && <LetterCard card={current.card} />}
    </main>
  );
}
