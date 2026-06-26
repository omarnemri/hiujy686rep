import { AppLayout } from "@/components/layout/AppLayout";
import { WatchPage } from "@/components/watch/WatchPage";

export default async function Watch({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  return (
    <AppLayout>
      <WatchPage videoId={id} />
    </AppLayout>
  );
}
