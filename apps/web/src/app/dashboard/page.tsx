'use client';

import React, { Suspense } from 'react';
import { GameRoomHub } from '@/components/game2d/GameRoomHub';

export default function DashboardPage() {
  return (
    <Suspense
      fallback={
        <div className="flex flex-1 min-h-[calc(100dvh-7.5rem)] items-center justify-center text-xs text-muted-foreground">
          Loading Cozy 2D Room…
        </div>
      }
    >
      <GameRoomHub />
    </Suspense>
  );
}
