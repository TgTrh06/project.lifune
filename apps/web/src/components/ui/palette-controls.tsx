'use client';

import React from 'react';
import { Languages, ZoomIn, ZoomOut } from 'lucide-react';
import type { ThemeMode } from '@lifune/shared';
import { ZOOM_LEVELS, useTheme } from '@/providers/theme-provider';
import { useI18n } from '@/providers/i18n-provider';
import { MotionIcon } from '@/components/ui/motion-icon';
import { GooeySegmented } from '@/components/ui/gooey-segmented';

export function AppearancePanel() {
  const { mode, zoom, setMode, setZoom } = useTheme();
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
      {/* Day / Night / System */}
      <div>
        <p className="mb-1.5 text-[0.6875rem] font-semibold uppercase tracking-wider text-muted-foreground">
          {t.appearance.modeLabel}
        </p>
        <GooeySegmented
          options={modeOptions}
          value={mode}
          onChange={(val) => setMode(val)}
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
          ariaLabel={t.appearance.zoomLabel}
          className="w-full"
        />
      </div>

      {/* VI / EN toggle */}
      <div className="flex items-center justify-between pt-2.5 border-t border-border">
        <span className="inline-flex items-center gap-1.5 text-[0.75rem] font-medium text-muted-foreground">
          <MotionIcon icon={Languages} effect="tilt" className="text-sm" />
          {t.appearance.languageLabel}
        </span>
        <GooeySegmented
          options={langOptions}
          value={locale}
          onChange={(val) => setLocale(val)}
          ariaLabel={t.appearance.languageLabel}
          size="sm"
        />
      </div>
    </div>
  );
}
