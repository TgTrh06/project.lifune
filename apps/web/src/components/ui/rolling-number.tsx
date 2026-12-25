'use client';

import React, { useEffect, useRef } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import { BOUNCY_SPRING } from '@/components/ui/motion-tokens';
import { cn } from '@/lib/utils';

/**
 * Vertical bouncy slot-machine number counter (like "24 -> 17 -> 11").
 * Visual digits are aria-hidden; optional atomic live region announces full context.
 */
export function RollingNumber({
  value,
  prefix = '',
  suffix = '',
  format,
  className,
  announceLabel,
}: {
  value: number;
  prefix?: string;
  suffix?: string;
  format?: (val: number) => string;
  className?: string;
  announceLabel?: string;
}) {
  const reduced = useReducedMotion();
  const prevRef = useRef(value);
  const direction = value >= prevRef.current ? 1 : -1;

  useEffect(() => {
    prevRef.current = value;
  }, [value]);

  const formatted = format ? format(value) : String(value);
  const chars = formatted.split('');

  return (
    <span className={cn('inline-flex items-baseline tabular-nums', className)}>
      {announceLabel && (
        <span role="status" aria-atomic="true" className="sr-only">
          {prefix}
          {formatted}
          {suffix} {announceLabel}
        </span>
      )}
      <span aria-hidden={Boolean(announceLabel)} className="inline-flex items-baseline">
        {prefix && <span>{prefix}</span>}
        {chars.map((char, idx) => {
          const isDigit = /\d/.test(char);
          if (!isDigit || reduced) {
            return <span key={`${idx}-${char}`}>{char}</span>;
          }
          return (
            <span
              key={idx}
              className="relative inline-flex h-[1.15em] overflow-hidden align-baseline"
            >
              <AnimatePresence mode="popLayout" initial={false}>
                <motion.span
                  key={`${idx}-${char}`}
                  initial={{ y: direction > 0 ? '85%' : '-85%', opacity: 0, scale: 0.85 }}
                  animate={{ y: '0%', opacity: 1, scale: 1 }}
                  exit={{ y: direction > 0 ? '-85%' : '85%', opacity: 0, scale: 0.85 }}
                  transition={BOUNCY_SPRING}
                  className="inline-block leading-[1.15em]"
                >
                  {char}
                </motion.span>
              </AnimatePresence>
            </span>
          );
        })}
        {suffix && <span>{suffix}</span>}
      </span>
    </span>
  );
}
