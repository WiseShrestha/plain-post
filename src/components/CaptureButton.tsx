"use client";

import { useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { Camera } from "lucide-react";
import { submitLetter } from "@/lib/client/submitLetter";

export function useLetterSubmit() {
  const router = useRouter();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  async function submit(file: Blob) {
    setBusy(true);
    setError(null);
    const result = await submitLetter(file);
    if (result.ok) router.push("/letter");
    else {
      setError(result.message);
      setBusy(false);
    }
  }
  return { busy, error, submit };
}

export function CaptureButton({ onFile, busy }: { onFile: (f: File) => void; busy: boolean }) {
  const input = useRef<HTMLInputElement>(null);
  return (
    <>
      <button
        type="button"
        disabled={busy}
        onClick={() => input.current?.click()}
        className="flex w-full items-center justify-center gap-4 rounded-2xl bg-blue-800 px-6 py-8 text-2xl font-bold text-white disabled:opacity-70"
      >
        <Camera aria-hidden className="size-10" />
        {busy ? "Reading your letter…" : "Take a photo of a letter"}
      </button>
      <input
        ref={input}
        type="file"
        accept="image/*"
        capture="environment"
        className="sr-only"
        aria-label="Choose a photo of a letter"
        tabIndex={-1}
        onChange={(e) => {
          const f = e.target.files?.[0];
          if (f) onFile(f);
          e.target.value = "";
        }}
      />
    </>
  );
}
