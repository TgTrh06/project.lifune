'use client';

import React, { useEffect, useState } from 'react';
import { createPortal } from 'react-dom';
import Link from 'next/link';
import { ArrowRight, MessageSquare, Sparkles, X } from 'lucide-react';
import { MartenMascot } from '@/components/marten/marten-mascot';
import { useI18n } from '@/providers/i18n-provider';
import { getSpaceDisplayName, useWorkspace } from '@/providers/workspace-provider';

export function QuickAiDrawer({ open, onClose }: { open: boolean; onClose: () => void }) {
  const { locale, t } = useI18n();
  const { activeSpace } = useWorkspace();
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  if (!mounted || !open) return null;

  return createPortal(
    <div
      className="fixed inset-0 z-[85] flex justify-end bg-black/35"
      role="dialog"
      aria-modal="true"
      aria-label={t.aiDrawer.title}
      onClick={onClose}
    >
      <div
        className="hud-enter flex h-full w-full max-w-[26rem] flex-col border-l border-border bg-card shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="sky-ribbon-header flex shrink-0 items-center justify-between border-b border-border px-5 py-3.5">
          <div className="flex items-center gap-2.5">
            <MartenMascot size="sm" pose="waving" />
            <div>
              <div className="text-sm font-semibold text-foreground">{t.aiDrawer.title}</div>
              <div className="text-[0.68rem] text-muted-foreground">{t.aiDrawer.subtitle}</div>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close"
            className="btn-soft inline-flex h-9 w-9 cursor-pointer items-center justify-center rounded-full border border-border bg-background text-muted-foreground hover:text-foreground"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="flex-1 space-y-4 overflow-y-auto px-5 py-4">
          <div className="inline-flex items-center gap-1.5 rounded-full border border-primary/25 bg-accent px-3 py-1 text-[0.7rem] font-medium text-primary">
            <Sparkles className="h-3.5 w-3.5" />
            <span>
              {t.aiDrawer.badge} · {getSpaceDisplayName(activeSpace, locale)}
            </span>
          </div>

          <p className="m-0 text-xs leading-relaxed text-muted-foreground">{t.aiDrawer.desc}</p>

          <div className="space-y-2">
            <div className="text-[0.68rem] font-semibold uppercase tracking-wider text-muted-foreground">
              {t.aiDrawer.samplesLabel}
            </div>
            {t.aiDrawer.samples.map((sample) => (
              <div
                key={sample}
                className="flex items-start gap-2 rounded-xl border border-border bg-background/70 px-3 py-2.5 text-xs text-foreground"
              >
                <MessageSquare className="mt-0.5 h-3.5 w-3.5 shrink-0 text-primary" />
                <span>{sample}</span>
              </div>
            ))}
          </div>
        </div>

        <div className="shrink-0 border-t border-border p-4">
          <Link
            href="/ai"
            onClick={onClose}
            className="btn-soft inline-flex h-10 w-full items-center justify-center gap-2 rounded-full bg-primary text-xs font-semibold text-primary-foreground hover:bg-primary-hover"
          >
            <span>{t.aiDrawer.openFull}</span>
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>
      </div>
    </div>,
    document.body,
  );
}
