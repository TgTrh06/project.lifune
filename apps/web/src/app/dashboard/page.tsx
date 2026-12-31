'use client';

import React, { Suspense } from 'react';
import { RoomHub } from '@/components/room/RoomHub';

export default function DashboardPage() {
  return (
    <Suspense
      fallback={
        <div className="flex flex-1 min-h-[calc(100dvh-7.5rem)] items-center justify-center text-xs text-muted-foreground">
          Loading 3D Cozy Clay Room…
        </div>
      }
    >
      <RoomHub />
    </Suspense>
  );
}
