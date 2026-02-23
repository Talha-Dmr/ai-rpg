import { PlayLayout } from "@/components/app/play/play-layout";

interface PlayPageProps {
  params: Promise<{
    campaignId: string;
  }>;
}

export default async function PlayPage({ params }: PlayPageProps) {
  const { campaignId } = await params;

  return <PlayLayout campaignId={campaignId} />;
}
