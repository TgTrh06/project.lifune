'use client';

import React, { useRef } from 'react';
import { Check, Languages, ZoomIn, ZoomOut } from 'lucide-react';
import type { ThemeMode } from '@lifune/shared';
import { PALETTES, ZOOM_LEVELS, useTheme } from '@/providers/theme-provider';
import { useI18n } from '@/providers/i18n-provider';
import { MotionIcon } from '@/components/ui/motion-icon';
import { cn } from '@/lib/utils';

export function AppearancePanel({ compact = false }: { compact?: boolean }) {
  const { mode, resolvedMode, palette, zoom, setMode, setPalette, setZoom } = useTheme();
  const { locale, t, setLocale } = useI18n();
  const panelRef = useRef<HTMLDivElement>(null);

  const modes: Array<{ id: ThemeMode; label: string }> = [
    { id: 'system', label: t.appearance.modes.system },
    { id: 'light', label: t.appearance.modes.light },
    { id: 'dark', label: t.appearance.modes.dark },
  ];

  return (
    <div ref={panelRef} className="grid grid-cols-1 gap-3 min-w-0">
      {/* 3-mode switch */}
      <div>
        <p className="mb-1.5 text-[0.6875rem] font-semibold uppercase tracking-wider text-muted-foreground">
          {t.appearance.modeLabel}
        </p>
        <div
          className="grid grid-cols-3 gap-1 rounded-md border border-border bg-muted/60 p-0.5"
          role="group"
          aria-label={t.appearance.modeLabel}
        >
          {modes.map((opt) => {
            const active = mode === opt.id;
            return (
              <button
                key={opt.id}
                type="button"
                aria-pressed={active}
                onClick={(e) => setMode(opt.id, e.currentTarget)}
                className={cn(
                  'h-8 rounded-[5px] px-2 text-xs font-medium transition-colors cursor-pointer',
                  active
                    ? 'border border-border bg-background text-foreground shadow-2xs'
                    : 'text-muted-foreground hover:text-foreground',
                )}
              >
                {opt.label}
              </button>
            );
          })}
        </div>
      </div>

      {/* Synchronized Zoom 90% / 100% / 110% */}
      <div>
        <div className="mb-1.5 flex items-center justify-between">
          <p className="text-[0.6875rem] font-semibold uppercase tracking-wider text-muted-foreground">
            {t.appearance.zoomLabel}
          </p>
          <span className="inline-flex items-center gap-1 text-[0.6875rem] font-mono text-muted-foreground">
            <MotionIcon icon={ZoomOut} effect="pop" className="text-[0.75rem]" />
            <span>Ctrl ±/0</span>
            <MotionIcon icon={ZoomIn} effect="pop" className="text-[0.75rem]" />
          </span>
        </div>
        <div
          className="grid grid-cols-3 gap-1 rounded-md border border-border bg-muted/60 p-0.5"
          role="group"
          aria-label={t.appearance.zoomLabel}
        >
          {ZOOM_LEVELS.map((lvl) => {
            const active = zoom === lvl;
            return (
              <button
                key={lvl}
                type="button"
                aria-pressed={active}
                onClick={() => setZoom(lvl)}
                className={cn(
                  'h-8 rounded-[5px] px-2 font-mono text-xs font-semibold transition-colors cursor-pointer',
                  active
                    ? 'border border-border bg-background text-primary shadow-2xs'
                    : 'text-muted-foreground hover:text-foreground',
                )}
              >
                {lvl}%
              </button>
            );
          })}
        </div>
      </div>

      {/* 5 Palettes */}
      <div>
        <p className="mb-1.5 text-[0.6875rem] font-semibold uppercase tracking-wider text-muted-foreground">
          {t.appearance.paletteLabel}
        </p>
        {compact ? (
          <div className="flex flex-wrap items-center gap-2">
            {PALETTES.map((item) => {
              const active = palette === item.id;
              const swatch = resolvedMode === 'dark' ? item.accentDark : item.accentLight;
              return (
                <button
                  key={item.id}
                  type="button"
                  aria-label={item.name}
                  aria-pressed={active}
                  title={item.name}
                  onClick={(e) => setPalette(item.id, e.currentTarget)}
                  className={cn(
                    'inline-flex h-8 w-8 items-center justify-center rounded-md border transition-transform hover:scale-105 cursor-pointer',
                    active ? 'border-foreground ring-2 ring-ring/25' : 'border-border',
                  )}
                >
                  <span
                    className="h-4 w-4 rounded-sm"
                    style={{ backgroundColor: swatch }}
                    aria-hidden="true"
                  />
                </button>
              );
            })}
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-1.5">
            {PALETTES.map((item) => {
              const active = palette === item.id;
              const swatch = resolvedMode === 'dark' ? item.accentDark : item.accentLight;
              return (
                <button
                  key={item.id}
                  type="button"
                  aria-pressed={active}
                  onClick={(e) => setPalette(item.id, e.currentTarget)}
                  className={cn(
                    'grid h-11 w-full min-w-0 grid-cols-[auto_minmax(0,1fr)_16px] items-center gap-2.5 rounded-md border px-2.5 text-left transition-colors cursor-pointer',
                    active
                      ? 'border-primary/55 bg-primary/10 text-foreground'
                      : 'border-border bg-background hover:bg-muted/60',
                  )}
                >
                  <span
                    className="flex h-6 w-6 items-center justify-center rounded-[5px] border border-black/10 shrink-0"
                    style={{ backgroundColor: item.outerSwatch }}
                  >
                    <span className="h-2.5 w-2.5 rounded-[3px]" style={{ backgroundColor: swatch }} />
                  </span>
                  <span className="min-w-0 leading-tight">
                    <span className="block truncate text-xs font-semibold">{item.name}</span>
                    <span className="block truncate text-[0.75rem] text-muted-foreground">
                      {locale === 'en' ? item.taglineEn : item.taglineVi}
                    </span>
                  </span>
                  {active && <MotionIcon icon={Check} effect="pop" className="text-sm text-primary" />}
                </button>
              );
            })}
          </div>
        )}
      </div>

      {/* VI / EN toggle */}
      <div className="flex items-center justify-between pt-2 border-t border-border">
        <span className="inline-flex items-center gap-1.5 text-[0.75rem] font-medium text-muted-foreground">
          <MotionIcon icon={Languages} effect="tilt" className="text-sm" />
          {t.appearance.languageLabel}
        </span>
        <div className="grid grid-cols-2 gap-1 rounded-md border border-border bg-muted/60 p-0.5">
          {(['vi', 'en'] as const).map((lang) => {
            const active = locale === lang;
            return (
              <button
                key={lang}
                type="button"
                aria-pressed={active}
                onClick={() => setLocale(lang)}
                className={cn(
                  'h-7 px-2.5 rounded-[5px] text-[0.75rem] font-bold uppercase cursor-pointer transition-colors',
                  active
                    ? 'border border-border bg-background text-primary'
                    : 'text-muted-foreground hover:text-foreground',
                )}
              >
                {lang}
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}
