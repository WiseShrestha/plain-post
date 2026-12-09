import type { Todo } from "@/lib/todos";
import { ICONS } from "@/lib/card/icons";

export function TodoList({ todos, supporterName }: { todos: Todo[]; supporterName?: string }) {
  return (
    <section aria-labelledby="todos-heading" className="flex flex-col gap-3">
      <h2 id="todos-heading" className="text-2xl font-bold">My to-dos</h2>
      {todos.length === 0 && <p>Nothing to do right now.</p>}
      <ul className="flex flex-col gap-3">
        {todos.map((t) => {
          const Icon = ICONS[t.icon];
          return (
            <li key={t.id} className={`flex items-start gap-4 rounded-xl border-2 p-3 ${t.done ? "border-gray-300 text-gray-600" : "border-gray-700"}`}>
              <Icon aria-hidden className="mt-1 size-8 shrink-0" />
              <div className="flex flex-col">
                <span className={`font-bold ${t.done ? "line-through" : ""}`}>{t.title}</span>
                <span>By {t.plain}</span>
                {t.done && <span>Done</span>}
                {t.checked && supporterName && <span className="text-green-900">✓ {supporterName} checked this</span>}
              </div>
            </li>
          );
        })}
      </ul>
    </section>
  );
}
