'use client';

import React from 'react';
import type { SkyMood } from '@lifune/shared';
import { cn } from '@/lib/utils';

export const SKY_ORDER: readonly SkyMood[] = ['dawn', 'day', 'sunset', 'night'];

export const SKY_META: Record<
  SkyMood,
  { labelVi: string; labelEn: string; hours: string; noteVi: string; noteEn: string }
> = {
  dawn: {
    labelVi: 'Bình minh',
    labelEn: 'Dawn',
    hours: '05:00 – 09:00',
    noteVi: 'Sớm mai hồng nhạt, khởi động nhẹ nhàng',
    noteEn: 'Soft rose morning, gentle start',
  },
  day: {
    labelVi: 'Ban ngày',
    labelEn: 'Daylight',
    hours: '09:00 – 16:00',
    noteVi: 'Trời xanh mây trắng, tập trung tỉnh táo',
    noteEn: 'Clear sky clouds, calm focus',
  },
  sunset: {
    labelVi: 'Hoàng hôn',
    labelEn: 'Sunset',
    hours: '16:00 – 19:00',
    noteVi: 'Chiều đào tím êm, khép lại công việc',
    noteEn: 'Peach-lavender dusk, wind down gently',
  },
  night: {
    labelVi: 'Đêm sao',
    labelEn: 'Starry night',
    hours: '19:00 – 05:00',
    noteVi: 'Đêm tím dịu mắt, giữ nhịp nghỉ ngơi',
    noteEn: 'Soft starry sky, restful rhythm',
  },
};

export function LifuneMark({ className }: { className?: string }) {
  return (
    <span
      className={cn(
        'inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-primary text-primary-foreground shadow-sm',
        className,
      )}
      aria-hidden="true"
    >
      <svg viewBox="0 0 28 28" className="h-5 w-5" fill="none">
        <path
          d="M5 17.5 C8 12, 11.5 12, 14 16 C16.5 20, 20 19.5, 23 11.5"
          stroke="currentColor"
          strokeWidth="2.8"
          strokeLinecap="round"
        />
        <circle cx="22.5" cy="9" r="2.2" fill="#fde68a" />
      </svg>
    </span>
  );
}

/**
 * Lightweight atmospheric SVG sky backdrop reacting to dawn / day / sunset / night.
 */
export function DreamySkyBackdrop({
  sky,
  className,
}: {
  sky: SkyMood;
  className?: string;
}) {
  return (
    <svg
      viewBox="0 0 600 180"
      preserveAspectRatio="xMidYMid slice"
      aria-hidden="true"
      className={cn('pointer-events-none absolute inset-0 h-full w-full', className)}
    >
      {/* Stars in sunset & night */}
      {(sky === 'night' || sky === 'sunset') && (
        <g fill={sky === 'night' ? '#fef9c3' : '#fff7ed'}>
          <circle className="sky-twinkle" cx="84" cy="36" r="2.4" />
          <circle className="sky-twinkle" cx="176" cy="24" r="1.8" style={{ animationDelay: '0.6s' }} />
          <circle className="sky-twinkle" cx="290" cy="34" r="2.2" style={{ animationDelay: '1.1s' }} />
          <circle className="sky-twinkle" cx="412" cy="28" r="1.7" style={{ animationDelay: '0.3s' }} />
          <circle className="sky-twinkle" cx="534" cy="48" r="2.5" style={{ animationDelay: '1.5s' }} />
          {sky === 'night' && (
            <>
              <circle className="sky-twinkle" cx="128" cy="72" r="1.5" style={{ animationDelay: '0.9s' }} />
              <circle className="sky-twinkle" cx="352" cy="64" r="1.6" style={{ animationDelay: '1.8s' }} />
              <circle className="sky-twinkle" cx="478" cy="78" r="1.9" style={{ animationDelay: '0.4s' }} />
            </>
          )}
        </g>
      )}

      {/* Celestial disc: sun / rising sun / setting sun / crescent moon */}
      {sky === 'night' ? (
        <g transform="translate(500, 56)">
          <circle cx="0" cy="0" r="24" fill="#fef08a" opacity="0.22" />
          <path
            d="M6 -18 A18 18 0 1 0 18 10 A14 14 0 1 1 6 -18 Z"
            fill="#fef3c7"
          />
        </g>
      ) : sky === 'dawn' ? (
        <g transform="translate(480, 122)">
          <circle cx="0" cy="0" r="46" fill="#fed7aa" opacity="0.45" />
          <circle cx="0" cy="0" r="28" fill="#fdba74" />
        </g>
      ) : sky === 'sunset' ? (
        <g transform="translate(486, 118)">
          <circle cx="0" cy="0" r="50" fill="#fbcfe8" opacity="0.38" />
          <circle cx="0" cy="0" r="28" fill="#fb923c" />
        </g>
      ) : (
        <g transform="translate(500, 54)">
          <circle cx="0" cy="0" r="38" fill="#fef3c7" opacity="0.65" />
          <circle cx="0" cy="0" r="22" fill="#fcd34d" />
        </g>
      )}

      {/* Soft dreamy clouds */}
      <g className="sky-cloud" opacity={sky === 'night' ? 0.16 : 0.72}>
        <path
          d="M52 132 C52 120, 66 112, 78 116 C84 102, 108 102, 116 116 C128 114, 138 122, 138 132 Z"
          fill={sky === 'sunset' ? '#ffe4e6' : sky === 'dawn' ? '#fff1f2' : '#ffffff'}
        />
      </g>
      <g className="sky-cloud" style={{ animationDelay: '-4s' }} opacity={sky === 'night' ? 0.12 : 0.6}>
        <path
          d="M272 114 C272 104, 284 98, 294 101 C300 88, 322 88, 329 101 C339 99, 348 106, 348 114 Z"
          fill={sky === 'sunset' ? '#fce7f3' : '#ffffff'}
        />
      </g>
    </svg>
  );
}
