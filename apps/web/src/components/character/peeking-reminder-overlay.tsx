'use client';

import React, { useEffect, useState } from 'react';
import {
  BellOff,
  Check,
  ChevronLeft,
  ChevronRight,
  Clock,
  Eye,
  Heart,
  Sparkles,
  X,
} from 'lucide-react';
import type { AvatarExpression, PeekReminderTone } from '@lifune/shared';
import { CharacterAvatar } from '@/components/character/character-avatar';
import { useCompanion } from '@/providers/companion-provider';
import { useI18n } from '@/providers/i18n-provider';
import { cn } from '@/lib/utils';

const TONE_MAP: Record<
  PeekReminderTone,
  { expression: AvatarExpression; labelVi: string; labelEn: string }
> = {
  gentle: { expression: 'calm', labelVi: 'Nhắc nhẹ', labelEn: 'Gentle' },
  knock: { expression: 'mischievous', labelVi: 'Cốc cốc', labelEn: 'Knock knock' },
  pleading: { expression: 'pleading', labelVi: 'Năn nỉ', labelEn: 'Please' },
  celebrate: { expression: 'happy', labelVi: 'Ăn mừng', labelEn: 'Yay!' },
  hug: { expression: 'happy', labelVi: 'Cái ôm', labelEn: 'Warm hug' },
};

/**
 * Replaces the traditional notification bell with a playful character peeking
 * from the right viewport edge (Desktop) or right above the Bottom Tab Bar (Mobile).
 */
export function PeekingReminderOverlay() {
  const { locale } = useI18n();
  const {
    activePeeks,
    activePeek,
    activePeekIndex,
    peekExpanded,
    setPeekExpanded,
    dndEnabled,
    setDndEnabled,
    nextPeek,
    prevPeek,
    getMemberById,
    completeReminder,
    snoozeReminder,
    replyToReminder,
    setComposerOpen,
  } = useCompanion();

  const [mounted, setMounted] = useState(false);
  useEffect(() => {
    setMounted(true);
  }, []);

  if (!mounted || !activePeek) return null;

  const sender = getMemberById(activePeek.senderId);
  const toneInfo = TONE_MAP[activePeek.tone] ?? TONE_MAP.gentle;
  const isQuietTab = dndEnabled || !peekExpanded;

  const handleResume = () => {
    if (dndEnabled) setDndEnabled(false);
    setPeekExpanded(true);
  };

  if (isQuietTab) {
    return (
      <>
        {/* Desktop quiet-peek eyes-only edge tab */}
        <button
          type="button"
          onClick={handleResume}
          aria-label={locale === 'en' ? 'Show peeking reminder' : 'Mở nhân vật đang ngó'}
          className="btn-soft fixed right-0 top-1/2 z-[75] hidden -translate-y-1/2 cursor-pointer items-center gap-2 rounded-l-full border border-r-0 border-primary/30 bg-card py-2 pl-2.5 pr-1.5 shadow-lg hover:bg-accent lg:flex"
        >
          <span className="relative inline-flex h-8 w-8 items-center justify-center">
            <CharacterAvatar
              config={sender.avatar}
              expression={dndEnabled ? 'sleepy' : 'mischievous'}
              size={30}
              showBackdrop
            />
            <span className="absolute -top-1 -left-1 inline-flex h-4 min-w-[1rem] items-center justify-center rounded-full bg-primary px-1 text-[0.6rem] font-bold text-primary-foreground">
              {activePeeks.length}
            </span>
          </span>
          <Eye className="h-3.5 w-3.5 text-muted-foreground" />
        </button>

        {/* Mobile quiet-peek mini pill above Bottom Tab Bar */}
        <button
          type="button"
          onClick={handleResume}
          className="btn-soft fixed right-3 bottom-[calc(4.9rem+env(safe-area-inset-bottom))] z-[75] flex cursor-pointer items-center gap-2 rounded-full border border-primary/30 bg-card px-2.5 py-1.5 text-xs font-medium text-foreground shadow-lg lg:hidden"
        >
          <CharacterAvatar
            config={sender.avatar}
            expression={dndEnabled ? 'sleepy' : 'mischievous'}
            size={24}
            showBackdrop
          />
          <span>
            {sender.name} ({activePeeks.length})
          </span>
        </button>
      </>
    );
  }

  return (
    <>
      {/* Desktop: right-edge peeking character with 2 hands gripping border */}
      <aside
        aria-label={locale === 'en' ? 'Peeking reminder' : 'Nhân vật đang ngó màn hình'}
        className={cn(
          'char-peek-right fixed right-0 top-[36%] z-[75] hidden -translate-y-1/2 items-end gap-0 lg:flex',
        )}
      >
        {/* Compact speech bubble card (never obscures lower laptop CTAs) */}
        <div className="mb-2 -mr-2 w-[16.25rem] rounded-2xl border border-primary/25 bg-card p-3 shadow-lg">
          <div className="flex items-center justify-between gap-2">
            <div className="flex min-w-0 items-center gap-1.5">
              <span className="truncate text-xs font-semibold text-foreground">{sender.name}</span>
              <span className="rounded-full bg-accent px-2 py-0.5 text-[0.62rem] font-semibold text-primary">
                {locale === 'en' ? toneInfo.labelEn : toneInfo.labelVi}
              </span>
            </div>
            <div className="flex items-center gap-1">
              {activePeeks.length > 1 && (
                <div className="flex items-center gap-0.5 rounded-full border border-border bg-background px-1 py-0.5 text-[0.62rem] text-muted-foreground">
                  <button
                    type="button"
                    onClick={prevPeek}
                    aria-label="Previous"
                    className="cursor-pointer rounded-full p-0.5 hover:bg-muted hover:text-foreground"
                  >
                    <ChevronLeft className="h-3 w-3" />
                  </button>
                  <span>
                    {activePeekIndex + 1}/{activePeeks.length}
                  </span>
                  <button
                    type="button"
                    onClick={nextPeek}
                    aria-label="Next"
                    className="cursor-pointer rounded-full p-0.5 hover:bg-muted hover:text-foreground"
                  >
                    <ChevronRight className="h-3 w-3" />
                  </button>
                </div>
              )}
              <button
                type="button"
                onClick={() => setPeekExpanded(false)}
                aria-label="Minimize"
                className="cursor-pointer rounded-full p-1 text-muted-foreground hover:bg-muted hover:text-foreground"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            </div>
          </div>

          <p className="mt-2 mb-3 text-xs leading-relaxed text-foreground">{activePeek.message}</p>

          <div className="flex flex-wrap items-center gap-1.5">
            <button
              type="button"
              onClick={() => completeReminder(activePeek.id)}
              className="btn-soft inline-flex h-8 cursor-pointer items-center gap-1 rounded-full bg-primary px-3 text-[0.7rem] font-semibold text-primary-foreground hover:bg-primary-hover"
            >
              <Check className="h-3.5 w-3.5" />
              {locale === 'en' ? 'Done!' : 'Xong!'}
            </button>
            <button
              type="button"
              onClick={() => snoozeReminder(activePeek.id, 15)}
              className="btn-soft inline-flex h-8 cursor-pointer items-center gap-1 rounded-full border border-border bg-background px-2.5 text-[0.7rem] font-medium text-foreground hover:bg-muted"
            >
              <Clock className="h-3 w-3 text-muted-foreground" />
              15p
            </button>
            <button
              type="button"
              onClick={() =>
                replyToReminder(activePeek.id, activePeek.tone === 'knock' ? 'boop' : 'heart')
              }
              className="btn-soft inline-flex h-8 cursor-pointer items-center gap-1 rounded-full border border-border bg-background px-2.5 text-[0.7rem] font-medium text-foreground hover:bg-accent hover:text-primary"
            >
              {activePeek.tone === 'knock' ? (
                <>
                  <Sparkles className="h-3 w-3 text-accent-warm" />
                  {locale === 'en' ? 'Boop back' : 'Cốc lại'}
                </>
              ) : (
                <>
                  <Heart className="h-3 w-3 text-rose-500" />
                  {locale === 'en' ? 'Send heart' : 'Thả tim'}
                </>
              )}
            </button>
          </div>

          <div className="mt-2.5 flex items-center justify-between border-t border-border/70 pt-2 text-[0.65rem] text-muted-foreground">
            <button
              type="button"
              onClick={() => setDndEnabled(true)}
              className="inline-flex cursor-pointer items-center gap-1 hover:text-foreground"
            >
              <BellOff className="h-3 w-3" />
              {locale === 'en' ? 'Busy mode' : 'Đang bận'}
            </button>
            <button
              type="button"
              onClick={() => setComposerOpen(true)}
              className="cursor-pointer font-medium text-primary hover:underline"
            >
              {locale === 'en' ? 'Open Peek Center' : 'Mở hộp nhắc'}
            </button>
          </div>
        </div>

        {/* Character peeking sideways from viewport right edge */}
        <button
          type="button"
          onClick={() => setComposerOpen(true)}
          aria-label={sender.name}
          className={cn(
            'cursor-pointer bg-transparent p-0 focus-visible:outline-none',
            activePeek.tone === 'knock' ? 'char-knock' : 'char-bob',
          )}
        >
          <CharacterAvatar
            config={sender.avatar}
            expression={toneInfo.expression}
            variant="peek-right"
            size={94}
          />
        </button>
      </aside>

      {/* Mobile (iPhone 12+): peeking upward right above fixed Bottom Tab Bar */}
      <aside
        aria-label={locale === 'en' ? 'Peeking reminder' : 'Nhân vật đang ngó màn hình'}
        className="char-peek-bottom fixed inset-x-3 bottom-[calc(4.85rem+env(safe-area-inset-bottom))] z-[75] flex flex-col items-end lg:hidden"
      >
        <div className="w-full rounded-2xl border border-primary/30 bg-card p-3 shadow-2xl">
          <div className="flex items-start gap-2.5">
            <div className={cn('-mt-7 shrink-0', activePeek.tone === 'knock' && 'char-knock')}>
              <CharacterAvatar
                config={sender.avatar}
                expression={toneInfo.expression}
                variant="peek-bottom"
                size={68}
              />
            </div>
            <div className="min-w-0 flex-1">
              <div className="flex items-center justify-between gap-1.5">
                <div className="flex min-w-0 items-center gap-1.5">
                  <span className="truncate text-xs font-semibold text-foreground">
                    {sender.name}
                  </span>
                  <span className="rounded-full bg-accent px-2 py-0.5 text-[0.62rem] font-semibold text-primary">
                    {locale === 'en' ? toneInfo.labelEn : toneInfo.labelVi}
                  </span>
                </div>
                <div className="flex items-center gap-1">
                  {activePeeks.length > 1 && (
                    <button
                      type="button"
                      onClick={nextPeek}
                      className="cursor-pointer rounded-full border border-border bg-background px-2 py-0.5 text-[0.65rem] text-muted-foreground"
                    >
                      {activePeekIndex + 1}/{activePeeks.length}
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={() => setPeekExpanded(false)}
                    aria-label="Close"
                    className="inline-flex h-7 w-7 cursor-pointer items-center justify-center rounded-full text-muted-foreground"
                  >
                    <X className="h-4 w-4" />
                  </button>
                </div>
              </div>
              <p className="mt-1 mb-0 text-xs leading-relaxed text-foreground">
                {activePeek.message}
              </p>
            </div>
          </div>

          <div className="mt-2.5 grid grid-cols-3 gap-1.5">
            <button
              type="button"
              onClick={() => completeReminder(activePeek.id)}
              className="btn-soft inline-flex min-h-[2.65rem] cursor-pointer items-center justify-center gap-1 rounded-full bg-primary px-2 text-xs font-semibold text-primary-foreground"
            >
              <Check className="h-3.5 w-3.5" />
              {locale === 'en' ? 'Done!' : 'Xong!'}
            </button>
            <button
              type="button"
              onClick={() => snoozeReminder(activePeek.id, 15)}
              className="btn-soft inline-flex min-h-[2.65rem] cursor-pointer items-center justify-center gap-1 rounded-full border border-border bg-background px-2 text-xs font-medium text-foreground"
            >
              <Clock className="h-3.5 w-3.5 text-muted-foreground" />
              15p
            </button>
            <button
              type="button"
              onClick={() =>
                replyToReminder(activePeek.id, activePeek.tone === 'knock' ? 'boop' : 'heart')
              }
              className="btn-soft inline-flex min-h-[2.65rem] cursor-pointer items-center justify-center gap-1 rounded-full border border-border bg-background px-2 text-xs font-medium text-foreground"
            >
              <Heart className="h-3.5 w-3.5 text-rose-500" />
              {activePeek.tone === 'knock'
                ? locale === 'en'
                  ? 'Boop'
                  : 'Cốc lại'
                : locale === 'en'
                  ? 'Heart'
                  : 'Thả tim'}
            </button>
          </div>
        </div>
      </aside>
    </>
  );
}
