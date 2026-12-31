'use client';

import React from 'react';
import { RollingNumber } from '@/components/ui/rolling-number';
import { cn } from '@/lib/utils';

export interface GooeyFilterOption {
  id: string;
  label: string;
  badge?: string;
}

/**
 * Crisp zero-stutter filter pill bar (pure CSS transitions, zero SVG blur / layoutId reflow).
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
  const selectedSet = new Set(selectedIds);
  const activeOptions = options.filter((o) => selectedSet.has(o.id));
  const inactiveOptions = options.filter((o) => !selectedSet.has(o.id));

  return (
    <div className={cn('flex flex-wrap items-center gap-2 py-1', className)}>
      <div className="inline-flex flex-wrap items-center gap-1 rounded-full bg-primary p-0.5 text-primary-foreground">
        <button
          type="button"
          onClick={selectedIds.length > 0 && onClearAll ? onClearAll : undefined}
          title={selectedIds.length > 0 && onClearAll ? 'Clear filters' : undefined}
          className={cn(
            'inline-flex h-8 items-center gap-1.5 rounded-full px-3 text-xs font-bold transition-colors',
            selectedIds.length > 0 && onClearAll ? 'cursor-pointer hover:bg-white/10' : 'cursor-default',
          )}
        >
          <RollingNumber value={count} className="font-mono font-bold" announceLabel={countLabel} />
          <span className="opacity-85 font-medium">{countLabel}</span>
        </button>

        {activeOptions.map((opt) => (
          <button
            key={opt.id}
            type="button"
            aria-pressed="true"
            onClick={() => onToggle(opt.id)}
            className="inline-flex h-8 items-center gap-1 rounded-full bg-white/18 px-3 text-xs font-semibold text-primary-foreground transition-colors hover:bg-white/28 cursor-pointer"
          >
            <span>{opt.label}</span>
            {opt.badge && <span className="text-[0.6875rem] opacity-85">{opt.badge}</span>}
          </button>
        ))}
      </div>

      {inactiveOptions.map((opt) => (
        <button
          key={opt.id}
          type="button"
          aria-pressed="false"
          onClick={() => onToggle(opt.id)}
          className="inline-flex h-9 items-center gap-1 rounded-full border border-border bg-card px-3.5 text-xs font-semibold text-foreground transition-colors duration-150 hover:border-primary/60 hover:text-primary active:scale-95 cursor-pointer"
        >
          <span>{opt.label}</span>
          {opt.badge && (
            <span className="text-[0.6875rem] font-mono text-muted-foreground">{opt.badge}</span>
          )}
        </button>
      ))}
    </div>
  );
}
