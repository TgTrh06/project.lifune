'use client';

import React from 'react';
import Link from 'next/link';
import {
  ArrowLeft,
  Braces,
  CalendarDays,
  CheckSquare,
  Flame,
  Map as MapIcon,
  Salad,
  Wallet,
  type LucideIcon,
} from 'lucide-react';
import { WorkspaceHeader } from '@/components/layout/workspace-header';
import { useI18n } from '@/providers/i18n-provider';
import { useWorkspace } from '@/providers/workspace-provider';

export type PreviewModuleKey = 'tasks' | 'calendar' | 'habits' | 'nutrition' | 'finance';

const ICON_MAP: Record<PreviewModuleKey, LucideIcon> = {
  tasks: CheckSquare,
  calendar: CalendarDays,
  habits: Flame,
  nutrition: Salad,
  finance: Wallet,
};

export function ModulePreviewPage({
  moduleKey,
  titleVi,
  titleEn,
  phase,
  descriptionVi,
  descriptionEn,
  highlightsVi,
  highlightsEn,
}: {
  moduleKey: PreviewModuleKey;
  titleVi: string;
  titleEn: string;
  phase: string;
  descriptionVi: string;
  descriptionEn: string;
  highlightsVi: readonly string[];
  highlightsEn: readonly string[];
}) {
  const { locale, t } = useI18n();
  const { workspaceType } = useWorkspace();

  const Icon = ICON_MAP[moduleKey];
  const title = locale === 'en' ? titleEn : titleVi;
  const description = locale === 'en' ? descriptionEn : descriptionVi;
  const highlights = locale === 'en' ? highlightsEn : highlightsVi;
  const blockedInShared = moduleKey === 'nutrition' && workspaceType === 'SHARED';

  return (
    <div className="flex min-h-full flex-col">
      <WorkspaceHeader
        icon={<Icon className="h-4 w-4" />}
        title={title}
        badge={
          <span className="rounded-full border border-primary/25 bg-accent px-2.5 py-0.5 text-[0.65rem] font-semibold text-primary">
            {phase}
          </span>
        }
      />

      <div className="mx-auto flex w-full max-w-4xl flex-1 flex-col justify-center gap-6 px-4 py-10 sm:px-6">
        <div className="dreamy-card space-y-4 p-6 sm:p-8">
          <div className="flex items-center gap-3">
            <span className="inline-flex h-11 w-11 items-center justify-center rounded-2xl bg-accent text-primary">
              <Icon className="h-5 w-5" />
            </span>
            <div>
              <div className="text-[0.68rem] font-semibold uppercase tracking-wider text-primary">
                {t.preview.badge} · {phase}
              </div>
              <h2 className="m-0 text-lg font-semibold text-foreground">{title}</h2>
            </div>
          </div>

          <p className="m-0 max-w-2xl text-sm leading-relaxed text-muted-foreground">
            {description}
          </p>

          {blockedInShared && (
            <div className="rounded-xl border border-amber-400/40 bg-amber-50/70 px-3.5 py-2.5 text-xs text-amber-900 dark:bg-amber-950/30 dark:text-amber-200">
              {t.workspace.nutritionNotice}
            </div>
          )}

          <ul className="m-0 grid list-none gap-2 p-0 sm:grid-cols-2">
            {highlights.map((h) => (
              <li
                key={h}
                className="flex items-center gap-2 rounded-xl border border-border bg-background/70 px-3 py-2 text-xs text-foreground"
              >
                <span className="h-1.5 w-1.5 shrink-0 rounded-full bg-primary" />
                <span>{h}</span>
              </li>
            ))}
          </ul>

          <div className="flex flex-wrap gap-2 pt-2">
            <Link
              href="/dashboard"
              className="btn-soft inline-flex h-9 items-center gap-1.5 rounded-full bg-primary px-4 text-xs font-semibold text-primary-foreground hover:bg-primary-hover"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              {t.preview.backDashboard}
            </Link>
            <Link
              href="/roadmap"
              className="btn-soft inline-flex h-9 items-center gap-1.5 rounded-full border border-border bg-background px-4 text-xs font-medium text-foreground hover:border-primary/40"
            >
              <MapIcon className="h-3.5 w-3.5 text-primary" />
              {t.preview.viewRoadmap}
            </Link>
            <Link
              href="/api-docs"
              className="btn-soft inline-flex h-9 items-center gap-1.5 rounded-full border border-border bg-background px-4 text-xs font-medium text-foreground hover:border-primary/40"
            >
              <Braces className="h-3.5 w-3.5 text-primary" />
              {t.preview.viewApi}
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
