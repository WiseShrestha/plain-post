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
import { loadTodos, markDone, removeTodo, saveTodo, todoFromCard, updateTodo } from "@/lib/todos";
import { downloadIcs } from "@/lib/ics";

export default function LetterPage() {
  const [current, setCurrent] = useState<Current | null | undefined>(undefined);
  const [names, setNames] = useState<Names | null>(null);
  const [highlight, setHighlight] = useState<number | null>(null);
  const [asking, setAsking] = useState(false);
  const [copyUrl, setCopyUrl] = useState<string | null>(null);
  const [shareError, setShareError] = useState(false);
  const [doneNow, setDoneNow] = useState(false);

  useEffect(() => {
    let c = loadCurrent();
    if (c && !c.todoId) {
      const todo = todoFromCard(c.card);
      if (todo) {
        saveTodo(todo);
        c = { ...c, todoId: todo.id };
        saveCurrent(c);
      }
    }
    // eslint-disable-next-line react-hooks/set-state-in-effect -- read browser storage once after hydration (page is prerendered)
    setCurrent(c);
    setNames(loadNames());
  }, []);

  const view = useShareStatus(current?.shareId);
  const todoId = current?.todoId;
  const verdict = view && view !== "waiting" ? view.verdict : null;
  const cleared = verdict === "go_ahead" || verdict === "real";
  useEffect(() => {
    if (!current || !verdict) return;
    if (verdict === "scam" && current.todoId) removeTodo(current.todoId);
    if (!cleared) return;
    if (current.todoId) {
      updateTodo(current.todoId, { checked: true });
      return;
    }
    // A flagged letter becomes a to-do only once the supporter clears it.
    const todo = todoFromCard(current.card, { cleared: true });
    if (!todo) return;
    saveTodo({ ...todo, checked: true, shareId: current.shareId });
    const next = { ...current, todoId: todo.id };
    saveCurrent(next);
    // eslint-disable-next-line react-hooks/set-state-in-effect -- records the new to-do once, when the verdict arrives
    setCurrent(next);
  }, [current, verdict, cleared]);
  const todo = todoId && verdict !== "scam" ? loadTodosSafe().find((t) => t.id === todoId) : undefined;
  const supporter = names?.supporter ?? "someone you trust";
  const { banner, notes, hideCall } = bannerFor(view, supporter, current?.card.scam.level, current?.card.lang);

  async function doShare(n: Names) {
    if (!current) return;
    setShareError(false);
    const result = await shareLetter(current, n, window.location.origin);
    if (!result.ok) {
      setShareError(true);
      return;
    }
    const next = { ...current, shareId: result.id };
    if (current.todoId) updateTodo(current.todoId, { shareId: result.id });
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
            sentences={cardRows(current.card, banner && { text: banner.text, icon: banner.icon }, { cleared }).map((r) => r.text)}
            onSentence={setHighlight}
            lang={current.card.lang}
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
          cleared={cleared}
          highlight={highlight}
          supporterName={names?.supporter}
          onShare={current.card.readable ? onShare : undefined}
          onDone={
            todo && !todo.done && !doneNow
              ? () => {
                  markDone(todo.id);
                  setDoneNow(true);
                }
              : undefined
          }
          onCalendar={todo ? () => downloadIcs(todo) : undefined}
        />
      )}
      {doneNow && <p className="text-2xl font-bold text-green-900">Well done! I ticked it off your list.</p>}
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

function loadTodosSafe() {
  return typeof window === "undefined" ? [] : loadTodos();
}
