'use client';

import Link from 'next/link';
import { AnimatePresence, motion } from 'motion/react';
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
import { AquaticGreetingStrip } from '@/components/aquatic/aquatic-accents';
import { OttiMascot, OttiNote } from '@/components/otti/otti-mascot';
import { DashboardSkeleton } from '@/components/ui/pixel-skeleton';
import { MotionIcon } from '@/components/ui/motion-icon';
import { SquishyPill } from '@/components/ui/squishy-pill';
import { RollingNumber } from '@/components/ui/rolling-number';
import { GooeyStreakChain } from '@/components/ui/gooey-streak-chain';
import { BOUNCY_SPRING, SQUISH_TAP } from '@/components/ui/motion-tokens';
import { SpaceIcon } from '@/components/layout/space-switcher';
import { useI18n } from '@/providers/i18n-provider';
import { getSpaceDisplayName, useWorkspace } from '@/providers/workspace-provider';
import { useTheme } from '@/providers/theme-provider';
import { cn } from '@/lib/utils';

export default function DashboardPage() {
  const { locale, t } = useI18n();
  const { activeSpace, workspaceType } = useWorkspace();
  const { skeletonPreview, toggleSkeletonPreview } = useTheme();

  const tasksCompleted = activeSpace.type === 'PERSONAL' ? 8 : 6;
  const tasksTotal = activeSpace.type === 'PERSONAL' ? 8 : 9;
  const budgetPct = activeSpace.type === 'PERSONAL' ? 56 : 42;

  return (
    <div className="flex flex-1 flex-col">
      <WorkspaceHeader
        icon={<MotionIcon icon={LayoutDashboard} effect="pop" className="text-base" />}
        title={t.dashboard.title}
        showSprig
        badge={
          <motion.span
            key={activeSpace.id}
            initial={{ scale: 0.86, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            transition={BOUNCY_SPRING}
            className="hidden sm:inline-flex items-center gap-1.5 rounded-full border border-border bg-muted/60 px-2.5 py-0.5 text-[0.6875rem] font-semibold text-muted-foreground"
          >
            <SpaceIcon icon={activeSpace.icon} className="text-xs text-primary" />
            <span>{getSpaceDisplayName(activeSpace, locale)}</span>
            {activeSpace.type === 'SHARED' && (
              <span className="font-mono opacity-80">· {t.workspace.sharedBadge}</span>
            )}
          </motion.span>
        }
        guide={t.dashboard.guide}
        actions={
          <motion.button
            type="button"
            whileTap={SQUISH_TAP}
            transition={BOUNCY_SPRING}
            onClick={toggleSkeletonPreview}
            aria-pressed={skeletonPreview}
            className={cn(
              'inline-flex h-8 items-center gap-2 rounded-full border px-3 text-xs font-semibold transition-colors cursor-pointer',
              skeletonPreview
                ? 'border-primary bg-primary text-primary-foreground shadow-xs'
                : 'border-border bg-background text-foreground hover:bg-muted/70',
            )}
          >
            <motion.span
              animate={{ scale: skeletonPreview ? 1.2 : 1 }}
              transition={BOUNCY_SPRING}
              className={cn(
                'h-2 w-2 rounded-full',
                skeletonPreview ? 'bg-primary-foreground' : 'bg-primary/60',
              )}
            />
            <MotionIcon icon={Layers} effect="pop" className="text-sm" />
            <span>
              {skeletonPreview ? t.dashboard.skeletonPreviewOn : t.dashboard.skeletonPreviewOff}
            </span>
          </motion.button>
        }
      />

      <div className="flex-1 p-4 sm:p-6 space-y-4">
        {skeletonPreview ? (
          <DashboardSkeleton />
        ) : (
          <>
            {/* Aquatic Soft Greeting Hero Card */}
            <section className="relative rounded-2xl border border-border bg-card p-5 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 overflow-hidden aquatic-mist">
              <div className="space-y-1.5 max-w-xl relative z-10">
                <span className="inline-flex items-center gap-1.5 rounded-full border border-primary/25 bg-primary/10 px-2.5 py-0.5 text-[0.6875rem] font-semibold text-primary">
                  <MotionIcon icon={Sparkles} effect="tilt" className="text-xs" />
                  {t.dashboard.heroBadge}
                </span>
                <h2 className="inline-flex items-center gap-2 text-xl sm:text-2xl font-bold tracking-tight">
                  <span>{t.dashboard.greeting}</span>
                  <MotionIcon icon={SunMedium} effect="spin" className="text-xl text-chestnut" />
                </h2>
                <p className="text-xs sm:text-sm text-muted-foreground">{t.dashboard.subtitle}</p>
                <div className="flex flex-wrap gap-2.5 pt-2">
                  <SquishyPill strength={3.5}>
                    <Link
                      href="/roadmap"
                      className="inline-flex h-9 items-center gap-1.5 rounded-full bg-primary px-4 text-xs font-semibold text-primary-foreground hover:bg-primary-hover transition-colors shadow-xs"
                    >
                      <MotionIcon icon={MapIcon} effect="bounce" className="text-sm" />
                      {t.dashboard.ctaRoadmap}
                    </Link>
                  </SquishyPill>
                  <SquishyPill strength={3}>
                    <Link
                      href="/api-docs"
                      className="inline-flex h-9 items-center gap-1.5 rounded-full border border-border bg-background px-4 text-xs font-semibold text-foreground hover:bg-muted/70 transition-colors"
                    >
                      <MotionIcon icon={Braces} effect="tilt" className="text-sm text-muted-foreground" />
                      {t.dashboard.ctaApi}
                    </Link>
                  </SquishyPill>
                </div>
              </div>
              <AquaticGreetingStrip progress={0.68} className="hidden sm:flex shrink-0" />
            </section>

            {/* Bouncy Soft Aquatic Module Grid */}
            <section className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3.5">
              {/* Tasks */}
              <motion.div
                layout
                whileHover={{ y: -3 }}
                whileTap={{ scale: 0.985 }}
                transition={BOUNCY_SPRING}
              >
                <Link
                  href="/tasks"
                  className="group h-full rounded-2xl border border-border bg-card p-4 flex flex-col gap-3 transition-colors hover:border-primary/45 hover:shadow-sm"
                >
                  <div className="flex items-center justify-between">
                    <span className="inline-flex h-9 w-9 items-center justify-center rounded-full bg-primary/12 text-primary">
                      <MotionIcon icon={CheckSquare} effect="pop" className="text-base" />
                    </span>
                    <span className="rounded-full border border-border bg-muted/60 px-2.5 py-0.5 text-[0.6875rem] font-mono font-semibold text-muted-foreground">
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
                      <span className="font-bold text-primary">
                        <RollingNumber value={tasksCompleted} />/{tasksTotal}
                      </span>
                    </div>
                    <div className="h-2 w-full rounded-full bg-muted overflow-hidden">
                      <motion.div
                        className="h-full rounded-full bg-primary"
                        animate={{ width: `${Math.round((tasksCompleted / tasksTotal) * 100)}%` }}
                        transition={BOUNCY_SPRING}
                      />
                    </div>
                  </div>
                </Link>
              </motion.div>

              {/* Calendar */}
              <motion.div
                layout
                whileHover={{ y: -3 }}
                whileTap={{ scale: 0.985 }}
                transition={BOUNCY_SPRING}
              >
                <Link
                  href="/calendar"
                  className="group h-full rounded-2xl border border-border bg-card p-4 flex flex-col gap-3 transition-colors hover:border-primary/45 hover:shadow-sm"
                >
                  <div className="flex items-center justify-between">
                    <span className="inline-flex h-9 w-9 items-center justify-center rounded-full bg-primary/12 text-primary">
                      <MotionIcon icon={CalendarDays} effect="bounce" className="text-base" />
                    </span>
                    <span className="rounded-full border border-border bg-muted/60 px-2.5 py-0.5 text-[0.6875rem] font-mono font-semibold text-muted-foreground">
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
                    <div className="rounded-full border border-border bg-muted/60 py-1.5">T2 Gym</div>
                    <div className="rounded-full border border-primary/35 bg-primary/12 py-1.5 text-primary">T3 Rảnh</div>
                    <div className="rounded-full border border-border bg-muted/60 py-1.5">T7 Hẹn</div>
                  </div>
                </Link>
              </motion.div>

              {/* Habits — Interactive Gooey Streak Chain! */}
              <motion.div
                layout
                whileHover={{ y: -3 }}
                transition={BOUNCY_SPRING}
                className="group h-full rounded-2xl border border-border bg-card p-4 flex flex-col gap-3 transition-colors hover:border-primary/45 hover:shadow-sm"
              >
                <div className="flex items-center justify-between">
                  <Link
                    href="/habits"
                    className="inline-flex h-9 w-9 items-center justify-center rounded-full bg-primary/12 text-primary"
                  >
                    <MotionIcon icon={Flame} effect="tilt" className="text-base" />
                  </Link>
                  <span className="rounded-full border border-primary/25 bg-primary/8 px-2.5 py-0.5 text-[0.6875rem] font-mono font-semibold text-primary">
                    Gooey Streak
                  </span>
                </div>
                <Link href="/habits" className="block">
                  <h3 className="text-sm font-semibold group-hover:text-primary transition-colors">
                    {t.dashboard.cards.habitsTitle}
                  </h3>
                  <p className="text-xs text-muted-foreground mt-0.5">
                    {t.dashboard.cards.habitsMeta}
                  </p>
                </Link>
                <div className="mt-auto pt-2">
                  <GooeyStreakChain />
                </div>
              </motion.div>

              {/* Nutrition (Personal Only — smooth layout enter/exit on Space switch) */}
              <AnimatePresence mode="popLayout">
                {workspaceType === 'PERSONAL' && (
                  <motion.div
                    key="nutrition-card"
                    layout
                    initial={{ opacity: 0, scale: 0.92 }}
                    animate={{ opacity: 1, scale: 1 }}
                    exit={{ opacity: 0, scale: 0.92 }}
                    whileHover={{ y: -3 }}
                    whileTap={{ scale: 0.985 }}
                    transition={BOUNCY_SPRING}
                  >
                    <Link
                      href="/nutrition"
                      className="group h-full rounded-2xl border border-border bg-card p-4 flex flex-col gap-3 transition-colors hover:border-primary/45 hover:shadow-sm"
                    >
                      <div className="flex items-center justify-between">
                        <span className="inline-flex h-9 w-9 items-center justify-center rounded-full bg-primary/12 text-primary">
                          <MotionIcon icon={Salad} effect="bounce" className="text-base" />
                        </span>
                        <span className="rounded-full border border-border bg-muted/60 px-2.5 py-0.5 text-[0.6875rem] font-mono font-semibold text-muted-foreground">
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
                        <div className="rounded-xl border border-border bg-muted/40 p-2.5">
                          <div className="text-[0.6875rem] text-muted-foreground">Calories</div>
                          <div className="font-mono text-sm font-bold text-primary">
                            <RollingNumber value={2500} format={(v) => v.toLocaleString('en-US')} />
                          </div>
                        </div>
                        <div className="rounded-xl border border-border bg-muted/40 p-2.5">
                          <div className="text-[0.6875rem] text-muted-foreground">Protein</div>
                          <div className="font-mono text-sm font-bold text-primary">
                            <RollingNumber value={180} suffix=" g" />
                          </div>
                        </div>
                      </div>
                    </Link>
                  </motion.div>
                )}
              </AnimatePresence>

              {/* Finance VND */}
              <motion.div
                layout
                whileHover={{ y: -3 }}
                whileTap={{ scale: 0.985 }}
                transition={BOUNCY_SPRING}
              >
                <Link
                  href="/finance"
                  className="group h-full rounded-2xl border border-border bg-card p-4 flex flex-col gap-3 transition-colors hover:border-primary/45 hover:shadow-sm"
                >
                  <div className="flex items-center justify-between">
                    <span className="inline-flex h-9 w-9 items-center justify-center rounded-full bg-primary/12 text-primary">
                      <MotionIcon icon={Wallet} effect="pop" className="text-base" />
                    </span>
                    <span className="rounded-full border border-border bg-muted/60 px-2.5 py-0.5 text-[0.6875rem] font-mono font-semibold text-muted-foreground">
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
                      <span className="text-muted-foreground">
                        <RollingNumber value={budgetPct} suffix="%" /> · 01 → 31
                      </span>
                      <span className="font-bold text-primary">TRANSFER ≠ Chi</span>
                    </div>
                    <div className="h-2 w-full rounded-full bg-muted overflow-hidden">
                      <motion.div
                        className="h-full rounded-full bg-primary"
                        animate={{ width: `${budgetPct}%` }}
                        transition={BOUNCY_SPRING}
                      />
                    </div>
                  </div>
                </Link>
              </motion.div>

              {/* Otti AI Multi-Agent */}
              <motion.div
                layout
                whileHover={{ y: -3 }}
                transition={BOUNCY_SPRING}
                className="group h-full rounded-2xl border border-border bg-card p-4 flex flex-col gap-3 transition-colors hover:border-primary/45 hover:shadow-sm"
              >
                <div className="flex items-center justify-between">
                  <OttiMascot size="sm" pose="idle" />
                  <span className="rounded-full border border-border bg-muted/60 px-2.5 py-0.5 text-[0.6875rem] font-mono font-semibold text-muted-foreground">
                    Phase 3
                  </span>
                </div>
                <Link href="/ai" className="block flex-1 flex flex-col gap-2">
                  <div>
                    <h3 className="text-sm font-semibold group-hover:text-primary transition-colors">
                      {t.dashboard.cards.aiTitle}
                    </h3>
                    <p className="text-xs text-muted-foreground mt-0.5">
                      {t.dashboard.cards.aiMeta}
                    </p>
                  </div>
                  <div className="mt-auto rounded-xl border border-primary/25 bg-primary/6 p-2.5 text-[0.75rem] italic text-foreground/90">
                    {t.dashboard.cards.aiPrompt}
                  </div>
                </Link>
              </motion.div>
            </section>

            {/* Soft Otti Whisper Note */}
            <section className="rounded-2xl border border-border bg-card px-4 py-3.5 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
              <OttiNote pose="happy">{t.dashboard.cards.ottiNote}</OttiNote>
              <SquishyPill strength={3} className="self-start sm:self-auto">
                <Link
                  href="/api-docs"
                  className="inline-flex h-9 items-center gap-1.5 rounded-full border border-border bg-background px-3.5 text-xs font-semibold text-foreground hover:bg-muted/70 shrink-0"
                >
                  <MotionIcon icon={Server} effect="pop" className="text-sm text-primary" />
                  <span>{t.dashboard.ctaApi}</span>
                  <MotionIcon icon={ArrowRight} effect="nudge-right" className="text-sm" />
                </Link>
              </SquishyPill>
            </section>
          </>
        )}
      </div>
    </div>
  );
}
