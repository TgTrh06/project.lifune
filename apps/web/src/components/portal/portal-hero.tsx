'use client';

import React, { useRef, useState } from 'react';
import Link from 'next/link';
import { ArrowRight, Map as MapIcon, Braces, Sun, Moon } from 'lucide-react';
import { LifuneRoomLogo, TuniAvatarBadge } from '@/components/brand/tuni-badge';
import { AppearancePanel } from '@/components/ui/palette-controls';
import { AnchoredPopover } from '@/components/ui/anchored-popover';
import { MotionIcon } from '@/components/ui/motion-icon';
import { useTheme } from '@/providers/theme-provider';
import { useI18n } from '@/providers/i18n-provider';
import { cn } from '@/lib/utils';

export function PortalHero() {
  const { resolvedMode, zoom, setMode } = useTheme();
  const { t } = useI18n();
  const [themeOpen, setThemeOpen] = useState(false);
  const btnRef = useRef<HTMLButtonElement>(null);
  const isDark = resolvedMode === 'dark';

  return (
    <div className="relative min-h-dvh w-full overflow-x-clip flex flex-col bg-background text-foreground transition-colors duration-200">
      {/* Minimal Top Bar */}
      <header className="relative z-30 flex min-h-14 items-center justify-between px-4 sm:px-8 pt-[env(safe-area-inset-top)]">
        <Link href="/" className="inline-flex items-center gap-2 text-sm font-bold tracking-tight">
          <LifuneRoomLogo className="h-5 w-5 text-primary" />
          <span>Lifune.</span>
        </Link>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setMode(isDark ? 'light' : 'dark')}
            className="inline-flex h-9 items-center gap-1.5 rounded-full border border-border bg-card px-3 text-xs font-semibold hover:bg-muted cursor-pointer"
            aria-label="Toggle day/night"
          >
            <MotionIcon icon={isDark ? Moon : Sun} effect={isDark ? 'tilt' : 'spin'} className="text-sm text-primary" />
            <span>{isDark ? t.portal.previewNight : t.portal.previewDay}</span>
          </button>

          <button
            ref={btnRef}
            type="button"
            onClick={() => setThemeOpen((v) => !v)}
            className="inline-flex h-9 items-center gap-1.5 rounded-full border border-border bg-card px-3 font-mono text-[0.6875rem] font-semibold hover:bg-muted cursor-pointer"
          >
            <span>{zoom}%</span>
          </button>

          <AnchoredPopover
            open={themeOpen}
            anchorRef={btnRef}
            onClose={() => setThemeOpen(false)}
            preferredSide="bottom"
            align="end"
            className="w-[min(18rem,calc(100vw-24px))]"
          >
            <AppearancePanel />
          </AnchoredPopover>
        </div>
      </header>

      {/* Main Split Hero: Zero-WebGL Instant Illustrated 2D Room Preview */}
      <main className="relative z-10 mx-auto flex w-full max-w-[78rem] flex-1 flex-col-reverse lg:flex-row items-center justify-center gap-8 px-4 sm:px-8 py-6 lg:py-10 pb-[calc(28px+env(safe-area-inset-bottom))]">
        {/* Left: Headline & CTAs */}
        <div className="w-full lg:w-[44%] space-y-5 text-center lg:text-left">
          <div className="inline-flex items-center gap-2 rounded-full border border-border bg-card px-3.5 py-1 text-[0.75rem] font-semibold text-primary">
            <TuniAvatarBadge size="xs" />
            <span>{t.portal.badge}</span>
          </div>

          <h1 className="text-3xl sm:text-5xl font-bold tracking-tight text-foreground leading-[1.12]">
            {t.portal.heading}
          </h1>

          <p className="mx-auto lg:mx-0 max-w-lg text-sm sm:text-base leading-relaxed text-muted-foreground">
            {t.portal.subtitle}
          </p>

          <div className="flex flex-col sm:flex-row items-center lg:items-start justify-center lg:justify-start gap-2.5 pt-1">
            <Link
              href="/dashboard"
              className="inline-flex h-11 w-full sm:w-auto items-center justify-center gap-2 rounded-full bg-primary px-6 text-sm font-semibold text-primary-foreground shadow-lg transition-transform duration-150 hover:scale-[1.02] active:scale-95 hover:bg-primary-hover"
            >
              <span>{t.portal.ctaPrimary}</span>
              <MotionIcon icon={ArrowRight} effect="nudge-right" className="text-base" />
            </Link>
          </div>

          <div className="flex flex-wrap items-center justify-center lg:justify-start gap-2 pt-1">
            <Link
              href="/roadmap"
              className="inline-flex h-9 items-center gap-1.5 rounded-full border border-border bg-card px-4 text-xs font-semibold text-foreground hover:bg-muted"
            >
              <MotionIcon icon={MapIcon} effect="bounce" className="text-sm text-primary" />
              <span>{t.portal.ctaRoadmap}</span>
            </Link>
            <Link
              href="/api-docs"
              className="inline-flex h-9 items-center gap-1.5 rounded-full border border-border bg-card px-4 text-xs font-semibold text-foreground hover:bg-muted"
            >
              <MotionIcon icon={Braces} effect="tilt" className="text-sm text-primary" />
              <span>{t.portal.ctaApi}</span>
            </Link>
          </div>

          <p className="text-[0.72rem] text-muted-foreground">{t.portal.authNote}</p>
        </div>

        {/* Right: Lightweight Illustrated 2D Room Preview (Zero PixiJS on landing!) */}
        <div className="relative w-full lg:w-[56%] max-w-[40rem] aspect-[4/3] rounded-3xl border border-border overflow-hidden shadow-2xl bg-card">
          <img
            src={isDark ? '/sprites/rooms/room_night.webp' : '/sprites/rooms/room_day.webp'}
            alt="Lifune Cozy 2D Isometric Room"
            className="h-full w-full object-cover"
          />

          {/* Cute illustrated overlay props & characters gently bobbing */}
          <img
            src="/sprites/furniture/pc_desk.webp"
            alt=""
            aria-hidden="true"
            className="pointer-events-none absolute left-[28%] top-[44%] w-[20%] drop-shadow-sm"
          />
          <img
            src="/sprites/furniture/piggy_bank.webp"
            alt=""
            aria-hidden="true"
            className="pointer-events-none absolute right-[25%] bottom-[29%] w-[10%] drop-shadow-sm"
          />
          <img
            src="/sprites/furniture/tuni_robot.webp"
            alt="Tuni Robot"
            className="cozy-bob-a pointer-events-none absolute left-[52%] top-[44%] w-[12%] drop-shadow-md"
          />
          <img
            src="/sprites/chibis/chibi_1.webp"
            alt="Chibi Avatar"
            className="cozy-bob-b pointer-events-none absolute left-[40%] bottom-[24%] w-[13%] drop-shadow-md"
          />

          {/* Quick Day / Night toggle pill on preview */}
          <div className="absolute bottom-3 left-1/2 -translate-x-1/2 inline-flex items-center rounded-full border border-border bg-popover/90 p-0.5 shadow-md">
            <button
              type="button"
              onClick={() => setMode('light')}
              className={cn(
                'inline-flex h-7 items-center gap-1 rounded-full px-3 text-[0.7rem] font-semibold cursor-pointer transition-colors',
                !isDark ? 'bg-primary text-primary-foreground' : 'text-muted-foreground hover:text-foreground',
              )}
            >
              <Sun className="h-3 w-3" />
              {t.portal.previewDay}
            </button>
            <button
              type="button"
              onClick={() => setMode('dark')}
              className={cn(
                'inline-flex h-7 items-center gap-1 rounded-full px-3 text-[0.7rem] font-semibold cursor-pointer transition-colors',
                isDark ? 'bg-primary text-primary-foreground' : 'text-muted-foreground hover:text-foreground',
              )}
            >
              <Moon className="h-3 w-3" />
              {t.portal.previewNight}
            </button>
          </div>
        </div>
      </main>
    </div>
  );
}
