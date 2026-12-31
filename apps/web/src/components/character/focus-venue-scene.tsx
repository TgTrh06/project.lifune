'use client';

import React from 'react';
import type { FocusActivity, FocusVenue } from '@lifune/shared';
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

export interface VenueDeskTheme {
  deskTopFrom: string;
  deskTopTo: string;
  deskEdge: string;
  deskFront: string;
  deskBorder: string;
  lightSpill: string;
  chairMain: string;
  chairDark: string;
  chairHighlight: string;
  chairStroke: string;
  badgeBg: string;
  badgeText: string;
}

export const VENUE_DESK_THEME: Record<FocusVenue, VenueDeskTheme> = {
  'coffee-shop': {
    deskTopFrom: '#9e6842',
    deskTopTo: '#7d4f30',
    deskEdge: '#b88258',
    deskFront: '#5b361e',
    deskBorder: '#3e2313',
    lightSpill: 'rgba(254, 215, 170, 0.24)',
    chairMain: '#7d4f32',
    chairDark: '#5b3620',
    chairHighlight: '#a5724e',
    chairStroke: '#382012',
    badgeBg: 'rgba(38, 22, 14, 0.68)',
    badgeText: '#fef3c7',
  },
  'sunset-library': {
    deskTopFrom: '#8b5a3c',
    deskTopTo: '#694028',
    deskEdge: '#a87250',
    deskFront: '#4a2b1a',
    deskBorder: '#311a0f',
    lightSpill: 'rgba(253, 224, 71, 0.22)',
    chairMain: '#1f5c47',
    chairDark: '#144031',
    chairHighlight: '#348065',
    chairStroke: '#0e2b21',
    badgeBg: 'rgba(30, 18, 16, 0.72)',
    badgeText: '#ffedd5',
  },
  'starry-window': {
    deskTopFrom: '#3b4266',
    deskTopTo: '#292e4a',
    deskEdge: '#525b85',
    deskFront: '#1c2036',
    deskBorder: '#121526',
    lightSpill: 'rgba(199, 210, 254, 0.16)',
    chairMain: '#4c5480',
    chairDark: '#353b5e',
    chairHighlight: '#6b75a8',
    chairStroke: '#22263d',
    badgeBg: 'rgba(15, 20, 42, 0.72)',
    badgeText: '#e0e7ff',
  },
  'pine-cabin': {
    deskTopFrom: '#9e6f4a',
    deskTopTo: '#7b5335',
    deskEdge: '#bf9169',
    deskFront: '#5a3a23',
    deskBorder: '#3d2515',
    lightSpill: 'rgba(254, 249, 195, 0.26)',
    chairMain: '#8c5e3a',
    chairDark: '#694326',
    chairHighlight: '#b07e54',
    chairStroke: '#422814',
    badgeBg: 'rgba(36, 26, 18, 0.68)',
    badgeText: '#ecfdf5',
  },
};

const RAIN_DROPS = Array.from({ length: 28 }, (_, i) => ({
  x: 100 + ((i * 47) % 800),
  y: (i * 23) % 250,
  delay: `${(i % 8) * 0.18}s`,
  duration: `${1.05 + (i % 4) * 0.16}s`,
}));

const MOTES = Array.from({ length: 16 }, (_, i) => ({
  cx: 110 + ((i * 61) % 780),
  cy: 90 + ((i * 37) % 280),
  r: 1.8 + (i % 3),
  delay: `${(i % 7) * 0.65}s`,
}));

/**
 * Distinct venue-matched chair backs rendered directly behind each seated character
 * (Layer 2 in the 4-layer Focus Table depth stack).
 */
export function VenueChairBackSvg({
  venue,
  empty = false,
  className,
}: {
  venue: FocusVenue;
  empty?: boolean;
  className?: string;
}) {
  const th = VENUE_DESK_THEME[venue];

  if (venue === 'sunset-library') {
    // Plush tufted library armchair
    return (
      <svg
        viewBox="0 0 110 126"
        aria-hidden="true"
        className={cn('select-none overflow-visible', empty && 'opacity-85', className)}
      >
        {/* Mahogany arched outer trim */}
        <path
          d="M14 124 L14 48 C14 18, 32 8, 55 8 C78 8, 96 18, 96 48 L96 124 Z"
          fill={th.chairDark}
          stroke={th.chairStroke}
          strokeWidth="3.5"
        />
        {/* Emerald tufted cushion */}
        <path
          d="M21 122 L21 50 C21 26, 36 16, 55 16 C74 16, 89 26, 89 50 L89 122 Z"
          fill={th.chairMain}
        />
        <ellipse cx="55" cy="36" rx="22" ry="11" fill={th.chairHighlight} opacity="0.28" />
        {/* Tufted buttons */}
        <circle cx="40" cy="48" r="2.6" fill={th.chairStroke} opacity="0.55" />
        <circle cx="70" cy="48" r="2.6" fill={th.chairStroke} opacity="0.55" />
        <circle cx="55" cy="64" r="2.6" fill={th.chairStroke} opacity="0.55" />
        <circle cx="40" cy="80" r="2.6" fill={th.chairStroke} opacity="0.55" />
        <circle cx="70" cy="80" r="2.6" fill={th.chairStroke} opacity="0.55" />
      </svg>
    );
  }

  if (venue === 'coffee-shop') {
    // Slatted bentwood café chair
    return (
      <svg
        viewBox="0 0 110 126"
        aria-hidden="true"
        className={cn('select-none overflow-visible', empty && 'opacity-85', className)}
      >
        {/* Outer curved bentwood arch */}
        <path
          d="M18 124 L18 50 C18 22, 34 10, 55 10 C76 10, 92 22, 92 50 L92 124"
          fill="none"
          stroke={th.chairDark}
          strokeWidth="12"
          strokeLinecap="round"
        />
        <path
          d="M18 124 L18 50 C18 22, 34 10, 55 10 C76 10, 92 22, 92 50 L92 124"
          fill="none"
          stroke={th.chairHighlight}
          strokeWidth="5"
          strokeLinecap="round"
          opacity="0.7"
        />
        {/* Wooden slats */}
        {[38, 55, 72].map((sx) => (
          <rect
            key={sx}
            x={sx - 3.5}
            y={sx === 55 ? 20 : 26}
            width="7"
            height={sx === 55 ? 98 : 92}
            rx="3.5"
            fill={th.chairMain}
            stroke={th.chairStroke}
            strokeWidth="1.8"
          />
        ))}
        {/* Horizontal crossbar */}
        <rect x="20" y="96" width="70" height="8" rx="4" fill={th.chairDark} stroke={th.chairStroke} strokeWidth="1.6" />
      </svg>
    );
  }

  if (venue === 'starry-window') {
    // Soft rounded upholstered midnight study chair
    return (
      <svg
        viewBox="0 0 110 126"
        aria-hidden="true"
        className={cn('select-none overflow-visible', empty && 'opacity-85', className)}
      >
        <rect
          x="16"
          y="16"
          width="78"
          height="90"
          rx="26"
          fill={th.chairMain}
          stroke={th.chairStroke}
          strokeWidth="3.5"
        />
        <rect
          x="24"
          y="24"
          width="62"
          height="70"
          rx="20"
          fill={th.chairHighlight}
          opacity="0.22"
        />
        <path d="M36 52 Q55 44 74 52" fill="none" stroke="#c7d2fe" strokeWidth="2" opacity="0.35" strokeLinecap="round" />
        {/* Stem support */}
        <rect x="49" y="104" width="12" height="22" rx="4" fill={th.chairDark} />
      </svg>
    );
  }

  // pine-cabin: rustic warm cedar ladder-back chair
  return (
    <svg
      viewBox="0 0 110 126"
      aria-hidden="true"
      className={cn('select-none overflow-visible', empty && 'opacity-85', className)}
    >
      {/* Left & right vertical posts */}
      <rect x="16" y="10" width="12" height="114" rx="5" fill={th.chairDark} stroke={th.chairStroke} strokeWidth="2.2" />
      <rect x="82" y="10" width="12" height="114" rx="5" fill={th.chairDark} stroke={th.chairStroke} strokeWidth="2.2" />
      {/* 3 warm horizontal cedar slats */}
      {[22, 50, 78].map((ry) => (
        <g key={ry}>
          <rect x="24" y={ry} width="62" height="18" rx="6" fill={th.chairMain} stroke={th.chairStroke} strokeWidth="2.2" />
          <line x1="30" y1={ry + 5} x2="80" y2={ry + 5} stroke={th.chairHighlight} strokeWidth="2" strokeLinecap="round" opacity="0.5" />
        </g>
      ))}
    </svg>
  );
}

/**
 * Character's hands resting on the wooden table surface plus their activity prop
 * sitting directly ON the desk (Layer 4 foreground tabletop).
 */
export function TabletopPropSvg({
  activity,
  skinHex,
  running = false,
  className,
}: {
  activity: FocusActivity;
  skinHex: string;
  running?: boolean;
  className?: string;
}) {
  const handClass = running ? 'desk-hand-tap' : undefined;

  if (activity === 'reading') {
    return (
      <svg viewBox="0 0 140 52" aria-hidden="true" className={cn('select-none overflow-visible', className)}>
        {/* Desk shadow beneath book */}
        <ellipse cx="70" cy="40" rx="48" ry="8" fill="rgba(0,0,0,0.28)" />
        {/* Open hardcover book */}
        <path d="M22 18 Q48 10 70 19 L70 42 Q48 34 22 41 Z" fill="#fef3c7" stroke="#452b1e" strokeWidth="2.4" strokeLinejoin="round" />
        <path d="M118 18 Q92 10 70 19 L70 42 Q92 34 118 41 Z" fill="#fffdf7" stroke="#452b1e" strokeWidth="2.4" strokeLinejoin="round" />
        <path d="M32 24 L60 22 M32 30 L58 28 M80 22 L108 24 M82 28 L108 30" stroke="#9ca3af" strokeWidth="1.8" strokeLinecap="round" />
        {/* Bookmark ribbon */}
        <path d="M74 19 L74 48 L79 44 L84 48 L84 19" fill="#e11d48" />
        {/* Hands holding corners of book */}
        <ellipse cx="26" cy="34" rx="9" ry="7" fill={skinHex} stroke="#2f2421" strokeWidth="2.2" className={handClass} />
        <ellipse cx="114" cy="34" rx="9" ry="7" fill={skinHex} stroke="#2f2421" strokeWidth="2.2" className={handClass} />
      </svg>
    );
  }

  if (activity === 'lofi') {
    return (
      <svg viewBox="0 0 140 52" aria-hidden="true" className={cn('select-none overflow-visible', className)}>
        <ellipse cx="70" cy="41" rx="44" ry="7" fill="rgba(0,0,0,0.28)" />
        {/* Mini portable vinyl / lo-fi deck */}
        <rect x="28" y="14" width="60" height="28" rx="7" fill="#334155" stroke="#1e293b" strokeWidth="2.4" />
        <circle cx="52" cy="28" r="10" fill="#0f172a" stroke="#94a3b8" strokeWidth="1.6" />
        <circle cx="52" cy="28" r="3" fill="#fb7185" />
        <circle cx="76" cy="22" r="3" fill="#fde047" />
        <line x1="76" y1="22" x2="64" y2="31" stroke="#cbd5e1" strokeWidth="2" strokeLinecap="round" />
        {/* Warm tea cup */}
        <rect x="98" y="20" width="22" height="20" rx="5" fill="#fff7ed" stroke="#452b1e" strokeWidth="2" />
        <path d="M104 14 Q102 6 106 2" fill="none" stroke="#fef3c7" strokeWidth="2" strokeLinecap="round" className="venue-steam" />
        {/* Floating music note */}
        <text x="16" y="18" fontSize="14" fontWeight="700" fill="#fde047" className="sky-twinkle">♪</text>
        {/* Hands resting calmly */}
        <ellipse cx="34" cy="42" rx="9" ry="6.5" fill={skinHex} stroke="#2f2421" strokeWidth="2.2" />
        <ellipse cx="94" cy="42" rx="9" ry="6.5" fill={skinHex} stroke="#2f2421" strokeWidth="2.2" />
      </svg>
    );
  }

  if (activity === 'sketching') {
    return (
      <svg viewBox="0 0 140 52" aria-hidden="true" className={cn('select-none overflow-visible', className)}>
        <ellipse cx="70" cy="41" rx="46" ry="7" fill="rgba(0,0,0,0.28)" />
        {/* Sketchpad */}
        <rect x="26" y="14" width="84" height="28" rx="5" fill="#fffdf9" stroke="#452b1e" strokeWidth="2.4" />
        <path d="M38 28 Q54 18 70 28 T98 26" fill="none" stroke="#ec4899" strokeWidth="2.4" strokeLinecap="round" />
        <circle cx="88" cy="22" r="4" fill="#fde047" />
        {/* Pencil */}
        <line x1="88" y1="6" x2="104" y2="34" stroke="#f59e0b" strokeWidth="5" strokeLinecap="round" className={handClass} />
        <ellipse cx="32" cy="36" rx="9" ry="6.5" fill={skinHex} stroke="#2f2421" strokeWidth="2.2" />
        <ellipse cx="102" cy="34" rx="9" ry="6.5" fill={skinHex} stroke="#2f2421" strokeWidth="2.2" className={handClass} />
      </svg>
    );
  }

  // typing: sleek open laptop + warm mug
  return (
    <svg viewBox="0 0 140 52" aria-hidden="true" className={cn('select-none overflow-visible', className)}>
      <ellipse cx="64" cy="42" rx="42" ry="7" fill="rgba(0,0,0,0.3)" />
      {/* Laptop back screen */}
      <rect x="28" y="6" width="72" height="34" rx="6" fill="#cbd5e1" stroke="#334155" strokeWidth="2.4" />
      <rect x="33" y="11" width="62" height="24" rx="3" fill="#e2e8f0" />
      <circle cx="64" cy="23" r="4.5" fill="#94a3b8" opacity="0.65" />
      {/* Subtle tiny desk mug */}
      <rect x="108" y="22" width="18" height="17" rx="4.5" fill="#fff7ed" stroke="#452b1e" strokeWidth="2" />
      <path d="M114 16 Q112 9 116 4" fill="none" stroke="#fef3c7" strokeWidth="2" strokeLinecap="round" className="venue-steam" />
      {/* Hands resting on laptop sides */}
      <ellipse cx="32" cy="39" rx="9" ry="6.5" fill={skinHex} stroke="#2f2421" strokeWidth="2.2" className={handClass} />
      <ellipse cx="96" cy="39" rx="9" ry="6.5" fill={skinHex} stroke="#2f2421" strokeWidth="2.2" className={handClass} style={{ animationDelay: '0.35s' }} />
    </svg>
  );
}

/**
 * Pure 60fps SVG + CSS animated window/room backgrounds (Layer 1).
 * The flat bottom desk rectangle was intentionally removed so FocusDeskStage
 * renders true 4-layer depth (window → chairs → characters → foreground desk + props).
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
            <stop offset="0%" stopColor="#3c2820" />
            <stop offset="65%" stopColor="#2e1e17" />
            <stop offset="100%" stopColor="#21140f" />
          </linearGradient>
          <linearGradient id="cafeSky" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#26354a" />
            <stop offset="52%" stopColor="#46607e" />
            <stop offset="100%" stopColor="#8ca4b8" />
          </linearGradient>
          <radialGradient id="cafeLampGlow" cx="50%" cy="18%" r="60%">
            <stop offset="0%" stopColor="#fde68a" stopOpacity="0.45" />
            <stop offset="100%" stopColor="#fde68a" stopOpacity="0" />
          </radialGradient>
        </defs>

        <rect width="1000" height="560" fill="url(#cafeWall)" />

        {/* Subtle café wall menu boards */}
        <rect x="20" y="96" width="54" height="120" rx="4" fill="#231a16" stroke="#5c4033" strokeWidth="3" />
        <line x1="30" y1="120" x2="62" y2="120" stroke="#fef3c7" strokeWidth="2.5" opacity="0.45" strokeLinecap="round" />
        <line x1="30" y1="136" x2="56" y2="136" stroke="#fde68a" strokeWidth="2" opacity="0.35" strokeLinecap="round" />
        <line x1="30" y1="152" x2="60" y2="152" stroke="#fef3c7" strokeWidth="2" opacity="0.35" strokeLinecap="round" />

        {/* Deep beveled panoramic café window */}
        <rect x="86" y="42" width="828" height="352" rx="22" fill="#21140f" />
        <rect x="96" y="52" width="808" height="330" rx="16" fill="url(#cafeSky)" stroke="#5c4033" strokeWidth="10" />

        {/* Distant rainy skyline silhouette */}
        <path
          d="M96 382 L96 290 L146 290 L146 250 L214 250 L214 298 L286 298 L286 232 L348 232 L348 278 L450 278 L450 246 L520 246 L520 288 L640 288 L640 240 L718 240 L718 282 L802 282 L802 254 L904 254 L904 382 Z"
          fill="#223044"
          opacity="0.52"
        />

        {/* Soft city bokeh lights */}
        <circle cx="204" cy="316" r="24" fill="#fde68a" opacity="0.28" />
        <circle cx="322" cy="296" r="18" fill="#fdba74" opacity="0.26" />
        <circle cx="468" cy="322" r="22" fill="#93c5fd" opacity="0.22" />
        <circle cx="628" cy="306" r="30" fill="#fde68a" opacity="0.24" />
        <circle cx="776" cy="290" r="20" fill="#f9a8d4" opacity="0.22" />

        {/* Diagonal falling rain */}
        <g stroke="#e0f2fe" strokeWidth="1.7" strokeLinecap="round">
          {RAIN_DROPS.map((d, i) => (
            <line
              key={i}
              x1={d.x}
              y1={d.y}
              x2={d.x - 11}
              y2={d.y + 32}
              className="venue-rain"
              style={{ animationDelay: d.delay, animationDuration: d.duration }}
            />
          ))}
        </g>

        {/* Glass sheen reflection */}
        <polygon points="180,52 250,52 130,382 96,382" fill="#ffffff" opacity="0.06" />
        <polygon points="690,52 735,52 615,382 570,382" fill="#ffffff" opacity="0.05" />

        {/* Window mullions + sill */}
        <rect x="358" y="52" width="12" height="330" fill="#5c4033" />
        <rect x="630" y="52" width="12" height="330" fill="#5c4033" />
        <rect x="76" y="382" width="848" height="16" rx="5" fill="#704832" stroke="#3c2820" strokeWidth="2.5" />

        {/* Warm brass pendant lamps */}
        <circle cx="235" cy="180" r="190" fill="url(#cafeLampGlow)" />
        <circle cx="765" cy="180" r="190" fill="url(#cafeLampGlow)" />
        {[235, 765].map((lx) => (
          <g key={lx}>
            <line x1={lx} y1="0" x2={lx} y2="108" stroke="#1c120d" strokeWidth="4" />
            <path d={`M${lx - 44} 118 C${lx - 34} 90, ${lx + 34} 90, ${lx + 44} 118 Z`} fill="#c2681a" stroke="#1c120d" strokeWidth="3" />
            <ellipse cx={lx} cy="119" rx="22" ry="6" fill="#fef08a" />
          </g>
        ))}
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
            <stop offset="0%" stopColor="#6f4194" />
            <stop offset="44%" stopColor="#d97b9e" />
            <stop offset="82%" stopColor="#f9b984" />
            <stop offset="100%" stopColor="#fde68a" />
          </linearGradient>
          <linearGradient id="libWall" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#3c2627" />
            <stop offset="100%" stopColor="#261718" />
          </linearGradient>
          <linearGradient id="libSunbeam" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#fde68a" stopOpacity="0.24" />
            <stop offset="100%" stopColor="#fde68a" stopOpacity="0" />
          </linearGradient>
        </defs>

        <rect width="1000" height="560" fill="url(#libWall)" />

        {/* Tall arched sunset window */}
        <path d="M292 390 L292 200 A208 208 0 0 1 708 200 L708 390 Z" fill="#211214" />
        <path d="M304 388 L304 202 A196 196 0 0 1 696 202 L696 388 Z" fill="url(#libSky)" stroke="#613b30" strokeWidth="10" />

        {/* Glowing setting sun & layered clouds */}
        <circle cx="500" cy="272" r="88" fill="#fef3c7" opacity="0.26" />
        <circle cx="500" cy="272" r="52" fill="#fff7ed" opacity="0.82" />
        <path d="M324 316 Q388 286 452 312 Q518 292 584 316 L686 316 L686 382 L306 382 Z" fill="#7c4266" opacity="0.34" />

        {/* Arched mullions */}
        <line x1="500" y1="8" x2="500" y2="388" stroke="#613b30" strokeWidth="9" />
        <line x1="304" y1="264" x2="696" y2="264" stroke="#613b30" strokeWidth="7" />
        <rect x="280" y="382" width="440" height="14" rx="5" fill="#704434" stroke="#311a0f" strokeWidth="2.4" />

        {/* Diagonal golden sunset rays */}
        <polygon points="360,264 620,264 760,520 260,520" fill="url(#libSunbeam)" />

        {/* Detailed oak bookshelves with varied book heights */}
        {[24, 742].map((bx) => (
          <g key={bx}>
            <rect x={bx} y="36" width="234" height="368" rx="8" fill="#4f3126" stroke="#241511" strokeWidth="4" />
            {[106, 186, 266, 346].map((sy, rIdx) => (
              <g key={sy}>
                <rect x={bx + 10} y={sy} width="214" height="10" fill="#3a2219" />
                {Array.from({ length: 9 }).map((_, i) => {
                  const h = 44 + ((i * 17 + rIdx * 9) % 20);
                  const colors = ['#b45309', '#9f1239', '#0f766e', '#4338ca', '#c2410c', '#4d7c0f', '#7e22ce'];
                  return (
                    <rect
                      key={i}
                      x={bx + 16 + i * 22.5}
                      y={sy - h}
                      width="18"
                      height={h}
                      rx="2"
                      fill={colors[(i + rIdx * 2) % colors.length]}
                      opacity="0.9"
                    />
                  );
                })}
              </g>
            ))}
          </g>
        ))}

        {/* Floating golden dust motes */}
        <g fill="#fef3c7">
          {MOTES.map((m, i) => (
            <circle key={i} cx={m.cx} cy={m.cy} r={m.r} className="venue-mote" style={{ animationDelay: m.delay }} />
          ))}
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
            <stop offset="0%" stopColor="#0c1324" />
            <stop offset="56%" stopColor="#1b254c" />
            <stop offset="100%" stopColor="#312e81" />
          </linearGradient>
        </defs>

        <rect width="1000" height="560" fill="url(#nightWall)" />

        {/* Beveled night window */}
        <rect x="116" y="42" width="768" height="350" rx="24" fill="#0f1221" />
        <rect x="128" y="54" width="744" height="328" rx="18" fill="url(#nightSky)" stroke="#31395c" strokeWidth="10" />

        {/* Soft layered night cloud banks */}
        <path d="M128 320 Q280 282 440 314 Q620 278 872 320 L872 382 L128 382 Z" fill="#1e1b4b" opacity="0.65" />

        {/* Crescent moon & warm halo */}
        <circle cx="728" cy="144" r="78" fill="#fef08a" opacity="0.12" />
        <circle cx="728" cy="144" r="46" fill="#fef08a" opacity="0.18" />
        <path d="M736 110 A34 34 0 1 0 760 164 A26 26 0 1 1 736 110 Z" fill="#fef3c7" />

        {/* Twinkling stars */}
        <g fill="#fef9c3">
          {MOTES.map((m, i) => (
            <circle
              key={i}
              cx={152 + ((i * 49) % 690)}
              cy={78 + ((i * 29) % 210)}
              r={1.4 + (i % 3) * 0.9}
              className="sky-twinkle"
              style={{ animationDelay: m.delay }}
            />
          ))}
        </g>

        {/* Periodic shooting star */}
        <g className="venue-shooting-star">
          <line x1="610" y1="104" x2="674" y2="72" stroke="#fef9c3" strokeWidth="2.5" strokeLinecap="round" />
          <circle cx="610" cy="104" r="3" fill="#ffffff" />
        </g>

        {/* Draped fairy string lights */}
        <path d="M110 64 Q500 132 890 64" fill="none" stroke="#475569" strokeWidth="2.5" />
        {[190, 285, 385, 500, 615, 715, 810].map((fx, i) => {
          const fy = 64 + Math.sin((i / 6) * Math.PI) * 34;
          return (
            <g key={fx}>
              <circle cx={fx} cy={fy} r="20" fill="#fde68a" opacity="0.16" />
              <circle cx={fx} cy={fy} r="5.5" fill="#fef08a" className="sky-twinkle" style={{ animationDelay: `${i * 0.35}s` }} />
            </g>
          );
        })}

        {/* Window sill */}
        <rect x="108" y="382" width="784" height="16" rx="5" fill="#2d3454" stroke="#111526" strokeWidth="2.5" />
      </svg>
    );
  }

  // pine-cabin: rich layered morning cabin window + forest
  return (
    <svg
      viewBox="0 0 1000 560"
      preserveAspectRatio="xMidYMid slice"
      aria-hidden="true"
      className={cn('pointer-events-none select-none', className)}
    >
      <defs>
        <linearGradient id="pineSky" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#9cd3cb" />
          <stop offset="48%" stopColor="#d9f1e5" />
          <stop offset="100%" stopColor="#fef4d8" />
        </linearGradient>
        <linearGradient id="pineSunbeam" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#fef9c3" stopOpacity="0.28" />
          <stop offset="100%" stopColor="#fef9c3" stopOpacity="0" />
        </linearGradient>
        <linearGradient id="cabinWall" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#4c392b" />
          <stop offset="100%" stopColor="#31241a" />
        </linearGradient>
      </defs>

      <rect width="1000" height="560" fill="url(#cabinWall)" />

      {/* Horizontal cabin log seams */}
      {[120, 220, 320].map((ly) => (
        <line key={ly} x1="0" y1={ly} x2="1000" y2={ly} stroke="#2a1d15" strokeWidth="3" opacity="0.55" />
      ))}

      {/* Thick timber picture window */}
      <rect x="68" y="38" width="864" height="356" rx="22" fill="#2e2017" />
      <rect x="80" y="50" width="840" height="332" rx="16" fill="url(#pineSky)" stroke="#6e4d36" strokeWidth="12" />

      {/* Rising morning sun + diagonal light shafts */}
      <circle cx="640" cy="176" r="88" fill="#fef08a" opacity="0.42" />
      <circle cx="640" cy="176" r="46" fill="#fef9c3" />
      <polygon points="560,50 760,50 340,382 140,382" fill="url(#pineSunbeam)" />

      {/* 3 layered mountain ridges */}
      <path d="M80 382 L80 250 Q260 185 450 242 T920 220 L920 382 Z" fill="#82b4a1" opacity="0.55" />
      <path d="M80 382 L80 288 Q300 228 530 282 T920 264 L920 382 Z" fill="#4f8871" opacity="0.78" />
      <path d="M80 382 L80 326 Q280 288 520 330 T920 310 L920 382 Z" fill="#2d634d" opacity="0.88" />

      {/* Detailed swaying pine trees flanking the view */}
      {[138, 224, 308, 704, 790, 868].map((tx, idx) => {
        const h = 112 + (idx % 3) * 32;
        return (
          <g key={tx} className="venue-sway" style={{ animationDelay: `${idx * 0.7}s` }}>
            <polygon points={`${tx},${382 - h} ${tx - 34},382 ${tx + 34},382`} fill="#1f4938" />
            <polygon points={`${tx},${356 - h} ${tx - 26},${340} ${tx + 26},${340}`} fill="#285d47" />
            <polygon points={`${tx},${328 - h} ${tx - 18},${304} ${tx + 18},${304}`} fill="#327358" />
          </g>
        );
      })}

      {/* Drifting morning mist ribbons */}
      <ellipse cx="320" cy="316" rx="220" ry="20" fill="#ffffff" opacity="0.46" className="venue-mist" />
      <ellipse cx="680" cy="336" rx="200" ry="18" fill="#ffffff" opacity="0.38" className="venue-mist" style={{ animationDelay: '-5s' }} />

      {/* Window mullion + cedar sill */}
      <rect x="494" y="50" width="10" height="332" fill="#6e4d36" opacity="0.72" />
      <rect x="64" y="382" width="872" height="16" rx="5" fill="#845d40" stroke="#3c281a" strokeWidth="2.5" />
    </svg>
  );
}
