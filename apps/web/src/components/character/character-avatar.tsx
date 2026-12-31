'use client';

import React from 'react';
import type {
  AvatarBackdropColor,
  AvatarConfig,
  AvatarExpression,
  AvatarHairColor,
  AvatarOutfitColor,
  AvatarSkinTone,
  FocusActivity,
  SkyMood,
} from '@lifune/shared';
import { cn } from '@/lib/utils';

export const SKIN_TONE_HEX: Record<AvatarSkinTone, { fill: string; shade: string }> = {
  porcelain: { fill: '#fde8dc', shade: '#f3cfbe' },
  peach: { fill: '#fbd6be', shade: '#edb99b' },
  'warm-beige': { fill: '#f1c29b', shade: '#dfa578' },
  honey: { fill: '#dca073', shade: '#c48557' },
  caramel: { fill: '#ba7a50', shade: '#9e623a' },
  cocoa: { fill: '#875133', shade: '#6c3e24' },
};

export const HAIR_COLOR_HEX: Record<AvatarHairColor, { main: string; shine: string }> = {
  espresso: { main: '#3d2820', shine: '#654438' },
  chestnut: { main: '#7d442b', shine: '#a66242' },
  midnight: { main: '#242b42', shine: '#404c73' },
  'honey-blonde': { main: '#d9a452', shine: '#f0ca82' },
  'rose-pastel': { main: '#db8ea5', shine: '#f2bacb' },
  lavender: { main: '#9a84cc', shine: '#c2b3e6' },
  sage: { main: '#5d9378', shine: '#88bca2' },
  silver: { main: '#b8c0cf', shine: '#e0e5ef' },
};

export const OUTFIT_COLOR_HEX: Record<AvatarOutfitColor, { main: string; accent: string }> = {
  pine: { main: '#2f7d5b', accent: '#c9e8d6' },
  sky: { main: '#3b82b8', accent: '#d6ecfb' },
  peach: { main: '#db7a5f', accent: '#fce0d4' },
  lavender: { main: '#7f69c2', accent: '#e5dcfb' },
  butter: { main: '#d49d35', accent: '#fdf0c9' },
  ink: { main: '#394054', accent: '#ced5e6' },
};

export const BACKDROP_HEX: Record<AvatarBackdropColor, string> = {
  cream: '#fbf3e4',
  mint: '#ddf3e8',
  blush: '#fce3ec',
  sky: '#dceefb',
  lavender: '#e8e2fb',
  sunset: '#ffe3d3',
};

const INK = '#2f2421';

export type CharacterReactionProp = 'none' | 'crown' | 'hungry-belly' | 'empty-wallet' | 'confetti' | 'coffee' | 'sleep-zzz';

export interface CharacterAvatarProps {
  config: AvatarConfig;
  expression?: AvatarExpression;
  variant?: 'bust' | 'peek-right' | 'peek-bottom' | 'focus-desk';
  prop?: CharacterReactionProp;
  activity?: FocusActivity;
  sky?: SkyMood;
  size?: number | string;
  showBackdrop?: boolean;
  cheered?: boolean;
  className?: string;
}

function getFacePath(shape: AvatarConfig['faceShape']): string {
  switch (shape) {
    case 'oval':
      return 'M80 42 C104 42, 114 62, 114 82 C114 104, 100 118, 80 118 C60 118, 46 104, 46 82 C46 62, 56 42, 80 42 Z';
    case 'soft-square':
      return 'M50 56 C50 45, 62 42, 80 42 C98 42, 110 45, 110 56 L112 94 C112 108, 100 116, 80 116 C60 116, 48 108, 48 94 Z';
    case 'heart':
      return 'M80 43 C106 43, 116 59, 115 80 C114 101, 98 117, 80 118 C62 117, 46 101, 45 80 C44 59, 54 43, 80 43 Z';
    default:
      return 'M80 42 C106 42, 116 59, 116 81 C116 104, 102 117, 80 117 C58 117, 44 104, 44 81 C44 59, 54 42, 80 42 Z';
  }
}

export function CharacterAvatar({
  config,
  expression = 'calm',
  variant = 'bust',
  prop = 'none',
  activity = 'typing',
  sky,
  size = 112,
  showBackdrop = false,
  cheered = false,
  className,
}: CharacterAvatarProps) {
  const skin = SKIN_TONE_HEX[config.skinTone] ?? SKIN_TONE_HEX.peach;
  const hair = HAIR_COLOR_HEX[config.hairColor] ?? HAIR_COLOR_HEX.espresso;
  const outfit = OUTFIT_COLOR_HEX[config.outfitColor] ?? OUTFIT_COLOR_HEX.pine;
  const backdrop = BACKDROP_HEX[config.backdropColor] ?? BACKDROP_HEX.mint;
  const facePath = getFacePath(config.faceShape);

  const effectiveHat =
    sky === 'night' && config.hat === 'none' && variant === 'bust'
      ? 'sleep-cap'
      : config.hat;

  const isPeekRight = variant === 'peek-right';
  const isPeekBottom = variant === 'peek-bottom';
  const isFocusDesk = variant === 'focus-desk';

  const renderBackHair = () => {
    switch (config.hairStyle) {
      case 'wavy-long':
        return (
          <path
            d="M36 74 C32 48, 52 30, 80 30 C108 30, 128 48, 124 74 L128 124 C128 134, 114 136, 108 128 L52 128 C46 136, 32 134, 32 124 Z"
            fill={hair.main}
            stroke={INK}
            strokeWidth="3.2"
            strokeLinejoin="round"
          />
        );
      case 'bob-cut':
        return (
          <path
            d="M39 76 C37 46, 54 32, 80 32 C106 32, 123 46, 121 76 L124 108 C124 117, 112 120, 105 114 L55 114 C48 120, 36 117, 36 108 Z"
            fill={hair.main}
            stroke={INK}
            strokeWidth="3.2"
            strokeLinejoin="round"
          />
        );
      case 'bun-top':
        return (
          <g>
            <circle cx="80" cy="24" r="15" fill={hair.main} stroke={INK} strokeWidth="3.2" />
            <ellipse cx="75" cy="19" rx="5" ry="2.6" fill={hair.shine} opacity="0.55" />
          </g>
        );
      case 'twin-tails':
        return (
          <g>
            <path d="M46 60 C24 58, 18 82, 24 112 C28 122, 42 120, 44 106 Z" fill={hair.main} stroke={INK} strokeWidth="3.2" strokeLinejoin="round" />
            <path d="M114 60 C136 58, 142 82, 136 112 C132 122, 118 120, 116 106 Z" fill={hair.main} stroke={INK} strokeWidth="3.2" strokeLinejoin="round" />
            <circle cx="44" cy="64" r="4.5" fill={outfit.accent} stroke={INK} strokeWidth="2" />
            <circle cx="116" cy="64" r="4.5" fill={outfit.accent} stroke={INK} strokeWidth="2" />
          </g>
        );
      case 'curly-puff':
        return (
          <g fill={hair.main} stroke={INK} strokeWidth="3">
            <circle cx="48" cy="54" r="16" />
            <circle cx="112" cy="54" r="16" />
            <circle cx="58" cy="36" r="16" />
            <circle cx="102" cy="36" r="16" />
            <circle cx="80" cy="32" r="18" />
          </g>
        );
      default:
        return null;
    }
  };

  const renderFrontHair = () => {
    switch (config.hairStyle) {
      case 'side-part':
        return (
          <g>
            <path
              d="M42 74 C38 44, 58 29, 82 30 C106 31, 122 47, 118 74 C112 58, 99 49, 76 50 C62 51, 50 60, 42 74 Z"
              fill={hair.main}
              stroke={INK}
              strokeWidth="3.2"
              strokeLinejoin="round"
            />
            <path d="M58 43 Q76 36 96 42" fill="none" stroke={hair.shine} strokeWidth="3.4" strokeLinecap="round" opacity="0.55" />
          </g>
        );
      case 'messy-spiky':
        return (
          <g>
            <path
              d="M42 74 C37 46, 52 33, 66 32 L72 22 L82 31 L95 23 L99 34 C115 38, 124 52, 118 75 C110 58, 98 54, 88 60 C79 52, 68 54, 58 63 C51 58, 46 64, 42 74 Z"
              fill={hair.main}
              stroke={INK}
              strokeWidth="3.2"
              strokeLinejoin="round"
            />
          </g>
        );
      case 'curly-puff':
        return (
          <g fill={hair.main} stroke={INK} strokeWidth="3">
            <path d="M46 66 C50 48, 66 44, 80 48 C94 44, 110 48, 114 66 C106 56, 94 56, 80 60 C66 56, 54 56, 46 66 Z" />
          </g>
        );
      case 'bob-cut':
      case 'wavy-long':
      case 'bun-top':
      case 'twin-tails':
        return (
          <g>
            <path
              d="M42 72 C40 43, 56 30, 80 30 C104 30, 120 43, 118 72 C110 56, 98 54, 90 60 C82 52, 71 53, 64 60 C55 54, 47 58, 42 72 Z"
              fill={hair.main}
              stroke={INK}
              strokeWidth="3.2"
              strokeLinejoin="round"
            />
            <path d="M60 40 Q76 34 94 40" fill="none" stroke={hair.shine} strokeWidth="3.5" strokeLinecap="round" opacity="0.55" />
          </g>
        );
      default: // short-fluff
        return (
          <g>
            <path
              d="M41 72 C38 42, 56 29, 80 29 C104 29, 122 42, 119 72 C113 56, 102 52, 92 59 C83 49, 69 51, 61 59 C52 54, 46 60, 41 72 Z"
              fill={hair.main}
              stroke={INK}
              strokeWidth="3.2"
              strokeLinejoin="round"
            />
            <path d="M62 40 Q78 34 94 40" fill="none" stroke={hair.shine} strokeWidth="3.2" strokeLinecap="round" opacity="0.55" />
          </g>
        );
    }
  };

  const renderEyes = () => {
    const exp = expression;
    if (exp === 'sleepy') {
      return (
        <g stroke={INK} strokeWidth="3" strokeLinecap="round" fill="none">
          <path d="M58 81 Q65 86 72 81" />
          <path d="M88 81 Q95 86 102 81" />
        </g>
      );
    }
    if (exp === 'happy') {
      return (
        <g stroke={INK} strokeWidth="3.2" strokeLinecap="round" fill="none">
          <path d="M58 82 Q65 73 72 82" />
          <path d="M88 82 Q95 73 102 82" />
        </g>
      );
    }
    if (exp === 'mischievous') {
      return (
        <g>
          <path d="M58 79 Q65 73 72 80" stroke={INK} strokeWidth="3.2" strokeLinecap="round" fill="none" />
          <circle cx="95" cy="80" r="5.5" fill={INK} />
          <circle cx="93.2" cy="78" r="2" fill="#ffffff" />
          <path d="M57 70 Q65 66 72 70" stroke={INK} strokeWidth="2.5" strokeLinecap="round" fill="none" />
          <path d="M88 68 Q96 71 103 66" stroke={INK} strokeWidth="2.5" strokeLinecap="round" fill="none" />
        </g>
      );
    }
    if (exp === 'pleading') {
      return (
        <g>
          <circle cx="65" cy="80" r="7.2" fill={INK} />
          <circle cx="62.5" cy="77.2" r="2.8" fill="#ffffff" />
          <circle cx="67.5" cy="82.5" r="1.4" fill="#dbeafe" />
          <circle cx="95" cy="80" r="7.2" fill={INK} />
          <circle cx="92.5" cy="77.2" r="2.8" fill="#ffffff" />
          <circle cx="97.5" cy="82.5" r="1.4" fill="#dbeafe" />
          <path d="M58 69 Q64 65 71 67" stroke={INK} strokeWidth="2.4" strokeLinecap="round" fill="none" />
          <path d="M89 67 Q96 65 102 69" stroke={INK} strokeWidth="2.4" strokeLinecap="round" fill="none" />
        </g>
      );
    }
    if (exp === 'sweating') {
      return (
        <g>
          <circle cx="65" cy="81" r="4.6" fill={INK} />
          <circle cx="63.6" cy="79.5" r="1.4" fill="#ffffff" />
          <circle cx="95" cy="81" r="4.6" fill={INK} />
          <circle cx="93.6" cy="79.5" r="1.4" fill="#ffffff" />
          <path d="M57 70 Q64 73 72 69" stroke={INK} strokeWidth="2.3" strokeLinecap="round" fill="none" />
          <path d="M88 69 Q96 73 103 70" stroke={INK} strokeWidth="2.3" strokeLinecap="round" fill="none" />
          <path d="M113 60 C119 69, 118 76, 113 77 C108 76, 107 69, 113 60 Z" fill="#7dd3fc" stroke={INK} strokeWidth="2" />
        </g>
      );
    }

    // Calm expression respects user's chosen eyeStyle
    switch (config.eyeStyle) {
      case 'smiling':
        return (
          <g stroke={INK} strokeWidth="3" strokeLinecap="round" fill="none">
            <path d="M58 82 Q65 75 72 82" />
            <path d="M88 82 Q95 75 102 82" />
          </g>
        );
      case 'sleepy':
        return (
          <g>
            <path d="M59 80 A6 5 0 0 0 71 80 Z" fill={INK} />
            <path d="M89 80 A6 5 0 0 0 101 80 Z" fill={INK} />
            <path d="M58 79 L72 79" stroke={INK} strokeWidth="2.5" strokeLinecap="round" />
            <path d="M88 79 L102 79" stroke={INK} strokeWidth="2.5" strokeLinecap="round" />
          </g>
        );
      case 'cat-eye':
        return (
          <g>
            <ellipse cx="65" cy="80" rx="5.2" ry="6" fill={INK} />
            <path d="M58 77 L54 74" stroke={INK} strokeWidth="2.4" strokeLinecap="round" />
            <circle cx="63.3" cy="77.8" r="2" fill="#ffffff" />
            <ellipse cx="95" cy="80" rx="5.2" ry="6" fill={INK} />
            <path d="M102 77 L106 74" stroke={INK} strokeWidth="2.4" strokeLinecap="round" />
            <circle cx="93.3" cy="77.8" r="2" fill="#ffffff" />
          </g>
        );
      case 'starry':
        return (
          <g>
            <circle cx="65" cy="80" r="6" fill={INK} />
            <path d="M65 75.5 L66.3 78.6 L69.5 79 L67 81.2 L67.6 84 L65 82.4 L62.4 84 L63 81.2 L60.5 79 L63.7 78.6 Z" fill="#fef08a" />
            <circle cx="95" cy="80" r="6" fill={INK} />
            <path d="M95 75.5 L96.3 78.6 L99.5 79 L97 81.2 L97.6 84 L95 82.4 L92.4 84 L93 81.2 L90.5 79 L93.7 78.6 Z" fill="#fef08a" />
          </g>
        );
      case 'round':
        return (
          <g>
            <circle cx="65" cy="80" r="4.8" fill={INK} />
            <circle cx="63.5" cy="78.3" r="1.6" fill="#ffffff" />
            <circle cx="95" cy="80" r="4.8" fill={INK} />
            <circle cx="93.5" cy="78.3" r="1.6" fill="#ffffff" />
          </g>
        );
      default: // sparkle
        return (
          <g>
            <ellipse cx="65" cy="80" rx="5.6" ry="6.2" fill={INK} />
            <circle cx="63" cy="77.4" r="2.2" fill="#ffffff" />
            <circle cx="67.5" cy="82.6" r="1" fill="#ffffff" />
            <ellipse cx="95" cy="80" rx="5.6" ry="6.2" fill={INK} />
            <circle cx="93" cy="77.4" r="2.2" fill="#ffffff" />
            <circle cx="97.5" cy="82.6" r="1" fill="#ffffff" />
          </g>
        );
    }
  };

  const renderMouth = () => {
    if (expression === 'happy') {
      return <path d="M70 96 Q80 109 90 96 Z" fill="#e06f7f" stroke={INK} strokeWidth="2.4" strokeLinejoin="round" />;
    }
    if (expression === 'mischievous') {
      return <path d="M72 97 Q82 103 90 94" fill="none" stroke={INK} strokeWidth="2.6" strokeLinecap="round" />;
    }
    if (expression === 'pleading') {
      return <path d="M74 100 Q80 95 86 100" fill="none" stroke={INK} strokeWidth="2.5" strokeLinecap="round" />;
    }
    if (expression === 'sweating') {
      return <path d="M73 99 Q77 96 80 99 Q83 102 87 99" fill="none" stroke={INK} strokeWidth="2.4" strokeLinecap="round" />;
    }
    if (expression === 'sleepy') {
      return <circle cx="80" cy="99" r="3.4" fill="#d97a89" stroke={INK} strokeWidth="2" />;
    }

    switch (config.mouthStyle) {
      case 'cat-w':
        return <path d="M71 96 Q75.5 102 80 96 Q84.5 102 89 96" fill="none" stroke={INK} strokeWidth="2.5" strokeLinecap="round" />;
      case 'open-joy':
        return <path d="M71 95 Q80 107 89 95 Z" fill="#e06f7f" stroke={INK} strokeWidth="2.3" strokeLinejoin="round" />;
      case 'whistle':
        return <circle cx="82" cy="98" r="3.1" fill="#e06f7f" stroke={INK} strokeWidth="2.1" />;
      case 'shy-curve':
        return <path d="M75 97 Q80 100 85 97" fill="none" stroke={INK} strokeWidth="2.4" strokeLinecap="round" />;
      case 'grin':
        return (
          <g>
            <path d="M69 95 Q80 106 91 95 Z" fill="#ffffff" stroke={INK} strokeWidth="2.3" strokeLinejoin="round" />
          </g>
        );
      default:
        return <path d="M72 96 Q80 104 88 96" fill="none" stroke={INK} strokeWidth="2.6" strokeLinecap="round" />;
    }
  };

  const renderCheeks = () => {
    if (config.cheekStyle === 'none') return null;
    if (config.cheekStyle === 'freckles') {
      return (
        <g fill="#c98068" opacity="0.72">
          <ellipse cx="55" cy="91" rx="7" ry="4" fill="#f7a8b0" opacity="0.55" />
          <ellipse cx="105" cy="91" rx="7" ry="4" fill="#f7a8b0" opacity="0.55" />
          <circle cx="54" cy="90" r="1.2" />
          <circle cx="58" cy="92.5" r="1.2" />
          <circle cx="102" cy="92.5" r="1.2" />
          <circle cx="106" cy="90" r="1.2" />
        </g>
      );
    }
    if (config.cheekStyle === 'star-sticker') {
      return (
        <g>
          <ellipse cx="55" cy="91" rx="7" ry="3.8" fill="#f7a8b0" opacity="0.6" />
          <ellipse cx="105" cy="91" rx="7" ry="3.8" fill="#f7a8b0" opacity="0.6" />
          <path d="M107 88 L108.5 91.2 L112 91.6 L109.4 93.8 L110 97 L107 95.3 L104 97 L104.6 93.8 L102 91.6 L105.5 91.2 Z" fill="#facc15" stroke={INK} strokeWidth="1" />
        </g>
      );
    }
    const color = config.cheekStyle === 'peach-glow' ? '#f7ad8c' : '#f7a5b3';
    return (
      <g fill={color} opacity="0.7">
        <ellipse cx="55" cy="91" rx="7.5" ry="4" />
        <ellipse cx="105" cy="91" rx="7.5" ry="4" />
      </g>
    );
  };

  const renderGlasses = () => {
    if (config.glasses === 'none') return null;
    if (config.glasses === 'round-gold') {
      return (
        <g fill="none" stroke="#c9932e" strokeWidth="2.8">
          <circle cx="64" cy="80" r="12" />
          <circle cx="96" cy="80" r="12" />
          <path d="M76 80 Q80 76 84 80" />
          <path d="M52 79 L44 76" />
          <path d="M108 79 L116 76" />
        </g>
      );
    }
    if (config.glasses === 'square-ink') {
      return (
        <g fill="none" stroke={INK} strokeWidth="3">
          <rect x="52" y="70" width="23" height="19" rx="5" />
          <rect x="85" y="70" width="23" height="19" rx="5" />
          <path d="M75 79 L85 79" />
        </g>
      );
    }
    if (config.glasses === 'cat-rose') {
      return (
        <g fill="none" stroke="#c95b82" strokeWidth="3" strokeLinejoin="round">
          <path d="M51 74 L75 74 L73 88 Q63 92 54 87 Z" />
          <path d="M85 74 L109 74 L106 87 Q97 92 87 88 Z" />
          <path d="M75 78 L85 78" />
        </g>
      );
    }
    // half-rim
    return (
      <g fill="none" stroke={INK} strokeWidth="2.6" strokeLinecap="round">
        <path d="M53 73 L75 73" strokeWidth="3.2" />
        <path d="M85 73 L107 73" strokeWidth="3.2" />
        <path d="M54 74 A10 10 0 0 0 74 74" opacity="0.45" />
        <path d="M86 74 A10 10 0 0 0 106 74" opacity="0.45" />
        <path d="M75 76 L85 76" />
      </g>
    );
  };

  const renderHat = () => {
    switch (effectiveHat) {
      case 'beret':
        return (
          <g>
            <path d="M46 43 C48 24, 96 18, 114 34 C118 39, 108 46, 82 44 C62 43, 49 46, 46 43 Z" fill={outfit.main} stroke={INK} strokeWidth="3" />
            <circle cx="80" cy="22" r="4" fill={outfit.main} stroke={INK} strokeWidth="2.4" />
          </g>
        );
      case 'beanie':
        return (
          <g>
            <path d="M43 56 C44 26, 116 26, 117 56 Z" fill={outfit.main} stroke={INK} strokeWidth="3" />
            <rect x="40" y="48" width="80" height="14" rx="7" fill={outfit.accent} stroke={INK} strokeWidth="3" />
            <circle cx="80" cy="24" r="6" fill={outfit.accent} stroke={INK} strokeWidth="2.6" />
          </g>
        );
      case 'sprout-clip':
        return (
          <g>
            <path d="M80 34 C80 25, 83 19, 88 18" stroke="#3c7d48" strokeWidth="3" strokeLinecap="round" fill="none" />
            <path d="M80 26 C68 24, 65 13, 76 15 C80 16, 81 22, 80 26 Z" fill="#65c47c" stroke={INK} strokeWidth="2.2" />
            <path d="M82 24 C90 12, 102 15, 96 24 C92 28, 84 26, 82 24 Z" fill="#82d996" stroke={INK} strokeWidth="2.2" />
          </g>
        );
      case 'star-hairpin':
        return (
          <path
            d="M52 55 L54.6 60.4 L60.6 61.2 L56.2 65.2 L57.4 71 L52 68.1 L46.6 71 L47.8 65.2 L43.4 61.2 L49.4 60.4 Z"
            fill="#facc15"
            stroke={INK}
            strokeWidth="2.2"
          />
        );
      case 'cat-ears':
        return (
          <g>
            <path d="M46 47 L52 20 L68 38 Z" fill={hair.main} stroke={INK} strokeWidth="3" strokeLinejoin="round" />
            <path d="M52 41 L55 27 L63 38 Z" fill="#f7a8b8" />
            <path d="M114 47 L108 20 L92 38 Z" fill={hair.main} stroke={INK} strokeWidth="3" strokeLinejoin="round" />
            <path d="M108 41 L105 27 L97 38 Z" fill="#f7a8b8" />
          </g>
        );
      case 'headphones':
        return (
          <g>
            <path d="M42 74 C40 24, 120 24, 118 74" fill="none" stroke={outfit.main} strokeWidth="6" strokeLinecap="round" />
            <rect x="34" y="66" width="14" height="26" rx="7" fill={outfit.main} stroke={INK} strokeWidth="2.8" />
            <rect x="112" y="66" width="14" height="26" rx="7" fill={outfit.main} stroke={INK} strokeWidth="2.8" />
          </g>
        );
      case 'sleep-cap':
        return (
          <g>
            <path d="M42 54 C46 22, 92 14, 126 30 C130 34, 128 42, 118 46 C100 42, 64 46, 42 54 Z" fill="#7c87d9" stroke={INK} strokeWidth="3" strokeLinejoin="round" />
            <circle cx="129" cy="36" r="7" fill="#fef3c7" stroke={INK} strokeWidth="2.4" />
            <rect x="39" y="47" width="82" height="12" rx="6" fill="#fef3c7" stroke={INK} strokeWidth="2.8" />
          </g>
        );
      default:
        return null;
    }
  };

  const renderOutfit = () => {
    const bodyBase = (
      <path
        d="M40 160 C40 128, 56 116, 80 116 C104 116, 120 128, 120 160 Z"
        fill={outfit.main}
        stroke={INK}
        strokeWidth="3.2"
        strokeLinejoin="round"
      />
    );

    return (
      <g>
        {bodyBase}
        {config.outfit === 'collared-shirt' && (
          <g>
            <path d="M64 117 L80 134 L96 117" fill="#ffffff" stroke={INK} strokeWidth="2.4" strokeLinejoin="round" />
            <circle cx="80" cy="144" r="2.2" fill="#ffffff" />
          </g>
        )}
        {config.outfit === 'hoodie' && (
          <g>
            <path d="M60 119 Q80 134 100 119" fill="none" stroke={outfit.accent} strokeWidth="6" strokeLinecap="round" />
            <path d="M72 132 L72 148" stroke="#ffffff" strokeWidth="2.6" strokeLinecap="round" />
            <path d="M88 132 L88 148" stroke="#ffffff" strokeWidth="2.6" strokeLinecap="round" />
          </g>
        )}
        {config.outfit === 'cardigan' && (
          <g>
            <path d="M68 117 L80 158 L92 117 Z" fill={outfit.accent} stroke={INK} strokeWidth="2" />
            <circle cx="80" cy="140" r="2.6" fill={INK} />
          </g>
        )}
        {config.outfit === 'overalls' && (
          <g>
            <rect x="62" y="132" width="36" height="28" rx="6" fill={outfit.accent} stroke={INK} strokeWidth="2.4" />
            <path d="M66 118 L66 134" stroke={outfit.accent} strokeWidth="7" strokeLinecap="round" />
            <path d="M94 118 L94 134" stroke={outfit.accent} strokeWidth="7" strokeLinecap="round" />
            <circle cx="66" cy="136" r="3" fill="#facc15" stroke={INK} strokeWidth="1.5" />
            <circle cx="94" cy="136" r="3" fill="#facc15" stroke={INK} strokeWidth="1.5" />
          </g>
        )}
        {config.outfit === 'striped-tee' && (
          <g stroke={outfit.accent} strokeWidth="5" opacity="0.85">
            <path d="M46 136 L114 136" />
            <path d="M43 148 L117 148" />
          </g>
        )}
        {config.outfit === 'cozy-sweater' && (
          <path d="M64 119 Q80 128 96 119" fill="none" stroke={outfit.accent} strokeWidth="5" strokeLinecap="round" />
        )}
      </g>
    );
  };

  const renderShoulderPet = () => {
    if (config.shoulderPet === 'none' || isPeekRight) return null;
    switch (config.shoulderPet) {
      case 'mini-marten':
        return (
          <g transform="translate(115, 108)">
            <circle cx="10" cy="10" r="10" fill="#8c5835" stroke={INK} strokeWidth="2.4" />
            <circle cx="3" cy="2" r="4" fill="#8c5835" stroke={INK} strokeWidth="2" />
            <circle cx="17" cy="2" r="4" fill="#8c5835" stroke={INK} strokeWidth="2" />
            <ellipse cx="10" cy="13" rx="6" ry="4" fill="#f7e7c8" />
            <circle cx="7" cy="9" r="1.5" fill={INK} />
            <circle cx="13" cy="9" r="1.5" fill={INK} />
            <circle cx="10" cy="12" r="1.3" fill={INK} />
          </g>
        );
      case 'cloud-cat':
        return (
          <g transform="translate(114, 107)">
            <path d="M4 8 L2 0 L9 4 L15 4 L22 0 L20 8 C23 12, 22 20, 12 20 C2 20, 1 12, 4 8 Z" fill="#ffffff" stroke={INK} strokeWidth="2.2" strokeLinejoin="round" />
            <circle cx="8" cy="11" r="1.4" fill={INK} />
            <circle cx="16" cy="11" r="1.4" fill={INK} />
            <path d="M10 14 Q12 16 14 14" stroke={INK} strokeWidth="1.4" fill="none" strokeLinecap="round" />
          </g>
        );
      case 'baby-duck':
        return (
          <g transform="translate(116, 108)">
            <circle cx="10" cy="11" r="10" fill="#fde047" stroke={INK} strokeWidth="2.2" />
            <circle cx="7" cy="9" r="1.5" fill={INK} />
            <circle cx="13" cy="9" r="1.5" fill={INK} />
            <ellipse cx="10" cy="13" rx="4" ry="2.4" fill="#fb923c" stroke={INK} strokeWidth="1.3" />
          </g>
        );
      case 'star-sprite':
        return (
          <g transform="translate(114, 104)" className="sky-twinkle">
            <path d="M12 0 L15.5 7.5 L24 8.5 L17.8 14.5 L19.2 23 L12 18.8 L4.8 23 L6.2 14.5 L0 8.5 L8.5 7.5 Z" fill="#fde047" stroke={INK} strokeWidth="2" />
            <circle cx="9.5" cy="11.5" r="1.3" fill={INK} />
            <circle cx="14.5" cy="11.5" r="1.3" fill={INK} />
          </g>
        );
      case 'sprout-frog':
        return (
          <g transform="translate(115, 109)">
            <circle cx="5" cy="4" r="4" fill="#86efac" stroke={INK} strokeWidth="2" />
            <circle cx="15" cy="4" r="4" fill="#86efac" stroke={INK} strokeWidth="2" />
            <ellipse cx="10" cy="12" rx="11" ry="8.5" fill="#86efac" stroke={INK} strokeWidth="2.2" />
            <circle cx="5.5" cy="4" r="1.4" fill={INK} />
            <circle cx="14.5" cy="4" r="1.4" fill={INK} />
            <path d="M7 13 Q10 16 13 13" stroke={INK} strokeWidth="1.6" fill="none" strokeLinecap="round" />
          </g>
        );
      default:
        return null;
    }
  };

  const renderReactionProp = () => {
    if (prop === 'crown') {
      return (
        <path
          d="M58 34 L62 18 L72 28 L80 14 L88 28 L98 18 L102 34 Z"
          fill="#facc15"
          stroke={INK}
          strokeWidth="2.5"
          strokeLinejoin="round"
        />
      );
    }
    if (prop === 'coffee' || (prop === 'none' && sky === 'dawn' && variant === 'bust')) {
      return (
        <g transform="translate(18, 114)">
          <rect x="0" y="10" width="24" height="26" rx="6" fill="#fffdf9" stroke={INK} strokeWidth="2.4" />
          <path d="M24 16 C31 16, 31 28, 24 28" fill="none" stroke={INK} strokeWidth="2.4" />
          <path d="M7 4 Q5 0 8 -4" fill="none" stroke="#9ca3af" strokeWidth="2" strokeLinecap="round" />
          <path d="M15 4 Q13 0 16 -4" fill="none" stroke="#9ca3af" strokeWidth="2" strokeLinecap="round" />
        </g>
      );
    }
    if (prop === 'empty-wallet') {
      return (
        <g transform="translate(12, 112)">
          <rect x="0" y="12" width="32" height="22" rx="5" fill="#9c6644" stroke={INK} strokeWidth="2.4" />
          <rect x="18" y="19" width="14" height="8" rx="3" fill="#e6ccb2" stroke={INK} strokeWidth="2" />
          <circle cx="8" cy="4" r="2.2" fill="#93c5fd" opacity="0.8" />
        </g>
      );
    }
    if (prop === 'hungry-belly') {
      return (
        <g transform="translate(12, 122)">
          <circle cx="14" cy="14" r="14" fill="#fffdf9" stroke={INK} strokeWidth="2.2" />
          <path d="M8 14 Q14 20 20 14" stroke="#f97316" strokeWidth="2.4" fill="none" strokeLinecap="round" />
          <circle cx="14" cy="9" r="3" fill="#facc15" />
        </g>
      );
    }
    if (prop === 'confetti') {
      return (
        <g className="sky-twinkle">
          <circle cx="24" cy="28" r="4.5" fill="#f472b6" />
          <rect x="128" y="22" width="8" height="8" rx="2" fill="#38bdf8" transform="rotate(20 132 26)" />
          <circle cx="134" cy="54" r="4" fill="#facc15" />
          <rect x="20" y="58" width="7" height="7" rx="2" fill="#4ade80" transform="rotate(-15 24 61)" />
        </g>
      );
    }
    if (prop === 'sleep-zzz' || (sky === 'night' && expression === 'sleepy')) {
      return (
        <g fill="#fde68a" fontWeight="800" fontSize="14" fontFamily="Be Vietnam Pro, sans-serif">
          <text x="120" y="34">z</text>
          <text x="131" y="22" fontSize="18">Z</text>
        </g>
      );
    }
    return null;
  };

  const renderFocusProps = () => {
    if (!isFocusDesk) return null;
    if (activity === 'reading') {
      return (
        <g transform="translate(36, 128)">
          <path d="M4 10 Q24 2 44 10 L44 30 Q24 22 4 30 Z" fill="#fef3c7" stroke={INK} strokeWidth="2.6" strokeLinejoin="round" />
          <path d="M84 10 Q64 2 44 10 L44 30 Q64 22 84 30 Z" fill="#fffdf9" stroke={INK} strokeWidth="2.6" strokeLinejoin="round" />
          <path d="M44 10 L44 30" stroke={INK} strokeWidth="2.6" />
        </g>
      );
    }
    if (activity === 'lofi') {
      return (
        <g>
          <g className="sky-twinkle" fill={outfit.main}>
            <text x="18" y="38" fontSize="18" fontWeight="700">♪</text>
            <text x="128" y="30" fontSize="16" fontWeight="700">♫</text>
          </g>
          <rect x="36" y="138" width="88" height="16" rx="5" fill="#e2e8f0" stroke={INK} strokeWidth="2.5" />
        </g>
      );
    }
    if (activity === 'sketching') {
      return (
        <g transform="translate(36, 130)">
          <rect x="4" y="6" width="80" height="24" rx="5" fill="#fffdf9" stroke={INK} strokeWidth="2.6" />
          <path d="M18 18 Q36 8 54 18 T72 16" fill="none" stroke={outfit.main} strokeWidth="2.5" strokeLinecap="round" />
          <path d="M72 0 L86 24" stroke="#f59e0b" strokeWidth="5" strokeLinecap="round" />
        </g>
      );
    }
    // typing mini laptop
    return (
      <g transform="translate(36, 128)">
        <rect x="8" y="2" width="72" height="28" rx="6" fill="#cbd5e1" stroke={INK} strokeWidth="2.6" />
        <circle cx="44" cy="16" r="5" fill="#f8fafc" opacity="0.85" />
      </g>
    );
  };

  // Transform character pose for peeking from right screen edge or bottom tab bar
  const groupTransform = isPeekRight
    ? 'translate(26, 4) rotate(-14 80 86)'
    : isPeekBottom
      ? 'translate(0, 14)'
      : undefined;

  return (
    <svg
      viewBox="0 0 160 160"
      width={size}
      height={size}
      role="img"
      aria-label="Lifune custom character avatar"
      className={cn('shrink-0 select-none overflow-visible', className)}
    >
      {showBackdrop && (
        <circle cx="80" cy="80" r="76" fill={backdrop} stroke="rgba(47,36,33,0.08)" strokeWidth="2" />
      )}

      <g transform={groupTransform}>
        {/* Neck */}
        <rect x="70" y="106" width="20" height="20" rx="8" fill={skin.shade} stroke={INK} strokeWidth="3" />

        {renderBackHair()}
        {renderOutfit()}

        {/* Ears */}
        <circle cx="43" cy="82" r="9.5" fill={skin.fill} stroke={INK} strokeWidth="3" />
        <circle cx="43" cy="82" r="4.5" fill={skin.shade} />
        <circle cx="117" cy="82" r="9.5" fill={skin.fill} stroke={INK} strokeWidth="3" />
        <circle cx="117" cy="82" r="4.5" fill={skin.shade} />

      {/* Soft blush highlight & gentle jaw shading */}
        <path
          d={facePath}
          fill={skin.fill}
          stroke={INK}
          strokeWidth="3.2"
          strokeLinejoin="round"
        />
        <ellipse cx="80" cy="111" rx="18" ry="5.5" fill={skin.shade} opacity="0.28" />
        <ellipse cx="64" cy="56" rx="12" ry="4.5" fill="#ffffff" opacity="0.22" />

        {/* Cute soft nose dot */}
        <path d="M78 88 Q80 90 82 88" stroke={skin.shade} strokeWidth="2.4" strokeLinecap="round" fill="none" />

        {renderCheeks()}

        {/* Animated Eyes */}
        <g className={expression === 'calm' || expression === 'pleading' ? 'char-blink' : undefined}>
          {renderEyes()}
        </g>

        {renderMouth()}
        {renderFrontHair()}
        {renderGlasses()}
        {renderHat()}
        {renderShoulderPet()}
        {renderReactionProp()}
        {renderFocusProps()}
        {cheered && (
          <g className="sky-twinkle">
            <path
              d="M22 24 L25 31 L32 33 L25 35 L22 42 L19 35 L12 33 L19 31 Z"
              fill="#fde047"
              stroke={INK}
              strokeWidth="1.6"
            />
            <path
              d="M134 18 L136.5 23 L142 25 L136.5 27 L134 32 L131.5 27 L126 25 L131.5 23 Z"
              fill="#f9a8d4"
              stroke={INK}
              strokeWidth="1.4"
            />
          </g>
        )}
      </g>

      {/* Gripping tiny hands for Peeking poses */}
      {isPeekRight && (
        <g>
          <ellipse cx="146" cy="64" rx="11" ry="9" fill={skin.fill} stroke={INK} strokeWidth="3" />
          <ellipse cx="146" cy="112" rx="11" ry="9" fill={skin.fill} stroke={INK} strokeWidth="3" />
        </g>
      )}
      {isPeekBottom && (
        <g>
          <ellipse cx="44" cy="146" rx="11" ry="9" fill={skin.fill} stroke={INK} strokeWidth="3" />
          <ellipse cx="116" cy="146" rx="11" ry="9" fill={skin.fill} stroke={INK} strokeWidth="3" />
        </g>
      )}
    </svg>
  );
}
