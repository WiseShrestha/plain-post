import { z } from "zod";
import { LetterCardSchema } from "@/lib/card/schema";
import { normalizeCard } from "@/lib/card/normalize";
import { createShare, StorageUnavailableError } from "@/lib/share/store";
import { MAX_IMAGE_BYTES, base64Bytes, clientIp } from "@/lib/server/limits";
import { checkLimit } from "@/lib/server/ratelimit";

const Body = z.object({
  card: LetterCardSchema,
  imageBase64: z.string().min(1),
  supporterName: z.string().trim().min(1).max(40),
  personName: z.string().trim().min(1).max(40),
});

export async function POST(req: Request): Promise<Response> {
  const body = Body.safeParse(await req.json().catch(() => null));
  if (!body.success) return Response.json({ error: "bad_request" }, { status: 400 });
  if (base64Bytes(body.data.imageBase64) > MAX_IMAGE_BYTES) return Response.json({ error: "too_big" }, { status: 413 });
  if (!(await checkLimit("share", clientIp(req)))) return Response.json({ error: "slow_down" }, { status: 429 });
  try {
    return Response.json({ id: await createShare({ ...body.data, card: normalizeCard(body.data.card) }) });
  } catch (e) {
    if (e instanceof StorageUnavailableError) return Response.json({ error: "no_storage" }, { status: 503 });
    throw e;
  }
}
