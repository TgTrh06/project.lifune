'use client';

import React from 'react';
import { motion } from 'motion/react';
import {
  Blocks,
  ShieldCheck,
  CheckSquare,
  CalendarDays,
  Flame,
  Salad,
  Wallet,
  Sparkles,
  FileText,
  BarChart3,
  Globe,
  Users,
  Smartphone,
  Bot,
  Dumbbell,
  Crown,
  type LucideIcon,
} from 'lucide-react';
import { cn } from '@/lib/utils';

export type IconMotionEffect =
  | 'pop'
  | 'tilt'
  | 'spin'
  | 'nudge-right'
  | 'nudge-down'
  | 'bounce'
  | 'pulse';

const SPRING = { type: 'spring' as const, stiffness: 420, damping: 22 };

function getMotionVariants(effect: IconMotionEffect) {
  switch (effect) {
    case 'spin':
      return { whileHover: { rotate: 180, scale: 1.06 }, whileTap: { rotate: 270, scale: 0.94 } };
    case 'tilt':
      return { whileHover: { rotate: -10, scale: 1.12 }, whileTap: { rotate: 6, scale: 0.92 } };
    case 'nudge-right':
      return { whileHover: { x: 3 }, whileTap: { x: 1, scale: 0.94 } };
    case 'nudge-down':
      return { whileHover: { y: 2 }, whileTap: { y: 1, scale: 0.94 } };
    case 'bounce':
      return { whileHover: { y: -2.5, scale: 1.08 }, whileTap: { y: 0, scale: 0.92 } };
    case 'pulse':
      return { whileHover: { scale: 1.14 }, whileTap: { scale: 0.9 } };
    case 'pop':
    default:
      return { whileHover: { scale: 1.12 }, whileTap: { scale: 0.9 } };
  }
}

export function MotionIcon({
  icon: Icon,
  effect = 'pop',
  active = false,
  className,
}: {
  icon: LucideIcon;
  effect?: IconMotionEffect;
  active?: boolean;
  className?: string;
}) {
  const { whileHover, whileTap } = getMotionVariants(effect);

  return (
    <motion.span
      className={cn('inline-flex shrink-0 items-center justify-center leading-none', className)}
      initial={false}
      animate={active ? { scale: [1, 1.12, 1] } : { scale: 1 }}
      transition={active ? { duration: 0.32, ease: [0.22, 1, 0.36, 1] } : SPRING}
      whileHover={whileHover}
      whileTap={whileTap}
      aria-hidden="true"
    >
      <Icon className="h-[1em] w-[1em]" strokeWidth={1.85} />
    </motion.span>
  );
}

const MODULE_ICON_MAP: Record<string, { icon: LucideIcon; effect: IconMotionEffect }> = {
  infra: { icon: Blocks, effect: 'tilt' },
  auth: { icon: ShieldCheck, effect: 'pop' },
  tasks: { icon: CheckSquare, effect: 'pop' },
  calendar: { icon: CalendarDays, effect: 'bounce' },
  habits: { icon: Flame, effect: 'tilt' },
  nutrition: { icon: Salad, effect: 'bounce' },
  finance: { icon: Wallet, effect: 'pop' },
  ai: { icon: Sparkles, effect: 'tilt' },
  notes: { icon: FileText, effect: 'pop' },
  analytics: { icon: BarChart3, effect: 'bounce' },
  M1: { icon: Globe, effect: 'spin' },
  M2: { icon: Users, effect: 'pop' },
  M3: { icon: Smartphone, effect: 'bounce' },
  M4: { icon: Bot, effect: 'tilt' },
  M5: { icon: Dumbbell, effect: 'tilt' },
  M6: { icon: Crown, effect: 'bounce' },
};

export function ModuleIcon({
  moduleKey,
  className = 'text-base',
}: {
  moduleKey: string;
  className?: string;
}) {
  const entry = MODULE_ICON_MAP[moduleKey] ?? { icon: Sparkles, effect: 'pop' as const };
  return <MotionIcon icon={entry.icon} effect={entry.effect} className={className} />;
}

/** Strips leading decorative emoji glyphs from roadmap JSON milestone titles. */
export function stripLeadingEmoji(text: string): string {
  return text.replace(/^[\p{Extended_Pictographic}\uFE0F\u200D]+\s*/u, '');
}
