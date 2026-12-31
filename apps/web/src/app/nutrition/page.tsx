'use client';

import React, { useState } from 'react';
import { Droplets, Plus, Salad, Utensils } from 'lucide-react';
import { DEFAULT_NUTRITION_TARGET } from '@lifune/shared';
import { WorkspaceHeader } from '@/components/layout/workspace-header';
import { useCompanion } from '@/providers/companion-provider';
import { useI18n } from '@/providers/i18n-provider';

export default function NutritionPage() {
  const { locale } = useI18n();
  const { meals, addQuickMeal, livingMetrics, drinkWater } = useCompanion();
  const [name, setName] = useState('');
  const [kcal, setKcal] = useState('450');
  const [protein, setProtein] = useState('35');

  const totals = meals.reduce(
    (acc, m) => ({
      kcal: acc.kcal + m.kcal,
      protein: acc.protein + m.protein,
      carbs: acc.carbs + m.carbs,
      fat: acc.fat + m.fat,
    }),
    { kcal: 0, protein: 0, carbs: 0, fat: 0 },
  );

  const handleAdd = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;
    addQuickMeal({
      name: name.trim(),
      kcal: Math.max(0, Number(kcal) || 0),
      protein: Math.max(0, Number(protein) || 0),
      carbs: 40,
      fat: 12,
      time: new Date().toLocaleTimeString('vi-VN', { hour: '2-digit', minute: '2-digit' }),
    });
    setName('');
  };

  return (
    <div className="page-enter flex min-h-full flex-col">
      <WorkspaceHeader
        icon={<Salad className="h-4 w-4" />}
        title={locale === 'en' ? 'Nutrition' : 'Dinh dưỡng'}
      />

      <div className="mx-auto w-full max-w-4xl flex-1 space-y-4 px-4 py-5 sm:px-6">
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
          <div className="dreamy-card p-3.5">
            <div className="text-[0.65rem] font-semibold uppercase text-muted-foreground">Calories</div>
            <div className="mt-1 font-mono text-lg font-bold">{totals.kcal}</div>
            <div className="text-[0.65rem] text-muted-foreground">/ {DEFAULT_NUTRITION_TARGET.calories} kcal</div>
          </div>
          <div className="dreamy-card p-3.5">
            <div className="text-[0.65rem] font-semibold uppercase text-muted-foreground">Protein</div>
            <div className="mt-1 font-mono text-lg font-bold text-primary">{totals.protein}g</div>
            <div className="text-[0.65rem] text-muted-foreground">/ {DEFAULT_NUTRITION_TARGET.proteinGrams}g</div>
          </div>
          <div className="dreamy-card p-3.5">
            <div className="text-[0.65rem] font-semibold uppercase text-muted-foreground">Carbs</div>
            <div className="mt-1 font-mono text-lg font-bold">{totals.carbs}g</div>
            <div className="text-[0.65rem] text-muted-foreground">/ {DEFAULT_NUTRITION_TARGET.carbsGrams}g</div>
          </div>
          <div className="dreamy-card flex items-center justify-between p-3.5">
            <div>
              <div className="text-[0.65rem] font-semibold uppercase text-muted-foreground">
                {locale === 'en' ? 'Water' : 'Nước'}
              </div>
              <div className="mt-1 font-mono text-lg font-bold text-sky-600">{livingMetrics.waterCups}/8</div>
            </div>
            <button
              type="button"
              onClick={drinkWater}
              className="btn-soft inline-flex h-9 w-9 cursor-pointer items-center justify-center rounded-full bg-sky-100 text-sky-700 hover:bg-sky-200 dark:bg-sky-900/40 dark:text-sky-300"
            >
              <Droplets className="h-4 w-4" />
            </button>
          </div>
        </div>

        <form onSubmit={handleAdd} className="dreamy-card grid grid-cols-1 gap-2 p-4 sm:grid-cols-[1fr_6rem_6rem_auto]">
          <input
            type="text"
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder={locale === 'en' ? 'Meal name (e.g. Chicken bowl)…' : 'Tên bữa ăn (vd: Cơm ức gà)…'}
            className="h-9 rounded-xl border border-input bg-background px-3 text-base outline-none focus:border-primary sm:text-xs"
          />
          <input
            type="number"
            value={kcal}
            onChange={(e) => setKcal(e.target.value)}
            placeholder="kcal"
            className="h-9 rounded-xl border border-input bg-background px-3 text-xs outline-none focus:border-primary"
          />
          <input
            type="number"
            value={protein}
            onChange={(e) => setProtein(e.target.value)}
            placeholder="P (g)"
            className="h-9 rounded-xl border border-input bg-background px-3 text-xs outline-none focus:border-primary"
          />
          <button
            type="submit"
            className="btn-soft inline-flex h-9 cursor-pointer items-center justify-center gap-1 rounded-full bg-primary px-4 text-xs font-semibold text-primary-foreground"
          >
            <Plus className="h-3.5 w-3.5" />
            {locale === 'en' ? 'Log meal' : 'Ghi bữa'}
          </button>
        </form>

        <div className="dreamy-card divide-y divide-border overflow-hidden">
          {meals.map((m) => (
            <div key={m.id} className="flex items-center justify-between gap-3 px-4 py-3">
              <div className="flex min-w-0 items-center gap-3">
                <Utensils className="h-4 w-4 shrink-0 text-primary" />
                <div className="min-w-0">
                  <div className="truncate text-sm font-medium text-foreground">{m.name}</div>
                  <div className="text-[0.68rem] text-muted-foreground">
                    {m.time} · Snapshot: {m.protein}P / {m.carbs}C / {m.fat}F
                  </div>
                </div>
              </div>
              <span className="shrink-0 font-mono text-xs font-bold text-foreground">{m.kcal} kcal</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
