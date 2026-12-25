'use client';

import Link from 'next/link';
import {
  LayoutDashboard,
  CheckSquare,
  CalendarDays,
  Flame,
  Salad,
  Wallet,
  Sparkles,
  ArrowRight,
  Map as MapIcon,
  Braces,
  Server,
  Layers,
  SunMedium,
} from 'lucide-react';
import { WorkspaceHeader } from '@/components/layout/workspace-header';
import {
  BotanicalGreetingStrip,
  PixelCornerTicks,
  PixelGrassCtaAccent,
} from '@/components/botanical/pine-grass-accents';
import { MartenMascot, MartenNote } from '@/components/marten/marten-mascot';
import { DashboardSkeleton } from '@/components/ui/pixel-skeleton';
import { MotionIcon } from '@/components/ui/motion-icon';
import { SpaceIcon } from '@/components/layout/space-switcher';
import { useI18n } from '@/providers/i18n-provider';
import { getSpaceDisplayName, useWorkspace } from '@/providers/workspace-provider';
import { useTheme } from '@/providers/theme-provider';
import { cn } from '@/lib/utils';

export default function DashboardPage() {
  const { locale, t } = useI18n();
  const { activeSpace, workspaceType } = useWorkspace();
  const { skeletonPreview, toggleSkeletonPreview } = useTheme();

  return (
    <div className="flex flex-1 flex-col">
      <WorkspaceHeader
        icon={<MotionIcon icon={LayoutDashboard} effect="pop" className="text-base" />}
        title={t.dashboard.title}
        showSprig
        badge={
          <span className="hidden sm:inline-flex items-center gap-1.5 rounded-md border border-border bg-muted/60 px-2 py-0.5 text-[0.6875rem] font-semibold text-muted-foreground">
            <SpaceIcon icon={activeSpace.icon} className="text-xs text-primary" />
            <span>{getSpaceDisplayName(activeSpace, locale)}</span>
            {activeSpace.type === 'SHARED' && (
              <span className="font-mono opacity-80">· {t.workspace.sharedBadge}</span>
            )}
          </span>
        }
        guide={t.dashboard.guide}
        actions={
          <button
            type="button"
            onClick={toggleSkeletonPreview}
            aria-pressed={skeletonPreview}
            className={cn(
              'inline-flex h-8 items-center gap-1.5 rounded-md border px-2.5 text-xs font-medium transition-colors cursor-pointer',
              skeletonPreview
                ? 'border-primary bg-primary text-primary-foreground'
                : 'border-border bg-background text-foreground hover:bg-muted/70',
            )}
          >
            <MotionIcon icon={Layers} effect="pop" className="text-sm" />
            <span>
              {skeletonPreview ? t.dashboard.skeletonPreviewOn : t.dashboard.skeletonPreviewOff}
            </span>
          </button>
        }
      />

      <div className="flex-1 p-4 sm:p-6 space-y-4">
        {skeletonPreview ? (
          <DashboardSkeleton />
        ) : (
          <>
            {/* Soft-Pixel Greeting Hero Card */}
            <section className="relative rounded-lg border border-border bg-card p-5 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 overflow-hidden botanical-mist">
              <PixelCornerTicks />
              <div className="space-y-1.5 max-w-xl relative z-10">
                <span className="inline-flex items-center gap-1.5 rounded-md border border-primary/25 bg-primary/8 px-2 py-0.5 text-[0.6875rem] font-semibold text-primary">
                  <MotionIcon icon={Sparkles} effect="tilt" className="text-xs" />
                  {t.dashboard.heroBadge}
                </span>
                <h2 className="inline-flex items-center gap-2 text-xl sm:text-2xl font-bold tracking-tight">
                  <span>{t.dashboard.greeting}</span>
                  <MotionIcon icon={SunMedium} effect="spin" className="text-xl text-chestnut" />
                </h2>
                <p className="text-xs sm:text-sm text-muted-foreground">{t.dashboard.subtitle}</p>
                <div className="flex flex-wrap gap-2 pt-2">
                  <Link
                    href="/roadmap"
                    className="relative inline-flex h-9 items-center gap-1.5 rounded-md bg-primary px-3.5 text-xs font-semibold text-primary-foreground hover:bg-primary-hover transition-colors overflow-visible"
                  >
                    <PixelGrassCtaAccent />
                    <MotionIcon icon={MapIcon} effect="bounce" className="text-sm" />
                    {t.dashboard.ctaRoadmap}
                  </Link>
                  <Link
                    href="/api-docs"
                    className="inline-flex h-9 items-center gap-1.5 rounded-md border border-border bg-background px-3.5 text-xs font-semibold text-foreground hover:bg-muted/70 transition-colors"
                  >
                    <MotionIcon icon={Braces} effect="tilt" className="text-sm text-muted-foreground" />
                    {t.dashboard.ctaApi}
                  </Link>
                </div>
              </div>
              <BotanicalGreetingStrip progress={0.65} className="hidden sm:block" />
            </section>

            {/* Square UI Mainline Soft-Pixel Module Grid */}
            <section className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3.5">
              {/* Tasks */}
              <Link
                href="/tasks"
                className="group rounded-lg border border-border bg-card p-4 flex flex-col gap-3 transition-colors hover:border-primary/45"
              >
                <div className="flex items-center justify-between">
                  <span className="inline-flex h-8 w-8 items-center justify-center rounded-md bg-primary/10 text-primary">
                    <MotionIcon icon={CheckSquare} effect="pop" className="text-base" />
                  </span>
                  <span className="rounded-md border border-border bg-muted/60 px-1.5 py-0.5 text-[0.6875rem] font-mono font-semibold text-muted-foreground">
                    Phase 2
                  </span>
                </div>
                <div>
                  <h3 className="text-sm font-semibold group-hover:text-primary transition-colors">
                    {t.dashboard.cards.tasksTitle}
                  </h3>
                  <p className="text-xs text-muted-foreground mt-0.5">
                    {t.dashboard.cards.tasksMeta}
                  </p>
                </div>
                <div className="mt-auto pt-2 space-y-1.5">
                  <div className="flex justify-between text-[0.75rem] font-mono">
                    <span className="text-muted-foreground">Phase 0 Foundation</span>
                    <span className="font-bold text-primary">8/8</span>
                  </div>
                  <div className="h-1.5 w-full rounded-full bg-muted overflow-hidden">
                    <div className="h-full w-full rounded-full bg-primary" />
                  </div>
                </div>
              </Link>

              {/* Calendar */}
              <Link
                href="/calendar"
                className="group rounded-lg border border-border bg-card p-4 flex flex-col gap-3 transition-colors hover:border-primary/45"
              >
                <div className="flex items-center justify-between">
                  <span className="inline-flex h-8 w-8 items-center justify-center rounded-md bg-primary/10 text-primary">
                    <MotionIcon icon={CalendarDays} effect="bounce" className="text-base" />
                  </span>
                  <span className="rounded-md border border-border bg-muted/60 px-1.5 py-0.5 text-[0.6875rem] font-mono font-semibold text-muted-foreground">
                    P2 · P3
                  </span>
                </div>
                <div>
                  <h3 className="text-sm font-semibold group-hover:text-primary transition-colors">
                    {t.dashboard.cards.calendarTitle}
                  </h3>
                  <p className="text-xs text-muted-foreground mt-0.5">
                    {t.dashboard.cards.calendarMeta}
                  </p>
                </div>
                <div className="mt-auto grid grid-cols-3 gap-1.5 pt-2 text-center text-[0.75rem] font-semibold">
                  <div className="rounded-md border border-border bg-muted/60 py-1.5">T2 Gym</div>
                  <div className="rounded-md border border-primary/30 bg-primary/10 py-1.5 text-primary">T3 Rảnh</div>
                  <div className="rounded-md border border-border bg-muted/60 py-1.5">T7 Hẹn</div>
                </div>
              </Link>

              {/* Habits */}
              <Link
                href="/habits"
                className="group rounded-lg border border-border bg-card p-4 flex flex-col gap-3 transition-colors hover:border-primary/45"
              >
                <div className="flex items-center justify-between">
                  <span className="inline-flex h-8 w-8 items-center justify-center rounded-md bg-primary/10 text-primary">
                    <MotionIcon icon={Flame} effect="tilt" className="text-base" />
                  </span>
                  <span className="rounded-md border border-border bg-muted/60 px-1.5 py-0.5 text-[0.6875rem] font-mono font-semibold text-muted-foreground">
                    Streak
                  </span>
                </div>
                <div>
                  <h3 className="text-sm font-semibold group-hover:text-primary transition-colors">
                    {t.dashboard.cards.habitsTitle}
                  </h3>
                  <p className="text-xs text-muted-foreground mt-0.5">
                    {t.dashboard.cards.habitsMeta}
                  </p>
                </div>
                <div className="mt-auto grid grid-cols-7 gap-1 pt-2">
                  {['T2', 'T3', 'T4', 'T5', 'T6', 'T7', 'CN'].map((day, idx) => (
                    <div
                      key={day}
                      className={cn(
                        'py-1.5 rounded-[4px] text-[0.6875rem] font-mono font-bold text-center border',
                        idx < 5
                          ? 'border-primary/30 bg-primary/12 text-primary'
                          : 'border-border bg-muted/50 text-muted-foreground',
                      )}
                    >
                      {day}
                    </div>
                  ))}
                </div>
              </Link>

              {/* Nutrition (Personal Only) */}
              {workspaceType === 'PERSONAL' && (
                <Link
                  href="/nutrition"
                  className="group rounded-lg border border-border bg-card p-4 flex flex-col gap-3 transition-colors hover:border-primary/45"
                >
                  <div className="flex items-center justify-between">
                    <span className="inline-flex h-8 w-8 items-center justify-center rounded-md bg-primary/10 text-primary">
                      <MotionIcon icon={Salad} effect="bounce" className="text-base" />
                    </span>
                    <span className="rounded-md border border-border bg-muted/60 px-1.5 py-0.5 text-[0.6875rem] font-mono font-semibold text-muted-foreground">
                      Personal only
                    </span>
                  </div>
                  <div>
                    <h3 className="text-sm font-semibold group-hover:text-primary transition-colors">
                      {t.dashboard.cards.nutritionTitle}
                    </h3>
                    <p className="text-xs text-muted-foreground mt-0.5">
                      {t.dashboard.cards.nutritionMeta}
                    </p>
                  </div>
                  <div className="mt-auto grid grid-cols-2 gap-2 pt-2">
                    <div className="rounded-md border border-border bg-muted/40 p-2">
                      <div className="text-[0.6875rem] text-muted-foreground">Calories</div>
                      <div className="font-mono text-sm font-bold text-primary">2,500</div>
                    </div>
                    <div className="rounded-md border border-border bg-muted/40 p-2">
                      <div className="text-[0.6875rem] text-muted-foreground">Protein</div>
                      <div className="font-mono text-sm font-bold text-primary">180 g</div>
                    </div>
                  </div>
                </Link>
              )}

              {/* Finance VND */}
              <Link
                href="/finance"
                className="group rounded-lg border border-border bg-card p-4 flex flex-col gap-3 transition-colors hover:border-primary/45"
              >
                <div className="flex items-center justify-between">
                  <span className="inline-flex h-8 w-8 items-center justify-center rounded-md bg-primary/10 text-primary">
                    <MotionIcon icon={Wallet} effect="pop" className="text-base" />
                  </span>
                  <span className="rounded-md border border-border bg-muted/60 px-1.5 py-0.5 text-[0.6875rem] font-mono font-semibold text-muted-foreground">
                    BIGINT VND
                  </span>
                </div>
                <div>
                  <h3 className="text-sm font-semibold group-hover:text-primary transition-colors">
                    {t.dashboard.cards.financeTitle}
                  </h3>
                  <p className="text-xs text-muted-foreground mt-0.5">
                    {t.dashboard.cards.financeMeta}
                  </p>
                </div>
                <div className="mt-auto pt-2 space-y-1.5">
                  <div className="flex justify-between text-[0.75rem] font-mono">
                    <span className="text-muted-foreground">01 → 31</span>
                    <span className="font-bold text-primary">TRANSFER ≠ Chi</span>
                  </div>
                  <div className="h-1.5 w-full rounded-full bg-muted overflow-hidden">
                    <div className="h-full w-3/5 rounded-full bg-primary" />
                  </div>
                </div>
              </Link>

              {/* Marten AI Multi-Agent */}
              <Link
                href="/ai"
                className="group rounded-lg border border-border bg-card p-4 flex flex-col gap-3 transition-colors hover:border-primary/45"
              >
                <div className="flex items-center justify-between">
                  <MartenMascot size="sm" pose="idle" />
                  <span className="rounded-md border border-border bg-muted/60 px-1.5 py-0.5 text-[0.6875rem] font-mono font-semibold text-muted-foreground">
                    Phase 3
                  </span>
                </div>
                <div>
                  <h3 className="text-sm font-semibold group-hover:text-primary transition-colors">
                    {t.dashboard.cards.aiTitle}
                  </h3>
                  <p className="text-xs text-muted-foreground mt-0.5">
                    {t.dashboard.cards.aiMeta}
                  </p>
                </div>
                <div className="mt-auto rounded-md border border-primary/25 bg-primary/6 p-2.5 text-[0.75rem] italic text-foreground/90">
                  {t.dashboard.cards.aiPrompt}
                </div>
              </Link>
            </section>

            {/* Subtle Marten Whisper Note */}
            <section className="rounded-lg border border-border bg-card px-4 py-3 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
              <MartenNote pose="happy">{t.dashboard.cards.martenNote}</MartenNote>
              <Link
                href="/api-docs"
                className="inline-flex h-8 items-center gap-1.5 rounded-md border border-border bg-background px-3 text-xs font-semibold text-foreground hover:bg-muted/70 shrink-0 self-start sm:self-auto"
              >
                <MotionIcon icon={Server} effect="pop" className="text-sm text-primary" />
                <span>{t.dashboard.ctaApi}</span>
                <MotionIcon icon={ArrowRight} effect="nudge-right" className="text-sm" />
              </Link>
            </section>
          </>
        )}
      </div>
    </div>
  );
}
