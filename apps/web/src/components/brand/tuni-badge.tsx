import React from 'react';
import { cn } from '@/lib/utils';

/**
 * Stylized isometric Cozy Clay room mark for Lifune.
 */
export function LifuneRoomLogo({ className = 'h-5 w-5' }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 32 32"
      fill="none"
      className={cn('shrink-0', className)}
      aria-hidden="true"
    >
      {/* Left cutaway wall */}
      <path d="M5 10.5L16 4.5V19L5 25V10.5Z" fill="currentColor" fillOpacity="0.28" />
      {/* Right cutaway wall */}
      <path d="M16 4.5L27 10.5V25L16 19V4.5Z" fill="currentColor" fillOpacity="0.48" />
      {/* Warm floor slab */}
      <path d="M5 22L16 16L27 22L16 28L5 22Z" fill="currentColor" />
      {/* Top roof cornice accent */}
      <path d="M4.5 10.2L16 4L27.5 10.2L26 11.8L16 6.4L6 11.8L4.5 10.2Z" fill="currentColor" />
      {/* Tiny glowing window dot */}
      <rect x="19.2" y="10.2" width="4.2" height="3.8" rx="0.9" fill="#ffe5a8" />
    </svg>
  );
}

/**
 * Tuni — Mini Retro Robot / Arcade Buddy vector badge (pure CSS, zero JS motion overhead).
 */
export function TuniAvatarBadge({
  size = 'sm',
  className,
}: {
  size?: 'xs' | 'sm' | 'md';
  className?: string;
}) {
  const dim =
    size === 'xs'
      ? 'h-6 w-6'
      : size === 'md'
        ? 'h-12 w-12'
        : 'h-9 w-9';

  return (
    <span
      className={cn(
        'inline-flex shrink-0 items-center justify-center rounded-xl transition-transform duration-150 ease-out hover:scale-105 active:scale-95',
        dim,
        className,
      )}
      aria-hidden="true"
    >
      <svg viewBox="0 0 48 48" fill="none" className="h-full w-full">
        {/* Antenna */}
        <rect x="22" y="4" width="4" height="8" rx="2" fill="#5da7cc" />
        <circle cx="24" cy="4.8" r="3.4" fill="#f28c74" />
        {/* Side ear discs */}
        <rect x="4" y="19" width="5" height="10" rx="2.5" fill="#5da7cc" />
        <rect x="39" y="19" width="5" height="10" rx="2.5" fill="#5da7cc" />
        {/* Cream rounded TV-head */}
        <rect x="8" y="11" width="32" height="25" rx="9" fill="#f5efe6" stroke="#c9bfb0" strokeWidth="1.5" />
        {/* Glossy dark visor */}
        <rect x="12" y="16" width="24" height="15" rx="5.5" fill="#1e2736" />
        {/* Glowing cyan happy eyes */}
        <rect x="17" y="21" width="4.4" height="5.2" rx="2.2" fill="#63e6ff" />
        <rect x="26.6" y="21" width="4.4" height="5.2" rx="2.2" fill="#63e6ff" />
        {/* Rosy pixel smile */}
        <path
          d="M20.5 27.6C21.8 29.1 26.2 29.1 27.5 27.6"
          stroke="#f28c74"
          strokeWidth="1.8"
          strokeLinecap="round"
        />
        {/* Stubby body */}
        <rect x="15" y="36.5" width="18" height="8" rx="4" fill="#5da7cc" />
        <circle cx="24" cy="40.5" r="2" fill="#f28c74" />
      </svg>
    </span>
  );
}
