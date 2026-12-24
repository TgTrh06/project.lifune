import { ApiDocsSkeleton } from '@/components/ui/pixel-skeleton';

export default function ApiDocsLoading() {
  return (
    <div className="p-4 sm:p-6">
      <ApiDocsSkeleton />
    </div>
  );
}
