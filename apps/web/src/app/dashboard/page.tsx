'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import {
  ArrowLeftRight,
  ArrowRight,
  Braces,
  CalendarDays,
  Check,
  CheckSquare,
  CloudSun,
  Droplets,
  Flame,
  LayoutDashboard,
  Lock,
  Map as MapIcon,
  Plus,
  Salad,
  Send,
  Sparkles,
  Star,
  Timer,
  Utensils,
  Wallet,
} from 'lucide-react';
import { WorkspaceHeader } from '@/components/layout/workspace-header';
import { DreamySkyBackdrop, SKY_META } from '@/components/dreamy/sky-accents';
import { MartenMascot } from '@/components/marten/marten-mascot';
import { CharacterAvatar } from '@/components/character/character-avatar';
import { StarJarSvg } from '@/components/character/star-jar-drawer';
import { DashboardSkeleton } from '@/components/ui/pixel-skeleton';
import { useTheme } from '@/providers/theme-provider';
import { useI18n } from '@/providers/i18n-provider';
import { getSpaceDisplayName, useWorkspace } from '@/providers/workspace-provider';
import { useCompanion } from '@/providers/companion-provider';
import { cn } from '@/lib/utils';

const WEEK_DAYS_VI = ['T2', 'T3', 'T4', 'T5', 'T6', 'T7', 'CN'];
const WEEK_DAYS_EN = ['M', 'T', 'W', 'T', 'F', 'S', 'S'];

export default function DashboardPage() {
  const { resolvedSky, cycleSkyPreview, skeletonPreview, toggleSkeletonPreview } = useTheme();
  const { locale, t } = useI18n();
  const { activeSpace, workspaceType } = useWorkspace();
  const {
    activeActor,
    otherMember,
    toggleDemoActor,
    livingMetrics,
    livingReaction,
    drinkWater,
    logMeal,
    adjustBudgetDemo,
    completeDemoTask,
    setHabitStreakDemo,
    starJar,
    lastDroppedStarId,
    readyCapsulesCount,
    openStudioFor,
    setComposerOpen,
    openStarJarTab,
    setFocusOpen,
  } = useCompanion();

  const [habitDays, setHabitDays] = useState<boolean[]>([true, true, true, true, true, true, true]);

  const toggleHabit = (idx: number) => {
    setHabitDays((prev) => {
      const next = prev.map((v, i) => (i === idx ? !v : v));
      const count = next.filter(Boolean).length;
      setHabitStreakDemo(count);
      return next;
    });
  };

  const skyInfo = SKY_META[resolvedSky];
  const weekLabels = locale === 'en' ? WEEK_DAYS_EN : WEEK_DAYS_VI;
  const activeSpaceName = getSpaceDisplayName(activeSpace, locale);

  return (
    <div className="flex min-h-full flex-col">
      <WorkspaceHeader
        icon={<LayoutDashboard className="h-4 w-4" />}
        title={t.dashboard.title}
        badge={
          <span className="rounded-full border border-border bg-card px-2.5 py-0.5 text-[0.65rem] font-medium text-muted-foreground">
            {activeSpaceName}
          </span>
        }
        guide={t.dashboard.guide}
        actions={
          <button
            type="button"
            onClick={toggleSkeletonPreview}
            className={cn(
              'btn-soft inline-flex h-8 cursor-pointer items-center gap-1.5 rounded-full border px-3 text-[0.7rem] font-medium',
              skeletonPreview
                ? 'border-primary bg-primary text-primary-foreground'
                : 'border-border bg-card text-muted-foreground hover:text-foreground',
            )}
          >
            <Sparkles className="h-3.5 w-3.5" />
            <span className="hidden sm:inline">
              {skeletonPreview ? t.dashboard.skeletonPreviewOn : t.dashboard.skeletonPreviewOff}
            </span>
          </button>
        }
      />

      <div className="mx-auto w-full max-w-6xl flex-1 space-y-4 px-4 py-4 sm:px-6 sm:py-5">
        {skeletonPreview ? (
          <DashboardSkeleton />
        ) : (
          <>
            {/* Dreamy Sky Window & Living Character Hero */}
            <section className="sky-window-surface relative overflow-hidden rounded-3xl border border-border/80 p-5 shadow-sm sm:p-6">
              <DreamySkyBackdrop sky={resolvedSky} />

              <div className="relative z-10 flex flex-col gap-5 sm:flex-row sm:items-center sm:justify-between">
                <div className="flex flex-col items-start gap-4 sm:flex-row sm:items-center">
                  <button
                    type="button"
                    onClick={() => openStudioFor(activeActor.id)}
                    aria-label={locale === 'en' ? 'Customize avatar' : 'Tùy chỉnh nhân vật'}
                    className="btn-soft char-bob shrink-0 cursor-pointer rounded-full border-2 border-white/70 bg-white/45 p-1 shadow-md hover:border-primary"
                  >
                    <CharacterAvatar
                      config={activeActor.avatar}
                      expression={livingReaction.expression}
                      prop={livingReaction.prop}
                      sky={resolvedSky}
                      size={104}
                      showBackdrop
                    />
                  </button>

                  <div className="space-y-1.5">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="inline-flex items-center gap-1 rounded-full bg-white/70 px-2.5 py-0.5 text-[0.65rem] font-semibold text-slate-800">
                        <CloudSun className="h-3 w-3 text-amber-600" />
                        {locale === 'en' ? skyInfo.labelEn : skyInfo.labelVi} · {skyInfo.hours}
                      </span>
                      <button
                        type="button"
                        onClick={cycleSkyPreview}
                        className="btn-soft cursor-pointer rounded-full bg-white/65 px-2.5 py-0.5 text-[0.65rem] font-medium text-slate-700 hover:bg-white"
                      >
                        {locale === 'en' ? 'Preview sky' : 'Xem thử trời khác'}
                      </button>
                    </div>

                    <h2 className="m-0 text-xl font-bold tracking-tight sm:text-2xl">
                      {t.dashboard.greeting}, {activeActor.name}!
                    </h2>

                    <p className="m-0 max-w-xl rounded-2xl border border-black/10 bg-white/78 px-3.5 py-2 text-xs leading-relaxed font-medium text-slate-800 shadow-sm">
                      {locale === 'en' ? livingReaction.messageEn : livingReaction.messageVi}
                    </p>
                  </div>
                </div>

                {/* Quick Companion Controls */}
                <div className="flex flex-wrap gap-2 sm:flex-col sm:items-end">
                  <button
                    type="button"
                    onClick={() => openStudioFor(activeActor.id)}
                    className="btn-soft inline-flex h-9 cursor-pointer items-center gap-1.5 rounded-full border border-black/10 bg-white/90 px-3.5 text-xs font-semibold text-slate-800 shadow-sm hover:bg-white"
                  >
                    <Sparkles className="h-3.5 w-3.5 text-emerald-700" />
                    {locale === 'en' ? 'Avatar Studio' : 'Sửa nhân vật'}
                  </button>
                  <button
                    type="button"
                    onClick={() => setComposerOpen(true)}
                    className="btn-soft inline-flex h-9 cursor-pointer items-center gap-1.5 rounded-full border border-black/10 bg-slate-900 px-3.5 text-xs font-semibold text-white shadow-sm hover:bg-slate-800"
                  >
                    <Send className="h-3.5 w-3.5" />
                    {locale === 'en' ? `Peek ${otherMember.name}` : `Gõ kính ${otherMember.name}`}
                  </button>
                  <div className="flex gap-2">
                    <button
                      type="button"
                      onClick={() => setFocusOpen(true)}
                      className="btn-soft inline-flex h-8 cursor-pointer items-center gap-1 rounded-full border border-black/10 bg-white/85 px-3 text-[0.7rem] font-medium text-slate-800 hover:bg-white"
                    >
                      <Timer className="h-3.5 w-3.5 text-indigo-600" />
                      Focus
                    </button>
                    <button
                      type="button"
                      onClick={toggleDemoActor}
                      className="btn-soft inline-flex h-8 cursor-pointer items-center gap-1 rounded-full border border-black/10 bg-white/85 px-3 text-[0.7rem] font-medium text-slate-800 hover:bg-white"
                    >
                      <ArrowLeftRight className="h-3 w-3 text-slate-600" />
                      {locale === 'en' ? `Role: ${activeActor.name}` : `Vai: ${activeActor.name}`}
                    </button>
                  </div>
                </div>
              </div>
            </section>

            {/* Main Grid: Daily Pulse + Interactive Glass Star Jar */}
            <div className="grid grid-cols-1 gap-3.5 lg:grid-cols-3">
              {/* Tasks Today */}
              <div className="dreamy-card flex flex-col justify-between gap-3 p-4">
                <div className="flex items-start justify-between gap-2">
                  <div className="flex items-center gap-2.5">
                    <span className="inline-flex h-9 w-9 items-center justify-center rounded-xl bg-accent text-primary">
                      <CheckSquare className="h-4 w-4" />
                    </span>
                    <div>
                      <h3 className="m-0 text-sm font-semibold text-foreground">
                        {t.dashboard.cards.tasksTitle}
                      </h3>
                      <p className="m-0 text-[0.7rem] text-muted-foreground">
                        {t.dashboard.cards.tasksMeta}
                      </p>
                    </div>
                  </div>
                  <span className="rounded-full bg-accent px-2.5 py-0.5 text-xs font-bold text-primary">
                    {livingMetrics.tasksDoneToday}/5
                  </span>
                </div>

                <div className="h-2 w-full overflow-hidden rounded-full bg-muted">
                  <div
                    className="h-full rounded-full bg-primary transition-[width] duration-300"
                    style={{ width: `${Math.min(100, (livingMetrics.tasksDoneToday / 5) * 100)}%` }}
                  />
                </div>

                <div className="flex items-center justify-between gap-2">
                  <button
                    type="button"
                    onClick={completeDemoTask}
                    className="btn-soft inline-flex h-8 cursor-pointer items-center gap-1.5 rounded-full bg-primary px-3 text-xs font-semibold text-primary-foreground hover:bg-primary-hover"
                  >
                    <Check className="h-3.5 w-3.5" />
                    {locale === 'en' ? '+1 task (+Star)' : '+1 việc xong (+Sao)'}
                  </button>
                  <Link href="/tasks" className="text-xs font-medium text-primary hover:underline">
                    {locale === 'en' ? 'Open' : 'Mở'}
                  </Link>
                </div>
              </div>

              {/* Habits & 7-Day Streak */}
              <div className="dreamy-card flex flex-col justify-between gap-3 p-4">
                <div className="flex items-start justify-between gap-2">
                  <div className="flex items-center gap-2.5">
                    <span className="inline-flex h-9 w-9 items-center justify-center rounded-xl bg-amber-100/80 text-amber-700 dark:bg-amber-900/30 dark:text-amber-300">
                      <Flame className="h-4 w-4" />
                    </span>
                    <div>
                      <h3 className="m-0 text-sm font-semibold text-foreground">
                        {t.dashboard.cards.habitsTitle}
                      </h3>
                      <p className="m-0 text-[0.7rem] text-muted-foreground">
                        {t.dashboard.cards.habitsMeta}
                      </p>
                    </div>
                  </div>
                  <span className="rounded-full bg-amber-100 px-2.5 py-0.5 text-xs font-bold text-amber-800 dark:bg-amber-900/40 dark:text-amber-200">
                    {livingMetrics.habitStreakDays}d
                  </span>
                </div>

                <div className="grid grid-cols-7 gap-1.5">
                  {weekLabels.map((lbl, idx) => {
                    const done = habitDays[idx];
                    return (
                      <button
                        key={`${lbl}-${idx}`}
                        type="button"
                        onClick={() => toggleHabit(idx)}
                        className={cn(
                          'btn-soft flex h-9 cursor-pointer items-center justify-center rounded-xl border text-[0.7rem] font-semibold',
                          done
                            ? 'border-primary bg-primary text-primary-foreground'
                            : 'border-border bg-background text-muted-foreground hover:border-primary/40',
                        )}
                      >
                        {lbl}
                      </button>
                    );
                  })}
                </div>

                <div className="flex items-center justify-between text-[0.7rem] text-muted-foreground">
                  <span>
                    {livingMetrics.habitStreakDays >= 7
                      ? locale === 'en'
                        ? 'Crown unlocked on avatar!'
                        : 'Đang đội vương miện streak!'
                      : locale === 'en'
                        ? 'Reach 7 days for crown'
                        : 'Đủ 7 ngày để đội vương miện'}
                  </span>
                  <Link href="/habits" className="font-medium text-primary hover:underline">
                    {locale === 'en' ? 'Open' : 'Mở'}
                  </Link>
                </div>
              </div>

              {/* Interactive Glass Star Jar Card */}
              <button
                type="button"
                onClick={() => openStarJarTab('jar')}
                className="dreamy-card sky-window-surface group flex cursor-pointer items-center justify-between gap-3 p-4 text-left lg:row-span-2"
              >
                <div className="flex min-w-0 flex-1 flex-col justify-between gap-3">
                  <div>
                    <div className="inline-flex items-center gap-1 rounded-full bg-white/75 px-2.5 py-0.5 text-[0.65rem] font-semibold text-amber-800">
                      <Star className="h-3 w-3 text-amber-500" />
                      {locale === 'en' ? 'Star Jar & Memories' : 'Hũ sao & Ký ức'}
                    </div>
                    <h3 className="m-0 mt-2 text-lg font-bold">
                      {starJar.length}{' '}
                      <span className="text-sm font-medium opacity-80">
                        {locale === 'en' ? 'stars collected' : 'ngôi sao'}
                      </span>
                    </h3>
                    <p className="m-0 mt-1 text-xs leading-relaxed opacity-85">
                      {locale === 'en'
                        ? 'Every task, habit, and focus session drops a glowing paper star inside.'
                        : 'Mỗi việc xong, ly nước, hoặc phiên Focus tự thả 1 ngôi sao phát sáng vào hũ.'}
                    </p>
                  </div>

                  <div className="flex flex-wrap items-center gap-2">
                    <span className="inline-flex items-center gap-1 rounded-full bg-white/85 px-3 py-1 text-[0.7rem] font-semibold text-slate-800 shadow-sm">
                      <Plus className="h-3 w-3 text-primary" />
                      {locale === 'en' ? 'Open Star Jar' : 'Mở hũ sao'}
                    </span>
                    {readyCapsulesCount > 0 && (
                      <span className="inline-flex items-center gap-1 rounded-full bg-amber-300/90 px-2.5 py-1 text-[0.65rem] font-bold text-amber-950">
                        <Lock className="h-3 w-3" />
                        {readyCapsulesCount}{' '}
                        {locale === 'en' ? 'capsule ready' : 'thư chờ mở'}
                      </span>
                    )}
                  </div>
                </div>

                <StarJarSvg
                  stars={starJar}
                  lastDroppedId={lastDroppedStarId}
                  className="h-40 w-32 shrink-0 transition-transform duration-200 group-hover:scale-105"
                />
              </button>

              {/* Nutrition & Hydration (Personal Workspace Only - Rule 6) */}
              <div className="dreamy-card flex flex-col justify-between gap-3 p-4">
                <div className="flex items-start justify-between gap-2">
                  <div className="flex items-center gap-2.5">
                    <span className="inline-flex h-9 w-9 items-center justify-center rounded-xl bg-sky-100/80 text-sky-700 dark:bg-sky-900/30 dark:text-sky-300">
                      <Salad className="h-4 w-4" />
                    </span>
                    <div>
                      <h3 className="m-0 text-sm font-semibold text-foreground">
                        {t.dashboard.cards.nutritionTitle}
                      </h3>
                      <p className="m-0 text-[0.7rem] text-muted-foreground">
                        {t.dashboard.cards.nutritionMeta}
                      </p>
                    </div>
                  </div>
                </div>

                {workspaceType === 'PERSONAL' ? (
                  <>
                    <div className="flex items-center gap-4 text-xs text-foreground">
                      <span className="inline-flex items-center gap-1.5 font-semibold">
                        <Droplets className="h-4 w-4 text-sky-500" />
                        {livingMetrics.waterCups}/8 {locale === 'en' ? 'cups' : 'ly'}
                      </span>
                      <span className="inline-flex items-center gap-1.5 font-semibold">
                        <Utensils className="h-4 w-4 text-orange-500" />
                        {livingMetrics.mealsLogged} {locale === 'en' ? 'meals' : 'bữa'}
                      </span>
                    </div>
                    <div className="flex flex-wrap items-center gap-2">
                      <button
                        type="button"
                        onClick={drinkWater}
                        className="btn-soft inline-flex h-8 cursor-pointer items-center gap-1 rounded-full border border-border bg-background px-3 text-xs font-medium text-foreground hover:border-primary"
                      >
                        <Droplets className="h-3.5 w-3.5 text-sky-500" />
                        +1 {locale === 'en' ? 'water' : 'nước'}
                      </button>
                      <button
                        type="button"
                        onClick={logMeal}
                        className="btn-soft inline-flex h-8 cursor-pointer items-center gap-1 rounded-full border border-border bg-background px-3 text-xs font-medium text-foreground hover:border-primary"
                      >
                        <Utensils className="h-3.5 w-3.5 text-orange-500" />
                        +1 {locale === 'en' ? 'meal' : 'bữa'}
                      </button>
                    </div>
                  </>
                ) : (
                  <p className="m-0 rounded-xl border border-border bg-muted/50 px-3 py-2 text-xs text-muted-foreground">
                    {t.workspace.nutritionNotice}
                  </p>
                )}
              </div>

              {/* Monthly Finance Budget VND */}
              <div className="dreamy-card flex flex-col justify-between gap-3 p-4">
                <div className="flex items-start justify-between gap-2">
                  <div className="flex items-center gap-2.5">
                    <span className="inline-flex h-9 w-9 items-center justify-center rounded-xl bg-rose-100/80 text-rose-700 dark:bg-rose-900/30 dark:text-rose-300">
                      <Wallet className="h-4 w-4" />
                    </span>
                    <div>
                      <h3 className="m-0 text-sm font-semibold text-foreground">
                        {t.dashboard.cards.financeTitle}
                      </h3>
                      <p className="m-0 text-[0.7rem] text-muted-foreground">
                        {t.dashboard.cards.financeMeta}
                      </p>
                    </div>
                  </div>
                  <span
                    className={cn(
                      'rounded-full px-2.5 py-0.5 text-xs font-bold',
                      livingMetrics.budgetPercent >= 85
                        ? 'bg-rose-100 text-rose-700 dark:bg-rose-900/40 dark:text-rose-300'
                        : 'bg-accent text-primary',
                    )}
                  >
                    {livingMetrics.budgetPercent}%
                  </span>
                </div>

                <label className="space-y-1">
                  <input
                    type="range"
                    min={0}
                    max={100}
                    value={livingMetrics.budgetPercent}
                    onChange={(e) => adjustBudgetDemo(Number(e.target.value))}
                    aria-label="Budget usage percentage demo"
                    className="w-full accent-[var(--primary)]"
                  />
                  <div className="flex justify-between text-[0.65rem] text-muted-foreground">
                    <span>
                      {locale === 'en'
                        ? 'Drag ≥ 85% to see wallet panic!'
                        : 'Kéo ≥ 85% để xem ví rỗng toát mồ hôi!'}
                    </span>
                    <Link href="/finance" className="font-medium text-primary hover:underline">
                      {locale === 'en' ? 'Open' : 'Mở'}
                    </Link>
                  </div>
                </label>
              </div>
            </div>

            {/* Bottom Strip: Marten AI Postcard + Calendar */}
            <div className="grid grid-cols-1 gap-3.5 lg:grid-cols-3">
              <div className="dreamy-card flex items-start gap-3.5 p-4 lg:col-span-2">
                <MartenMascot size="md" pose="waving" />
                <div className="min-w-0 flex-1 space-y-2">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div>
                      <h3 className="m-0 text-sm font-semibold text-foreground">
                        {t.dashboard.cards.aiTitle}
                      </h3>
                      <p className="m-0 text-[0.7rem] text-muted-foreground">
                        {t.dashboard.cards.aiMeta}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => openStarJarTab('postcard')}
                      className="btn-soft cursor-pointer rounded-full border border-border bg-background px-3 py-1 text-[0.7rem] font-medium text-foreground hover:border-primary"
                    >
                      {locale === 'en' ? 'Weekly postcard' : 'Xem bưu thiếp tuần'}
                    </button>
                  </div>
                  <p className="m-0 text-xs leading-relaxed text-muted-foreground">
                    {t.dashboard.cards.martenNote}
                  </p>
                  <div className="flex flex-wrap gap-2 pt-1">
                    <Link
                      href="/ai"
                      className="btn-soft inline-flex h-8 items-center gap-1.5 rounded-full bg-primary px-3.5 text-xs font-semibold text-primary-foreground hover:bg-primary-hover"
                    >
                      {t.nav.askAi}
                      <ArrowRight className="h-3.5 w-3.5" />
                    </Link>
                    <Link
                      href="/roadmap"
                      className="btn-soft inline-flex h-8 items-center gap-1.5 rounded-full border border-border bg-background px-3 text-xs font-medium text-foreground hover:border-primary/40"
                    >
                      <MapIcon className="h-3.5 w-3.5 text-primary" />
                      {t.dashboard.ctaRoadmap}
                    </Link>
                    <Link
                      href="/api-docs"
                      className="btn-soft inline-flex h-8 items-center gap-1.5 rounded-full border border-border bg-background px-3 text-xs font-medium text-foreground hover:border-primary/40"
                    >
                      <Braces className="h-3.5 w-3.5 text-primary" />
                      {t.dashboard.ctaApi}
                    </Link>
                  </div>
                </div>
              </div>

              <div className="dreamy-card flex flex-col justify-between gap-2.5 p-4">
                <div className="flex items-center gap-2.5">
                  <span className="inline-flex h-9 w-9 items-center justify-center rounded-xl bg-accent text-primary">
                    <CalendarDays className="h-4 w-4" />
                  </span>
                  <div>
                    <h3 className="m-0 text-sm font-semibold text-foreground">
                      {t.dashboard.cards.calendarTitle}
                    </h3>
                    <p className="m-0 text-[0.7rem] text-muted-foreground">
                      {t.dashboard.cards.calendarMeta}
                    </p>
                  </div>
                </div>
                <div className="rounded-xl border border-border bg-background/70 px-3 py-2 text-xs text-muted-foreground">
                  {locale === 'en'
                    ? 'Free/Busy opt-in strips personal event titles automatically.'
                    : 'Chế độ Rảnh/Bận ẩn 100% tiêu đề riêng khi chia sẻ nhóm chung.'}
                </div>
                <Link href="/calendar" className="text-xs font-medium text-primary hover:underline">
                  {locale === 'en' ? 'Open Calendar →' : 'Mở Lịch trình →'}
                </Link>
              </div>
            </div>
          </>
        )}
      </div>
    </div>
  );
}
