'use client';

import React from 'react';
import type { FocusVenue } from '@lifune/shared';
import { cn } from '@/lib/utils';

export const FOCUS_VENUE_META: Record<
  FocusVenue,
  { labelVi: string; labelEn: string; descVi: string; descEn: string; accent: string }
> = {
  'coffee-shop': {
    labelVi: 'Quán Cà Phê Mưa',
    labelEn: 'Rainy Café',
    descVi: 'Mưa rơi ngoài kính, ly latte ấm & tiếng quán dịu',
    descEn: 'Rain on glass, steaming latte & gentle café murmur',
    accent: '#d97706',
  },
  'sunset-library': {
    labelVi: 'Thư Viện Hoàng Hôn',
    labelEn: 'Sunset Library',
    descVi: 'Nắng đào qua vòm kính, đèn bàn vàng & yên tĩnh',
    descEn: 'Warm amber desk lamp, sunset arch & floating dust',
    accent: '#e11d48',
  },
  'starry-window': {
    labelVi: 'Phòng Đêm Sao',
    labelEn: 'Starry Window',
    descVi: 'Bầu trời đêm sao băng, đèn dây ấm & brown noise',
    descEn: 'Crescent moon, shooting stars & cozy string lights',
    accent: '#6366f1',
  },
  'pine-cabin': {
    labelVi: 'Rừng Thông Sớm Mai',
    labelEn: 'Pine Cabin',
    descVi: 'Sương sớm trôi nhẹ, rặng thông đung đưa & gió êm',
    descEn: 'Morning mist, swaying pine forest & gentle breeze',
    accent: '#059669',
  },
};

const RAIN_DROPS = Array.from({ length: 24 }, (_, i) => ({
  x: 110 + ((i * 53) % 780),
  y: (i * 29) % 240,
  delay: `${(i % 8) * 0.19}s`,
  duration: `${1.15 + (i % 4) * 0.18}s`,
}));

const MOTES = Array.from({ length: 14 }, (_, i) => ({
  cx: 120 + ((i * 67) % 760),
  cy: 110 + ((i * 43) % 300),
  r: 2 + (i % 3),
  delay: `${(i % 7) * 0.7}s`,
}));

/**
 * Pure 60fps SVG + CSS animated backgrounds for all 4 Lifune Focus Venues.
 * Adapts smoothly from compact card previews to 100% fullscreen immersive rooms.
 */
export function FocusVenueScene({
  venue,
  className,
}: {
  venue: FocusVenue;
  className?: string;
}) {
  if (venue === 'coffee-shop') {
    return (
      <svg
        viewBox="0 0 1000 560"
        preserveAspectRatio="xMidYMid slice"
        aria-hidden="true"
        className={cn('pointer-events-none select-none', className)}
      >
        <defs>
          <linearGradient id="cafeWall" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#3c2a21" />
            <stop offset="100%" stopColor="#261913" />
          </linearGradient>
          <linearGradient id="cafeSky" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#2d3c52" />
            <stop offset="55%" stopColor="#4c6480" />
            <stop offset="100%" stopColor="#8ba2b5" />
          </linearGradient>
          <radialGradient id="cafeLampGlow" cx="50%" cy="20%" r="58%">
            <stop offset="0%" stopColor="#fcd34d" stopOpacity="0.42" />
            <stop offset="100%" stopColor="#fcd34d" stopOpacity="0" />
          </radialGradient>
        </defs>

        <rect width="1000" height="560" fill="url(#cafeWall)" />

        {/* Panoramic rainy window */}
        <rect x="90" y="70" width="820" height="310" rx="22" fill="url(#cafeSky)" stroke="#5c4033" strokeWidth="14" />

        {/* Soft city bokeh lights outside */}
        <circle cx="220" cy="300" r="24" fill="#fde68a" opacity="0.28" />
        <circle cx="330" cy="285" r="18" fill="#fdba74" opacity="0.24" />
        <circle cx="620" cy="296" r="28" fill="#fde68a" opacity="0.22" />
        <circle cx="770" cy="278" r="20" fill="#f9a8d4" opacity="0.2" />
        <circle cx="480" cy="312" r="22" fill="#93c5fd" opacity="0.22" />

        {/* Falling rain streaks */}
        <g stroke="#e0f2fe" strokeWidth="1.8" strokeLinecap="round">
          {RAIN_DROPS.map((d, i) => (
            <line
              key={i}
              x1={d.x}
              y1={d.y}
              x2={d.x - 10}
              y2={d.y + 30}
              className="venue-rain"
              style={{ animationDelay: d.delay, animationDuration: d.duration }}
            />
          ))}
        </g>

        {/* Window mullions */}
        <rect x="355" y="70" width="12" height="310" fill="#5c4033" />
        <rect x="633" y="70" width="12" height="310" fill="#5c4033" />

        {/* Warm pendant lamps */}
        <circle cx="290" cy="180" r="180" fill="url(#cafeLampGlow)" />
        <circle cx="710" cy="180" r="180" fill="url(#cafeLampGlow)" />
        {[290, 710].map((lx) => (
          <g key={lx}>
            <line x1={lx} y1="0" x2={lx} y2="112" stroke="#1c120d" strokeWidth="4" />
            <path d={`M${lx - 42} 122 C${lx - 34} 96, ${lx + 34} 96, ${lx + 42} 122 Z`} fill="#b45309" stroke="#1c120d" strokeWidth="3" />
            <ellipse cx={lx} cy="123" rx="22" ry="6" fill="#fef08a" />
          </g>
        ))}

        {/* Wooden coffee counter */}
        <rect x="0" y="380" width="1000" height="180" fill="#6b442a" />
        <rect x="0" y="380" width="1000" height="18" fill="#8f5c3a" />

        {/* Steaming ceramic latte cup */}
        <g transform="translate(170, 344)">
          <rect x="0" y="16" width="44" height="32" rx="10" fill="#fff7ed" stroke="#3c2a21" strokeWidth="2.5" />
          <path d="M44 22 C56 22, 56 38, 44 38" fill="none" stroke="#fff7ed" strokeWidth="4" />
          <ellipse cx="22" cy="16" rx="20" ry="5" fill="#d6a57a" />
          <path className="venue-steam" d="M12 6 Q6 -12 14 -24" fill="none" stroke="#fef3c7" strokeWidth="3" strokeLinecap="round" />
          <path className="venue-steam" d="M28 4 Q34 -14 26 -26" fill="none" stroke="#fef3c7" strokeWidth="3" strokeLinecap="round" style={{ animationDelay: '1.2s' }} />
        </g>

        {/* Small potted plant */}
        <g transform="translate(808, 326)">
          <rect x="10" y="36" width="38" height="30" rx="6" fill="#c27a56" stroke="#3c2a21" strokeWidth="2.5" />
          <path d="M28 36 C10 22, 8 4, 24 10 C22 -2, 42 -4, 38 14 C50 8, 54 24, 34 36 Z" fill="#4d7c5c" stroke="#2c4434" strokeWidth="2" />
        </g>
      </svg>
    );
  }

  if (venue === 'sunset-library') {
    return (
      <svg
        viewBox="0 0 1000 560"
        preserveAspectRatio="xMidYMid slice"
        aria-hidden="true"
        className={cn('pointer-events-none select-none', className)}
      >
        <defs>
          <linearGradient id="libSky" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#8352a1" />
            <stop offset="48%" stopColor="#e58ca8" />
            <stop offset="100%" stopColor="#fcd299" />
          </linearGradient>
          <linearGradient id="libWall" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#3b2628" />
            <stop offset="100%" stopColor="#26181a" />
          </linearGradient>
          <radialGradient id="libLamp" cx="50%" cy="50%" r="55%">
            <stop offset="0%" stopColor="#fde047" stopOpacity="0.45" />
            <stop offset="100%" stopColor="#fde047" stopOpacity="0" />
          </radialGradient>
        </defs>

        <rect width="1000" height="560" fill="url(#libWall)" />

        {/* Arched sunset window */}
        <path d="M310 380 L310 205 A190 190 0 0 1 690 205 L690 380 Z" fill="url(#libSky)" stroke="#5b3831" strokeWidth="14" />
        <circle cx="500" cy="272" r="56" fill="#fff7ed" opacity="0.72" />
        <line x1="500" y1="16" x2="500" y2="380" stroke="#5b3831" strokeWidth="10" />
        <line x1="310" y1="265" x2="690" y2="265" stroke="#5b3831" strokeWidth="8" />

        {/* Tall oak bookshelves */}
        {[36, 738].map((bx) => (
          <g key={bx}>
            <rect x={bx} y="54" width="226" height="336" rx="8" fill="#4f3229" stroke="#26181a" strokeWidth="4" />
            {[118, 198, 278, 356].map((sy, rIdx) => (
              <g key={sy}>
                <rect x={bx + 10} y={sy} width="206" height="10" fill="#3a231c" />
                {Array.from({ length: 8 }).map((_, i) => {
                  const h = 44 + ((i * 13 + rIdx * 7) % 18);
                  const colors = ['#b45309', '#9f1239', '#0f766e', '#4338ca', '#c2410c', '#4d7c0f'];
                  return (
                    <rect
                      key={i}
                      x={bx + 18 + i * 24}
                      y={sy - h}
                      width="19"
                      height={h}
                      rx="2"
                      fill={colors[(i + rIdx) % colors.length]}
                      opacity="0.88"
                    />
                  );
                })}
              </g>
            ))}
          </g>
        ))}

        {/* Golden floating sunlit dust motes */}
        <g fill="#fef3c7">
          {MOTES.map((m, i) => (
            <circle
              key={i}
              cx={m.cx}
              cy={m.cy}
              r={m.r}
              className="venue-mote"
              style={{ animationDelay: m.delay }}
            />
          ))}
        </g>

        {/* Warm wooden desk */}
        <rect x="0" y="388" width="1000" height="172" fill="#5e3a28" />
        <rect x="0" y="388" width="1000" height="16" fill="#7c4e36" />

        {/* Banker's green/gold desk lamp */}
        <circle cx="195" cy="350" r="160" fill="url(#libLamp)" />
        <g transform="translate(155, 312)">
          <rect x="26" y="42" width="10" height="36" fill="#b45309" />
          <ellipse cx="31" cy="78" rx="22" ry="6" fill="#92400e" />
          <path d="M6 42 C8 16, 54 16, 56 42 Z" fill="#047857" stroke="#fde68a" strokeWidth="2.5" />
        </g>
      </svg>
    );
  }

  if (venue === 'starry-window') {
    return (
      <svg
        viewBox="0 0 1000 560"
        preserveAspectRatio="xMidYMid slice"
        aria-hidden="true"
        className={cn('pointer-events-none select-none', className)}
      >
        <defs>
          <linearGradient id="nightWall" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#1b2038" />
            <stop offset="100%" stopColor="#111526" />
          </linearGradient>
          <linearGradient id="nightSky" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#0f172a" />
            <stop offset="60%" stopColor="#1e2952" />
            <stop offset="100%" stopColor="#312e81" />
          </linearGradient>
        </defs>

        <rect width="1000" height="560" fill="url(#nightWall)" />

        {/* Night window frame */}
        <rect x="130" y="64" width="740" height="320" rx="24" fill="url(#nightSky)" stroke="#2e3554" strokeWidth="14" />

        {/* Moon & glow */}
        <circle cx="710" cy="148" r="64" fill="#fef08a" opacity="0.14" />
        <path d="M720 112 A34 34 0 1 0 744 166 A26 26 0 1 1 720 112 Z" fill="#fef3c7" />

        {/* Twinkling stars */}
        <g fill="#fef9c3">
          {MOTES.map((m, i) => (
            <circle
              key={i}
              cx={160 + ((i * 53) % 680)}
              cy={88 + ((i * 31) % 210)}
              r={1.5 + (i % 3) * 0.9}
              className="sky-twinkle"
              style={{ animationDelay: m.delay }}
            />
          ))}
        </g>

        {/* Periodic shooting star */}
        <g className="venue-shooting-star">
          <line x1="600" y1="110" x2="660" y2="80" stroke="#fef9c3" strokeWidth="2.5" strokeLinecap="round" opacity="0.9" />
          <circle cx="600" cy="110" r="3" fill="#ffffff" />
        </g>

        {/* Draped fairy string lights */}
        <path d="M120 72 Q500 132 880 72" fill="none" stroke="#475569" strokeWidth="2.5" />
        {[200, 290, 390, 500, 610, 710, 800].map((fx, i) => {
          const fy = 72 + Math.sin((i / 6) * Math.PI) * 30;
          return (
            <g key={fx}>
              <circle cx={fx} cy={fy} r="18" fill="#fde68a" opacity="0.16" />
              <circle cx={fx} cy={fy} r="5.5" fill="#fef08a" className="sky-twinkle" style={{ animationDelay: `${i * 0.35}s` }} />
            </g>
          );
        })}

        {/* Quiet cozy desk */}
        <rect x="0" y="388" width="1000" height="172" fill="#232842" />
        <rect x="0" y="388" width="1000" height="14" fill="#32395c" />
      </svg>
    );
  }

  // pine-cabin
  return (
    <svg
      viewBox="0 0 1000 560"
      preserveAspectRatio="xMidYMid slice"
      aria-hidden="true"
      className={cn('pointer-events-none select-none', className)}
    >
      <defs>
        <linearGradient id="pineSky" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#bce3db" />
          <stop offset="56%" stopColor="#e2f3ea" />
          <stop offset="100%" stopColor="#fef5df" />
        </linearGradient>
      </defs>

      <rect width="1000" height="560" fill="#3c2f25" />

      {/* Cabin picture window */}
      <rect x="80" y="54" width="840" height="330" rx="22" fill="url(#pineSky)" stroke="#624634" strokeWidth="16" />

      {/* Soft morning sun */}
      <circle cx="520" cy="182" r="76" fill="#fef08a" opacity="0.45" />
      <circle cx="520" cy="182" r="42" fill="#fef9c3" />

      {/* Layered pine mountain silhouettes */}
      <path d="M80 384 L80 280 Q280 210 500 265 T920 250 L920 384 Z" fill="#6ca088" opacity="0.6" />
      <path d="M80 384 L80 315 Q320 260 560 310 T920 290 L920 384 Z" fill="#3d745c" opacity="0.82" />

      {/* Swaying pine trees */}
      {[150, 240, 340, 680, 770, 860].map((tx, idx) => {
        const h = 110 + (idx % 3) * 28;
        return (
          <g key={tx} className="venue-sway" style={{ animationDelay: `${idx * 0.7}s` }}>
            <polygon points={`${tx},${384 - h} ${tx - 32},384 ${tx + 32},384`} fill="#24533f" />
            <polygon points={`${tx},${360 - h} ${tx - 24},${340} ${tx + 24},${340}`} fill="#2d664e" />
          </g>
        );
      })}

      {/* Drifting morning mist ribbons */}
      <ellipse cx="320" cy="316" rx="220" ry="22" fill="#ffffff" opacity="0.42" className="venue-mist" />
      <ellipse cx="690" cy="340" rx="200" ry="18" fill="#ffffff" opacity="0.34" className="venue-mist" style={{ animationDelay: '-5s' }} />

      {/* Cabin cedar sill & desk */}
      <rect x="0" y="388" width="1000" height="172" fill="#6e4b34" />
      <rect x="0" y="388" width="1000" height="18" fill="#8e6245" />
    </svg>
  );
}
