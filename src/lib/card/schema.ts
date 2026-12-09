import { z } from "zod";
import { LANGS } from "@/lib/i18n";

export const ICON_KEYS = [
  "pay", "money", "appointment", "doctor", "hospital", "call", "deadline", "home", "letter", "warning",
  "form", "sign", "bring", "benefits", "tax", "fine", "school", "work", "nothing_to_do", "question",
] as const;
export type IconKey = (typeof ICON_KEYS)[number];

export const SCAM_LEVELS = ["no_signs", "be_careful", "likely_scam"] as const;
export type ScamLevel = (typeof SCAM_LEVELS)[number];

export const LetterCardSchema = z.object({
  readable: z.boolean(),
  sender: z.object({ name: z.string(), plain: z.string() }),
  kind: z.enum(["bill", "appointment", "benefits", "fine", "tax", "legal", "info_only", "other"]),
  summary: z.string(),
  actions: z.array(z.object({ text: z.string(), icon: z.enum(ICON_KEYS) })).max(3),
  deadline: z.object({ date: z.string(), time: z.string().nullable(), plain: z.string() }).nullable(),
  money: z.object({ amount: z.number(), currency: z.string(), plain: z.string() }).nullable(),
  contact: z.object({ phone: z.string().nullable(), plain: z.string() }).nullable(),
  unsure: z.array(z.string()),
  scam: z.object({ level: z.enum(SCAM_LEVELS), reasons: z.array(z.string()) }),
  /** Set by the server from the language the person chose; missing means English. */
  lang: z.enum(LANGS).optional(),
});

export type LetterCard = z.infer<typeof LetterCardSchema>;
