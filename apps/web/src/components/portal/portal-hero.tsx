'use client';

import React, { useRef, useState } from 'react';
import Link from 'next/link';
import {
  ArrowRight,
  Wallet,
  Salad,
  Flame,
  Map as MapIcon,
  Braces,
  Sun,
  Moon,
} from 'lucide-react';
import {
  BotanicalGreetingStrip,
  PixelCornerTicks,
  PixelGrassCtaAccent,
  PixelPineLogo,
} from '@/components/botanical/pine-grass-accents';
import { MartenMascot } from '@/components/marten/marten-mascot';
import { AppearancePanel } from '@/components/ui/palette-controls';
import { AnchoredPopover } from '@/components/ui/anchored-popover';
import { MotionIcon } from '@/components/ui/motion-icon';
import { PALETTES, useTheme } from '@/providers/theme-provider';
import { useI18n } from '@/providers/i18n-provider';

export function PortalHero() {
  const { palette, resolvedMode, zoom } = useTheme();
  const { t } = useI18n();
  const [themeOpen, setThemeOpen] = useState(false);
  const btnRef = useRef<HTMLButtonElement>(null);

  const currentPalette = PALETTES.find((p) => p.id === palette) ?? PALETTES[0];
  const currentSwatch =
    resolvedMode === 'dark' ? currentPalette.accentDark : currentPalette.accentLight;

  return (
    <div className="ethereal-sky relative min-h-dvh w-full overflow-x-clip flex flex-col">
      <div className="ethereal-pixel-grid pointer-events-none fixed inset-0 z-0" aria-hidden="true" />

      {/* Minimal Top Bar */}
      <header className="relative z-30 flex min-h-14 items-center justify-between px-4 sm:px-8 pt-[env(safe-area-inset-top)]">
        <Link href="/" className="inline-flex items-center gap-2 text-sm font-bold tracking-tight">
          <PixelPineLogo className="h-5 w-5 text-primary" />
          <span>Lifune.</span>
        </Link>

        <div>
          <button
            ref={btnRef}
            type="button"
            onClick={() => setThemeOpen((v) => !v)}
            className="inline-flex h-9 items-center gap-2 rounded-md border border-border bg-card/90 px-2.5 text-xs font-medium text-foreground backdrop-blur-sm transition-colors hover:bg-muted/70 cursor-pointer"
          >
            <span
              className="h-2.5 w-2.5 rounded-[3px]"
              style={{ backgroundColor: currentSwatch }}
            />
            <span className="hidden sm:inline">{currentPalette.name}</span>
            <span className="font-mono text-[0.6875rem] text-muted-foreground">{zoom}%</span>
            <MotionIcon
              icon={resolvedMode === 'dark' ? Moon : Sun}
              effect={resolvedMode === 'dark' ? 'tilt' : 'spin'}
              className="text-xs text-muted-foreground"
            />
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

      {/* Main Hero Canvas — Central Headline + 4 Floating/Tilted Layered UI Cards */}
      <main className="relative z-10 flex-1 flex flex-col justify-center px-4 sm:px-8 py-8 lg:py-12 pb-[calc(28px+env(safe-area-inset-bottom))]">
        <div className="relative mx-auto w-full max-w-[72.5rem]">
          {/* Card 1: Top Left — Finance VND */}
          <div className="hidden lg:block absolute -top-6 left-0 xl:left-4 z-10 w-[14.875rem] ethereal-float-a">
            <div className="ethereal-glass-pixel relative p-3.5 -rotate-3 transition-transform duration-300 hover:rotate-0">
              <PixelCornerTicks />
              <div className="flex items-center justify-between gap-2 mb-2">
                <span className="inline-flex items-center gap-1.5 text-[0.75rem] font-semibold">
                  <MotionIcon icon={Wallet} effect="pop" className="text-sm text-primary" />
                  {t.portal.cards.financeTitle}
                </span>
                <span className="rounded-md bg-primary/10 px-1.5 py-0.5 text-[0.625rem] font-bold text-primary">
                  {t.portal.cards.financeBadge}
                </span>
              </div>
              <div className="font-mono text-lg font-bold tracking-tight">{t.portal.cards.financeValue}</div>
              <div className="mt-2 h-1.5 w-full rounded-full bg-muted overflow-hidden">
                <div className="h-full w-[56%] rounded-full bg-primary" />
              </div>
              <div className="mt-1.5 text-[0.6875rem] text-muted-foreground">{t.portal.cards.financeMeta}</div>
            </div>
          </div>

          {/* Card 2: Top Right — Marten Confirm Card */}
          <div className="hidden lg:block absolute -top-2 right-0 xl:right-4 z-10 w-[16.375rem] ethereal-float-b">
            <div className="ethereal-glass-pixel relative p-3.5 rotate-2 transition-transform duration-300 hover:rotate-0">
              <PixelCornerTicks />
              <div className="flex items-center justify-between gap-2 mb-1.5">
                <span className="inline-flex items-center gap-1.5 text-[0.75rem] font-semibold">
                  <MartenMascot size="xs" pose="happy" />
                  {t.portal.cards.aiTitle}
                </span>
                <span className="rounded-md bg-chestnut/15 px-1.5 py-0.5 text-[0.625rem] font-bold text-chestnut">
                  {t.portal.cards.aiBadge}
                </span>
              </div>
              <p className="text-[0.75rem] leading-relaxed text-muted-foreground">{t.portal.cards.aiBody}</p>
              <div className="mt-2.5 flex gap-1.5">
                <span className="flex-1 rounded-md bg-primary py-1 text-center text-[0.6875rem] font-semibold text-primary-foreground">
                  Confirm
                </span>
                <span className="rounded-md border border-border bg-background px-2.5 py-1 text-[0.6875rem] font-medium text-muted-foreground">
                  Skip
                </span>
              </div>
            </div>
          </div>

          {/* Card 3: Bottom Left — Personal Nutrition */}
          <div className="hidden lg:block absolute -bottom-10 left-8 xl:left-14 z-10 w-[14rem] ethereal-float-b">
            <div className="ethereal-glass-pixel relative p-3.5 rotate-2 transition-transform duration-300 hover:rotate-0">
              <PixelCornerTicks />
              <div className="flex items-center justify-between gap-2 mb-1.5">
                <span className="inline-flex items-center gap-1.5 text-[0.75rem] font-semibold">
                  <MotionIcon icon={Salad} effect="bounce" className="text-sm text-primary" />
                  {t.portal.cards.nutritionTitle}
                </span>
                <span className="rounded-md border border-border px-1.5 py-0.5 text-[0.625rem] font-semibold text-muted-foreground">
                  {t.portal.cards.nutritionBadge}
                </span>
              </div>
              <div className="font-mono text-sm font-bold text-primary">{t.portal.cards.nutritionValue}</div>
              <div className="mt-1 text-[0.6875rem] text-muted-foreground">{t.portal.cards.nutritionMeta}</div>
            </div>
          </div>

          {/* Card 4: Bottom Right — Habits & Botanical Strip */}
          <div className="hidden lg:block absolute -bottom-10 right-6 xl:right-12 z-10 w-[15rem] ethereal-float-a">
            <div className="ethereal-glass-pixel relative p-3 -rotate-2 transition-transform duration-300 hover:rotate-0">
              <PixelCornerTicks />
              <div className="flex items-center justify-between gap-2 mb-1">
                <span className="inline-flex items-center gap-1.5 text-[0.75rem] font-semibold">
                  <MotionIcon icon={Flame} effect="tilt" className="text-sm text-primary" />
                  {t.portal.cards.habitsTitle}
                </span>
                <span className="text-[0.6875rem] font-mono text-muted-foreground">7/7</span>
              </div>
              <div className="flex items-center justify-between gap-2">
                <div className="flex gap-1">
                  {['T2', 'T3', 'T4', 'T5', 'T6'].map((d) => (
                    <span
                      key={d}
                      className="inline-flex h-5 w-5 items-center justify-center rounded-[4px] bg-primary/15 text-[0.625rem] font-bold text-primary"
                    >
                      {d}
                    </span>
                  ))}
                </div>
                <BotanicalGreetingStrip progress={0.82} className="h-10 w-24" />
              </div>
            </div>
          </div>

          {/* Central Hero Copy & CTAs */}
          <div className="relative z-20 mx-auto max-w-[35rem] text-center space-y-5 lg:py-16">
            <div className="inline-flex items-center gap-2 rounded-md border border-border bg-card/85 px-3 py-1 text-[0.75rem] font-semibold text-primary backdrop-blur-sm">
              <span className="h-1.5 w-1.5 rounded-full bg-primary" />
              <span>{t.portal.badge}</span>
            </div>

            <h1 className="text-3xl sm:text-5xl font-bold tracking-tight leading-[1.12] text-foreground">
              {t.portal.heading}
            </h1>

            <p className="mx-auto max-w-md text-sm sm:text-[0.9375rem] leading-relaxed text-muted-foreground">
              {t.portal.subtitle}
            </p>

            <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-center gap-3 pt-2">
              <Link
                href="/dashboard"
                className="relative inline-flex h-11 items-center justify-center gap-2 rounded-md bg-primary px-6 text-sm font-semibold text-primary-foreground shadow-sm transition-colors hover:bg-primary-hover overflow-visible"
              >
                <PixelGrassCtaAccent />
                <span>{t.portal.ctaPrimary}</span>
                <MotionIcon icon={ArrowRight} effect="nudge-right" className="text-base" />
              </Link>

              <Link
                href="/roadmap"
                className="inline-flex h-11 items-center justify-center gap-2 rounded-md border border-border bg-card/90 px-5 text-sm font-semibold text-foreground backdrop-blur-sm transition-colors hover:bg-muted/70"
              >
                <MotionIcon icon={MapIcon} effect="bounce" className="text-base text-muted-foreground" />
                <span>{t.portal.ctaRoadmap}</span>
              </Link>
            </div>

            <div className="flex flex-wrap items-center justify-center gap-x-4 gap-y-1 text-xs text-muted-foreground pt-1">
              <Link
                href="/api-docs"
                className="inline-flex items-center gap-1 font-medium text-foreground/80 underline-offset-4 hover:text-primary hover:underline"
              >
                <MotionIcon icon={Braces} effect="tilt" className="text-sm" />
                {t.portal.ctaApi}
              </Link>
              <span>·</span>
              <span>{t.portal.authNote}</span>
            </div>
          </div>

          {/* Mobile / Tablet Layered 2×2 Tilted UI Card Cluster */}
          <div className="mt-8 grid grid-cols-2 gap-2.5 sm:gap-3.5 max-w-md mx-auto lg:hidden">
            <div className="ethereal-glass-pixel relative p-3 -rotate-2">
              <PixelCornerTicks />
              <div className="flex items-center gap-1 text-[0.6875rem] font-semibold mb-1">
                <MotionIcon icon={Wallet} effect="pop" className="text-xs text-primary" />
                <span className="truncate">VND Budget</span>
              </div>
              <div className="font-mono text-xs font-bold">{t.portal.cards.financeValue}</div>
              <div className="mt-1.5 h-1.5 w-full rounded-full bg-muted overflow-hidden">
                <div className="h-full w-[56%] rounded-full bg-primary" />
              </div>
            </div>

            <div className="ethereal-glass-pixel relative p-3 rotate-2 translate-y-2">
              <PixelCornerTicks />
              <div className="flex items-center gap-1 text-[0.6875rem] font-semibold mb-1">
                <MartenMascot size="xs" pose="happy" className="h-4 w-5" />
                <span className="truncate">Marten Confirm</span>
              </div>
              <div className="text-[0.6875rem] leading-snug text-muted-foreground">
                T7 19:00–21:00 · Free/Busy
              </div>
            </div>

            <div className="ethereal-glass-pixel relative p-3 rotate-1">
              <PixelCornerTicks />
              <div className="flex items-center gap-1 text-[0.6875rem] font-semibold mb-1">
                <MotionIcon icon={Salad} effect="bounce" className="text-xs text-primary" />
                <span className="truncate">Nutrition</span>
              </div>
              <div className="font-mono text-xs font-bold text-primary">2,500 kcal</div>
              <div className="text-[0.625rem] text-muted-foreground">180g Protein · Private</div>
            </div>

            <div className="ethereal-glass-pixel relative p-3 -rotate-1 translate-y-1">
              <PixelCornerTicks />
              <div className="flex items-center gap-1 text-[0.6875rem] font-semibold mb-1">
                <MotionIcon icon={Flame} effect="tilt" className="text-xs text-primary" />
                <span className="truncate">Habits</span>
              </div>
              <div className="flex gap-1 mt-1">
                {['T2', 'T3', 'T4', 'T5'].map((d) => (
                  <span key={d} className="inline-flex h-5 w-5 items-center justify-center rounded-[4px] bg-primary/15 text-[0.5625rem] font-bold text-primary">
                    {d}
                  </span>
                ))}
              </div>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
