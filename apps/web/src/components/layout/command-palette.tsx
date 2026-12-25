'use client';

import React, { useEffect, useMemo, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { useRouter } from 'next/navigation';
import { AnimatePresence, motion } from 'motion/react';
import {
  Search,
  LayoutDashboard,
  CheckSquare,
  CalendarDays,
  Flame,
  Salad,
  Wallet,
  Sparkles,
  Map as MapIcon,
  Braces,
  Home,
  Sun,
  Moon,
  Monitor,
  Languages,
  Layers,
  ZoomIn,
  ZoomOut,
} from 'lucide-react';
import { PALETTES, ZOOM_LEVELS, useTheme } from '@/providers/theme-provider';
import { useI18n } from '@/providers/i18n-provider';
import { getSpaceDisplayName, useWorkspace } from '@/providers/workspace-provider';
import { SpaceIcon } from '@/components/layout/space-switcher';
import { MotionIcon } from '@/components/ui/motion-icon';
import { BOUNCY_SPRING, POPOVER_SPRING, SQUISH_TAP } from '@/components/ui/motion-tokens';
import { cn } from '@/lib/utils';

interface PaletteAction {
  id: string;
  group: string;
  label: string;
  keywords: string;
  icon: React.ReactNode;
  run: () => void;
}

export function CommandPalette({
  open,
  onClose,
}: {
  open: boolean;
  onClose: () => void;
}) {
  const router = useRouter();
  const { setMode, setPalette, setZoom, toggleSkeletonPreview } = useTheme();
  const { locale, t, toggleLocale } = useI18n();
  const { spaces, setActiveSpaceId } = useWorkspace();
  const [mounted, setMounted] = useState(false);
  const [query, setQuery] = useState('');
  const [selectedIndex, setSelectedIndex] = useState(0);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    setMounted(true);
  }, []);

  useEffect(() => {
    if (open) {
      setQuery('');
      setSelectedIndex(0);
      requestAnimationFrame(() => inputRef.current?.focus());
    }
  }, [open]);

  const actions = useMemo<PaletteAction[]>(() => {
    const nav = (path: string) => () => {
      router.push(path);
      onClose();
    };
    return [
      { id: 'go-portal', group: t.palette.groups.nav, label: t.nav.portal, keywords: 'home portal landing', icon: <MotionIcon icon={Home} effect="bounce" />, run: nav('/') },
      { id: 'go-dash', group: t.palette.groups.nav, label: t.nav.dashboard, keywords: 'dashboard today hom nay', icon: <MotionIcon icon={LayoutDashboard} effect="pop" />, run: nav('/dashboard') },
      { id: 'go-tasks', group: t.palette.groups.nav, label: t.nav.tasks, keywords: 'tasks projects viec', icon: <MotionIcon icon={CheckSquare} effect="pop" />, run: nav('/tasks') },
      { id: 'go-cal', group: t.palette.groups.nav, label: t.nav.calendar, keywords: 'calendar lich google', icon: <MotionIcon icon={CalendarDays} effect="bounce" />, run: nav('/calendar') },
      { id: 'go-habits', group: t.palette.groups.nav, label: t.nav.habits, keywords: 'habits streak thoi quen', icon: <MotionIcon icon={Flame} effect="tilt" />, run: nav('/habits') },
      { id: 'go-nut', group: t.palette.groups.nav, label: t.nav.nutrition, keywords: 'nutrition calories protein dinh duong', icon: <MotionIcon icon={Salad} effect="bounce" />, run: nav('/nutrition') },
      { id: 'go-fin', group: t.palette.groups.nav, label: t.nav.finance, keywords: 'finance vnd budget chi tieu', icon: <MotionIcon icon={Wallet} effect="pop" />, run: nav('/finance') },
      { id: 'go-ai', group: t.palette.groups.nav, label: t.nav.ai, keywords: 'otti otter ai assistant multi-agent tro ly rai ca', icon: <MotionIcon icon={Sparkles} effect="tilt" />, run: nav('/ai') },
      { id: 'go-road', group: t.palette.groups.nav, label: t.nav.roadmap, keywords: 'roadmap build progress tien do', icon: <MotionIcon icon={MapIcon} effect="bounce" />, run: nav('/roadmap') },
      { id: 'go-api', group: t.palette.groups.nav, label: t.nav.apiDocs, keywords: 'api openapi docs stripe', icon: <MotionIcon icon={Braces} effect="tilt" />, run: nav('/api-docs') },
      ...spaces.map((sp) => ({
        id: `ws-${sp.id}`,
        group: t.palette.groups.workspace,
        label: `${t.palette.switchTo}: ${getSpaceDisplayName(sp, locale)}`,
        keywords: `${sp.name} ${sp.nameEn ?? ''} ${sp.type === 'PERSONAL' ? 'personal workspace ca nhan' : 'shared workspace khu vuc chung nhom'}`,
        icon: <SpaceIcon icon={sp.icon} />,
        run: () => { setActiveSpaceId(sp.id); onClose(); },
      })),
      ...ZOOM_LEVELS.map((lvl) => ({
        id: `zoom-${lvl}`,
        group: t.palette.groups.appearance,
        label: `${t.appearance.zoomLabel}: ${lvl}%`,
        keywords: `zoom scale ${lvl} thu phong`,
        icon: <MotionIcon icon={lvl < 100 ? ZoomOut : ZoomIn} effect="pop" />,
        run: () => { setZoom(lvl); onClose(); },
      })),
      { id: 'mode-sys', group: t.palette.groups.appearance, label: `${t.appearance.modeLabel}: ${t.appearance.modes.system}`, keywords: 'theme system', icon: <MotionIcon icon={Monitor} effect="pop" />, run: () => { setMode('system'); onClose(); } },
      { id: 'mode-light', group: t.palette.groups.appearance, label: `${t.appearance.modeLabel}: ${t.appearance.modes.light}`, keywords: 'theme light sang', icon: <MotionIcon icon={Sun} effect="spin" />, run: () => { setMode('light'); onClose(); } },
      { id: 'mode-dark', group: t.palette.groups.appearance, label: `${t.appearance.modeLabel}: ${t.appearance.modes.dark}`, keywords: 'theme dark toi', icon: <MotionIcon icon={Moon} effect="tilt" />, run: () => { setMode('dark'); onClose(); } },
      ...PALETTES.map((p) => ({
        id: `pal-${p.id}`,
        group: t.palette.groups.appearance,
        label: `Palette: ${p.name}`,
        keywords: `color palette ${p.id} ${p.name}`,
        icon: <span className="h-3.5 w-3.5 rounded-full border border-black/15" style={{ backgroundColor: p.accentLight }} />,
        run: () => { setPalette(p.id); onClose(); },
      })),
      { id: 'tool-skel', group: t.palette.groups.tools, label: t.palette.toggleSkeleton, keywords: 'skeleton shimmer organic loading', icon: <MotionIcon icon={Layers} effect="pop" />, run: () => { toggleSkeletonPreview(); router.push('/dashboard'); onClose(); } },
      { id: 'tool-lang', group: t.palette.groups.tools, label: t.palette.toggleLang, keywords: 'language vietnamese english vi en', icon: <MotionIcon icon={Languages} effect="tilt" />, run: () => { toggleLocale(); onClose(); } },
    ];
  }, [locale, onClose, router, setActiveSpaceId, setMode, setPalette, setZoom, spaces, t, toggleLocale, toggleSkeletonPreview]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return actions;
    return actions.filter(
      (a) =>
        a.label.toLowerCase().includes(q) ||
        a.keywords.toLowerCase().includes(q) ||
        a.group.toLowerCase().includes(q),
    );
  }, [actions, query]);

  useEffect(() => {
    setSelectedIndex(0);
  }, [query]);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        onClose();
      } else if (e.key === 'ArrowDown') {
        e.preventDefault();
        setSelectedIndex((i) => Math.min(i + 1, Math.max(0, filtered.length - 1)));
      } else if (e.key === 'ArrowUp') {
        e.preventDefault();
        setSelectedIndex((i) => Math.max(i - 1, 0));
      } else if (e.key === 'Enter' && filtered[selectedIndex]) {
        e.preventDefault();
        filtered[selectedIndex].run();
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [filtered, onClose, open, selectedIndex]);

  if (!mounted) return null;

  const grouped = filtered.reduce<Record<string, PaletteAction[]>>((acc, item) => {
    (acc[item.group] ??= []).push(item);
    return acc;
  }, {});

  let flatIdx = -1;

  return createPortal(
    <AnimatePresence>
      {open && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.16 }}
          className="fixed inset-0 z-[95] flex items-start justify-center bg-black/45 p-4 pt-[12vh] backdrop-blur-[3px]"
          onClick={onClose}
          role="dialog"
          aria-modal="true"
          aria-label="Command Palette"
        >
          <motion.div
            initial={{ opacity: 0, scale: 0.9, y: -12 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.94, y: -8 }}
            transition={POPOVER_SPRING}
            className="w-full max-w-lg rounded-2xl border border-border bg-popover text-popover-foreground shadow-2xl overflow-hidden"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center gap-2.5 border-b border-border px-4 py-3">
              <MotionIcon icon={Search} effect="tilt" className="text-sm text-muted-foreground" />
              <input
                ref={inputRef}
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder={t.palette.placeholder}
                className="w-full bg-transparent text-base sm:text-sm outline-none placeholder:text-muted-foreground"
              />
              <kbd className="hidden sm:inline-flex items-center rounded-full border border-border bg-muted px-2 py-0.5 text-[0.6875rem] font-mono text-muted-foreground">
                ESC
              </kbd>
            </div>

            <div className="max-h-[55vh] overflow-y-auto p-2 space-y-2">
              {filtered.length === 0 ? (
                <div className="py-8 text-center text-xs text-muted-foreground">{t.palette.empty}</div>
              ) : (
                Object.entries(grouped).map(([group, items]) => (
                  <div key={group}>
                    <div className="px-2.5 py-1 text-[0.6875rem] font-semibold uppercase tracking-wider text-muted-foreground">
                      {group}
                    </div>
                    <div className="space-y-0.5">
                      {items.map((item) => {
                        flatIdx += 1;
                        const idx = flatIdx;
                        const active = idx === selectedIndex;
                        return (
                          <motion.button
                            key={item.id}
                            type="button"
                            whileTap={SQUISH_TAP}
                            transition={BOUNCY_SPRING}
                            onMouseEnter={() => setSelectedIndex(idx)}
                            onClick={item.run}
                            className={cn(
                              'flex w-full items-center gap-2.5 rounded-xl px-3 py-2 text-left text-xs font-medium cursor-pointer transition-colors',
                              active ? 'bg-primary/14 text-foreground' : 'text-foreground/85 hover:bg-muted/60',
                            )}
                          >
                            <span className={cn('shrink-0 text-sm', active ? 'text-primary' : 'text-muted-foreground')}>
                              {item.icon}
                            </span>
                            <span className="truncate">{item.label}</span>
                          </motion.button>
                        );
                      })}
                    </div>
                  </div>
                ))
              )}
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>,
    document.body,
  );
}
