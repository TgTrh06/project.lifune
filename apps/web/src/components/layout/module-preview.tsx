'use client';

import Link from 'next/link';
import { ArrowRight, Sparkles } from 'lucide-react';
import { WorkspaceHeader } from '@/components/layout/workspace-header';
import { PixelCornerTicks } from '@/components/botanical/pine-grass-accents';
import { ModuleIcon, MotionIcon } from '@/components/ui/motion-icon';
import { useI18n } from '@/providers/i18n-provider';

interface ModulePreviewProps {
  moduleKey: string;
  titleVi: string;
  titleEn: string;
  phase: string;
  descriptionVi: string;
  descriptionEn: string;
  highlightsVi: string[];
  highlightsEn: string[];
}

export function ModulePreviewPage({
  moduleKey,
  titleVi,
  titleEn,
  phase,
  descriptionVi,
  descriptionEn,
  highlightsVi,
  highlightsEn,
}: ModulePreviewProps) {
  const { locale, t } = useI18n();
  const isEn = locale === 'en';
  const highlights = isEn ? highlightsEn : highlightsVi;

  return (
    <div className="flex flex-1 flex-col">
      <WorkspaceHeader
        icon={<ModuleIcon moduleKey={moduleKey} className="text-base text-primary" />}
        title={isEn ? titleEn : titleVi}
        badge={
          <span className="inline-flex items-center gap-1 rounded-md border border-primary/30 bg-primary/10 px-2 py-0.5 font-mono text-[0.6875rem] font-semibold text-primary">
            <MotionIcon icon={Sparkles} effect="tilt" className="text-xs" />
            {phase}
          </span>
        }
      />

      <div className="flex-1 p-4 sm:p-6">
        <div className="relative max-w-2xl rounded-lg border border-border bg-card p-5 sm:p-6 space-y-5">
          <PixelCornerTicks />
          <div className="space-y-2">
            <div className="text-[0.6875rem] font-semibold uppercase tracking-wider text-muted-foreground">
              {t.preview.badge} · {phase}
            </div>
            <p className="text-sm leading-relaxed text-muted-foreground">
              {isEn ? descriptionEn : descriptionVi}
            </p>
          </div>

          <div className="grid sm:grid-cols-2 gap-2.5">
            {highlights.map((item) => (
              <div
                key={item}
                className="rounded-md border border-border bg-muted/40 px-3 py-2.5 text-xs font-medium text-foreground"
              >
                {item}
              </div>
            ))}
          </div>

          <div className="flex flex-wrap gap-2 pt-1">
            <Link
              href="/roadmap"
              className="inline-flex h-9 items-center gap-1.5 rounded-md bg-primary px-4 text-xs font-semibold text-primary-foreground hover:bg-primary-hover transition-colors"
            >
              <span>{t.preview.viewRoadmap}</span>
              <MotionIcon icon={ArrowRight} effect="nudge-right" className="text-sm" />
            </Link>
            <Link
              href="/api-docs"
              className="inline-flex h-9 items-center gap-1.5 rounded-md border border-border bg-background px-4 text-xs font-semibold text-foreground hover:bg-muted/70 transition-colors"
            >
              {t.preview.viewApi}
            </Link>
            <Link
              href="/dashboard"
              className="inline-flex h-9 items-center px-3 text-xs font-medium text-muted-foreground hover:text-foreground transition-colors"
            >
              {t.preview.backDashboard}
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
