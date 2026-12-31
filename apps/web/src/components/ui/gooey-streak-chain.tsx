'use client';

import React, { useId, useState } from 'react';
import { motion, useReducedMotion } from 'motion/react';
import { BOUNCY_SPRING, SQUISH_TAP } from '@/components/ui/motion-tokens';
import { cn } from '@/lib/utils';

const DEFAULT_DAYS = ['T2', 'T3', 'T4', 'T5', 'T6', 'T7', 'CN'] as const;

/**
 * Interactive Habit Streak Chain with real SVG Gooey Metaball bridges.
 * Clicking any day toggles completion immediately; adjacent completed days
 * fuse seamlessly into one liquid capsule and snap apart when unticked.
 */
export function GooeyStreakChain({
  days = DEFAULT_DAYS,
  initialCompleted = [true, true, true, true, true, false, false],
  className,
}: {
  days?: readonly string[];
  initialCompleted?: readonly boolean[];
  className?: string;
}) {
  const uid = useId().replace(/:/g, '');
  const filterId = `lifune-streak-${uid}`;
  const reduced = useReducedMotion();
  const [completed, setCompleted] = useState<boolean[]>(() => [...initialCompleted]);

  const toggleDay = (idx: number, e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setCompleted((prev) => prev.map((v, i) => (i === idx ? !v : v)));
  };

  return (
    <div className={cn('relative', className)}>
      {!reduced && (
        <svg className="pointer-events-none absolute h-0 w-0 overflow-hidden" aria-hidden="true">
          <defs>
            <filter id={filterId}>
              <feGaussianBlur in="SourceGraphic" stdDeviation="4.5" result="blur" />
              <feColorMatrix
                in="blur"
                mode="matrix"
                values="1 0 0 0 0  0 1 0 0 0  0 0 1 0 0  0 0 0 18 -8"
                result="goo"
              />
              <feComposite in="SourceGraphic" in2="goo" operator="atop" />
            </filter>
          </defs>
        </svg>
      )}

      <div className="grid">
        {/* Gooey Liquid Background Layer isolated in its own GPU compositor layer */}
        <div
          aria-hidden="true"
          style={
            reduced
              ? undefined
              : {
                  filter: `url(#${filterId})`,
                  transform: 'translateZ(0)',
                  contain: 'layout style',
                }
          }
          className="col-start-1 row-start-1 pointer-events-none grid grid-cols-7 gap-1 py-0.5"
        >
          {days.map((day, idx) => {
            const on = completed[idx];
            const prevOn = idx > 0 && completed[idx - 1];
            const nextOn = idx < days.length - 1 && completed[idx + 1];
            return (
              <div key={day} className="relative flex items-center justify-center h-8">
                {on && (
                  <motion.span
                    initial={{ scale: 0.45, opacity: 0 }}
                    animate={{ scale: 1, opacity: 1 }}
                    transition={BOUNCY_SPRING}
                    className={cn(
                      'block h-7 w-full rounded-full bg-primary',
                      prevOn && '-ml-1.5',
                      nextOn && '-mr-1.5',
                    )}
                  />
                )}
              </div>
            );
          })}
        </div>

        {/* Crisp Interactive Foreground Layer */}
        <div className="col-start-1 row-start-1 relative z-10 grid grid-cols-7 gap-1 py-0.5">
          {days.map((day, idx) => {
            const on = completed[idx];
            return (
              <motion.button
                key={day}
                type="button"
                aria-pressed={on}
                aria-label={`${day}: ${on ? 'done' : 'pending'}`}
                whileTap={SQUISH_TAP}
                whileHover={reduced ? undefined : { scale: 1.08 }}
                transition={BOUNCY_SPRING}
                onClick={(e) => toggleDay(idx, e)}
                className={cn(
                  'flex h-8 w-full items-center justify-center rounded-full font-mono text-[0.6875rem] font-bold transition-colors cursor-pointer',
                  on
                    ? cn('text-primary-foreground', reduced && 'bg-primary')
                    : 'border border-border bg-muted/55 text-muted-foreground hover:border-primary/45 hover:text-foreground',
                )}
              >
                {day}
              </motion.button>
            );
          })}
        </div>
      </div>
    </div>
  );
}
