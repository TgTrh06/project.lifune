'use client';

import React, { useRef, useState, type ReactNode } from 'react';
import { CloudSun, HelpCircle, Moon, Sun, Sunrise, Sunset } from 'lucide-react';
import type { SkyMood } from '@lifune/shared';
import { SKY_META } from '@/components/dreamy/sky-accents';
import { AnchoredPopover } from '@/components/ui/anchored-popover';
import { useTheme } from '@/providers/theme-provider';
import { useI18n } from '@/providers/i18n-provider';
import { cn } from '@/lib/utils';

export interface WorkspaceGuide {
  summary: string;
  steps: readonly string[];
  tip?: string;
}

const SKY_ICON: Record<SkyMood, React.ComponentType<{ className?: string }>> = {
  dawn: Sunrise,
  day: Sun,
  sunset: Sunset,
  night: Moon,
};

export function WorkspaceHeader({
  icon,
  title,
  badge,
  guide,
  actions,
  showSkyPill = true,
  className,
}: {
  icon?: ReactNode;
  title: string;
  badge?: ReactNode;
  guide?: WorkspaceGuide;
  actions?: ReactNode;
  showSkyPill?: boolean;
  className?: string;
}) {
  const { resolvedSky, cycleSkyPreview } = useTheme();
  const { locale } = useI18n();
  const [guideOpen, setGuideOpen] = useState(false);
  const btnRef = useRef<HTMLButtonElement>(null);

  const SkyIcon = SKY_ICON[resolvedSky] ?? CloudSun;
  const skyMeta = SKY_META[resolvedSky];

  return (
    <header
      className={cn(
        'sky-ribbon-header sticky top-0 z-20 flex min-h-[3.25rem] shrink-0 flex-wrap items-center justify-between gap-2.5 border-b border-border bg-background/95 px-4 py-2 sm:px-6 lg:rounded-t-2xl',
        className,
      )}
    >
      <div className="flex min-w-0 items-center gap-2">
        {icon && <span className="shrink-0 text-primary">{icon}</span>}
        <h1 className="m-0 truncate text-[0.9375rem] font-semibold tracking-tight text-foreground">
          {title}
        </h1>
        {badge}
        {guide && (
          <>
            <button
              ref={btnRef}
              type="button"
              onClick={() => setGuideOpen((v) => !v)}
              aria-label={`Guide: ${title}`}
              aria-expanded={guideOpen}
              className="btn-soft inline-flex h-7 w-7 cursor-pointer items-center justify-center rounded-full text-muted-foreground hover:bg-muted/70 hover:text-foreground"
            >
              <HelpCircle className="h-4 w-4" />
            </button>

            <AnchoredPopover
              open={guideOpen}
              anchorRef={btnRef}
              onClose={() => setGuideOpen(false)}
              preferredSide="bottom"
              align="start"
              className="w-[18.5rem] max-w-[calc(100vw-24px)]"
            >
              <div className="grid gap-2.5">
                <div className="grid gap-1">
                  <strong className="text-xs font-semibold">{title}</strong>
                  <p className="m-0 text-xs leading-relaxed text-muted-foreground">
                    {guide.summary}
                  </p>
                </div>
                <ol className="m-0 grid list-decimal gap-1 pl-4 text-xs leading-relaxed">
                  {guide.steps.map((step) => (
                    <li key={step}>{step}</li>
                  ))}
                </ol>
                {guide.tip && (
                  <p className="m-0 rounded-xl border border-border bg-muted/50 px-3 py-2 text-[0.75rem] leading-relaxed text-muted-foreground">
                    {guide.tip}
                  </p>
                )}
              </div>
            </AnchoredPopover>
          </>
        )}
      </div>

      <div className="flex flex-wrap items-center gap-2">
        {showSkyPill && (
          <button
            type="button"
            onClick={cycleSkyPreview}
            title={locale === 'en' ? 'Cycle sky mood preview' : 'Đổi khung giờ bầu trời'}
            className="btn-soft hidden cursor-pointer items-center gap-1.5 rounded-full border border-border/80 bg-card/85 px-2.5 py-1 text-[0.7rem] font-medium text-foreground hover:border-primary/40 sm:inline-flex"
          >
            <SkyIcon className="h-3.5 w-3.5 text-primary" />
            <span>{locale === 'en' ? skyMeta.labelEn : skyMeta.labelVi}</span>
          </button>
        )}
        {actions}
      </div>
    </header>
  );
}
