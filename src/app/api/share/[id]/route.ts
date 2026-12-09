import { getShare } from "@/lib/share/store";

export async function GET(req: Request, { params }: { params: Promise<{ id: string }> }): Promise<Response> {
  const { id } = await params;
  const share = await getShare(id);
  if (!share) return Response.json({ error: "not_found" }, { status: 404 });
  // Polling asks for ?status=1 so it doesn't download the photo every 10 seconds.
  const body = new URL(req.url).searchParams.has("status") ? { response: share.response } : share;
  return Response.json(body, { headers: { "cache-control": "no-store" } });
}
