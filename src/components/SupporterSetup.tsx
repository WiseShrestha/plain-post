"use client";

import { useState } from "react";
import type { Names } from "@/lib/client/share";

const input = "min-h-12 rounded-xl border-2 border-gray-700 px-3 py-2";

export function SupporterSetup({ onSave }: { onSave: (n: Names) => void }) {
  const [supporter, setSupporter] = useState("");
  const [me, setMe] = useState("");
  return (
    <form
      className="flex flex-col gap-4 rounded-2xl border-2 border-blue-800 p-4"
      onSubmit={(e) => {
        e.preventDefault();
        if (supporter.trim() && me.trim()) onSave({ supporter: supporter.trim(), me: me.trim() });
      }}
    >
      <label className="flex flex-col gap-2">
        <span className="font-bold">Who do you trust to check your letters?</span>
        <input className={input} value={supporter} onChange={(e) => setSupporter(e.target.value)} maxLength={40} required />
      </label>
      <label className="flex flex-col gap-2">
        <span className="font-bold">What&apos;s your first name?</span>
        <input className={input} value={me} onChange={(e) => setMe(e.target.value)} maxLength={40} required />
      </label>
      <button type="submit" className="min-h-12 rounded-xl bg-blue-800 px-5 py-3 text-xl font-bold text-white">
        Save and send
      </button>
    </form>
  );
}
