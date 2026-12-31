import React from 'react';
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
  return (
    <span
      className={cn(
        'motion-icon',
        `motion-icon--${effect}`,
        active && 'motion-icon--active',
        className,
      )}
      aria-hidden="true"
    >
      <Icon className="h-[1em] w-[1em]" strokeWidth={1.85} />
    </span>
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
