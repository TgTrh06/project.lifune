'use client';

import React, { useEffect, useMemo, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { useRouter } from 'next/navigation';
import {
  Braces,
  CalendarDays,
  CloudSun,
  CheckSquare,
  Flame,
  Languages,
  LayoutDashboard,
  Map as MapIcon,
  Palette,
  Salad,
  Search,
  Sparkles,
  Star,
  Timer,
  Wallet,
  X,
} from 'lucide-react';
import { PALETTES, useTheme } from '@/providers/theme-provider';
import { useI18n } from '@/providers/i18n-provider';
import { getSpaceDisplayName, useWorkspace } from '@/providers/workspace-provider';
import { useCompanion } from '@/providers/companion-provider';
import { SpaceIcon } from '@/components/layout/space-switcher';
import { cn } from '@/lib/utils';

interface CommandItem {
  id: string;
  group: string;
  label: string;
  hint?: string;
  icon: React.ComponentType<{ className?: string }>;
  action: () => void;
}

export function CommandPalette({ open, onClose }: { open: boolean; onClose: () => void }) {
  const router = useRouter();
  const { setPalette, toggleSkeletonPreview, cycleSkyPreview } = useTheme();
  const { locale, toggleLocale, t } = useI18n();
  const { spaces, setActiveSpaceId, workspaceType } = useWorkspace();
  const { activeActor, openStudioFor, setComposerOpen, openStarJarTab, setFocusOpen } =
    useCompanion();
  const [query, setQuery] = useState('');
  const [activeIdx, setActiveIdx] = useState(0);
  const [mounted, setMounted] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    setMounted(true);
  }, []);

  useEffect(() => {
    if (!open) return;
    setQuery('');
    setActiveIdx(0);
    const id = requestAnimationFrame(() => inputRef.current?.focus());
    return () => cancelAnimationFrame(id);
  }, [open]);

  const commands = useMemo<CommandItem[]>(() => {
    const navItems: CommandItem[] = [
      { id: 'nav-dash', group: t.palette.groups.nav, label: t.nav.dashboard, icon: LayoutDashboard, action: () => router.push('/dashboard') },
      { id: 'nav-tasks', group: t.palette.groups.nav, label: t.nav.tasks, icon: CheckSquare, action: () => router.push('/tasks') },
      { id: 'nav-cal', group: t.palette.groups.nav, label: t.nav.calendar, icon: CalendarDays, action: () => router.push('/calendar') },
      { id: 'nav-habits', group: t.palette.groups.nav, label: t.nav.habits, icon: Flame, action: () => router.push('/habits') },
      ...(workspaceType === 'PERSONAL'
        ? [{ id: 'nav-nut', group: t.palette.groups.nav, label: t.nav.nutrition, icon: Salad, action: () => router.push('/nutrition') }]
        : []),
      { id: 'nav-fin', group: t.palette.groups.nav, label: t.nav.finance, icon: Wallet, action: () => router.push('/finance') },
      { id: 'nav-ai', group: t.palette.groups.nav, label: t.nav.ai, icon: Sparkles, action: () => router.push('/ai') },
      { id: 'nav-road', group: t.palette.groups.nav, label: t.nav.roadmap, icon: MapIcon, action: () => router.push('/roadmap') },
      { id: 'nav-api', group: t.palette.groups.nav, label: t.nav.apiDocs, icon: Braces, action: () => router.push('/api-docs') },
    ];

    const spaceItems: CommandItem[] = spaces.map((sp) => {
      const name = getSpaceDisplayName(sp, locale);
      return {
        id: `sp-${sp.id}`,
        group: t.palette.groups.workspace,
        label: `${t.palette.switchTo}: ${name}`,
        icon: () => <SpaceIcon icon={sp.icon} className="h-4 w-4 text-primary" />,
        action: () => setActiveSpaceId(sp.id),
      };
    });

    const toolItems: CommandItem[] = [
      {
        id: 'tool-studio',
        group: t.palette.groups.tools,
        label: locale === 'en' ? 'Open Avatar Studio' : 'Mở Xưởng Nhân Vật (9 lớp SVG)',
        icon: Sparkles,
        action: () => openStudioFor(activeActor.id),
      },
      {
        id: 'tool-peek',
        group: t.palette.groups.tools,
        label: locale === 'en' ? 'Send Peeking Reminder / Nudge' : 'Gửi lời nhắc ngó màn hình',
        icon: Sparkles,
        action: () => setComposerOpen(true),
      },
      {
        id: 'tool-jar',
        group: t.palette.groups.tools,
        label: locale === 'en' ? 'Open Star Jar & Time Capsule' : 'Mở Hũ sao & Hộp thư tương lai',
        icon: Star,
        action: () => openStarJarTab('jar'),
      },
      {
        id: 'tool-focus',
        group: t.palette.groups.tools,
        label: locale === 'en' ? 'Toggle Focus Buddy' : 'Bật / Tắt Focus Buddy',
        icon: Timer,
        action: () => setFocusOpen(true),
      },
      {
        id: 'tool-sky',
        group: t.palette.groups.appearance,
        label: locale === 'en' ? 'Cycle Sky Mood preview' : 'Chuyển khung giờ Bầu trời',
        icon: CloudSun,
        action: cycleSkyPreview,
      },
      {
        id: 'tool-skel',
        group: t.palette.groups.tools,
        label: t.palette.toggleSkeleton,
        icon: LayoutDashboard,
        action: toggleSkeletonPreview,
      },
      {
        id: 'tool-lang',
        group: t.palette.groups.tools,
        label: t.palette.toggleLang,
        icon: Languages,
        action: toggleLocale,
      },
    ];

    const paletteItems: CommandItem[] = PALETTES.map((p) => ({
      id: `pal-${p.id}`,
      group: t.palette.groups.appearance,
      label: p.name,
      hint: locale === 'en' ? p.taglineEn : p.taglineVi,
      icon: Palette,
      action: () => setPalette(p.id),
    }));

    return [...navItems, ...toolItems, ...spaceItems, ...paletteItems];
  }, [
    activeActor.id,
    cycleSkyPreview,
    locale,
    openStarJarTab,
    openStudioFor,
    router,
    setActiveSpaceId,
    setComposerOpen,
    setFocusOpen,
    setPalette,
    spaces,
    t,
    toggleLocale,
    toggleSkeletonPreview,
    workspaceType,
  ]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return commands;
    return commands.filter(
      (c) =>
        c.label.toLowerCase().includes(q) ||
        c.group.toLowerCase().includes(q) ||
        (c.hint && c.hint.toLowerCase().includes(q)),
    );
  }, [commands, query]);

  if (!mounted || !open) return null;

  const runItem = (item: CommandItem) => {
    item.action();
    onClose();
  };

  return createPortal(
    <div
      className="fixed inset-0 z-[95] flex items-start justify-center bg-black/40 p-4 pt-[12vh]"
      role="dialog"
      aria-modal="true"
      onClick={onClose}
    >
      <div
        className="hud-enter w-full max-w-[34rem] overflow-hidden rounded-2xl border border-border bg-popover shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center gap-2.5 border-b border-border px-4 py-3">
          <Search className="h-4 w-4 text-muted-foreground" />
          <input
            ref={inputRef}
            type="text"
            value={query}
            onChange={(e) => {
              setQuery(e.target.value);
              setActiveIdx(0);
            }}
            onKeyDown={(e) => {
              if (e.key === 'ArrowDown') {
                e.preventDefault();
                setActiveIdx((i) => Math.min(filtered.length - 1, i + 1));
              } else if (e.key === 'ArrowUp') {
                e.preventDefault();
                setActiveIdx((i) => Math.max(0, i - 1));
              } else if (e.key === 'Enter' && filtered[activeIdx]) {
                e.preventDefault();
                runItem(filtered[activeIdx]);
              } else if (e.key === 'Escape') {
                onClose();
              }
            }}
            placeholder={t.palette.placeholder}
            className="w-full bg-transparent text-base text-foreground outline-none sm:text-sm"
          />
          <button
            type="button"
            onClick={onClose}
            aria-label="Close"
            className="inline-flex h-7 w-7 cursor-pointer items-center justify-center rounded-full text-muted-foreground hover:bg-muted hover:text-foreground"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="max-h-[56vh] overflow-y-auto p-2">
          {filtered.length === 0 ? (
            <div className="px-3 py-8 text-center text-xs text-muted-foreground">
              {t.palette.empty}
            </div>
          ) : (
            filtered.map((item, idx) => {
              const Icon = item.icon;
              return (
                <button
                  key={item.id}
                  type="button"
                  onMouseEnter={() => setActiveIdx(idx)}
                  onClick={() => runItem(item)}
                  className={cn(
                    'flex w-full cursor-pointer items-center justify-between gap-3 rounded-xl px-3 py-2 text-left text-xs',
                    idx === activeIdx
                      ? 'bg-accent text-foreground'
                      : 'text-muted-foreground hover:bg-muted/60 hover:text-foreground',
                  )}
                >
                  <span className="flex min-w-0 items-center gap-2.5">
                    <Icon className="h-4 w-4 shrink-0 text-primary" />
                    <span className="truncate font-medium text-foreground">{item.label}</span>
                    {item.hint && (
                      <span className="hidden truncate text-[0.68rem] text-muted-foreground sm:inline">
                        {item.hint}
                      </span>
                    )}
                  </span>
                  <span className="shrink-0 text-[0.62rem] text-muted-foreground">{item.group}</span>
                </button>
              );
            })
          )}
        </div>
      </div>
    </div>,
    document.body,
  );
}
