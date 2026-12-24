import { loadRoadmapData } from '@/lib/docs-loader';
import { RoadmapView } from '@/components/roadmap/roadmap-view';

export const dynamic = 'force-dynamic';

export default function RoadmapPage() {
  const data = loadRoadmapData();
  return <RoadmapView data={data} />;
}
