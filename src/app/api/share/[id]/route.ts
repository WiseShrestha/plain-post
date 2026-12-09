import { getShare } from "@/lib/share/store";

export async function GET(_req: Request, { params }: { params: Promise<{ id: string }> }): Promise<Response> {
  const { id } = await params;
  const share = await getShare(id);
  if (!share) return Response.json({ error: "not_found" }, { status: 404 });
  return Response.json(share, { headers: { "cache-control": "no-store" } });
}
