'use client';

import React, { useRef, useState, type ReactNode } from 'react';
import { motion } from 'motion/react';
import { HelpCircle } from 'lucide-react';
import { HeaderRippleSprig } from '@/components/aquatic/aquatic-accents';
import { AnchoredPopover } from '@/components/ui/anchored-popover';
import { MotionIcon } from '@/components/ui/motion-icon';
import { BOUNCY_SPRING, SQUISH_TAP } from '@/components/ui/motion-tokens';
import { cn } from '@/lib/utils';

export interface WorkspaceGuide {
  summary: string;
  steps: readonly string[];
  tip?: string;
}

export function WorkspaceHeader({
  icon,
  title,
  badge,
  guide,
  actions,
  showSprig = false,
  className,
}: {
  icon?: ReactNode;
  title: string;
  badge?: ReactNode;
  guide?: WorkspaceGuide;
  actions?: ReactNode;
  showSprig?: boolean;
  className?: string;
}) {
  const [guideOpen, setGuideOpen] = useState(false);
  const btnRef = useRef<HTMLButtonElement>(null);

  return (
    <header
      className={cn(
        'aquatic-mist sticky top-0 z-20 flex min-h-[3.25rem] shrink-0 flex-wrap items-center justify-between gap-2.5 border-b border-border bg-background/90 px-4 py-2 backdrop-blur-md sm:px-6 lg:rounded-t-3xl',
        className,
      )}
    >
      <div className="flex min-w-0 items-center gap-2">
        {icon && <span className="shrink-0 text-primary">{icon}</span>}
        <h1 className="m-0 truncate text-[0.9375rem] font-semibold tracking-tight text-foreground">
          {title}
        </h1>
        {showSprig && <HeaderRippleSprig className="hidden sm:inline-flex" />}
        {badge}
        {guide && (
          <>
            <motion.button
              ref={btnRef}
              type="button"
              whileTap={SQUISH_TAP}
              transition={BOUNCY_SPRING}
              onClick={() => setGuideOpen((v) => !v)}
              aria-label={`Guide: ${title}`}
              aria-expanded={guideOpen}
              className="inline-flex h-7 w-7 items-center justify-center rounded-full text-muted-foreground transition-colors hover:bg-muted/70 hover:text-foreground cursor-pointer"
            >
              <MotionIcon icon={HelpCircle} effect="tilt" className="text-sm" />
            </motion.button>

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

      {actions && <div className="flex flex-wrap items-center gap-2">{actions}</div>}
    </header>
  );
}
