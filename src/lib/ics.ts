import type { Todo } from "./todos";

const esc = (s: string) => s.replace(/\\/g, "\\\\").replace(/([,;])/g, "\\$1").replace(/\n/g, "\\n");
const compactDate = (d: string) => d.replace(/-/g, "");
function stamp(now: Date): string {
  return now.toISOString().replace(/[-:]/g, "").replace(/\.\d{3}/, "");
}

/** An .ics event for the to-do, with a reminder 2 days before. */
export function buildIcs(t: Todo, now: Date = new Date()): string {
  const start = t.time
    ? `DTSTART:${compactDate(t.date)}T${t.time.replace(":", "")}00`
    : `DTSTART;VALUE=DATE:${compactDate(t.date)}`;
  return [
    "BEGIN:VCALENDAR",
    "VERSION:2.0",
    "PRODID:-//Plain Post//EN",
    "BEGIN:VEVENT",
    `UID:${t.id}@plainpost`,
    `DTSTAMP:${stamp(now)}`,
    start,
    `SUMMARY:${esc(t.title)}`,
    `DESCRIPTION:${esc(`From Plain Post. Do it by ${t.plain}.`)}`,
    "BEGIN:VALARM",
    "ACTION:DISPLAY",
    `DESCRIPTION:${esc(t.title)}`,
    "TRIGGER:-P2D",
    "END:VALARM",
    "END:VEVENT",
    "END:VCALENDAR",
    "",
  ].join("\r\n");
}

export function downloadIcs(t: Todo): void {
  const url = URL.createObjectURL(new Blob([buildIcs(t)], { type: "text/calendar" }));
  const a = document.createElement("a");
  a.href = url;
  a.download = "letter.ics";
  a.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}
