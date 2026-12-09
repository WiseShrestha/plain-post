import type { LetterCard } from "@/lib/card/schema";
import type { Verdict } from "./verdicts";

export type ShareResponse = { verdict: Verdict; note?: string; at: string };
export type Share = {
  card: LetterCard;
  imageBase64: string;
  supporterName: string;
  personName: string;
  response: ShareResponse | null;
};
