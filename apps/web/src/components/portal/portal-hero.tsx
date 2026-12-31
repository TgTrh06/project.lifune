'use client';

import React, { useRef, useState } from 'react';
import Link from 'next/link';
import {
  ArrowRight,
  Flame,
  LogIn,
  Palette,
  Salad,
  Sparkles,
  UserPlus,
  Wallet,
} from 'lucide-react';
import { DEFAULT_AVATAR_COMPANION, DEFAULT_AVATAR_PRIMARY } from '@lifune/shared';
import { DreamySkyBackdrop, LifuneMark } from '@/components/dreamy/sky-accents';
import { MartenMascot } from '@/components/marten/marten-mascot';
import { CharacterAvatar } from '@/components/character/character-avatar';
import { AppearancePanel } from '@/components/ui/palette-controls';
import { AnchoredPopover } from '@/components/ui/anchored-popover';
import { useTheme } from '@/providers/theme-provider';
import { useI18n } from '@/providers/i18n-provider';

export function PortalHero() {
  const { resolvedSky } = useTheme();
  const { locale, t } = useI18n();
  const [themeOpen, setThemeOpen] = useState(false);
  const themeBtnRef = useRef<HTMLButtonElement>(null);

  return (
    <div className="dreamy-hero-glow relative flex min-h-[100dvh] flex-col overflow-x-hidden bg-background text-foreground">
      {/* Top Header */}
      <header className="relative z-20 mx-auto flex w-full max-w-6xl items-center justify-between px-4 py-4 sm:px-6">
        <Link href="/" className="flex items-center gap-2.5">
          <LifuneMark />
          <span className="text-base font-bold tracking-tight">Lifune</span>
        </Link>

        <div className="flex items-center gap-2">
          <Link
            href="/login"
            className="btn-soft hidden h-9 items-center gap-1.5 rounded-full border border-border bg-card/90 px-3.5 text-xs font-medium text-foreground hover:border-primary/40 sm:inline-flex"
          >
            <LogIn className="h-3.5 w-3.5 text-primary" />
            {locale === 'en' ? 'Sign in' : 'Đăng nhập'}
          </Link>
          <button
            ref={themeBtnRef}
            type="button"
            onClick={() => setThemeOpen((v) => !v)}
            className="btn-soft inline-flex h-9 cursor-pointer items-center gap-1.5 rounded-full border border-border bg-card/90 px-3 text-xs font-medium text-foreground hover:border-primary/40"
          >
            <Palette className="h-3.5 w-3.5 text-primary" />
            <span className="hidden sm:inline">{t.appearance.title}</span>
          </button>
          <AnchoredPopover
            open={themeOpen}
            anchorRef={themeBtnRef}
            onClose={() => setThemeOpen(false)}
            preferredSide="bottom"
            align="end"
            className="w-[18.75rem] max-w-[calc(100vw-24px)]"
          >
            <AppearancePanel />
          </AnchoredPopover>
        </div>
      </header>

      {/* Main Hero */}
      <main className="page-enter relative z-10 mx-auto flex w-full max-w-6xl flex-1 flex-col items-center justify-center px-4 py-10 text-center sm:px-6 lg:py-14">
        <div className="inline-flex items-center gap-2 rounded-full border border-primary/25 bg-accent/80 px-3.5 py-1 text-xs font-semibold text-primary">
          <Sparkles className="h-3.5 w-3.5" />
          <span>{t.portal.badge}</span>
        </div>

        <h1 className="m-0 mt-5 max-w-3xl text-3xl font-bold tracking-tight sm:text-5xl sm:leading-[1.12]">
          {t.portal.heading}
        </h1>

        <p className="m-0 mt-4 max-w-2xl text-sm leading-relaxed text-muted-foreground sm:text-base">
          {t.portal.subtitle}
        </p>

        {/* 3 Clear Open-Auth CTAs */}
        <div className="mt-7 flex flex-wrap items-center justify-center gap-2.5">
          <Link
            href="/register"
            className="btn-soft inline-flex h-11 items-center gap-2 rounded-full bg-primary px-6 text-sm font-semibold text-primary-foreground shadow-sm hover:bg-primary-hover"
          >
            <UserPlus className="h-4 w-4" />
            {locale === 'en' ? 'Create account' : 'Tạo tài khoản'}
          </Link>
          <Link
            href="/login"
            className="btn-soft inline-flex h-11 items-center gap-2 rounded-full border border-border bg-card px-5 text-sm font-medium text-foreground hover:border-primary/40"
          >
            <LogIn className="h-4 w-4 text-primary" />
            {locale === 'en' ? 'Sign in' : 'Đăng nhập'}
          </Link>
          <Link
            href="/dashboard"
            className="btn-soft inline-flex h-11 items-center gap-2 rounded-full border border-primary/30 bg-accent/80 px-5 text-sm font-semibold text-primary hover:bg-accent"
          >
            {locale === 'en' ? 'Try demo now' : 'Vào dùng thử ngay'}
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>

        {/* Floating Product Preview Stage with Sky Mood & Peeking Characters */}
        <section className="relative mt-11 w-full max-w-5xl">
          <div className="sky-window-surface relative overflow-hidden rounded-3xl border border-border p-5 text-left shadow-xl sm:p-7">
            <DreamySkyBackdrop sky={resolvedSky} />

            <div className="relative z-10 grid grid-cols-1 gap-3.5 md:grid-cols-2 lg:grid-cols-4">
              <div className="rounded-2xl border border-black/10 bg-white/90 p-4 text-slate-900 shadow-sm">
                <div className="flex items-center justify-between">
                  <Wallet className="h-4 w-4 text-rose-600" />
                  <span className="rounded-full bg-rose-100 px-2 py-0.5 text-[0.6rem] font-semibold text-rose-700">
                    {t.portal.cards.financeBadge}
                  </span>
                </div>
                <div className="mt-2.5 text-xs font-medium text-slate-600">
                  {t.portal.cards.financeTitle}
                </div>
                <div className="mt-1 text-lg font-bold">{t.portal.cards.financeValue}</div>
                <div className="mt-0.5 text-[0.68rem] text-slate-500">
                  {t.portal.cards.financeMeta}
                </div>
              </div>

              <div className="rounded-2xl border border-black/10 bg-white/90 p-4 text-slate-900 shadow-sm">
                <div className="flex items-center justify-between">
                  <Salad className="h-4 w-4 text-emerald-700" />
                  <span className="rounded-full bg-emerald-100 px-2 py-0.5 text-[0.6rem] font-semibold text-emerald-800">
                    {t.portal.cards.nutritionBadge}
                  </span>
                </div>
                <div className="mt-2.5 text-xs font-medium text-slate-600">
                  {t.portal.cards.nutritionTitle}
                </div>
                <div className="mt-1 text-lg font-bold">{t.portal.cards.nutritionValue}</div>
                <div className="mt-0.5 text-[0.68rem] text-slate-500">
                  {t.portal.cards.nutritionMeta}
                </div>
              </div>

              <div className="rounded-2xl border border-black/10 bg-white/90 p-4 text-slate-900 shadow-sm">
                <div className="flex items-center justify-between">
                  <Flame className="h-4 w-4 text-amber-600" />
                  <span className="rounded-full bg-amber-100 px-2 py-0.5 text-[0.6rem] font-semibold text-amber-800">
                    {t.portal.cards.habitsBadge}
                  </span>
                </div>
                <div className="mt-2.5 text-xs font-medium text-slate-600">
                  {t.portal.cards.habitsTitle}
                </div>
                <div className="mt-2 flex gap-1">
                  {['T2', 'T3', 'T4', 'T5', 'T6', 'T7', 'CN'].map((d) => (
                    <span
                      key={d}
                      className="flex h-6 flex-1 items-center justify-center rounded-md bg-emerald-600 text-[0.58rem] font-bold text-white"
                    >
                      {d}
                    </span>
                  ))}
                </div>
                <div className="mt-2 text-[0.68rem] text-slate-500">
                  {t.portal.cards.habitsMeta}
                </div>
              </div>

              <div className="rounded-2xl border border-black/10 bg-white/92 p-4 text-slate-900 shadow-sm">
                <div className="flex items-center justify-between gap-2">
                  <MartenMascot size="xs" pose="waving" />
                  <span className="rounded-full bg-indigo-100 px-2 py-0.5 text-[0.6rem] font-semibold text-indigo-800">
                    {t.portal.cards.aiBadge}
                  </span>
                </div>
                <div className="mt-2 text-xs font-semibold">{t.portal.cards.aiTitle}</div>
                <p className="m-0 mt-1 text-[0.7rem] leading-relaxed text-slate-600">
                  {t.portal.cards.aiBody}
                </p>
              </div>
            </div>

            <div className="relative z-10 mt-5 flex flex-wrap items-center justify-center gap-3">
              <div className="char-bob flex items-center gap-2 rounded-full border border-black/10 bg-white/88 px-3 py-1.5 text-xs font-medium text-slate-800 shadow-sm">
                <CharacterAvatar config={DEFAULT_AVATAR_PRIMARY} expression="happy" size={32} showBackdrop />
                <span>{locale === 'en' ? '9-layer SVG Characters' : 'Nhân vật 9 lớp SVG'}</span>
              </div>
              <div className="flex items-center gap-2 rounded-full border border-black/10 bg-white/88 px-3 py-1.5 text-xs font-medium text-slate-800 shadow-sm">
                <CharacterAvatar config={DEFAULT_AVATAR_COMPANION} expression="mischievous" size={32} showBackdrop />
                <span>{locale === 'en' ? 'Friends · Focus Venues · Star Jar' : 'Bạn bè · 4 Phòng Focus · Hũ sao'}</span>
              </div>
            </div>
          </div>
        </section>

        <p className="m-0 mt-6 text-xs text-muted-foreground">{t.portal.authNote}</p>
      </main>
    </div>
  );
}
