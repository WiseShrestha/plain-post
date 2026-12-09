"use client";

import { useEffect, useState } from "react";
import { CaptureButton, useLetterSubmit } from "@/components/CaptureButton";
import { TodoList } from "@/components/TodoList";
import { loadTodos, type Todo } from "@/lib/todos";
import { loadNames } from "@/lib/client/share";

export default function Home() {
  const { busy, error, submit } = useLetterSubmit();
  const [todos, setTodos] = useState<Todo[]>([]);
  const [supporter, setSupporter] = useState<string | undefined>();
  useEffect(() => {
    setTodos(loadTodos());
    setSupporter(loadNames()?.supporter);
  }, []);

  return (
    <main className="mx-auto flex w-full max-w-xl flex-col gap-6 p-5">
      <h1 className="text-3xl font-bold">Plain Post</h1>
      <CaptureButton onFile={submit} busy={busy} />
      <p className="text-center">You can also choose a picture you already took.</p>
      {error && (
        <p role="alert" className="rounded-xl border-2 border-red-700 bg-red-50 p-4 font-bold text-red-900">
          {error}
        </p>
      )}
      <TodoList todos={todos} supporterName={supporter} />
    </main>
  );
}
