'use client';

import React from 'react';
import { motion, useReducedMotion } from 'motion/react';
import { BOUNCY_SPRING } from '@/components/ui/motion-tokens';
import { cn } from '@/lib/utils';

/**
 * Lifune Aquatic Brand Mark — Soft water droplet with curved wave crest.
 */
export function RippleDropLogo({ className = 'h-5 w-5' }: { className?: string }) {
  const reduced = useReducedMotion();
  return (
    <motion.span
      whileHover={reduced ? undefined : { scale: 1.12, rotate: -6 }}
      whileTap={reduced ? undefined : { scale: 0.92 }}
      transition={BOUNCY_SPRING}
      className={cn('inline-flex shrink-0 items-center justify-center', className)}
      aria-hidden="true"
    >
      <svg viewBox="0 0 28 28" fill="none" className="h-full w-full">
        <path
          d="M14 2.8 C14 2.8 5.2 12.2 5.2 17.6 C5.2 22.5 9.1 26 14 26 C18.9 26 22.8 22.5 22.8 17.6 C22.8 12.2 14 2.8 14 2.8 Z"
          fill="currentColor"
        />
        <path
          d="M9.4 18.2 C11.1 16.5 13.1 16.5 14.5 17.8 C15.9 19.1 17.7 19 19.2 17.5"
          stroke="var(--primary-foreground)"
          strokeWidth="2.1"
          strokeLinecap="round"
        />
        <circle cx="11.2" cy="12.6" r="1.45" fill="var(--primary-foreground)" fillOpacity="0.82" />
      </svg>
    </motion.span>
  );
}

/**
 * Gentle swaying organic seaweed fronds + rising ambient water bubbles for Sidebar footer.
 */
export function SidebarSeaweedHorizon({ className }: { className?: string }) {
  return (
    <div className={cn('pointer-events-none select-none overflow-hidden', className)} aria-hidden="true">
      <svg
        viewBox="0 0 220 44"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className="h-9 w-full block"
        preserveAspectRatio="none"
      >
        {/* Soft seabed wave */}
        <path
          d="M0 44 L0 36 Q40 31 80 35 T160 34 T220 36 L220 44 Z"
          fill="var(--water-glow)"
        />
        {/* Left seaweed cluster */}
        <g className="seaweed-sway-a">
          <path
            d="M28 42 C24 32, 32 24, 26 13"
            stroke="var(--kelp-deep)"
            strokeWidth="3.6"
            strokeLinecap="round"
            opacity="0.7"
          />
          <path
            d="M36 42 C40 33, 35 26, 40 18"
            stroke="var(--kelp-mid)"
            strokeWidth="3"
            strokeLinecap="round"
            opacity="0.75"
          />
        </g>
        {/* Right seaweed cluster */}
        <g className="seaweed-sway-b">
          <path
            d="M174 42 C170 32, 178 22, 172 11"
            stroke="var(--kelp-mid)"
            strokeWidth="3.4"
            strokeLinecap="round"
            opacity="0.65"
          />
          <path
            d="M184 42 C188 33, 182 26, 187 19"
            stroke="var(--kelp-tip)"
            strokeWidth="2.8"
            strokeLinecap="round"
            opacity="0.75"
          />
        </g>
        {/* Rising translucent water bubbles */}
        <circle className="bubble-drift" cx="56" cy="28" r="2.6" fill="var(--water-light)" fillOpacity="0.6" />
        <circle
          className="bubble-drift"
          style={{ animationDelay: '1.4s' }}
          cx="148"
          cy="30"
          r="2.1"
          fill="var(--primary)"
          fillOpacity="0.4"
        />
        <circle
          className="bubble-drift"
          style={{ animationDelay: '2.6s' }}
          cx="112"
          cy="32"
          r="2.4"
          fill="var(--water-light)"
          fillOpacity="0.55"
        />
      </svg>
    </div>
  );
}

/**
 * Tiny curved kelp leaf & water droplet beside workspace header title.
 */
export function HeaderRippleSprig({ className }: { className?: string }) {
  return (
    <span className={cn('inline-flex items-center', className)} aria-hidden="true">
      <svg viewBox="0 0 28 18" fill="none" className="h-4 w-6">
        <path
          d="M4 14 C6 7, 13 5, 19 6 C17 12, 11 15, 4 14 Z"
          fill="var(--kelp-mid)"
          fillOpacity="0.55"
        />
        <circle cx="22.5" cy="6.5" r="2.5" fill="var(--water-light)" fillOpacity="0.75" />
      </svg>
    </span>
  );
}

/**
 * Floating bubble rhythm strip showing daily progress as soft aquatic droplets.
 */
export function AquaticGreetingStrip({
  progress = 0.65,
  className,
}: {
  progress?: number;
  className?: string;
}) {
  const total = 7;
  const filled = Math.max(1, Math.min(total, Math.round(progress * total)));
  const heights = [10, 14, 18, 15, 20, 14, 11];

  return (
    <div
      className={cn('flex items-end gap-1.5 select-none', className)}
      aria-hidden="true"
    >
      {heights.map((h, i) => {
        const active = i < filled;
        return (
          <span
            key={i}
            style={{ height: `${h * 0.14}rem`, width: '0.65rem' }}
            className={cn(
              'rounded-full transition-colors',
              active
                ? 'bg-gradient-to-t from-primary to-[var(--water-light)] shadow-xs'
                : 'border border-border bg-muted/60',
            )}
          />
        );
      })}
    </div>
  );
}

/**
 * Soft riverbed pebbles & kelp leaves nestled beneath Otti on the /ai sanctuary card.
 */
export function OttiLagoonCluster({ className }: { className?: string }) {
  return (
    <div className={cn('pointer-events-none select-none', className)} aria-hidden="true">
      <svg viewBox="0 0 120 26" fill="none" className="h-6 w-28">
        <ellipse cx="60" cy="18" rx="46" ry="6" fill="var(--water-glow)" />
        <ellipse cx="32" cy="19" rx="11" ry="4.5" fill="var(--kelp-mid)" fillOpacity="0.32" />
        <ellipse cx="86" cy="19.5" rx="9" ry="4" fill="var(--water-mid)" fillOpacity="0.28" />
        <path
          d="M20 20 C18 13, 23 9, 21 4"
          stroke="var(--kelp-mid)"
          strokeWidth="2.6"
          strokeLinecap="round"
          opacity="0.65"
        />
        <path
          d="M98 20 C101 13, 96 9, 99 4"
          stroke="var(--water-light)"
          strokeWidth="2.4"
          strokeLinecap="round"
          opacity="0.7"
        />
      </svg>
    </div>
  );
}
