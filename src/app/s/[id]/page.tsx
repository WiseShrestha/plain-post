import { Suspense } from "react";
import { SupporterPanel } from "@/components/SupporterPanel";
import { getShare } from "@/lib/share/store";

async function Panel({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const share = await getShare(id).catch((e) => {
    console.error("getShare failed", e);
    return null;
  });
  return <SupporterPanel id={id} share={share} />;
}

export default function SupporterPage({ params }: PageProps<"/s/[id]">) {
  return (
    <main className="mx-auto flex w-full max-w-xl flex-col gap-5 p-5">
      <Suspense fallback={<p className="text-2xl">Loading the letter…</p>}>
        <Panel params={params} />
      </Suspense>
    </main>
  );
}
