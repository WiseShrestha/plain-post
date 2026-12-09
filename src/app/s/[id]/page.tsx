import { SupporterPanel } from "@/components/SupporterPanel";
import { getShare } from "@/lib/share/store";

export const dynamic = "force-dynamic";

export default async function SupporterPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const share = await getShare(id).catch(() => null);
  return (
    <main className="mx-auto flex w-full max-w-xl flex-col gap-5 p-5">
      <SupporterPanel id={id} share={share} />
    </main>
  );
}
