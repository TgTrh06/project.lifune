'use client';

import React, { useId } from 'react';
import { motion, useReducedMotion } from 'motion/react';
import { BOUNCY_SPRING, SQUISH_TAP } from '@/components/ui/motion-tokens';
import { RollingNumber } from '@/components/ui/rolling-number';
import { SquishyPill } from '@/components/ui/squishy-pill';
import { cn } from '@/lib/utils';

export interface GooeyFilterOption {
  id: string;
  label: string;
  badge?: string;
}

/**
 * 2-Layer Real SVG Gooey Metaball Filter Bar (inspired by liquid filter pills).
 * - Background layer applies an SVG gooey blur+alpha threshold filter so active chips
 *   physically fuse into the primary count capsule with a liquid metaball bridge on select,
 *   and stretch/snap apart on deselect.
 * - Foreground layer stays unfiltered so text, borders, and RollingNumber stay 100% razor-sharp.
 */
export function GooeyFilterBar({
  count,
  countLabel,
  options,
  selectedIds,
  onToggle,
  onClearAll,
  className,
}: {
  count: number;
  countLabel: string;
  options: readonly GooeyFilterOption[];
  selectedIds: readonly string[];
  onToggle: (id: string) => void;
  onClearAll?: () => void;
  className?: string;
}) {
  const uid = useId().replace(/:/g, '');
  const filterId = `lifune-goo-${uid}`;
  const reduced = useReducedMotion();

  const selectedSet = new Set(selectedIds);
  const activeOptions = options.filter((o) => selectedSet.has(o.id));
  const inactiveOptions = options.filter((o) => !selectedSet.has(o.id));

  return (
    <div className={cn('relative', className)}>
      {/* Real SVG Gooey Metaball Filter (background shapes only) */}
      {!reduced && (
        <svg className="pointer-events-none absolute h-0 w-0 overflow-hidden" aria-hidden="true">
          <defs>
            <filter id={filterId}>
              <feGaussianBlur in="SourceGraphic" stdDeviation="6.5" result="blur" />
              <feColorMatrix
                in="blur"
                mode="matrix"
                values="1 0 0 0 0  0 1 0 0 0  0 0 1 0 0  0 0 0 19 -8.5"
                result="goo"
              />
              <feComposite in="SourceGraphic" in2="goo" operator="atop" />
            </filter>
          </defs>
        </svg>
      )}

      {/* CSS Grid 1x1 Overlay guarantees pixel-exact alignment between gooey layer & crisp text */}
      <div className="grid">
        {/* LAYER 1: Filtered Liquid Background (count capsule + active chips ONLY) */}
        <div
          aria-hidden="true"
          style={reduced ? undefined : { filter: `url(#${filterId})` }}
          className="col-start-1 row-start-1 pointer-events-none flex flex-wrap items-center gap-y-2 py-1"
        >
          {/* Count capsule blob */}
          <motion.div
            layout
            transition={BOUNCY_SPRING}
            className="inline-flex h-9 items-center gap-1.5 rounded-full bg-primary px-3.5 text-xs font-bold text-transparent select-none"
          >
            <span className="font-mono">{count}</span>
            <span>{countLabel}</span>
          </motion.div>

          {/* Active fused chip blobs (slight negative margin bridges the gooey waist!) */}
          {activeOptions.map((opt) => (
            <motion.div
              key={opt.id}
              layoutId={`goo-blob-${uid}-${opt.id}`}
              layout
              transition={BOUNCY_SPRING}
              className="-ml-1.5 inline-flex h-9 items-center gap-1 rounded-full bg-primary pl-3.5 pr-3.5 text-xs font-semibold text-transparent select-none"
            >
              <span>{opt.label}</span>
              {opt.badge && <span className="text-[0.6875rem]">{opt.badge}</span>}
            </motion.div>
          ))}

          {/* Invisible placeholders for inactive pills to keep identical wrapping geometry */}
          {inactiveOptions.map((opt) => (
            <motion.div
              key={opt.id}
              layoutId={`goo-blob-${uid}-${opt.id}`}
              layout
              transition={BOUNCY_SPRING}
              className="ml-2 inline-flex h-9 items-center gap-1 rounded-full bg-transparent px-3.5 text-xs font-semibold text-transparent select-none"
            >
              <span>{opt.label}</span>
              {opt.badge && <span className="text-[0.6875rem]">{opt.badge}</span>}
            </motion.div>
          ))}
        </div>

        {/* LAYER 2: Crisp Interactive Foreground (unfiltered, razor-sharp text & Squishy hover) */}
        <div className="col-start-1 row-start-1 relative z-10 flex flex-wrap items-center gap-y-2 py-1">
          {/* Interactive Count Pill (click clears active filters) */}
          <motion.button
            type="button"
            layout
            whileTap={selectedIds.length > 0 && onClearAll ? SQUISH_TAP : undefined}
            transition={BOUNCY_SPRING}
            onClick={selectedIds.length > 0 && onClearAll ? onClearAll : undefined}
            title={selectedIds.length > 0 && onClearAll ? 'Clear filters' : undefined}
            className={cn(
              'inline-flex h-9 items-center gap-1.5 rounded-full px-3.5 text-xs font-bold text-primary-foreground',
              reduced && 'bg-primary',
              selectedIds.length > 0 && onClearAll ? 'cursor-pointer' : 'cursor-default',
            )}
          >
            <RollingNumber
              value={count}
              className="font-mono font-bold"
              announceLabel={countLabel}
            />
            <span className="opacity-85 font-medium">{countLabel}</span>
          </motion.button>

          {/* Active Chips fused beside Count Pill */}
          {activeOptions.map((opt) => (
            <motion.button
              key={opt.id}
              type="button"
              layoutId={`goo-fg-${uid}-${opt.id}`}
              layout
              whileTap={SQUISH_TAP}
              transition={BOUNCY_SPRING}
              aria-pressed="true"
              onClick={() => onToggle(opt.id)}
              className={cn(
                'relative -ml-1.5 inline-flex h-9 items-center gap-1 rounded-full pl-3.5 pr-3.5 text-xs font-semibold text-primary-foreground cursor-pointer',
                reduced && 'bg-primary ml-1.5',
              )}
            >
              <span
                aria-hidden="true"
                className="pointer-events-none absolute left-0.5 top-2.5 bottom-2.5 w-px rounded-full bg-primary-foreground/30"
              />
              <span>{opt.label}</span>
              {opt.badge && <span className="text-[0.6875rem] opacity-80">{opt.badge}</span>}
            </motion.button>
          ))}

          {/* Inactive Outlined Squishy Pills */}
          {inactiveOptions.map((opt) => (
            <motion.div
              key={opt.id}
              layoutId={`goo-fg-${uid}-${opt.id}`}
              layout
              transition={BOUNCY_SPRING}
              className="ml-2 inline-flex"
            >
              <SquishyPill strength={3.2}>
                <button
                  type="button"
                  aria-pressed="false"
                  onClick={() => onToggle(opt.id)}
                  className="inline-flex h-9 items-center gap-1 rounded-full border-[1.5px] border-border bg-card/95 px-3.5 text-xs font-semibold text-foreground transition-colors hover:border-primary/60 hover:text-primary cursor-pointer"
                >
                  <span>{opt.label}</span>
                  {opt.badge && (
                    <span className="text-[0.6875rem] font-mono text-muted-foreground">
                      {opt.badge}
                    </span>
                  )}
                </button>
              </SquishyPill>
            </motion.div>
          ))}
        </div>
      </div>
    </div>
  );
}
