import React from 'react';
import { cn } from '@/lib/utils';

export function PixelSkeleton({
  className,
  delayMs = 0,
  variant = 'pill',
}: {
  className?: string;
  delayMs?: number;
  variant?: 'pill' | 'card';
}) {
  return (
    <div
      aria-hidden="true"
      className={cn(
        'organic-skeleton',
        variant === 'card' && 'organic-skeleton--card',
        className,
      )}
      style={
        delayMs > 0
          ? ({ '--skeleton-delay': `${delayMs}ms` } as React.CSSProperties)
          : undefined
      }
    >
      <span className="organic-skeleton-wave" />
    </div>
  );
}

export function DashboardSkeleton() {
  return (
    <div className="space-y-4" aria-busy="true" aria-label="Loading dashboard">
      <div className="rounded-2xl border border-border bg-card p-5 flex items-center justify-between gap-4">
        <div className="space-y-2.5 flex-1 max-w-lg">
          <PixelSkeleton className="h-5 w-36" />
          <PixelSkeleton className="h-7 w-64 max-w-full" delayMs={70} />
          <PixelSkeleton className="h-4 w-full max-w-md" delayMs={140} />
        </div>
        <PixelSkeleton variant="card" className="hidden sm:block h-16 w-40 shrink-0" delayMs={210} />
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3.5">
        {Array.from({ length: 6 }).map((_, idx) => {
          const base = (idx % 3) * 90 + Math.floor(idx / 3) * 140;
          return (
            <div key={idx} className="rounded-2xl border border-border bg-card p-4 space-y-3">
              <div className="flex items-center justify-between">
                <PixelSkeleton className="h-9 w-9" delayMs={base} />
                <PixelSkeleton className="h-5 w-16" delayMs={base + 50} />
              </div>
              <div className="space-y-2">
                <PixelSkeleton className="h-4 w-32" delayMs={base + 90} />
                <PixelSkeleton className="h-3.5 w-48 max-w-full" delayMs={base + 130} />
              </div>
              <PixelSkeleton variant="card" className="h-9 w-full mt-2" delayMs={base + 180} />
            </div>
          );
        })}
      </div>

      <div className="rounded-2xl border border-border bg-card p-4 flex items-center justify-between gap-4">
        <div className="flex items-center gap-3 flex-1">
          <PixelSkeleton className="h-10 w-10 shrink-0" delayMs={210} />
          <div className="space-y-2 flex-1 max-w-sm">
            <PixelSkeleton className="h-4 w-44" delayMs={280} />
            <PixelSkeleton className="h-3.5 w-full" delayMs={350} />
          </div>
        </div>
        <PixelSkeleton className="h-9 w-28 shrink-0" delayMs={420} />
      </div>
    </div>
  );
}

export function RoadmapSkeleton() {
  return (
    <div className="space-y-4" aria-busy="true" aria-label="Loading roadmap">
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-2.5">
        {Array.from({ length: 6 }).map((_, idx) => (
          <div key={idx} className="rounded-2xl border border-border bg-card p-3.5 space-y-2">
            <PixelSkeleton className="h-3.5 w-16 mx-auto" delayMs={idx * 65} />
            <PixelSkeleton className="h-6 w-12 mx-auto" delayMs={idx * 65 + 70} />
          </div>
        ))}
      </div>
      <div className="flex gap-2">
        {Array.from({ length: 4 }).map((_, idx) => (
          <PixelSkeleton key={idx} className="h-9 w-28" delayMs={idx * 75} />
        ))}
      </div>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
        {Array.from({ length: 4 }).map((_, idx) => {
          const base = (idx % 2) * 100 + Math.floor(idx / 2) * 140;
          return (
            <div key={idx} className="rounded-2xl border border-border bg-card p-4 space-y-3">
              <div className="flex justify-between">
                <PixelSkeleton className="h-5 w-24" delayMs={base} />
                <PixelSkeleton className="h-5 w-14" delayMs={base + 55} />
              </div>
              <PixelSkeleton className="h-4 w-56 max-w-full" delayMs={base + 110} />
              <PixelSkeleton className="h-3 w-full" delayMs={base + 165} />
            </div>
          );
        })}
      </div>
    </div>
  );
}

export function ApiDocsSkeleton() {
  return (
    <div className="grid grid-cols-1 lg:grid-cols-[14.5rem_minmax(0,1fr)_19.5rem] xl:grid-cols-[16rem_minmax(0,1fr)_22rem] gap-4" aria-busy="true">
      <div className="rounded-2xl border border-border bg-card p-3 space-y-2.5">
        <PixelSkeleton className="h-9 w-full" />
        <PixelSkeleton className="h-9 w-full" delayMs={65} />
        {Array.from({ length: 5 }).map((_, idx) => (
          <PixelSkeleton key={idx} variant="card" className="h-10 w-full" delayMs={120 + idx * 60} />
        ))}
      </div>
      <div className="rounded-2xl border border-border bg-card p-5 space-y-4">
        <PixelSkeleton className="h-8 w-72 max-w-full" delayMs={80} />
        <PixelSkeleton className="h-4 w-full" delayMs={140} />
        <PixelSkeleton className="h-4 w-4/5" delayMs={200} />
        <PixelSkeleton variant="card" className="h-40 w-full" delayMs={260} />
      </div>
      <div className="rounded-2xl border border-border bg-card p-4 space-y-3">
        <PixelSkeleton className="h-9 w-full" delayMs={160} />
        <PixelSkeleton variant="card" className="h-28 w-full" delayMs={220} />
        <PixelSkeleton variant="card" className="h-36 w-full" delayMs={280} />
      </div>
    </div>
  );
}

export function ApiResponseSkeleton() {
  return (
    <div className="space-y-2 p-3 rounded-2xl border border-border bg-muted/40" aria-busy="true">
      <div className="flex items-center gap-2">
        <PixelSkeleton className="h-4 w-16" />
        <PixelSkeleton className="h-4 w-12" delayMs={65} />
      </div>
      <PixelSkeleton className="h-3.5 w-full" delayMs={110} />
      <PixelSkeleton className="h-3.5 w-4/5" delayMs={160} />
      <PixelSkeleton className="h-3.5 w-3/5" delayMs={210} />
      <PixelSkeleton className="h-3.5 w-2/3" delayMs={260} />
    </div>
  );
}
