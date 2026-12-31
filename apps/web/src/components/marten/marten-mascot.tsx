'use client';

import React from 'react';
import { cn } from '@/lib/utils';

export type MartenPose = 'idle' | 'thinking' | 'celebrating' | 'sleepy' | 'waving';
export type MartenSize = 'xs' | 'sm' | 'md' | 'lg';

const SIZE_MAP: Record<MartenSize, string> = {
  xs: 'h-7 w-7',
  sm: 'h-10 w-10',
  md: 'h-14 w-14',
  lg: 'h-20 w-20',
};

/**
 * Vector SVG mascot for Marten — Lifune's clever little pine-marten AI companion,
 * drawn in the same rounded Duolingo-style stroke language as the user avatars.
 */
export function MartenMascot({
  size = 'sm',
  pose = 'idle',
  className,
}: {
  size?: MartenSize;
  pose?: MartenPose;
  className?: string;
}) {
  const isSleepy = pose === 'sleepy';
  const isCelebrating = pose === 'celebrating';
  const isThinking = pose === 'thinking';
  const isWaving = pose === 'waving';

  return (
    <svg
      viewBox="0 0 120 120"
      aria-label="Marten AI"
      role="img"
      className={cn(SIZE_MAP[size], 'shrink-0 select-none overflow-visible', className)}
    >
      {/* Fluffy curved tail behind body */}
      <path
        className="marten-tail"
        d="M84 82 C104 78, 112 58, 102 48 C96 42, 86 50, 82 64"
        fill="#6b4228"
        stroke="#3c2618"
        strokeWidth="3.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />

      {/* Rounded body */}
      <path
        d="M36 74 C36 60, 84 60, 84 74 L86 98 C86 107, 74 111, 60 111 C46 111, 34 107, 34 98 Z"
        fill="#8c5835"
        stroke="#3c2618"
        strokeWidth="3.5"
        strokeLinejoin="round"
      />

      {/* Warm cream throat & chest patch */}
      <path
        d="M46 72 C46 66, 74 66, 74 72 C76 86, 71 99, 60 101 C49 99, 44 86, 46 72 Z"
        fill="#f7e7c8"
      />

      {/* Tiny scarf ribbon in primary tint */}
      <path
        d="M38 72 Q60 80 82 72"
        fill="none"
        stroke="#2f7d5b"
        strokeWidth="7"
        strokeLinecap="round"
      />
      <path
        d="M72 74 L77 90"
        stroke="#2f7d5b"
        strokeWidth="6"
        strokeLinecap="round"
      />

      {/* Rounded ears */}
      <circle cx="38" cy="31" r="12" fill="#8c5835" stroke="#3c2618" strokeWidth="3.5" />
      <circle cx="38" cy="31" r="6" fill="#f3d2b3" />
      <circle cx="82" cy="31" r="12" fill="#8c5835" stroke="#3c2618" strokeWidth="3.5" />
      <circle cx="82" cy="31" r="6" fill="#f3d2b3" />

      {/* Head shape */}
      <ellipse
        cx="60"
        cy="48"
        rx="28"
        ry="24"
        fill="#9a633d"
        stroke="#3c2618"
        strokeWidth="3.5"
      />

      {/* Cream muzzle mask */}
      <ellipse cx="60" cy="56" rx="18" ry="12" fill="#f7e7c8" />

      {/* Soft blush cheeks */}
      <ellipse cx="42" cy="54" rx="5.5" ry="3.2" fill="#f5a3a8" opacity="0.7" />
      <ellipse cx="78" cy="54" rx="5.5" ry="3.2" fill="#f5a3a8" opacity="0.7" />

      {/* Expressive eyes */}
      <g className={isSleepy ? undefined : 'char-blink'}>
        {isSleepy ? (
          <>
            <path d="M44 47 Q49 51 54 47" fill="none" stroke="#3c2618" strokeWidth="3" strokeLinecap="round" />
            <path d="M66 47 Q71 51 76 47" fill="none" stroke="#3c2618" strokeWidth="3" strokeLinecap="round" />
          </>
        ) : isCelebrating ? (
          <>
            <path d="M44 48 Q49 41 54 48" fill="none" stroke="#3c2618" strokeWidth="3.2" strokeLinecap="round" />
            <path d="M66 48 Q71 41 76 48" fill="none" stroke="#3c2618" strokeWidth="3.2" strokeLinecap="round" />
          </>
        ) : (
          <>
            <circle cx="49" cy="46" r="4.6" fill="#2c1b10" />
            <circle cx="47.4" cy="44.3" r="1.7" fill="#ffffff" />
            <circle cx="71" cy="46" r="4.6" fill="#2c1b10" />
            <circle cx="69.4" cy="44.3" r="1.7" fill="#ffffff" />
          </>
        )}
      </g>

      {/* Nose & mouth */}
      <ellipse cx="60" cy="53" rx="4.2" ry="3" fill="#3c2618" />
      {isCelebrating ? (
        <path d="M54 58 Q60 66 66 58 Z" fill="#e06f7f" stroke="#3c2618" strokeWidth="2" strokeLinejoin="round" />
      ) : (
        <path d="M53 58 Q56.5 62 60 58 Q63.5 62 67 58" fill="none" stroke="#3c2618" strokeWidth="2.4" strokeLinecap="round" />
      )}

      {/* Paws */}
      {isWaving || isCelebrating ? (
        <>
          <path d="M36 78 C24 72, 22 58, 28 54" fill="none" stroke="#6b4228" strokeWidth="10" strokeLinecap="round" />
          <path d="M36 78 C24 72, 22 58, 28 54" fill="none" stroke="#3c2618" strokeWidth="2" strokeLinecap="round" />
          {isCelebrating && (
            <path d="M84 78 C96 72, 98 58, 92 54" fill="none" stroke="#6b4228" strokeWidth="10" strokeLinecap="round" />
          )}
        </>
      ) : null}

      {/* Floating spark/bubble cue for thinking / celebrating */}
      {isThinking && (
        <g className="sky-twinkle">
          <circle cx="94" cy="24" r="5" fill="#fffdf9" stroke="#3c2618" strokeWidth="2" />
          <circle cx="102" cy="14" r="7" fill="#fffdf9" stroke="#3c2618" strokeWidth="2" />
        </g>
      )}
      {isCelebrating && (
        <g className="sky-twinkle">
          <path d="M22 24 L24.5 30 L31 32 L24.5 34 L22 40 L19.5 34 L13 32 L19.5 30 Z" fill="#facc15" />
          <path d="M98 18 L100 22.5 L104.5 24.5 L100 26.5 L98 31 L96 26.5 L91.5 24.5 L96 22.5 Z" fill="#f9a8d4" />
        </g>
      )}
    </svg>
  );
}
