import Anthropic from "@anthropic-ai/sdk";
import { betaZodOutputFormat } from "@anthropic-ai/sdk/helpers/beta/zod";
import { LetterCardSchema, type LetterCard } from "@/lib/card/schema";
import { normalizeCard } from "@/lib/card/normalize";
import type { Lang } from "@/lib/i18n";
import { buildSystemPrompt, buildUserText } from "./prompt";

export type ReadResult = { ok: true; card: LetterCard } | { ok: false; reason: "refused" | "invalid" | "error" };

export const MODEL = "claude-opus-5-5";

export async function readLetter(
  image: { base64: string; mediaType: "image/jpeg" },
  today: string,
  client: Anthropic = new Anthropic(),
  lang: Lang = "en",
): Promise<ReadResult> {
  try {
    const response = await client.beta.messages.parse({
      model: MODEL,
      max_tokens: 4000,
      betas: ["server-side-fallback-2026-07-01"],
      fallbacks: "default",
      system: buildSystemPrompt(),
      output_config: { effort: "low", format: betaZodOutputFormat(LetterCardSchema) },
      messages: [
        {
          role: "user",
          content: [
            { type: "image", source: { type: "base64", media_type: image.mediaType, data: image.base64 } },
            { type: "text", text: buildUserText(today, lang) },
          ],
        },
      ],
    });
    if (response.stop_reason === "refusal") return { ok: false, reason: "refused" };
    const parsed = LetterCardSchema.safeParse(response.parsed_output);
    if (!parsed.success) return { ok: false, reason: "invalid" };
    return { ok: true, card: normalizeCard({ ...parsed.data, lang }) };
  } catch (err) {
    console.error("readLetter failed", err);
    return { ok: false, reason: "error" };
  }
}
