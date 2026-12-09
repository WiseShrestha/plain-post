"use client";

import { useEffect, useState } from "react";
import { CaptureButton, useLetterSubmit } from "@/components/CaptureButton";
import { TodoList } from "@/components/TodoList";
import { loadTodos, type Todo } from "@/lib/todos";
import { loadNames } from "@/lib/client/share";
import { LANGS, LANG_LABEL, loadLang, saveLang, type Lang } from "@/lib/i18n";

const NOTICE_KEY = "pp:notice";
const SAMPLES = [
  { label: "water bill", src: "/samples/water-bill.jpg" },
  { label: "electricity cut-off", src: "/samples/electricity-cutoff-scam.jpg" },
];

export default function Home() {
  const { busy, error, submit } = useLetterSubmit();
  const [todos, setTodos] = useState<Todo[]>([]);
  const [supporter, setSupporter] = useState<string | undefined>();
  const [showNotice, setShowNotice] = useState(false);
  const [lang, setLang] = useState<Lang>("en");
  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- read browser storage once after hydration (page is prerendered)
    setTodos(loadTodos());
    setSupporter(loadNames()?.supporter);
    setShowNotice(localStorage.getItem(NOTICE_KEY) !== "1");
    setLang(loadLang());
  }, []);

  async function trySample(src: string) {
    const res = await fetch(src);
    submit(await res.blob());
  }

  return (
    <main className="mx-auto flex w-full max-w-xl flex-col gap-6 p-5">
      <h1 className="text-3xl font-bold">Plain Post</h1>
      <p className="-mt-4">Understand your letters. Check them. Do them.</p>
      {showNotice && (
        <div className="flex flex-col gap-3 rounded-2xl border-2 border-gray-700 bg-gray-50 p-4">
          <p>Your letter is sent to an AI to read it. We don&apos;t keep it unless you share it.</p>
          <button
            type="button"
            className="min-h-12 self-start rounded-xl border-2 border-gray-800 px-6 py-2 font-bold"
            onClick={() => {
              localStorage.setItem(NOTICE_KEY, "1");
              setShowNotice(false);
            }}
          >
            OK
          </button>
        </div>
      )}
      <fieldset className="flex flex-col gap-2">
        <legend className="mb-2 text-xl font-bold">Card language · कार्ड की भाषा</legend>
        <div className="flex gap-3">
          {LANGS.map((l) => (
            <button
              key={l}
              type="button"
              lang={l}
              aria-pressed={lang === l}
              onClick={() => {
                saveLang(l);
                setLang(l);
              }}
              className={`min-h-12 flex-1 rounded-xl border-2 border-blue-800 px-4 py-2 text-xl font-bold ${lang === l ? "bg-blue-800 text-white" : "text-blue-900"}`}
            >
              {LANG_LABEL[l]}
            </button>
          ))}
        </div>
      </fieldset>
      <CaptureButton onFile={submit} busy={busy} />
      <p className="text-center">You can also choose a picture you already took.</p>
      {error && (
        <p role="alert" className="rounded-xl border-2 border-red-700 bg-red-50 p-4 font-bold text-red-900">
          {error}
        </p>
      )}
      <TodoList todos={todos} supporterName={supporter} />
      <section aria-labelledby="samples-heading" className="flex flex-col gap-2">
        <h2 id="samples-heading" className="text-xl font-bold">No letter to hand?</h2>
        {SAMPLES.map((s) => (
          <button
            key={s.src}
            type="button"
            disabled={busy}
            onClick={() => trySample(s.src)}
            className="min-h-12 rounded-xl border-2 border-blue-800 px-4 py-2 text-left font-bold text-blue-900"
          >
            Try a sample letter: {s.label}
          </button>
        ))}
      </section>
    </main>
  );
}
