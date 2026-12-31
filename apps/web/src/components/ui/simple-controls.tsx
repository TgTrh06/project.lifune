'use client';

import React from 'react';
import { cn } from '@/lib/utils';

export interface SimpleSegmentOption<T extends string> {
  id: T;
  label: React.ReactNode;
}

/** Crisp pure-CSS segmented tab switcher (zero SVG filter overhead). */
export function SimpleSegmented<T extends string>({
  options,
  value,
  onChange,
  ariaLabel,
  size = 'md',
  className,
}: {
  options: readonly SimpleSegmentOption<T>[];
  value: T;
  onChange: (next: T) => void;
  layoutId?: string;
  ariaLabel?: string;
  size?: 'sm' | 'md';
  className?: string;
}) {
  return (
    <div
      role="tablist"
      aria-label={ariaLabel}
      className={cn(
        'inline-flex flex-wrap items-center gap-1 rounded-full border border-border bg-muted/65 p-1',
        className,
      )}
    >
      {options.map((opt) => {
        const active = opt.id === value;
        return (
          <button
            key={opt.id}
            type="button"
            role="tab"
            aria-selected={active}
            onClick={() => onChange(opt.id)}
            className={cn(
              'btn-soft inline-flex flex-1 cursor-pointer items-center justify-center gap-1.5 whitespace-nowrap rounded-full font-medium',
              size === 'sm' ? 'h-7 px-2.5 text-[0.7rem]' : 'h-8 px-3.5 text-xs',
              active
                ? 'bg-card text-foreground shadow-sm'
                : 'text-muted-foreground hover:text-foreground',
            )}
          >
            {opt.label}
          </button>
        );
      })}
    </div>
  );
}

/** Crisp pure-CSS multi-select filter pill bar with count badge. */
export function SimpleFilterBar({
  count,
  countLabel,
  options,
  selectedIds,
  onToggle,
  onClearAll,
}: {
  count: number;
  countLabel: string;
  options: readonly { id: string; label: string }[];
  selectedIds: readonly string[];
  onToggle: (id: string) => void;
  onClearAll?: () => void;
}) {
  return (
    <div className="flex flex-wrap items-center gap-1.5">
      <span className="inline-flex h-8 items-center gap-1 rounded-full border border-border bg-muted/70 px-3 text-xs font-semibold text-foreground">
        <span className="font-mono text-primary">{count}</span>
        <span className="text-[0.7rem] font-normal text-muted-foreground">{countLabel}</span>
      </span>

      {options.map((opt) => {
        const active = selectedIds.includes(opt.id);
        return (
          <button
            key={opt.id}
            type="button"
            aria-pressed={active}
            onClick={() => onToggle(opt.id)}
            className={cn(
              'btn-soft inline-flex h-8 cursor-pointer items-center rounded-full border px-3 text-xs font-medium',
              active
                ? 'border-primary bg-primary text-primary-foreground'
                : 'border-border bg-background text-muted-foreground hover:border-primary/40 hover:text-foreground',
            )}
          >
            {opt.label}
          </button>
        );
      })}

      {selectedIds.length > 0 && onClearAll && (
        <button
          type="button"
          onClick={onClearAll}
          className="btn-soft inline-flex h-8 cursor-pointer items-center rounded-full px-2.5 text-[0.7rem] font-medium text-muted-foreground hover:text-foreground"
        >
          × Reset
        </button>
      )}
    </div>
  );
}
