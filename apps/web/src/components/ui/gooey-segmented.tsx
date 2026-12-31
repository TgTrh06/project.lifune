'use client';

import React from 'react';
import { cn } from '@/lib/utils';

export interface SegmentedOption<T extends string | number> {
  id: T;
  label: React.ReactNode;
  ariaLabel?: string;
}

/**
 * Crisp zero-stutter segmented pill control (pure CSS transitions, zero layoutId thrash).
 */
export function GooeySegmented<T extends string | number>({
  options,
  value,
  onChange,
  ariaLabel,
  className,
  size = 'md',
}: {
  options: readonly SegmentedOption<T>[];
  value: T;
  onChange: (value: T, el: HTMLButtonElement) => void;
  ariaLabel?: string;
  className?: string;
  size?: 'sm' | 'md';
}) {
  return (
    <div
      role="group"
      aria-label={ariaLabel}
      className={cn(
        'relative inline-flex items-center rounded-full border border-border bg-muted/85 p-1 gap-0.5',
        className,
      )}
    >
      {options.map((opt) => {
        const active = opt.id === value;
        return (
          <button
            key={String(opt.id)}
            type="button"
            aria-label={opt.ariaLabel}
            aria-pressed={active}
            onClick={(e) => onChange(opt.id, e.currentTarget)}
            className={cn(
              'inline-flex flex-1 items-center justify-center rounded-full font-semibold whitespace-nowrap transition-all duration-150 ease-out active:scale-95 cursor-pointer',
              size === 'sm' ? 'h-7 px-2.5 text-[0.6875rem]' : 'h-8 px-3 text-xs',
              active
                ? 'bg-background text-primary shadow-xs ring-1 ring-border'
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
