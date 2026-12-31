'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import {
  ArrowRight,
  Braces,
  Check,
  CheckSquare,
  CloudSun,
  Droplets,
  Flame,
  Headphones,
  LayoutDashboard,
  Lock,
  Map as MapIcon,
  Maximize2,
  Plus,
  Send,
  Sparkles,
  Star,
  Users,
  Wallet,
} from 'lucide-react';
import { WorkspaceHeader } from '@/components/layout/workspace-header';
import { DreamySkyBackdrop, SKY_META } from '@/components/dreamy/sky-accents';
import { MartenMascot } from '@/components/marten/marten-mascot';
import { CharacterAvatar } from '@/components/character/character-avatar';
import { StarJarSvg } from '@/components/character/star-jar-drawer';
import { FOCUS_VENUE_META } from '@/components/character/focus-venue-scene';
import { FolderTabsCard } from '@/components/ui/sliding-tabs';
import { DashboardSkeleton } from '@/components/ui/pixel-skeleton';
import { useTheme } from '@/providers/theme-provider';
import { useI18n } from '@/providers/i18n-provider';
import { useCompanion } from '@/providers/companion-provider';
import { cn } from '@/lib/utils';

type DashTab = 'today' | 'friends';

export default function DashboardPage() {
  const { resolvedSky, cycleSkyPreview, skeletonPreview, toggleSkeletonPreview } = useTheme();
  const { locale, t } = useI18n();
  const {
    authUser,
    activeActor,
    friends,
    tasks,
    toggleTask,
    livingMetrics,
    livingReaction,
    drinkWater,
    logMeal,
    adjustBudgetDemo,
    starJar,
    lastDroppedStarId,
    readyCapsulesCount,
    openStudioFor,
    openComposerFor,
    openStarJarTab,
    toggleInviteFriend,
    setFocusViewMode,
  } = useCompanion();

  const [dashTab, setDashTab] = useState<DashTab>('today');
  const skyInfo = SKY_META[resolvedSky];

  const folderItems = [
    {
      value: 'today' as const,
      label: locale === 'en' ? "Today's rhythm" : 'Nhịp sống hôm nay',
      count: tasks.filter((x) => !x.done).length,
      icon: <CheckSquare className="h-3.5 w-3.5" />,
    },
    {
      value: 'friends' as const,
      label: locale === 'en' ? 'Active friends' : 'Bạn bè đang hoạt động',
      count: friends.length,
      icon: <Users className="h-3.5 w-3.5" />,
    },
  ];

  return (
    <div className="page-enter flex min-h-full flex-col">
      <WorkspaceHeader
        icon={<LayoutDashboard className="h-4 w-4" />}
        title={t.dashboard.title}
        badge={
          <span className="rounded-full border border-border bg-card px-2.5 py-0.5 font-mono text-[0.65rem] font-medium text-muted-foreground">
            @{authUser.username}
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

      <div className="mx-auto w-full max-w-6xl flex-1 space-y-5 px-4 py-5 sm:px-6">
        {skeletonPreview ? (
          <DashboardSkeleton />
        ) : (
          <>
            {/* Spacious Dreamy Sky Hero (Verune clean proportions) */}
            <section className="sky-window-surface relative overflow-hidden rounded-2xl border border-border/80 p-5 shadow-xs sm:p-6">
              <DreamySkyBackdrop sky={resolvedSky} />

              <div className="relative z-10 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                <div className="flex items-center gap-4">
                  <button
                    type="button"
                    onClick={() => openStudioFor(activeActor.id)}
                    aria-label={locale === 'en' ? 'Customize avatar' : 'Tùy chỉnh nhân vật'}
                    className="btn-soft char-bob shrink-0 cursor-pointer rounded-full border-2 border-white/75 bg-white/45 p-1 shadow-sm hover:border-primary"
                  >
                    <CharacterAvatar
                      config={activeActor.avatar}
                      expression={livingReaction.expression}
                      prop={livingReaction.prop}
                      sky={resolvedSky}
                      size={88}
                      showBackdrop
                    />
                  </button>

                  <div className="min-w-0 space-y-1.5">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="inline-flex items-center gap-1 rounded-full bg-white/75 px-2.5 py-0.5 text-[0.65rem] font-semibold text-slate-800">
                        <CloudSun className="h-3 w-3 text-amber-600" />
                        {locale === 'en' ? skyInfo.labelEn : skyInfo.labelVi}
                      </span>
                      <button
                        type="button"
                        onClick={cycleSkyPreview}
                        className="btn-soft cursor-pointer rounded-full bg-white/65 px-2.5 py-0.5 text-[0.65rem] font-medium text-slate-700 hover:bg-white"
                      >
                        {locale === 'en' ? 'Preview sky' : 'Đổi trời'}
                      </button>
                    </div>
                    <h2 className="m-0 text-xl font-bold tracking-tight sm:text-2xl">
                      {t.dashboard.greeting}, {activeActor.name}!
                    </h2>
                    <p className="m-0 max-w-xl text-xs leading-relaxed font-medium opacity-90">
                      {locale === 'en' ? livingReaction.messageEn : livingReaction.messageVi}
                    </p>
                  </div>
                </div>

                <div className="flex flex-wrap gap-2">
                  <button
                    type="button"
                    onClick={() => setFocusViewMode('fullscreen')}
                    className="btn-soft inline-flex h-9 cursor-pointer items-center gap-1.5 rounded-full bg-slate-900 px-4 text-xs font-semibold text-white shadow-sm hover:bg-slate-800"
                  >
                    <Maximize2 className="h-3.5 w-3.5" />
                    {locale === 'en' ? 'Focus Room' : 'Phòng Focus'}
                  </button>
                  <button
                    type="button"
                    onClick={() => openComposerFor()}
                    className="btn-soft inline-flex h-9 cursor-pointer items-center gap-1.5 rounded-full border border-black/10 bg-white/92 px-3.5 text-xs font-semibold text-slate-800 shadow-sm hover:bg-white"
                  >
                    <Send className="h-3.5 w-3.5 text-emerald-700" />
                    {locale === 'en' ? 'Peek friend' : 'Gõ kính bạn'}
                  </button>
                </div>
              </div>
            </section>

            {/* Clean 4-Card KPI Strip (Verune calm hierarchy) */}
            <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
              <Link
                href="/tasks"
                className="dreamy-card flex items-center justify-between gap-2 p-3.5"
              >
                <div>
                  <div className="text-[0.65rem] font-semibold uppercase tracking-wider text-muted-foreground">
                    {locale === 'en' ? 'Tasks Done' : 'Việc đã xong'}
                  </div>
                  <div className="mt-0.5 font-mono text-xl font-bold text-foreground">
                    {livingMetrics.tasksDoneToday}/{tasks.length}
                  </div>
                </div>
                <CheckSquare className="h-5 w-5 text-primary" />
              </Link>

              <Link
                href="/habits"
                className="dreamy-card flex items-center justify-between gap-2 p-3.5"
              >
                <div>
                  <div className="text-[0.65rem] font-semibold uppercase tracking-wider text-muted-foreground">
                    Streak
                  </div>
                  <div className="mt-0.5 font-mono text-xl font-bold text-foreground">
                    {livingMetrics.habitStreakDays}d
                  </div>
                </div>
                <Flame className="h-5 w-5 text-amber-500" />
              </Link>

              <Link
                href="/nutrition"
                className="dreamy-card flex items-center justify-between gap-2 p-3.5"
              >
                <div>
                  <div className="text-[0.65rem] font-semibold uppercase tracking-wider text-muted-foreground">
                    {locale === 'en' ? 'Hydration' : 'Nước & Bữa'}
                  </div>
                  <div className="mt-0.5 font-mono text-xl font-bold text-foreground">
                    {livingMetrics.waterCups}/8 · {livingMetrics.mealsLogged}
                  </div>
                </div>
                <Droplets className="h-5 w-5 text-sky-500" />
              </Link>

              <Link
                href="/finance"
                className="dreamy-card flex items-center justify-between gap-2 p-3.5"
              >
                <div>
                  <div className="text-[0.65rem] font-semibold uppercase tracking-wider text-muted-foreground">
                    {locale === 'en' ? 'Month Budget' : 'Ngân sách tháng'}
                  </div>
                  <div
                    className={cn(
                      'mt-0.5 font-mono text-xl font-bold',
                      livingMetrics.budgetPercent >= 85 ? 'text-rose-600' : 'text-foreground',
                    )}
                  >
                    {livingMetrics.budgetPercent}%
                  </div>
                </div>
                <Wallet className={cn('h-5 w-5', livingMetrics.budgetPercent >= 85 ? 'text-rose-500' : 'text-primary')} />
              </Link>
            </div>

            {/* Clean 2-Column Main Workspace */}
            <div className="grid grid-cols-1 gap-4 lg:grid-cols-[minmax(0,1fr)_20rem]">
              {/* Left: Verune Connected FolderTabsCard */}
              <FolderTabsCard
                items={folderItems}
                value={dashTab}
                onChange={setDashTab}
                ariaLabel="Dashboard view"
                cardClassName="p-4 sm:p-5"
              >
                {dashTab === 'today' ? (
                  <div className="space-y-4">
                    {/* Quick checklist */}
                    <div className="space-y-2">
                      <div className="flex items-center justify-between">
                        <h3 className="m-0 text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                          {locale === 'en' ? 'Quick Tasks' : 'Việc cần làm nhanh'}
                        </h3>
                        <Link href="/tasks" className="text-xs font-medium text-primary hover:underline">
                          {locale === 'en' ? 'See all →' : 'Xem hết →'}
                        </Link>
                      </div>
                      <div className="divide-y divide-border rounded-xl border border-border bg-background/50">
                        {tasks.slice(0, 4).map((task) => (
                          <button
                            key={task.id}
                            type="button"
                            onClick={() => toggleTask(task.id)}
                            className="flex w-full cursor-pointer items-center gap-3 px-3.5 py-2.5 text-left text-xs transition-colors hover:bg-muted/40"
                          >
                            <span
                              className={cn(
                                'inline-flex h-5 w-5 shrink-0 items-center justify-center rounded-md border',
                                task.done
                                  ? 'border-primary bg-primary text-primary-foreground'
                                  : 'border-input text-transparent',
                              )}
                            >
                              <Check className="h-3 w-3" />
                            </span>
                            <span className={cn('min-w-0 flex-1 truncate font-medium', task.done && 'line-through text-muted-foreground')}>
                              {task.title}
                            </span>
                            <span className="shrink-0 rounded-full bg-muted px-2 py-0.5 text-[0.62rem] text-muted-foreground">
                              {task.dueLabel}
                            </span>
                          </button>
                        ))}
                      </div>
                    </div>

                    {/* Quick living-reaction triggers */}
                    <div className="grid grid-cols-1 gap-3 border-t border-border pt-4 sm:grid-cols-2">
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
                          <Plus className="h-3.5 w-3.5 text-primary" />
                          {locale === 'en' ? '+1 meal' : '+1 bữa ăn'}
                        </button>
                      </div>

                      <label className="flex items-center gap-2 text-[0.68rem] text-muted-foreground">
                        <span className="shrink-0">{locale === 'en' ? 'Budget:' : 'Ngân sách:'}</span>
                        <input
                          type="range"
                          min={0}
                          max={100}
                          value={livingMetrics.budgetPercent}
                          onChange={(e) => adjustBudgetDemo(Number(e.target.value))}
                          className="w-full accent-[var(--primary)]"
                        />
                        <span className="font-mono font-semibold text-foreground">
                          {livingMetrics.budgetPercent}%
                        </span>
                      </label>
                    </div>
                  </div>
                ) : (
                  <div className="space-y-2.5">
                    {friends.map((f) => (
                      <div
                        key={f.id}
                        className="flex flex-wrap items-center justify-between gap-2.5 rounded-xl border border-border bg-background/60 p-3"
                      >
                        <div className="flex min-w-0 items-center gap-2.5">
                          <CharacterAvatar config={f.avatar} size={38} showBackdrop />
                          <div className="min-w-0">
                            <div className="truncate text-xs font-semibold text-foreground">
                              {f.name}{' '}
                              <span className="font-mono text-[0.62rem] font-normal text-muted-foreground">
                                @{f.username}
                              </span>
                            </div>
                            <div className="truncate text-[0.68rem] text-muted-foreground">
                              {f.status === 'focusing' && f.focusVenue
                                ? `${locale === 'en' ? FOCUS_VENUE_META[f.focusVenue].labelEn : FOCUS_VENUE_META[f.focusVenue].labelVi} · ${f.focusTask ?? ''}`
                                : f.tagline}
                            </div>
                          </div>
                        </div>
                        <div className="flex items-center gap-1.5">
                          <button
                            type="button"
                            onClick={() => openComposerFor(f.id)}
                            className="btn-soft inline-flex h-8 cursor-pointer items-center gap-1 rounded-full bg-primary px-3 text-[0.68rem] font-semibold text-primary-foreground"
                          >
                            <Send className="h-3 w-3" />
                            {locale === 'en' ? 'Peek' : 'Gõ kính'}
                          </button>
                          <button
                            type="button"
                            onClick={() => {
                              toggleInviteFriend(f.id);
                              setFocusViewMode('fullscreen');
                            }}
                            className="btn-soft inline-flex h-8 cursor-pointer items-center gap-1 rounded-full border border-border bg-card px-2.5 text-[0.68rem] font-medium"
                          >
                            <Headphones className="h-3 w-3 text-primary" />
                            Focus
                          </button>
                        </div>
                      </div>
                    ))}
                    <Link
                      href="/friends"
                      className="block pt-1 text-right text-xs font-medium text-primary hover:underline"
                    >
                      {locale === 'en' ? 'Manage friends & privacy →' : 'Quản lý bạn bè & riêng tư →'}
                    </Link>
                  </div>
                )}
              </FolderTabsCard>

              {/* Right Column: Star Jar + Compact Marten Strip */}
              <div className="space-y-4">
                <button
                  type="button"
                  onClick={() => openStarJarTab('jar')}
                  className="dreamy-card sky-window-surface group flex w-full cursor-pointer items-center justify-between gap-2 p-4 text-left"
                >
                  <div className="space-y-1.5">
                    <span className="inline-flex items-center gap-1 rounded-full bg-white/80 px-2 py-0.5 text-[0.62rem] font-semibold text-amber-800">
                      <Star className="h-3 w-3 text-amber-500" />
                      {locale === 'en' ? 'Star Jar' : 'Hũ sao'}
                    </span>
                    <div className="text-xl font-bold">{starJar.length}</div>
                    <div className="text-[0.68rem] leading-snug opacity-85">
                      {locale === 'en' ? 'Tap for Jar & Capsules' : 'Mở Hũ sao & Hộp thư'}
                    </div>
                    {readyCapsulesCount > 0 && (
                      <span className="inline-flex items-center gap-1 rounded-full bg-amber-300/90 px-2 py-0.5 text-[0.6rem] font-bold text-amber-950">
                        <Lock className="h-2.5 w-2.5" />
                        {readyCapsulesCount} {locale === 'en' ? 'ready' : 'chờ mở'}
                      </span>
                    )}
                  </div>
                  <StarJarSvg
                    stars={starJar}
                    lastDroppedId={lastDroppedStarId}
                    className="h-28 w-24 shrink-0 transition-transform duration-200 group-hover:scale-105"
                  />
                </button>

                <div className="dreamy-card space-y-3 p-4">
                  <div className="flex items-center gap-2.5">
                    <MartenMascot size="sm" pose="waving" />
                    <div>
                      <div className="text-xs font-semibold text-foreground">Marten AI</div>
                      <div className="text-[0.65rem] text-muted-foreground">
                        {locale === 'en' ? 'Personal Assistant' : 'Trợ lý cá nhân'}
                      </div>
                    </div>
                  </div>
                  <p className="m-0 text-xs leading-relaxed text-muted-foreground">
                    {t.dashboard.cards.martenNote}
                  </p>
                  <div className="flex flex-wrap gap-1.5">
                    <Link
                      href="/ai"
                      className="btn-soft inline-flex h-8 items-center gap-1 rounded-full bg-primary px-3 text-[0.7rem] font-semibold text-primary-foreground"
                    >
                      {t.nav.askAi}
                      <ArrowRight className="h-3 w-3" />
                    </Link>
                    <Link
                      href="/roadmap"
                      className="btn-soft inline-flex h-8 items-center gap-1 rounded-full border border-border bg-background px-2.5 text-[0.7rem] font-medium text-foreground"
                    >
                      <MapIcon className="h-3 w-3 text-primary" />
                      Roadmap
                    </Link>
                    <Link
                      href="/api-docs"
                      className="btn-soft inline-flex h-8 items-center gap-1 rounded-full border border-border bg-background px-2.5 text-[0.7rem] font-medium text-foreground"
                    >
                      <Braces className="h-3 w-3 text-primary" />
                      API
                    </Link>
                  </div>
                </div>
              </div>
            </div>
          </>
        )}
      </div>
    </div>
  );
}
