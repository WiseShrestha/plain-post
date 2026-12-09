import { z } from "zod";
import { respond } from "@/lib/share/store";
import { VERDICTS } from "@/lib/share/verdicts";

const Body = z.object({ verdict: z.enum(VERDICTS), note: z.string().max(500).optional() });
const STATUS = { ok: 200, not_found: 404, already_answered: 409, not_allowed: 400 } as const;

export async function POST(req: Request, { params }: { params: Promise<{ id: string }> }): Promise<Response> {
  const { id } = await params;
  const body = Body.safeParse(await req.json().catch(() => null));
  if (!body.success) return Response.json({ error: "bad_request" }, { status: 400 });
  const result = await respond(id, body.data.verdict, body.data.note);
  return Response.json({ result }, { status: STATUS[result] });
}
