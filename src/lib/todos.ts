import type { IconKey, LetterCard } from "@/lib/card/schema";
import { isFlagged, type CardOpts } from "@/lib/card/sentences";

export type Todo = {
  id: string;
  title: string;
  icon: IconKey;
  date: string;
  time: string | null;
  plain: string;
  done: boolean;
  shareId?: string;
  /** Set when the supporter said "go ahead" or "it's real". */
  checked?: boolean;
};

const KEY = "pp:todos";

/** Flagged letters only become to-dos once a supporter has cleared them. */
export function todoFromCard(card: LetterCard, opts: CardOpts = {}): Todo | null {
  if (!card.readable || !card.deadline || card.actions.length === 0 || isFlagged(card, opts)) return null;
  const first = card.actions[0];
  return {
    id: crypto.randomUUID(),
    title: first.text,
    icon: first.icon,
    date: card.deadline.date,
    time: card.deadline.time,
    plain: card.deadline.plain,
    done: false,
  };
}

function read(): Todo[] {
  try {
    const parsed = JSON.parse(localStorage.getItem(KEY) ?? "[]");
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}
const write = (todos: Todo[]) => localStorage.setItem(KEY, JSON.stringify(todos));

export function loadTodos(): Todo[] {
  return read().sort((a, b) => Number(a.done) - Number(b.done) || a.date.localeCompare(b.date));
}

export function saveTodo(t: Todo): void {
  write([...read().filter((x) => x.id !== t.id), t]);
}

export function updateTodo(id: string, patch: Partial<Todo>): void {
  write(read().map((x) => (x.id === id ? { ...x, ...patch } : x)));
}

export function markDone(id: string): void {
  updateTodo(id, { done: true });
}

export function removeTodo(id: string): void {
  write(read().filter((x) => x.id !== id));
}
