'use client';

import React from 'react';
import { Heart, Smile, Coffee, Laptop, Moon, Zap, Target, Music } from 'lucide-react';
import type { ChibiEmote } from '@lifune/shared';
import type { LifeSimStats } from '@/providers/room-provider';
import { useI18n } from '@/providers/i18n-provider';
import { sfx } from '@/lib/sfx';
import { cn } from '@/lib/utils';

const EMOTES: { id: ChibiEmote; icon: React.ReactNode; color: string }[] = [
  { id: 'heart', icon: <Heart className="h-3.5 w-3.5" />, color: 'text-rose-500' },
  { id: 'happy', icon: <Smile className="h-3.5 w-3.5" />, color: 'text-amber-500' },
  { id: 'coffee', icon: <Coffee className="h-3.5 w-3.5" />, color: 'text-amber-700 dark:text-amber-300' },
  { id: 'busy', icon: <Laptop className="h-3.5 w-3.5" />, color: 'text-sky-500' },
  { id: 'sleepy', icon: <Moon className="h-3.5 w-3.5" />, color: 'text-indigo-400' },
];

export function LifeSimBar({
  stats,
  activeEmote,
  onEmote,
}: {
  stats: LifeSimStats;
  activeEmote?: ChibiEmote;
  onEmote: (emote: ChibiEmote) => void;
}) {
  const { t } = useI18n();

  const gauges = [
    { label: t.room.lifeSim.focus, pct: stats.focusPct, icon: <Target className="h-3 w-3 text-sky-500" />, bar: 'bg-sky-500' },
    { label: t.room.lifeSim.energy, pct: stats.energyPct, icon: <Zap className="h-3 w-3 text-amber-500" />, bar: 'bg-amber-500' },
    { label: t.room.lifeSim.vibe, pct: stats.vibePct, icon: <Music className="h-3 w-3 text-emerald-500" />, bar: 'bg-emerald-500' },
  ];

  return (
    <div className="pointer-events-auto flex flex-wrap items-center gap-2">
      {/* 3 Positive Gauges */}
      <div className="hidden sm:flex items-center gap-2.5 rounded-full border border-border bg-popover/92 px-3 py-1.5 shadow-sm">
        <span className="rounded-full bg-primary/14 px-2 py-0.5 text-[0.65rem] font-bold text-primary">
          {t.room.lifeSim.moods[stats.mood]}
        </span>
        {gauges.map((g) => (
          <div key={g.label} className="flex items-center gap-1.5" title={`${g.label}: ${g.pct}%`}>
            {g.icon}
            <div className="h-1.5 w-11 rounded-full bg-muted overflow-hidden">
              <div className={cn('h-full rounded-full transition-all duration-300', g.bar)} style={{ width: `${g.pct}%` }} />
            </div>
          </div>
        ))}
      </div>

      {/* Quick Emote Picker */}
      <div className="inline-flex items-center gap-0.5 rounded-full border border-border bg-popover/92 p-0.5 shadow-sm">
        {EMOTES.map((em) => (
          <button
            key={em.id}
            type="button"
            onClick={() => {
              sfx.pop();
              onEmote(em.id);
            }}
            title={t.room.lifeSim.emotes[em.id]}
            aria-label={t.room.lifeSim.emotes[em.id]}
            className={cn(
              'inline-flex h-8 w-8 items-center justify-center rounded-full transition-transform duration-150 hover:scale-110 active:scale-90 cursor-pointer',
              activeEmote === em.id ? 'bg-primary/15 ring-1 ring-primary/40' : 'hover:bg-muted',
              em.color,
            )}
          >
            {em.icon}
          </button>
        ))}
      </div>
    </div>
  );
}
