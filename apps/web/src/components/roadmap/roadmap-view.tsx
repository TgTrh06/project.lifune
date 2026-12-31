'use client';

import React, { useEffect, useMemo, useState } from 'react';
import { motion } from 'motion/react';
import {
  Map as MapIcon,
  CheckCircle2,
  Clock,
  AlertTriangle,
  Search,
  ShieldCheck,
  Trophy,
  Ban,
} from 'lucide-react';
import type { RoadmapData, RoadmapTaskStatus } from '@lifune/shared';
import { WorkspaceHeader } from '@/components/layout/workspace-header';
import { ModuleIcon, MotionIcon, stripLeadingEmoji } from '@/components/ui/motion-icon';
import { GooeySegmented } from '@/components/ui/gooey-segmented';
import { GooeyFilterBar } from '@/components/ui/gooey-filter-bar';
import { RollingNumber } from '@/components/ui/rolling-number';
import { SquishyPill } from '@/components/ui/squishy-pill';
import { BOUNCY_SPRING, SQUISH_TAP } from '@/components/ui/motion-tokens';
import { useI18n } from '@/providers/i18n-provider';
import { cn } from '@/lib/utils';

const STATUS_BADGE: Record<RoadmapTaskStatus, string> = {
  Done: 'border-emerald-500/35 bg-emerald-500/12 text-emerald-700 dark:text-emerald-300',
  'In Progress': 'border-blue-500/35 bg-blue-500/12 text-blue-700 dark:text-blue-300',
  'Not Started': 'border-border bg-muted/60 text-muted-foreground',
  Blocked: 'border-rose-500/35 bg-rose-500/12 text-rose-700 dark:text-rose-300',
  Parked: 'border-amber-500/35 bg-amber-500/12 text-amber-700 dark:text-amber-300',
};

const ALL_STATUSES: readonly RoadmapTaskStatus[] = [
  'Done',
  'In Progress',
  'Not Started',
  'Blocked',
  'Parked',
];

function useIsDesktop(): boolean {
  const [isDesktop, setIsDesktop] = useState(true);

  useEffect(() => {
    if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') return;
    const mq = window.matchMedia('(min-width: 768px)');
    setIsDesktop(mq.matches);
    const onChange = (e: MediaQueryListEvent) => setIsDesktop(e.matches);
    mq.addEventListener('change', onChange);
    return () => mq.removeEventListener('change', onChange);
  }, []);

  return isDesktop;
}

export function RoadmapView({ data }: { data: RoadmapData }) {
  const { t } = useI18n();
  const isDesktop = useIsDesktop();
  const [tab, setTab] = useState<'overview' | 'tasks' | 'criteria' | 'decisions'>('overview');
  const [search, setSearch] = useState('');
  const [selectedPhases, setSelectedPhases] = useState<string[]>([]);
  const [selectedStatuses, setSelectedStatuses] = useState<string[]>([]);

  const moduleMap = useMemo(
    () => new Map(data.modules.map((m) => [m.key, m])),
    [data.modules],
  );

  const stats = useMemo(() => {
    const total = data.tasks.length;
    const done = data.tasks.filter((x) => x.status === 'Done').length;
    const inProgress = data.tasks.filter((x) => x.status === 'In Progress').length;
    const blocked = data.tasks.filter((x) => x.status === 'Blocked').length;
    const pct = total > 0 ? Math.round((done / total) * 1000) / 10 : 0;
    const criteriaMet = data.criteria.filter((c) => c.status === 'Đạt').length;
    return { total, done, inProgress, blocked, pct, criteriaMet };
  }, [data]);

  const phaseSummaries = useMemo(
    () =>
      data.phases.map((p) => {
        const items = data.tasks.filter((x) => x.phase === p.code);
        const done = items.filter((x) => x.status === 'Done').length;
        const pct = items.length > 0 ? Math.round((done / items.length) * 1000) / 10 : 0;
        return { ...p, total: items.length, done, pct };
      }),
    [data],
  );

  const moduleSummaries = useMemo(
    () =>
      data.modules.map((m) => {
        const items = data.tasks.filter((x) => x.moduleKey === m.key);
        const done = items.filter((x) => x.status === 'Done').length;
        const pct = items.length > 0 ? Math.round((done / items.length) * 1000) / 10 : 0;
        return { ...m, total: items.length, done, pct };
      }),
    [data],
  );

  const toggleStatus = (id: string) => {
    setSelectedStatuses((prev) =>
      prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id],
    );
  };

  const togglePhase = (code: string) => {
    setSelectedPhases((prev) =>
      prev.includes(code) ? prev.filter((x) => x !== code) : [...prev, code],
    );
  };

  const filteredTasks = useMemo(() => {
    const q = search.trim().toLowerCase();
    return data.tasks.filter((task) => {
      if (selectedPhases.length > 0 && !selectedPhases.includes(task.phase)) return false;
      if (selectedStatuses.length > 0 && !selectedStatuses.includes(task.status)) return false;
      if (!q) return true;
      return (
        task.id.toLowerCase().includes(q) ||
        task.title.toLowerCase().includes(q) ||
        task.dod.toLowerCase().includes(q) ||
        task.note.toLowerCase().includes(q)
      );
    });
  }, [data.tasks, search, selectedPhases, selectedStatuses]);

  const statusFilterOptions = useMemo(
    () => ALL_STATUSES.map((st) => ({ id: st, label: st })),
    [],
  );

  const tabOptions = useMemo(
    () => [
      { id: 'overview' as const, label: t.roadmap.tabs.overview },
      { id: 'tasks' as const, label: `${t.roadmap.tabs.tasks} (${data.tasks.length})` },
      { id: 'criteria' as const, label: t.roadmap.tabs.criteria },
      { id: 'decisions' as const, label: t.roadmap.tabs.decisions },
    ],
    [data.tasks.length, t.roadmap.tabs],
  );

  return (
    <div className="flex flex-1 flex-col">
      <WorkspaceHeader
        icon={<MotionIcon icon={MapIcon} effect="tilt" className="text-base" />}
        title={t.roadmap.title}
        guide={t.roadmap.guide}
        actions={
          <span className="inline-flex h-8 items-center gap-1.5 rounded-full border border-border bg-muted/60 px-3 text-[0.75rem] font-mono text-muted-foreground">
            <MotionIcon icon={Clock} effect="spin" className="text-xs" />
            {t.roadmap.updated}: {data.updatedAt}
          </span>
        }
      />

      <div className="flex-1 p-4 sm:p-6 space-y-4">
        {/* Soft Aquatic KPI Strip with Rolling Numbers */}
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-2.5">
          {[
            { label: t.roadmap.kpi.total, num: stats.total },
            { label: t.roadmap.kpi.done, num: stats.done, accent: true },
            { label: t.roadmap.kpi.inProgress, num: stats.inProgress },
            { label: t.roadmap.kpi.blocked, num: stats.blocked },
            { label: t.roadmap.kpi.percent, num: stats.pct, suffix: '%', accent: true },
            { label: t.roadmap.kpi.criteria, num: stats.criteriaMet, suffix: `/${data.criteria.length}` },
          ].map((kpi) => (
            <motion.div
              key={kpi.label}
              whileHover={{ y: -2 }}
              transition={BOUNCY_SPRING}
              className="rounded-2xl border border-border bg-card px-3 py-3 text-center"
            >
              <div className="text-[0.6875rem] font-semibold uppercase tracking-wider text-muted-foreground">
                {kpi.label}
              </div>
              <div className={cn('mt-1 font-mono text-xl font-bold', kpi.accent ? 'text-primary' : 'text-foreground')}>
                <RollingNumber value={kpi.num} suffix={kpi.suffix ?? ''} />
              </div>
            </motion.div>
          ))}
        </div>

        {/* Gooey Segmented Tabs */}
        <div className="overflow-x-auto pb-1">
          <GooeySegmented
            options={tabOptions}
            value={tab}
            onChange={(next) => setTab(next)}
            layoutId="roadmap-main-tabs"
            ariaLabel={t.roadmap.title}
          />
        </div>

        {/* OVERVIEW */}
        {tab === 'overview' && (
          <div className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
              {phaseSummaries.map((phase) => (
                <motion.div
                  key={phase.code}
                  whileHover={{ y: -2 }}
                  transition={BOUNCY_SPRING}
                  className="rounded-2xl border border-border bg-card p-4 space-y-2.5"
                >
                  <div className="flex items-start justify-between gap-3">
                    <div className="min-w-0">
                      <div className="flex items-center gap-1.5 mb-1">
                        <span className="rounded-full border border-primary/30 bg-primary/10 px-2.5 py-0.5 text-[0.6875rem] font-mono font-bold text-primary">
                          {phase.code}
                        </span>
                        <span className="rounded-full border border-border bg-muted/60 px-2.5 py-0.5 text-[0.6875rem] font-medium text-muted-foreground">
                          {phase.group}
                        </span>
                      </div>
                      <h3 className="text-sm font-semibold">{phase.name}</h3>
                    </div>
                    <div className="text-right shrink-0 font-mono">
                      <div className="text-base font-bold text-primary">{phase.pct}%</div>
                      <div className="text-[0.6875rem] text-muted-foreground">
                        {phase.done}/{phase.total}
                      </div>
                    </div>
                  </div>

                  <p className="text-xs leading-relaxed text-muted-foreground">{phase.goal}</p>

                  <div className="h-2 w-full rounded-full bg-muted overflow-hidden">
                    <div className="h-full rounded-full bg-primary transition-all duration-300" style={{ width: `${phase.pct}%` }} />
                  </div>

                  <div className="flex items-start gap-1.5 text-[0.75rem] text-muted-foreground pt-0.5">
                    <MotionIcon icon={Ban} effect="tilt" className="text-sm shrink-0 text-destructive mt-0.5" />
                    <span>
                      <strong className="text-foreground/80">{t.roadmap.notDoing}:</strong> {phase.notDoing}
                    </span>
                  </div>
                </motion.div>
              ))}
            </div>

            <div className="rounded-2xl border border-border bg-card p-4 space-y-3">
              <h2 className="text-sm font-semibold">Modules Breakdown</h2>
              <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-2.5">
                {moduleSummaries.map((mod) => (
                  <motion.div
                    key={mod.key}
                    whileHover={{ y: -2 }}
                    transition={BOUNCY_SPRING}
                    className="rounded-xl border border-border bg-muted/35 p-3 space-y-2"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <ModuleIcon moduleKey={mod.key} className="text-base text-primary" />
                      <span className="font-mono text-[0.75rem] font-bold text-primary">
                        {mod.done}/{mod.total}
                      </span>
                    </div>
                    <div className="text-[0.75rem] font-medium truncate">{mod.label}</div>
                    <div className="h-1.5 w-full rounded-full bg-muted overflow-hidden">
                      <div className="h-full rounded-full bg-primary" style={{ width: `${mod.pct}%` }} />
                    </div>
                  </motion.div>
                ))}
              </div>
            </div>

            <div className="rounded-2xl border border-border bg-card p-4 space-y-3">
              <div className="flex items-center gap-2 text-sm font-semibold">
                <MotionIcon icon={Trophy} effect="bounce" className="text-base text-chestnut" />
                <h2>{t.roadmap.milestones}</h2>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5">
                {data.milestones.map((ms) => (
                  <div key={ms.id} className="rounded-xl border border-border p-3 flex items-start gap-2.5">
                    <span className="inline-flex items-center gap-1 rounded-full border border-primary/30 bg-primary/10 px-2.5 py-0.5 text-[0.6875rem] font-mono font-bold text-primary shrink-0">
                      <ModuleIcon moduleKey={ms.id} className="text-xs" />
                      {ms.id}
                    </span>
                    <div className="min-w-0">
                      <div className="text-xs font-semibold">{stripLeadingEmoji(ms.title)}</div>
                      <div className="text-[0.75rem] text-muted-foreground mt-0.5">
                        {ms.phase} · {ms.condition}
                        {ms.achievedAt ? ` · Done ${ms.achievedAt}` : ''}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* TASKS — Real Gooey Metaball Filter Bar + Desktop Table & iPhone Card List */}
        {tab === 'tasks' && (
          <div className="rounded-2xl border border-border bg-card p-4 space-y-4">
            {/* Search input */}
            <div className="relative max-w-md">
              <MotionIcon
                icon={Search}
                effect="pulse"
                className="text-base absolute left-3.5 top-1/2 -translate-y-1/2 text-muted-foreground pointer-events-none"
              />
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder={t.roadmap.searchPlaceholder}
                className="h-10 w-full rounded-full border border-input bg-background pl-10 pr-4 text-base sm:text-xs outline-none focus:border-ring"
              />
            </div>

            {/* Real SVG Gooey Metaball Status Filter Bar (matches video: count | active pills | inactive pills) */}
            <div className="space-y-2.5">
              <div className="text-[0.6875rem] font-semibold uppercase tracking-wider text-muted-foreground">
                {t.roadmap.filterStatusLabel}
              </div>
              <GooeyFilterBar
                count={filteredTasks.length}
                countLabel={t.roadmap.tasksUnit}
                options={statusFilterOptions}
                selectedIds={selectedStatuses}
                onToggle={toggleStatus}
                onClearAll={() => {
                  setSelectedStatuses([]);
                  setSelectedPhases([]);
                }}
              />
            </div>

            {/* Phase Squishy Pill Filters */}
            <div className="space-y-1.5">
              <div className="text-[0.6875rem] font-semibold uppercase tracking-wider text-muted-foreground">
                {t.roadmap.filterPhaseLabel}
              </div>
              <div className="flex flex-wrap gap-1.5">
                {data.phases.map((p) => {
                  const active = selectedPhases.includes(p.code);
                  return (
                    <SquishyPill key={p.code} strength={2.8}>
                      <motion.button
                        type="button"
                        aria-pressed={active}
                        whileTap={SQUISH_TAP}
                        transition={BOUNCY_SPRING}
                        onClick={() => togglePhase(p.code)}
                        className={cn(
                          'inline-flex h-8 items-center rounded-full border px-3 text-xs font-semibold transition-colors cursor-pointer',
                          active
                            ? 'border-primary bg-primary text-primary-foreground shadow-xs'
                            : 'border-border bg-background text-muted-foreground hover:border-primary/50 hover:text-foreground',
                        )}
                      >
                        {p.code}
                      </motion.button>
                    </SquishyPill>
                  );
                })}
              </div>
            </div>

            {/* Conditionally mount only Mobile Card List OR Desktop Table (halves DOM nodes) */}
            {!isDesktop ? (
              <div className="grid grid-cols-1 gap-2.5">
                {filteredTasks.map((task) => {
                  const mod = moduleMap.get(task.moduleKey);
                  return (
                    <div key={task.id} className="rounded-xl border border-border bg-background p-3.5 space-y-2">
                      <div className="flex items-center justify-between gap-2">
                        <span className="font-mono text-xs font-bold text-primary">
                          {task.id} · {task.phase}
                        </span>
                        <span className={cn('rounded-full border px-2.5 py-0.5 text-[0.6875rem] font-semibold', STATUS_BADGE[task.status])}>
                          {task.status}
                        </span>
                      </div>
                      <div className="text-xs font-medium leading-snug">{task.title}</div>
                      <div className="flex items-center justify-between text-[0.75rem] text-muted-foreground">
                        <span className="inline-flex items-center gap-1.5">
                          <ModuleIcon moduleKey={task.moduleKey} className="text-xs text-primary" />
                          <span>{mod?.label ?? task.moduleKey}</span>
                        </span>
                        <span className="font-mono font-semibold">{Math.round(task.pct * 100)}%</span>
                      </div>
                    </div>
                  );
                })}
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-xs border-collapse">
                  <thead>
                    <tr className="border-b border-border text-left text-[0.6875rem] uppercase tracking-wider text-muted-foreground">
                      <th className="py-2 pr-3">ID</th>
                      <th className="py-2 pr-3">Phase</th>
                      <th className="py-2 pr-3">Module</th>
                      <th className="py-2 pr-3">Task &amp; DoD</th>
                      <th className="py-2 pr-3">Status</th>
                      <th className="py-2 text-right">%</th>
                    </tr>
                  </thead>
                  <tbody>
                    {filteredTasks.map((task) => {
                      const mod = moduleMap.get(task.moduleKey);
                      return (
                        <tr key={task.id} className="border-b border-border last:border-b-0 align-top">
                          <td className="py-2.5 pr-3 font-mono font-bold whitespace-nowrap">{task.id}</td>
                          <td className="py-2.5 pr-3 whitespace-nowrap text-muted-foreground">{task.phase}</td>
                          <td className="py-2.5 pr-3 whitespace-nowrap">
                            <span className="inline-flex items-center gap-1.5">
                              <ModuleIcon moduleKey={task.moduleKey} className="text-sm text-primary" />
                              <span>{mod?.label ?? task.moduleKey}</span>
                            </span>
                          </td>
                          <td className="py-2.5 pr-3">
                            <div className="font-medium text-foreground">{task.title}</div>
                            <div className="text-[0.75rem] text-muted-foreground mt-0.5">DoD: {task.dod}</div>
                          </td>
                          <td className="py-2.5 pr-3 whitespace-nowrap">
                            <span className={cn('rounded-full border px-2.5 py-0.5 text-[0.6875rem] font-semibold', STATUS_BADGE[task.status])}>
                              {task.status}
                            </span>
                          </td>
                          <td className="py-2.5 text-right font-mono font-semibold whitespace-nowrap">
                            {Math.round(task.pct * 100)}%
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        )}

        {/* CRITERIA */}
        {tab === 'criteria' && (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {data.criteria.map((c) => (
              <motion.div
                key={c.id}
                whileHover={{ y: -2 }}
                transition={BOUNCY_SPRING}
                className="rounded-2xl border border-border bg-card p-4 space-y-2"
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="inline-flex items-center gap-1.5 text-[0.75rem] font-mono font-semibold text-muted-foreground">
                    <MotionIcon
                      icon={CheckCircle2}
                      effect="pop"
                      className={cn(
                        'text-sm',
                        c.status === 'Đạt' ? 'text-emerald-500' : c.status === 'Đang triển khai' ? 'text-amber-500' : 'text-muted-foreground',
                      )}
                    />
                    #{c.id} · {c.group}
                  </span>
                  <span className="font-mono text-xs font-bold text-primary">{Math.round(c.pct * 100)}%</span>
                </div>
                <h3 className="text-xs font-semibold leading-snug">{c.title}</h3>
                <p className="text-[0.75rem] text-muted-foreground">{c.measure}</p>
                <div className="h-2 w-full rounded-full bg-muted overflow-hidden">
                  <div className="h-full rounded-full bg-primary" style={{ width: `${Math.round(c.pct * 100)}%` }} />
                </div>
                <div className="flex justify-between text-[0.6875rem] text-muted-foreground font-mono">
                  <span>{c.tasks}</span>
                  <span>{c.status}</span>
                </div>
              </motion.div>
            ))}
          </div>
        )}

        {/* DECISIONS & RISKS */}
        {tab === 'decisions' && (
          <div className="space-y-4">
            <div className="rounded-2xl border border-border bg-card p-4 space-y-3">
              <div className="flex items-center gap-2 text-sm font-semibold">
                <MotionIcon icon={ShieldCheck} effect="pop" className="text-base text-primary" />
                <h2>{t.roadmap.adrs}</h2>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-2.5">
                {data.adrs.map((adr) => (
                  <div key={adr.id} className="rounded-xl border border-border bg-muted/35 p-3 space-y-1">
                    <div className="font-mono text-[0.75rem] font-bold text-primary">
                      {adr.id} · {adr.topic}
                    </div>
                    <div className="text-xs font-semibold">{adr.decision}</div>
                    <div className="text-[0.75rem] text-muted-foreground">{adr.reason}</div>
                  </div>
                ))}
              </div>
            </div>

            <div className="rounded-2xl border border-border bg-card p-4 space-y-3">
              <div className="flex items-center gap-2 text-sm font-semibold">
                <MotionIcon icon={AlertTriangle} effect="tilt" className="text-base text-destructive" />
                <h2>{t.roadmap.risks}</h2>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5">
                {data.risks.map((risk) => (
                  <div key={risk.id} className="rounded-xl border border-border p-3 space-y-1">
                    <div className="flex items-center justify-between">
                      <span className="font-mono text-xs font-bold">{risk.id}</span>
                      <span className="rounded-full border border-border bg-muted/60 px-2.5 py-0.5 text-[0.6875rem] font-mono uppercase text-muted-foreground">
                        {risk.severity}
                      </span>
                    </div>
                    <div className="text-xs font-semibold">{risk.description}</div>
                    <div className="text-[0.75rem] text-muted-foreground">{risk.mitigation}</div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
