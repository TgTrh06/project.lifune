'use client';

import React, { useEffect, useState } from 'react';
import {
  CloudRain,
  Headphones,
  Pause,
  Play,
  RotateCcw,
  Star,
  Timer,
  Users,
  VolumeX,
  X,
} from 'lucide-react';
import type { FocusActivity, FocusAmbience } from '@lifune/shared';
import { CharacterAvatar } from '@/components/character/character-avatar';
import { useCompanion } from '@/providers/companion-provider';
import { useI18n } from '@/providers/i18n-provider';
import { cn } from '@/lib/utils';

const ACTIVITIES: readonly { id: FocusActivity; vi: string; en: string }[] = [
  { id: 'typing', vi: 'Gõ phím', en: 'Typing' },
  { id: 'reading', vi: 'Đọc sách', en: 'Reading' },
  { id: 'lofi', vi: 'Nghe lo-fi', en: 'Lo-fi' },
  { id: 'sketching', vi: 'Vẽ vời', en: 'Sketching' },
];

const AMBIENCE: readonly { id: FocusAmbience; vi: string; en: string }[] = [
  { id: 'off', vi: 'Yên tĩnh', en: 'Mute' },
  { id: 'rain', vi: 'Mưa nhẹ', en: 'Rain' },
  { id: 'brown-noise', vi: 'Brown', en: 'Brown' },
];

function formatTimer(sec: number): string {
  const m = Math.floor(sec / 60);
  const s = sec % 60;
  return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
}

export function FocusBuddyWidget() {
  const { locale } = useI18n();
  const {
    focus,
    setFocusOpen,
    startFocus,
    pauseFocus,
    resetFocus,
    setFocusDuration,
    setFocusActivity,
    toggleFocusBuddy,
    setFocusAmbience,
    completeFocusNow,
    activeActor,
    otherMember,
  } = useCompanion();

  const [mounted, setMounted] = useState(false);
  useEffect(() => {
    setMounted(true);
  }, []);

  if (!mounted) return null;

  // Compact floating pill when closed or collapsed
  if (!focus.open) {
    if (!focus.running) return null;
    return (
      <button
        type="button"
        onClick={() => setFocusOpen(true)}
        className="btn-soft fixed left-4 bottom-[calc(4.9rem+env(safe-area-inset-bottom))] z-[60] inline-flex cursor-pointer items-center gap-2 rounded-full border border-primary/35 bg-card px-3.5 py-2 text-xs font-semibold text-foreground shadow-lg lg:bottom-5 lg:left-[16.5rem]"
      >
        <Timer className="h-3.5 w-3.5 text-primary" />
        <span>{formatTimer(focus.remainingSeconds)}</span>
      </button>
    );
  }

  return (
    <section
      aria-label="Focus Buddy"
      className="hud-enter fixed inset-x-3 bottom-[calc(4.85rem+env(safe-area-inset-bottom))] z-[60] rounded-2xl border border-primary/30 bg-card p-3.5 shadow-2xl sm:left-4 sm:right-auto sm:w-[20rem] lg:bottom-5 lg:left-[16.5rem]"
    >
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-1.5 text-xs font-semibold text-foreground">
          <Headphones className="h-4 w-4 text-primary" />
          <span>Focus Buddy</span>
          <span className="rounded-full bg-accent px-2 py-0.5 text-[0.62rem] font-bold text-primary">
            {formatTimer(focus.remainingSeconds)}
          </span>
        </div>
        <button
          type="button"
          onClick={() => setFocusOpen(false)}
          aria-label="Close"
          className="inline-flex h-7 w-7 cursor-pointer items-center justify-center rounded-full text-muted-foreground hover:bg-muted hover:text-foreground"
        >
          <X className="h-4 w-4" />
        </button>
      </div>

      {/* Character desk stage */}
      <div className="sky-window-surface mt-2.5 flex items-end justify-center gap-2 rounded-xl border border-border/70 px-3 pt-3 pb-1">
        <div className={focus.running ? 'char-bob' : undefined}>
          <CharacterAvatar
            config={activeActor.avatar}
            variant="focus-desk"
            activity={focus.activity}
            expression={focus.running ? 'calm' : 'happy'}
            size={84}
          />
        </div>
        {focus.withBuddy && (
          <div className={focus.running ? 'char-bob' : undefined} style={{ animationDelay: '0.4s' }}>
            <CharacterAvatar
              config={otherMember.avatar}
              variant="focus-desk"
              activity={focus.activity === 'typing' ? 'reading' : 'lofi'}
              expression="calm"
              size={74}
            />
          </div>
        )}
      </div>

      {/* Durations + Buddy */}
      <div className="mt-2.5 flex items-center justify-between gap-1.5">
        <div className="flex gap-1">
          {([15, 25, 45] as const).map((min) => (
            <button
              key={min}
              type="button"
              onClick={() => setFocusDuration(min)}
              className={cn(
                'btn-soft h-7 cursor-pointer rounded-full border px-2.5 text-[0.68rem] font-medium',
                focus.durationMinutes === min
                  ? 'border-primary bg-primary text-primary-foreground'
                  : 'border-border bg-background text-muted-foreground',
              )}
            >
              {min}p
            </button>
          ))}
        </div>
        <button
          type="button"
          onClick={toggleFocusBuddy}
          className={cn(
            'btn-soft inline-flex h-7 cursor-pointer items-center gap-1 rounded-full border px-2.5 text-[0.65rem] font-medium',
            focus.withBuddy
              ? 'border-primary/40 bg-accent text-primary'
              : 'border-border bg-background text-muted-foreground',
          )}
        >
          <Users className="h-3 w-3" />
          {otherMember.name}
        </button>
      </div>

      {/* Activity */}
      <div className="mt-2 grid grid-cols-4 gap-1">
        {ACTIVITIES.map((act) => (
          <button
            key={act.id}
            type="button"
            onClick={() => setFocusActivity(act.id)}
            className={cn(
              'btn-soft h-7 cursor-pointer rounded-lg border text-[0.62rem] font-medium',
              focus.activity === act.id
                ? 'border-primary bg-accent text-primary'
                : 'border-border bg-background text-muted-foreground',
            )}
          >
            {locale === 'en' ? act.en : act.vi}
          </button>
        ))}
      </div>

      {/* Ambience */}
      <div className="mt-2 flex items-center gap-1">
        {AMBIENCE.map((amb) => (
          <button
            key={amb.id}
            type="button"
            onClick={() => setFocusAmbience(amb.id)}
            className={cn(
              'btn-soft inline-flex h-7 flex-1 cursor-pointer items-center justify-center gap-1 rounded-lg border text-[0.62rem] font-medium',
              focus.ambience === amb.id
                ? 'border-primary/40 bg-accent text-foreground'
                : 'border-border bg-background text-muted-foreground',
            )}
          >
            {amb.id === 'off' ? (
              <VolumeX className="h-3 w-3" />
            ) : (
              <CloudRain className="h-3 w-3 text-primary" />
            )}
            {locale === 'en' ? amb.en : amb.vi}
          </button>
        ))}
      </div>

      {/* Controls */}
      <div className="mt-2.5 flex items-center gap-1.5">
        <button
          type="button"
          onClick={focus.running ? pauseFocus : startFocus}
          className="btn-soft inline-flex h-9 flex-1 cursor-pointer items-center justify-center gap-1.5 rounded-full bg-primary text-xs font-semibold text-primary-foreground"
        >
          {focus.running ? <Pause className="h-3.5 w-3.5" /> : <Play className="h-3.5 w-3.5" />}
          {focus.running
            ? locale === 'en'
              ? 'Pause'
              : 'Tạm dừng'
            : locale === 'en'
              ? 'Start focus'
              : 'Bắt đầu'}
        </button>
        <button
          type="button"
          onClick={resetFocus}
          aria-label="Reset"
          className="btn-soft inline-flex h-9 w-9 cursor-pointer items-center justify-center rounded-full border border-border bg-background text-muted-foreground hover:text-foreground"
        >
          <RotateCcw className="h-3.5 w-3.5" />
        </button>
        <button
          type="button"
          onClick={completeFocusNow}
          title={locale === 'en' ? 'Finish now (+1 Star)' : 'Hoàn thành ngay (+1 Sao)'}
          className="btn-soft inline-flex h-9 cursor-pointer items-center gap-1 rounded-full border border-amber-400/60 bg-amber-100/80 px-2.5 text-[0.68rem] font-semibold text-amber-900 dark:bg-amber-900/30 dark:text-amber-200"
        >
          <Star className="h-3 w-3" />
          +1
        </button>
      </div>
    </section>
  );
}
