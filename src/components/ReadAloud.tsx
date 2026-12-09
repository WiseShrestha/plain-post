"use client";

import { useEffect, useState } from "react";
import { Square, Volume2 } from "lucide-react";
import { SPEECH_LANG, t, type Lang } from "@/lib/i18n";

type Props = { sentences: string[]; onSentence: (i: number | null) => void; lang?: Lang };

export function ReadAloud({ sentences, onSentence, lang = "en" }: Props) {
  const [supported, setSupported] = useState(false);
  const [speaking, setSpeaking] = useState(false);
  // eslint-disable-next-line react-hooks/set-state-in-effect -- check for speech support once after hydration (page is prerendered)
  useEffect(() => setSupported(typeof window !== "undefined" && !!window.speechSynthesis), []);
  useEffect(() => () => window.speechSynthesis?.cancel(), []);
  if (!supported) return null;

  function start() {
    window.speechSynthesis.cancel();
    sentences.forEach((text, i) => {
      const u = new SpeechSynthesisUtterance(text);
      u.rate = 0.9;
      u.lang = SPEECH_LANG[lang];
      u.onstart = () => onSentence(i);
      if (i === sentences.length - 1) {
        u.onend = () => {
          setSpeaking(false);
          onSentence(null);
        };
      }
      window.speechSynthesis.speak(u);
    });
    setSpeaking(true);
  }

  function stop() {
    window.speechSynthesis.cancel();
    setSpeaking(false);
    onSentence(null);
  }

  return (
    <button
      type="button"
      onClick={speaking ? stop : start}
      className="flex min-h-12 items-center gap-2 rounded-xl border-2 border-gray-800 px-4 py-2 text-xl font-bold"
    >
      {speaking ? <Square aria-hidden className="size-6" /> : <Volume2 aria-hidden className="size-6" />}
      {speaking ? t(lang).stopReading : t(lang).readIt}
    </button>
  );
}
