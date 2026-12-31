'use client';

import React from 'react';
import { Check, Languages, Moon, Monitor, Sun, Volume2, VolumeX, ZoomIn, ZoomOut } from 'lucide-react';
import type { SkyPreference, ThemeMode } from '@lifune/shared';
import { PALETTES, useTheme, ZOOM_LEVELS } from '@/providers/theme-provider';
import { useI18n } from '@/providers/i18n-provider';
import { cn } from '@/lib/utils';

const SKY_OPTIONS: readonly { id: SkyPreference; vi: string; en: string }[] = [
  { id: 'auto', vi: 'Tự động', en: 'Auto' },
  { id: 'dawn', vi: 'Bình minh', en: 'Dawn' },
  { id: 'day', vi: 'Ngày', en: 'Day' },
  { id: 'sunset', vi: 'Hoàng hôn', en: 'Dusk' },
  { id: 'night', vi: 'Đêm', en: 'Night' },
];

export function AppearancePanel({ onSelectDone }: { onSelectDone?: () => void }) {
  const {
    mode,
    resolvedMode,
    palette,
    zoom,
    skyPreference,
    soundEnabled,
    setMode,
    setPalette,
    setZoom,
    zoomIn,
    zoomOut,
    setSkyPreference,
    toggleSound,
  } = useTheme();
  const { locale, setLocale, t } = useI18n();

  const modes: readonly { id: ThemeMode; label: string; icon: React.ComponentType<{ className?: string }> }[] = [
    { id: 'system', label: t.appearance.modes.system, icon: Monitor },
    { id: 'light', label: t.appearance.modes.light, icon: Sun },
    { id: 'dark', label: t.appearance.modes.dark, icon: Moon },
  ];

  return (
    <div className="grid gap-4">
      {/* Mode */}
      <div className="grid gap-1.5">
        <span className="text-[0.68rem] font-semibold uppercase tracking-wider text-muted-foreground">
          {t.appearance.modeLabel}
        </span>
        <div className="grid grid-cols-3 gap-1 rounded-full border border-border bg-muted/60 p-1">
          {modes.map((m) => {
            const Icon = m.icon;
            return (
              <button
                key={m.id}
                type="button"
                onClick={() => setMode(m.id)}
                className={cn(
                  'btn-soft inline-flex h-8 cursor-pointer items-center justify-center gap-1.5 rounded-full text-xs font-medium',
                  mode === m.id
                    ? 'bg-card text-foreground shadow-sm'
                    : 'text-muted-foreground hover:text-foreground',
                )}
              >
                <Icon className="h-3.5 w-3.5" />
                {m.label}
              </button>
            );
          })}
        </div>
      </div>

      {/* Sky Mood */}
      <div className="grid gap-1.5">
        <span className="text-[0.68rem] font-semibold uppercase tracking-wider text-muted-foreground">
          {t.appearance.skyLabel}
        </span>
        <div className="flex flex-wrap gap-1.5">
          {SKY_OPTIONS.map((s) => (
            <button
              key={s.id}
              type="button"
              onClick={() => setSkyPreference(s.id)}
              className={cn(
                'btn-soft h-7 cursor-pointer rounded-full border px-2.5 text-[0.68rem] font-medium',
                skyPreference === s.id
                  ? 'border-primary bg-primary text-primary-foreground'
                  : 'border-border bg-background text-muted-foreground hover:text-foreground',
              )}
            >
              {locale === 'en' ? s.en : s.vi}
            </button>
          ))}
        </div>
      </div>

      {/* Zoom */}
      <div className="grid gap-1.5">
        <div className="flex items-center justify-between text-[0.68rem] font-semibold uppercase tracking-wider text-muted-foreground">
          <span>{t.appearance.zoomLabel}</span>
          <span className="font-mono text-[0.62rem]">Ctrl ±/0</span>
        </div>
        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={zoomOut}
            disabled={zoom === 90}
            aria-label="Zoom out"
            className="btn-soft inline-flex h-8 w-8 cursor-pointer items-center justify-center rounded-full border border-border bg-background text-foreground disabled:opacity-40"
          >
            <ZoomOut className="h-3.5 w-3.5" />
          </button>
          <div className="grid flex-1 grid-cols-3 gap-1 rounded-full border border-border bg-muted/60 p-1">
            {ZOOM_LEVELS.map((z) => (
              <button
                key={z}
                type="button"
                onClick={() => setZoom(z)}
                className={cn(
                  'btn-soft h-6 cursor-pointer rounded-full text-[0.7rem] font-medium',
                  zoom === z
                    ? 'bg-card text-foreground shadow-sm'
                    : 'text-muted-foreground hover:text-foreground',
                )}
              >
                {z}%
              </button>
            ))}
          </div>
          <button
            type="button"
            onClick={zoomIn}
            disabled={zoom === 110}
            aria-label="Zoom in"
            className="btn-soft inline-flex h-8 w-8 cursor-pointer items-center justify-center rounded-full border border-border bg-background text-foreground disabled:opacity-40"
          >
            <ZoomIn className="h-3.5 w-3.5" />
          </button>
        </div>
      </div>

      {/* 5 Pastel Palettes */}
      <div className="grid gap-1.5">
        <span className="text-[0.68rem] font-semibold uppercase tracking-wider text-muted-foreground">
          {t.appearance.paletteLabel}
        </span>
        <div className="grid gap-1.5">
          {PALETTES.map((p) => {
            const active = p.id === palette;
            const swatch = resolvedMode === 'dark' ? p.accentDark : p.accentLight;
            return (
              <button
                key={p.id}
                type="button"
                onClick={() => {
                  setPalette(p.id);
                  onSelectDone?.();
                }}
                className={cn(
                  'btn-soft flex cursor-pointer items-center justify-between gap-2.5 rounded-xl border px-3 py-2 text-left',
                  active
                    ? 'border-primary bg-accent/70'
                    : 'border-border bg-background hover:border-primary/40',
                )}
              >
                <span className="flex min-w-0 items-center gap-2.5">
                  <span
                    className="flex h-6 w-6 shrink-0 items-center justify-center rounded-lg border border-black/10"
                    style={{ backgroundColor: p.outerSwatch }}
                  >
                    <span
                      className="h-3 w-3 rounded-sm"
                      style={{ backgroundColor: swatch }}
                    />
                  </span>
                  <span className="grid min-w-0">
                    <span className="truncate text-xs font-semibold text-foreground">{p.name}</span>
                    <span className="truncate text-[0.65rem] text-muted-foreground">
                      {locale === 'en' ? p.taglineEn : p.taglineVi}
                    </span>
                  </span>
                </span>
                {active && <Check className="h-4 w-4 shrink-0 text-primary" />}
              </button>
            );
          })}
        </div>
      </div>

      {/* Sound & Language */}
      <div className="grid gap-2 border-t border-border pt-3">
        <button
          type="button"
          onClick={toggleSound}
          className="btn-soft flex h-9 cursor-pointer items-center justify-between rounded-xl border border-border bg-background px-3 text-xs font-medium text-foreground hover:border-primary/40"
        >
          <span className="flex items-center gap-2">
            {soundEnabled ? (
              <Volume2 className="h-3.5 w-3.5 text-primary" />
            ) : (
              <VolumeX className="h-3.5 w-3.5 text-muted-foreground" />
            )}
            {t.appearance.soundLabel}
          </span>
          <span className={cn('text-[0.65rem] font-semibold', soundEnabled ? 'text-primary' : 'text-muted-foreground')}>
            {soundEnabled ? 'ON' : 'OFF'}
          </span>
        </button>

        <div className="flex items-center justify-between gap-2">
          <span className="flex items-center gap-1.5 text-xs font-medium text-muted-foreground">
            <Languages className="h-3.5 w-3.5" />
            {t.appearance.languageLabel}
          </span>
          <div className="grid grid-cols-2 gap-1 rounded-full border border-border bg-muted/60 p-0.5">
            {(['vi', 'en'] as const).map((lang) => (
              <button
                key={lang}
                type="button"
                onClick={() => setLocale(lang)}
                className={cn(
                  'btn-soft h-7 cursor-pointer rounded-full px-3 text-xs font-medium uppercase',
                  locale === lang
                    ? 'bg-card text-foreground shadow-sm'
                    : 'text-muted-foreground hover:text-foreground',
                )}
              >
                {lang}
              </button>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
