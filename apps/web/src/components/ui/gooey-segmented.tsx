'use client';

import React from 'react';
import { motion } from 'motion/react';
import { BOUNCY_SPRING, SQUISH_TAP } from '@/components/ui/motion-tokens';
import { cn } from '@/lib/utils';

export interface SegmentedOption<T extends string | number> {
  id: T;
  label: React.ReactNode;
  ariaLabel?: string;
}

/**
 * Rounded-full pill track with elastic layoutId active bubble.
 */
export function GooeySegmented<T extends string | number>({
  options,
  value,
  onChange,
  layoutId,
  ariaLabel,
  size = 'md',
  className,
}: {
  options: readonly SegmentedOption<T>[];
  value: T;
  onChange: (value: T, el: HTMLButtonElement) => void;
  layoutId: string;
  ariaLabel: string;
  size?: 'sm' | 'md';
  className?: string;
}) {
  return (
    <div
      role="group"
      aria-label={ariaLabel}
      className={cn(
        'relative inline-grid rounded-full border border-border bg-muted/70 p-1',
        className,
      )}
      style={{ gridTemplateColumns: `repeat(${options.length}, minmax(0, 1fr))` }}
    >
      {options.map((opt) => {
        const active = value === opt.id;
        return (
          <motion.button
            key={String(opt.id)}
            type="button"
            aria-pressed={active}
            aria-label={opt.ariaLabel}
            whileTap={SQUISH_TAP}
            transition={BOUNCY_SPRING}
            onClick={(e) => onChange(opt.id, e.currentTarget)}
            className={cn(
              'relative z-10 inline-flex items-center justify-center gap-1 rounded-full font-semibold transition-colors cursor-pointer whitespace-nowrap px-2.5',
              size === 'sm' ? 'h-7 text-[0.75rem]' : 'h-8 text-xs',
              active ? 'text-primary-foreground' : 'text-muted-foreground hover:text-foreground',
            )}
          >
            {active && (
              <motion.span
                layoutId={layoutId}
                transition={BOUNCY_SPRING}
                aria-hidden="true"
                className="absolute inset-0 -z-10 rounded-full bg-primary shadow-xs"
              />
            )}
            <span className="relative z-10 inline-flex items-center gap-1">{opt.label}</span>
          </motion.button>
        );
      })}
    </div>
  );
}
