import { DashboardSkeleton } from '@/components/ui/pixel-skeleton';

export default function DashboardLoading() {
  return (
    <div className="p-4 sm:p-6">
      <DashboardSkeleton />
    </div>
  );
}
