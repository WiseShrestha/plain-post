import { z } from "zod";
import { LANGS } from "@/lib/i18n";
import { readLetter } from "@/lib/ai/readLetter";
import { mockCard } from "@/lib/server/mock";
import { checkReadLimit } from "@/lib/server/ratelimit";
import { MAX_IMAGE_BYTES, base64Bytes, clientIp, todayInIndia } from "@/lib/server/limits";

export const maxDuration = 60;

const Body = z.object({ imageBase64: z.string().min(1), mediaType: z.literal("image/jpeg"), lang: z.enum(LANGS).default("en") });

export async function POST(req: Request): Promise<Response> {
  const body = Body.safeParse(await req.json().catch(() => null));
  if (!body.success) return Response.json({ error: "bad_request" }, { status: 400 });
  if (base64Bytes(body.data.imageBase64) > MAX_IMAGE_BYTES) return Response.json({ error: "too_big" }, { status: 413 });
  if (!(await checkReadLimit(clientIp(req)))) return Response.json({ error: "slow_down" }, { status: 429 });

  const mock = mockCard(body.data.lang);
  if (mock) return Response.json(mock);
  const result = await readLetter({ base64: body.data.imageBase64, mediaType: "image/jpeg" }, todayInIndia(), undefined, body.data.lang);
  if (result.ok) return Response.json(result.card);
  if (result.reason === "error") return Response.json({ error: "error" }, { status: 502 });
  return Response.json({ error: result.reason }, { status: 422 });
}
