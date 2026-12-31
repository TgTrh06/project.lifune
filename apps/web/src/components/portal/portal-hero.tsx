'use client';

import React, { useRef, useState } from 'react';
import Link from 'next/link';
import dynamic from 'next/dynamic';
import { ArrowRight, Map as MapIcon, Braces, Sun, Moon, Rotate3d } from 'lucide-react';
import { LifuneRoomLogo, TuniAvatarBadge } from '@/components/brand/tuni-badge';
import { AppearancePanel } from '@/components/ui/palette-controls';
import { AnchoredPopover } from '@/components/ui/anchored-popover';
import { MotionIcon } from '@/components/ui/motion-icon';
import { PALETTES, useTheme } from '@/providers/theme-provider';
import { useI18n } from '@/providers/i18n-provider';
import { useRoom } from '@/providers/room-provider';
import { getRoomMoodPreset } from '@/components/room/moods';

const RoomScene = dynamic(() => import('@/components/room/RoomScene'), {
  ssr: false,
  loading: () => (
    <div className="flex h-full w-full items-center justify-center text-xs text-muted-foreground">
      Loading 3D Preview…
    </div>
  ),
});

export function PortalHero() {
  const { palette, resolvedMode, zoom, setMode } = useTheme();
  const { t } = useI18n();
  const { room } = useRoom();
  const [themeOpen, setThemeOpen] = useState(false);
  const btnRef = useRef<HTMLButtonElement>(null);

  const currentPalette = PALETTES.find((p) => p.id === palette) ?? PALETTES[0];
  const currentSwatch =
    resolvedMode === 'dark' ? currentPalette.accentDark : currentPalette.accentLight;
  const moodPreset = getRoomMoodPreset(palette, resolvedMode);

  return (
    <div
      className="relative min-h-dvh w-full overflow-x-clip flex flex-col transition-colors duration-200"
      style={{ backgroundColor: moodPreset.bgColor }}
    >
      {/* Minimal Top Bar */}
      <header className="relative z-30 flex min-h-14 items-center justify-between px-4 sm:px-8 pt-[env(safe-area-inset-top)]">
        <Link href="/" className="inline-flex items-center gap-2 text-sm font-bold tracking-tight text-foreground">
          <LifuneRoomLogo className="h-5 w-5 text-primary" />
          <span>Lifune.</span>
        </Link>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setMode(resolvedMode === 'dark' ? 'light' : 'dark')}
            className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-border bg-card/90 text-foreground hover:bg-muted cursor-pointer"
            aria-label="Toggle day/night"
          >
            <MotionIcon
              icon={resolvedMode === 'dark' ? Sun : Moon}
              effect={resolvedMode === 'dark' ? 'spin' : 'tilt'}
              className="text-sm"
            />
          </button>

          <button
            ref={btnRef}
            type="button"
            onClick={() => setThemeOpen((v) => !v)}
            className="inline-flex h-9 items-center gap-2 rounded-full border border-border bg-card/90 px-3 text-xs font-medium text-foreground hover:bg-muted cursor-pointer"
          >
            <span className="h-3 w-3 rounded-full" style={{ backgroundColor: currentSwatch }} />
            <span className="hidden sm:inline">{currentPalette.name}</span>
            <span className="font-mono text-[0.6875rem] text-muted-foreground">{zoom}%</span>
          </button>

          <AnchoredPopover
            open={themeOpen}
            anchorRef={btnRef}
            onClose={() => setThemeOpen(false)}
            preferredSide="bottom"
            align="end"
            className="w-[min(19rem,calc(100vw-24px))]"
          >
            <AppearancePanel />
          </AnchoredPopover>
        </div>
      </header>

      {/* Main Split Hero: Interactive 3D Diorama Preview + Clear CTAs */}
      <main className="relative z-10 mx-auto flex w-full max-w-[78rem] flex-1 flex-col-reverse lg:flex-row items-center justify-center gap-8 px-4 sm:px-8 py-6 lg:py-10 pb-[calc(28px+env(safe-area-inset-bottom))]">
        {/* Left: Brand Headline & CTAs */}
        <div className="w-full lg:w-[44%] space-y-5 text-center lg:text-left">
          <div className="inline-flex items-center gap-2 rounded-full border border-border bg-card/90 px-3.5 py-1 text-[0.75rem] font-semibold text-primary">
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
              className="inline-flex h-9 items-center gap-1.5 rounded-full border border-border bg-card/85 px-4 text-xs font-semibold text-foreground hover:bg-muted"
            >
              <MotionIcon icon={MapIcon} effect="bounce" className="text-sm text-primary" />
              <span>{t.portal.ctaRoadmap}</span>
            </Link>
            <Link
              href="/api-docs"
              className="inline-flex h-9 items-center gap-1.5 rounded-full border border-border bg-card/85 px-4 text-xs font-semibold text-foreground hover:bg-muted"
            >
              <MotionIcon icon={Braces} effect="tilt" className="text-sm text-primary" />
              <span>{t.portal.ctaApi}</span>
            </Link>
          </div>

          <p className="text-[0.72rem] text-muted-foreground">{t.portal.authNote}</p>
        </div>

        {/* Right: Interactive Rotating 3D Diorama Preview */}
        <div className="relative w-full lg:w-[56%] h-[19rem] sm:h-[26rem] lg:h-[32rem] rounded-3xl border border-border bg-card/30 overflow-hidden shadow-2xl">
          <RoomScene
            gridSize={room.gridSize}
            mood={palette}
            resolvedMode={resolvedMode}
            furniture={room.furniture}
            chibis={room.chibis}
            autoRotate
            compact
          />
          <div className="pointer-events-none absolute bottom-3 left-1/2 -translate-x-1/2 inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-black/55 px-3 py-1 text-[0.6875rem] font-medium text-white/90">
            <Rotate3d className="h-3.5 w-3.5" />
            <span>{t.portal.dragHint}</span>
          </div>
        </div>
      </main>
    </div>
  );
}
