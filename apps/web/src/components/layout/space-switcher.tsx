'use client';

import React, { useState } from 'react';
import { motion } from 'motion/react';
import {
  Briefcase,
  Check,
  Coffee,
  Compass,
  Heart,
  Home,
  Plus,
  Trash2,
  User,
  Users,
  type LucideIcon,
} from 'lucide-react';
import { MotionIcon, type IconMotionEffect } from '@/components/ui/motion-icon';
import { BOUNCY_SPRING, SQUISH_TAP } from '@/components/ui/motion-tokens';
import {
  SHARED_SPACE_ICON_KEYS,
  getSpaceDisplayName,
  useWorkspace,
  type SpaceIconKey,
} from '@/providers/workspace-provider';
import { useI18n } from '@/providers/i18n-provider';
import { cn } from '@/lib/utils';

const SPACE_ICON_MAP: Record<SpaceIconKey, { icon: LucideIcon; effect: IconMotionEffect }> = {
  user: { icon: User, effect: 'pop' },
  home: { icon: Home, effect: 'bounce' },
  users: { icon: Users, effect: 'pop' },
  briefcase: { icon: Briefcase, effect: 'tilt' },
  heart: { icon: Heart, effect: 'pulse' },
  compass: { icon: Compass, effect: 'spin' },
  coffee: { icon: Coffee, effect: 'bounce' },
};

export function SpaceIcon({
  icon,
  className,
  active = false,
}: {
  icon: SpaceIconKey;
  className?: string;
  active?: boolean;
}) {
  const entry = SPACE_ICON_MAP[icon] ?? SPACE_ICON_MAP.users;
  return <MotionIcon icon={entry.icon} effect={entry.effect} active={active} className={className} />;
}

export function SpaceSwitcherPanel({ onSelect }: { onSelect?: () => void }) {
  const { locale, t } = useI18n();
  const { spaces, activeSpaceId, activeSpace, setActiveSpaceId, createSharedSpace, deleteSharedSpace } =
    useWorkspace();

  const [creating, setCreating] = useState(false);
  const [name, setName] = useState('');
  const [chosenIcon, setChosenIcon] = useState<SpaceIconKey>('users');

  const personalSpace = spaces.find((s) => s.type === 'PERSONAL') ?? spaces[0];
  const sharedSpaces = spaces.filter((s) => s.type === 'SHARED');

  const handlePick = (id: string) => {
    setActiveSpaceId(id);
    onSelect?.();
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = name.trim();
    if (!trimmed) return;
    createSharedSpace(trimmed, chosenIcon);
    setName('');
    setChosenIcon('users');
    setCreating(false);
    onSelect?.();
  };

  return (
    <div className="space-y-3">
      {/* Personal Space */}
      {personalSpace && (
        <div className="space-y-1.5">
          <div className="px-1 text-[0.6875rem] font-semibold uppercase tracking-wider text-muted-foreground">
            {t.workspace.personalSpace}
          </div>
          <motion.button
            type="button"
            whileHover={{ x: 2 }}
            whileTap={SQUISH_TAP}
            transition={BOUNCY_SPRING}
            onClick={() => handlePick(personalSpace.id)}
            className={cn(
              'flex w-full items-center gap-2.5 rounded-xl border px-2.5 py-2 text-left transition-colors cursor-pointer',
              activeSpaceId === personalSpace.id
                ? 'border-primary/55 bg-primary/10 text-foreground'
                : 'border-border bg-background hover:bg-muted/60',
            )}
          >
            <span
              className={cn(
                'flex h-8 w-8 shrink-0 items-center justify-center rounded-full border',
                activeSpaceId === personalSpace.id
                  ? 'border-primary/35 bg-primary text-primary-foreground'
                  : 'border-border bg-muted/60 text-primary',
              )}
            >
              <SpaceIcon icon={personalSpace.icon} active={activeSpaceId === personalSpace.id} className="text-sm" />
            </span>
            <span className="min-w-0 flex-1 leading-tight">
              <span className="block truncate text-xs font-semibold">
                {getSpaceDisplayName(personalSpace, locale)}
              </span>
              <span className="block truncate text-[0.75rem] text-muted-foreground">
                {t.workspace.personalDesc}
              </span>
            </span>
            {activeSpaceId === personalSpace.id && (
              <MotionIcon icon={Check} effect="pop" className="text-sm text-primary" />
            )}
          </motion.button>
        </div>
      )}

      {/* Shared Spaces */}
      <div className="space-y-1.5 border-t border-border pt-2.5">
        <div className="flex items-center justify-between px-1">
          <span className="text-[0.6875rem] font-semibold uppercase tracking-wider text-muted-foreground">
            {t.workspace.sharedSpaces}
          </span>
          <span className="rounded-full border border-border bg-muted/60 px-2 py-0.5 font-mono text-[0.6875rem] font-semibold text-muted-foreground">
            {sharedSpaces.length}
          </span>
        </div>

        <div className="space-y-1.5">
          {sharedSpaces.map((space) => {
            const active = activeSpaceId === space.id;
            return (
              <div
                key={space.id}
                className={cn(
                  'flex items-center gap-1 rounded-xl border transition-colors',
                  active
                    ? 'border-primary/55 bg-primary/10 text-foreground'
                    : 'border-border bg-background hover:bg-muted/60',
                )}
              >
                <motion.button
                  type="button"
                  whileHover={{ x: 2 }}
                  whileTap={SQUISH_TAP}
                  transition={BOUNCY_SPRING}
                  onClick={() => handlePick(space.id)}
                  className="flex min-w-0 flex-1 items-center gap-2.5 px-2.5 py-2 text-left cursor-pointer"
                >
                  <span
                    className={cn(
                      'flex h-8 w-8 shrink-0 items-center justify-center rounded-full border',
                      active
                        ? 'border-primary/35 bg-primary text-primary-foreground'
                        : 'border-border bg-muted/60 text-primary',
                    )}
                  >
                    <SpaceIcon icon={space.icon} active={active} className="text-sm" />
                  </span>
                  <span className="min-w-0 flex-1 leading-tight">
                    <span className="block truncate text-xs font-semibold">
                      {getSpaceDisplayName(space, locale)}
                    </span>
                    <span className="block truncate text-[0.75rem] text-muted-foreground">
                      {space.memberCount} {t.workspace.membersUnit}
                    </span>
                  </span>
                  {active && <MotionIcon icon={Check} effect="pop" className="text-sm text-primary" />}
                </motion.button>

                {!space.builtIn && (
                  <motion.button
                    type="button"
                    whileTap={SQUISH_TAP}
                    transition={BOUNCY_SPRING}
                    onClick={() => deleteSharedSpace(space.id)}
                    aria-label={`${t.workspace.deleteSpace}: ${getSpaceDisplayName(space, locale)}`}
                    title={t.workspace.deleteSpace}
                    className="mr-1.5 inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-muted-foreground transition-colors hover:bg-destructive/12 hover:text-destructive cursor-pointer"
                  >
                    <MotionIcon icon={Trash2} effect="tilt" className="text-xs" />
                  </motion.button>
                )}
              </div>
            );
          })}
        </div>

        {activeSpace.type === 'SHARED' && (
          <p className="m-0 rounded-xl border border-border bg-muted/45 px-3 py-2 text-[0.75rem] leading-relaxed text-muted-foreground">
            {t.workspace.nutritionNotice}
          </p>
        )}
      </div>

      {/* Inline Create Shared Space Form */}
      <div className="border-t border-border pt-2.5">
        {!creating ? (
          <motion.button
            type="button"
            whileTap={SQUISH_TAP}
            transition={BOUNCY_SPRING}
            onClick={() => setCreating(true)}
            className="flex h-9 w-full items-center justify-center gap-1.5 rounded-full border border-dashed border-border bg-muted/35 text-xs font-semibold text-foreground transition-colors hover:border-primary/50 hover:bg-primary/8 hover:text-primary cursor-pointer"
          >
            <MotionIcon icon={Plus} effect="spin" className="text-sm" />
            <span>{t.workspace.createSpace}</span>
          </motion.button>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-2.5 rounded-xl border border-border bg-muted/35 p-2.5">
            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              maxLength={32}
              autoFocus
              placeholder={t.workspace.createPlaceholder}
              className="h-9 w-full rounded-xl border border-input bg-background px-3 text-base sm:text-xs text-foreground outline-none focus:border-ring"
            />
            <div className="space-y-1">
              <div className="text-[0.6875rem] font-semibold uppercase tracking-wider text-muted-foreground">
                {t.workspace.chooseIcon}
              </div>
              <div className="grid grid-cols-6 gap-1">
                {SHARED_SPACE_ICON_KEYS.map((key) => {
                  const selected = chosenIcon === key;
                  return (
                    <motion.button
                      key={key}
                      type="button"
                      whileTap={SQUISH_TAP}
                      transition={BOUNCY_SPRING}
                      onClick={() => setChosenIcon(key)}
                      aria-label={key}
                      aria-pressed={selected}
                      className={cn(
                        'flex h-8 items-center justify-center rounded-full border transition-colors cursor-pointer',
                        selected
                          ? 'border-primary bg-primary text-primary-foreground'
                          : 'border-border bg-background text-muted-foreground hover:text-foreground',
                      )}
                    >
                      <SpaceIcon icon={key} active={selected} className="text-sm" />
                    </motion.button>
                  );
                })}
              </div>
            </div>
            <div className="flex items-center justify-end gap-1.5">
              <motion.button
                type="button"
                whileTap={SQUISH_TAP}
                transition={BOUNCY_SPRING}
                onClick={() => {
                  setCreating(false);
                  setName('');
                }}
                className="inline-flex h-8 items-center rounded-full border border-border bg-background px-3 text-xs font-medium text-muted-foreground hover:text-foreground cursor-pointer"
              >
                {t.workspace.cancel}
              </motion.button>
              <motion.button
                type="submit"
                whileTap={SQUISH_TAP}
                transition={BOUNCY_SPRING}
                disabled={!name.trim()}
                className="inline-flex h-8 items-center rounded-full bg-primary px-3.5 text-xs font-semibold text-primary-foreground hover:bg-primary-hover disabled:opacity-50 cursor-pointer"
              >
                {t.workspace.createSubmit}
              </motion.button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
}
