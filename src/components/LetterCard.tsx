import { CalendarDays, Check, UserRound } from "lucide-react";
import type { LetterCard as Card, IconKey } from "@/lib/card/schema";
import { cardRows, type Row } from "@/lib/card/sentences";
import { t } from "@/lib/i18n";
import { ICONS } from "@/lib/card/icons";

export type CardBanner = { text: string; icon: IconKey; tone: "red" | "yellow" | "green" };

type Props = {
  card: Card;
  /** Replaces the AI scam banner (a supporter's verdict). */
  banner?: CardBanner;
  /** Small line under the banner, e.g. "Waiting for Sam…" or the supporter's note. */
  bannerNotes?: string[];
  supporterName?: string;
  /** Index into cardRows() currently being read aloud. */
  highlight?: number | null;
  hideCall?: boolean;
  /** The supporter said "real" or "go ahead": flagged-letter wording no longer applies. */
  cleared?: boolean;
  onShare?: () => void;
  onDone?: () => void;
  onCalendar?: () => void;
};

const BANNER_STYLE = {
  red: "border-red-800 bg-red-50 text-red-950",
  yellow: "border-amber-700 bg-amber-50 text-amber-950",
  green: "border-green-800 bg-green-50 text-green-950",
};

function RowLine({ row, active }: { row: Row; active: boolean }) {
  const Icon = ICONS[row.icon];
  return (
    <li className={`flex items-start gap-4 rounded-lg p-2 ${active ? "bg-yellow-200" : ""}`}>
      <Icon aria-hidden className="mt-1 size-8 shrink-0" />
      <span className={row.tone === "banner" ? "text-2xl font-bold" : ""}>{row.text}</span>
    </li>
  );
}

const btn = "flex min-h-12 w-full items-center justify-center gap-3 rounded-xl px-5 py-3 text-xl font-bold";

export function LetterCard(props: Props) {
  const { card, banner, bannerNotes = [], supporterName, highlight = null, hideCall, cleared, onShare, onDone, onCalendar } = props;
  const s = t(card.lang);
  const lang = card.lang ?? "en";
  if (!card.readable) {
    return (
      <article lang={lang} className="rounded-2xl border-2 border-gray-400 p-5">
        <p className="text-2xl font-bold">{s.unreadable}</p>
      </article>
    );
  }

  const rows = cardRows(card, banner ? { text: banner.text, icon: banner.icon } : undefined, { cleared });
  const bannerCount = rows.findIndex((r) => r.tone !== "banner" && r.tone !== "reason");
  const top = rows.slice(0, bannerCount === -1 ? rows.length : bannerCount);
  const body = rows.slice(top.length);
  const tone = banner?.tone ?? "red";
  const shareFirst = !!card.money || card.scam.level !== "no_signs";
  const who = s.show(supporterName);

  const shareButton = onShare && (
    <button key="share" type="button" onClick={onShare} data-primary={shareFirst ? "true" : "false"}
      className={`${btn} ${shareFirst ? "bg-blue-800 text-white" : "border-2 border-blue-800 text-blue-900"}`}>
      <UserRound aria-hidden className="size-7" /> {who}
    </button>
  );
  const others = [
    onCalendar && card.deadline && (
      <button key="cal" type="button" onClick={onCalendar} data-primary="false" className={`${btn} border-2 border-gray-700`}>
        <CalendarDays aria-hidden className="size-7" /> {s.calendar}
      </button>
    ),
    onDone && card.actions.length > 0 && (
      <button key="done" type="button" onClick={onDone} data-primary={shareFirst ? "false" : "true"}
        className={`${btn} ${shareFirst ? "border-2 border-gray-700" : "bg-blue-800 text-white"}`}>
        <Check aria-hidden className="size-7" /> {s.did}
      </button>
    ),
  ].filter(Boolean);

  return (
    <article lang={lang} className="flex flex-col gap-4">
      {top.length > 0 && (
        <div role="alert" className={`rounded-2xl border-4 p-3 ${BANNER_STYLE[tone]}`}>
          <ul className="flex flex-col gap-1">
            {top.map((r, i) => <RowLine key={r.key} row={r} active={highlight === i} />)}
          </ul>
          {bannerNotes.map((n) => <p key={n} className="mt-2 px-2">{n}</p>)}
        </div>
      )}
      <ul className="flex flex-col gap-2">
        {body.map((r, i) => <RowLine key={r.key} row={r} active={highlight === top.length + i} />)}
      </ul>
      {card.contact?.phone && !hideCall && (
        <a href={`tel:${card.contact.phone}`} className={`${btn} border-2 border-gray-700`}>
          {s.call(card.contact.phone)}
        </a>
      )}
      {!banner && card.scam.level === "no_signs" && <p className="text-base text-gray-700">{s.noSigns}</p>}
      <div className="flex flex-col gap-3">{shareFirst ? [shareButton, ...others] : [...others, shareButton]}</div>
    </article>
  );
}
