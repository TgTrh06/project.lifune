'use client';

import React from 'react';
import { Flame } from 'lucide-react';
import { WorkspaceHeader } from '@/components/layout/workspace-header';
import { useCompanion } from '@/providers/companion-provider';
import { useI18n } from '@/providers/i18n-provider';
import { cn } from '@/lib/utils';

const DAYS_VI = ['T2', 'T3', 'T4', 'T5', 'T6', 'T7', 'CN'];
const DAYS_EN = ['M', 'T', 'W', 'T', 'F', 'S', 'S'];

export default function HabitsPage() {
  const { locale } = useI18n();
  const { habits, toggleHabitDay, livingMetrics } = useCompanion();
  const dayLabels = locale === 'en' ? DAYS_EN : DAYS_VI;

  return (
    <div className="page-enter flex min-h-full flex-col">
      <WorkspaceHeader
        icon={<Flame className="h-4 w-4" />}
        title={locale === 'en' ? 'Habits' : 'Thói quen'}
        badge={
          <span className="rounded-full bg-amber-100 px-2.5 py-0.5 text-[0.65rem] font-bold text-amber-800 dark:bg-amber-900/40 dark:text-amber-200">
            Best: {livingMetrics.habitStreakDays}d
          </span>
        }
      />

      <div className="mx-auto w-full max-w-4xl flex-1 space-y-4 px-4 py-5 sm:px-6">
        <div className="grid gap-3">
          {habits.map((h) => {
            const count = h.days.filter(Boolean).length;
            return (
              <div key={h.id} className="dreamy-card space-y-3 p-4 sm:p-5">
                <div className="flex items-center justify-between gap-2">
                  <div>
                    <h2 className="m-0 text-sm font-semibold text-foreground">{h.title}</h2>
                    <p className="m-0 text-xs text-muted-foreground">
                      {locale === 'en'
                        ? `Target ${h.targetDays} days/week · rest days never break streaks`
                        : `Mục tiêu ${h.targetDays} ngày/tuần · ngày nghỉ không làm gãy streak`}
                    </p>
                  </div>
                  <span className="rounded-full bg-accent px-2.5 py-0.5 font-mono text-xs font-bold text-primary">
                    {count}/{h.targetDays}
                  </span>
                </div>
                <div className="grid grid-cols-7 gap-1.5">
                  {dayLabels.map((lbl, idx) => {
                    const done = h.days[idx];
                    return (
                      <button
                        key={`${h.id}-${idx}`}
                        type="button"
                        onClick={() => toggleHabitDay(h.id, idx)}
                        className={cn(
                          'btn-soft flex h-10 cursor-pointer items-center justify-center rounded-xl border text-xs font-semibold',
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
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
