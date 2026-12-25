'use client';

import React, { useId } from 'react';
import { motion } from 'motion/react';
import { Check, Languages, ZoomIn, ZoomOut } from 'lucide-react';
import type { ThemeMode } from '@lifune/shared';
import { PALETTES, ZOOM_LEVELS, useTheme } from '@/providers/theme-provider';
import { useI18n } from '@/providers/i18n-provider';
import { MotionIcon } from '@/components/ui/motion-icon';
import { GooeySegmented } from '@/components/ui/gooey-segmented';
import { BOUNCY_SPRING, SQUISH_TAP } from '@/components/ui/motion-tokens';
import { cn } from '@/lib/utils';

export function AppearancePanel({ compact = false }: { compact?: boolean }) {
  const uid = useId();
  const { mode, resolvedMode, palette, zoom, setMode, setPalette, setZoom } = useTheme();
  const { locale, t, setLocale } = useI18n();

  const modeOptions = [
    { id: 'system' as ThemeMode, label: t.appearance.modes.system },
    { id: 'light' as ThemeMode, label: t.appearance.modes.light },
    { id: 'dark' as ThemeMode, label: t.appearance.modes.dark },
  ];

  const zoomOptions = ZOOM_LEVELS.map((lvl) => ({
    id: lvl,
    label: <span className="font-mono">{lvl}%</span>,
    ariaLabel: `${lvl}%`,
  }));

  const langOptions = [
    { id: 'vi' as const, label: 'VI' },
    { id: 'en' as const, label: 'EN' },
  ];

  return (
    <div className="grid grid-cols-1 gap-3.5 min-w-0">
      {/* 3-mode bouncy segmented switch */}
      <div>
        <p className="mb-1.5 text-[0.6875rem] font-semibold uppercase tracking-wider text-muted-foreground">
          {t.appearance.modeLabel}
        </p>
        <GooeySegmented
          options={modeOptions}
          value={mode}
          onChange={(val, el) => setMode(val, el)}
          layoutId={`mode-pill-${uid}`}
          ariaLabel={t.appearance.modeLabel}
          className="w-full"
        />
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
        <GooeySegmented
          options={zoomOptions}
          value={zoom}
          onChange={(val) => setZoom(val)}
          layoutId={`zoom-pill-${uid}`}
          ariaLabel={t.appearance.zoomLabel}
          className="w-full"
        />
      </div>

      {/* 5 Aquatic Palettes */}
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
                <motion.button
                  key={item.id}
                  type="button"
                  aria-label={item.name}
                  aria-pressed={active}
                  title={item.name}
                  whileHover={{ scale: 1.1 }}
                  whileTap={SQUISH_TAP}
                  transition={BOUNCY_SPRING}
                  onClick={(e) => setPalette(item.id, e.currentTarget)}
                  className={cn(
                    'inline-flex h-9 w-9 items-center justify-center rounded-full border cursor-pointer',
                    active ? 'border-foreground ring-2 ring-ring/30' : 'border-border',
                  )}
                >
                  <span
                    className="h-4.5 w-4.5 rounded-full"
                    style={{ backgroundColor: swatch }}
                    aria-hidden="true"
                  />
                </motion.button>
              );
            })}
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-1.5">
            {PALETTES.map((item) => {
              const active = palette === item.id;
              const swatch = resolvedMode === 'dark' ? item.accentDark : item.accentLight;
              return (
                <motion.button
                  key={item.id}
                  type="button"
                  aria-pressed={active}
                  whileHover={{ x: 2 }}
                  whileTap={SQUISH_TAP}
                  transition={BOUNCY_SPRING}
                  onClick={(e) => setPalette(item.id, e.currentTarget)}
                  className={cn(
                    'grid h-11 w-full min-w-0 grid-cols-[auto_minmax(0,1fr)_18px] items-center gap-2.5 rounded-xl border px-2.5 text-left transition-colors cursor-pointer',
                    active
                      ? 'border-primary/55 bg-primary/10 text-foreground'
                      : 'border-border bg-background hover:bg-muted/60',
                  )}
                >
                  <span
                    className="flex h-7 w-7 items-center justify-center rounded-full border border-black/10 shrink-0"
                    style={{ backgroundColor: item.outerSwatch }}
                  >
                    <span className="h-3 w-3 rounded-full" style={{ backgroundColor: swatch }} />
                  </span>
                  <span className="min-w-0 leading-tight">
                    <span className="block truncate text-xs font-semibold">{item.name}</span>
                    <span className="block truncate text-[0.75rem] text-muted-foreground">
                      {locale === 'en' ? item.taglineEn : item.taglineVi}
                    </span>
                  </span>
                  {active && <MotionIcon icon={Check} effect="pop" className="text-sm text-primary" />}
                </motion.button>
              );
            })}
          </div>
        )}
      </div>

      {/* VI / EN bouncy toggle */}
      <div className="flex items-center justify-between pt-2.5 border-t border-border">
        <span className="inline-flex items-center gap-1.5 text-[0.75rem] font-medium text-muted-foreground">
          <MotionIcon icon={Languages} effect="tilt" className="text-sm" />
          {t.appearance.languageLabel}
        </span>
        <GooeySegmented
          options={langOptions}
          value={locale}
          onChange={(val) => setLocale(val)}
          layoutId={`lang-pill-${uid}`}
          ariaLabel={t.appearance.languageLabel}
          size="sm"
        />
      </div>
    </div>
  );
}
