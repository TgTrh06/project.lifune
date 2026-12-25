'use client';

import React, { useEffect, useState } from 'react';
import { createPortal } from 'react-dom';
import Link from 'next/link';
import { AnimatePresence, motion } from 'motion/react';
import { X, ArrowRight, ShieldCheck } from 'lucide-react';
import { PixelCornerTicks } from '@/components/botanical/pine-grass-accents';
import { MartenMascot } from '@/components/marten/marten-mascot';
import { MotionIcon } from '@/components/ui/motion-icon';
import { useI18n } from '@/providers/i18n-provider';
import { getSpaceDisplayName, useWorkspace } from '@/providers/workspace-provider';

export function QuickAiDrawer({
  open,
  onClose,
}: {
  open: boolean;
  onClose: () => void;
}) {
  const { locale, t } = useI18n();
  const { activeSpace, workspaceType } = useWorkspace();
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  useEffect(() => {
    if (!open) return;
    const onEsc = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onEsc);
    return () => window.removeEventListener('keydown', onEsc);
  }, [open, onClose]);

  if (!mounted) return null;

  return createPortal(
    <AnimatePresence>
      {open && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.16 }}
          className="fixed inset-0 z-[85] flex items-end lg:items-stretch lg:justify-end bg-black/40 backdrop-blur-[2px]"
          onClick={onClose}
          role="dialog"
          aria-modal="true"
          aria-label={t.aiDrawer.title}
        >
          <motion.div
            initial={{ y: 24, opacity: 0.9 }}
            animate={{ y: 0, opacity: 1 }}
            exit={{ y: 20, opacity: 0 }}
            transition={{ type: 'spring', stiffness: 420, damping: 32 }}
            className="relative flex w-full max-h-[82dvh] lg:max-h-none lg:h-full lg:w-[23.75rem] flex-col rounded-t-xl lg:rounded-t-none lg:rounded-l-xl border border-border bg-popover text-popover-foreground shadow-2xl pb-[env(safe-area-inset-bottom)]"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="botanical-mist flex items-center justify-between border-b border-border px-4 py-2.5 rounded-t-xl lg:rounded-tr-none">
              <div className="flex items-center gap-2">
                <MartenMascot size="sm" pose="thinking" label="Marten" />
                <div>
                  <div className="text-sm font-semibold leading-tight">{t.aiDrawer.title}</div>
                  <div className="text-[0.75rem] text-muted-foreground">{t.aiDrawer.subtitle}</div>
                </div>
              </div>
              <button
                type="button"
                onClick={onClose}
                className="inline-flex h-8 w-8 items-center justify-center rounded-md text-muted-foreground hover:bg-muted/70 hover:text-foreground cursor-pointer"
                aria-label="Close"
              >
                <MotionIcon icon={X} effect="spin" className="text-sm" />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto p-4 space-y-4">
              <div className="relative rounded-lg border border-primary/30 bg-primary/5 p-3.5 space-y-2">
                <PixelCornerTicks />
                <div className="flex items-center justify-between gap-2">
                  <span className="inline-flex items-center gap-1 rounded-md border border-primary/35 bg-background px-2 py-0.5 text-[0.6875rem] font-semibold text-primary">
                    <MotionIcon icon={ShieldCheck} effect="pop" className="text-xs" />
                    {t.aiDrawer.badge}
                  </span>
                  <span className="text-[0.75rem] font-mono text-muted-foreground truncate">
                    {getSpaceDisplayName(activeSpace, locale)} · {workspaceType}
                  </span>
                </div>
                <p className="text-xs leading-relaxed text-muted-foreground">{t.aiDrawer.desc}</p>
              </div>

              <div className="space-y-2">
                <div className="text-[0.6875rem] font-semibold uppercase tracking-wider text-muted-foreground">
                  {t.aiDrawer.samplesLabel}
                </div>
                {t.aiDrawer.samples.map((sample) => (
                  <div
                    key={sample}
                    className="rounded-lg border border-border bg-card px-3 py-2.5 text-xs text-foreground"
                  >
                    “{sample}”
                  </div>
                ))}
              </div>
            </div>

            <div className="border-t border-border p-3">
              <Link
                href="/ai"
                onClick={onClose}
                className="inline-flex h-10 w-full items-center justify-center gap-2 rounded-md bg-primary text-xs font-semibold text-primary-foreground transition-colors hover:bg-primary-hover"
              >
                <span>{t.aiDrawer.openFull}</span>
                <MotionIcon icon={ArrowRight} effect="nudge-right" className="text-sm" />
              </Link>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>,
    document.body,
  );
}
