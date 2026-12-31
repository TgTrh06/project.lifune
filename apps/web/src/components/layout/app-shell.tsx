'use client';

import React, { useCallback, useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { AnimatePresence, motion } from 'motion/react';
import {
  LayoutDashboard,
  CheckSquare,
  CalendarDays,
  Flame,
  Salad,
  Wallet,
  Sparkles,
  Map as MapIcon,
  Braces,
  Search,
  MoreHorizontal,
  Palette,
  PanelLeftClose,
  PanelLeftOpen,
  X,
  Sun,
  Moon,
  ChevronsUpDown,
  type LucideIcon,
} from 'lucide-react';
import {
  RippleDropLogo,
  SidebarSeaweedHorizon,
} from '@/components/aquatic/aquatic-accents';
import { OttiMascot } from '@/components/otti/otti-mascot';
import { AppearancePanel } from '@/components/ui/palette-controls';
import { AnchoredPopover } from '@/components/ui/anchored-popover';
import { MotionIcon, type IconMotionEffect } from '@/components/ui/motion-icon';
import { SquishyPill } from '@/components/ui/squishy-pill';
import { BOUNCY_SPRING, SQUISH_TAP } from '@/components/ui/motion-tokens';
import { CommandPalette } from '@/components/layout/command-palette';
import { QuickAiDrawer } from '@/components/layout/quick-ai-drawer';
import { SpaceIcon, SpaceSwitcherPanel } from '@/components/layout/space-switcher';
import { PALETTES, useTheme } from '@/providers/theme-provider';
import { useI18n } from '@/providers/i18n-provider';
import { getSpaceDisplayName, useWorkspace } from '@/providers/workspace-provider';
import { cn } from '@/lib/utils';

const COLLAPSE_KEY = 'lifune.sidebar-collapsed';

interface NavEntry {
  href: string;
  label: string;
  icon: LucideIcon;
  effect: IconMotionEffect;
}

export function AppShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const { palette, resolvedMode, zoom, zoomIn, zoomOut, resetZoom } = useTheme();
  const { locale, t } = useI18n();
  const { activeSpace, workspaceType } = useWorkspace();

  const [mounted, setMounted] = useState(false);
  const [collapsed, setCollapsed] = useState(false);
  const [paletteOpen, setPaletteOpen] = useState(false);
  const [spaceOpen, setSpaceOpen] = useState(false);
  const [themeOpen, setThemeOpen] = useState(false);
  const [mobileThemeOpen, setMobileThemeOpen] = useState(false);
  const [mobileSheetOpen, setMobileSheetOpen] = useState(false);
  const [aiDrawerOpen, setAiDrawerOpen] = useState(false);

  const spaceBtnRef = useRef<HTMLButtonElement>(null);
  const desktopThemeBtnRef = useRef<HTMLButtonElement>(null);
  const mobileThemeBtnRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    setMounted(true);
    try {
      setCollapsed(localStorage.getItem(COLLAPSE_KEY) === '1');
    } catch {
      // ignore
    }
  }, []);

  const toggleCollapsed = useCallback(() => {
    setCollapsed((prev) => {
      const next = !prev;
      try {
        localStorage.setItem(COLLAPSE_KEY, next ? '1' : '0');
      } catch {
        // ignore
      }
      return next;
    });
  }, []);

  // Keyboard shortcuts: Ctrl/Cmd+K, Ctrl/Cmd +/-/0 (Zoom), [, Esc
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      const isEditable =
        target &&
        (['input', 'textarea', 'select'].includes(target.tagName.toLowerCase()) ||
          target.isContentEditable);

      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setPaletteOpen((v) => !v);
        return;
      }

      if (e.metaKey || e.ctrlKey) {
        if (e.key === '=' || e.key === '+') {
          e.preventDefault();
          zoomIn();
          return;
        }
        if (e.key === '-') {
          e.preventDefault();
          zoomOut();
          return;
        }
        if (e.key === '0') {
          e.preventDefault();
          resetZoom();
          return;
        }
      }

      if (e.key === 'Escape') {
        setSpaceOpen(false);
        setThemeOpen(false);
        setMobileThemeOpen(false);
        setMobileSheetOpen(false);
        return;
      }

      if (isEditable) return;

      if (e.key === '[') {
        e.preventDefault();
        toggleCollapsed();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [resetZoom, toggleCollapsed, zoomIn, zoomOut]);

  useEffect(() => {
    setMobileSheetOpen((prev) => (prev ? false : prev));
    setSpaceOpen((prev) => (prev ? false : prev));
    setThemeOpen((prev) => (prev ? false : prev));
    setMobileThemeOpen((prev) => (prev ? false : prev));
    if (pathname === '/ai') {
      setAiDrawerOpen((prev) => (prev ? false : prev));
    }
  }, [pathname]);

  const currentPalette = PALETTES.find((p) => p.id === palette) ?? PALETTES[0];
  const currentSwatch =
    resolvedMode === 'dark' ? currentPalette.accentDark : currentPalette.accentLight;

  const lifeNav: NavEntry[] = [
    { href: '/dashboard', label: t.nav.dashboard, icon: LayoutDashboard, effect: 'pop' },
    { href: '/tasks', label: t.nav.tasks, icon: CheckSquare, effect: 'pop' },
    { href: '/calendar', label: t.nav.calendar, icon: CalendarDays, effect: 'bounce' },
    { href: '/habits', label: t.nav.habits, icon: Flame, effect: 'tilt' },
    ...(workspaceType === 'PERSONAL'
      ? [{ href: '/nutrition', label: t.nav.nutrition, icon: Salad, effect: 'bounce' as const }]
      : []),
    { href: '/finance', label: t.nav.finance, icon: Wallet, effect: 'pop' },
    { href: '/ai', label: t.nav.ai, icon: Sparkles, effect: 'tilt' },
  ];

  const systemNav: NavEntry[] = [
    { href: '/roadmap', label: t.nav.roadmap, icon: MapIcon, effect: 'bounce' },
    { href: '/api-docs', label: t.nav.apiDocs, icon: Braces, effect: 'tilt' },
  ];

  const mobileTabs: NavEntry[] = [
    { href: '/dashboard', label: t.nav.dashboard, icon: LayoutDashboard, effect: 'pop' },
    { href: '/tasks', label: t.nav.tasks, icon: CheckSquare, effect: 'pop' },
    { href: '/finance', label: t.nav.finance, icon: Wallet, effect: 'pop' },
    { href: '/ai', label: t.nav.ai, icon: Sparkles, effect: 'tilt' },
  ];

  const isMoreRouteActive = ['/calendar', '/habits', '/nutrition', '/roadmap', '/api-docs'].includes(
    pathname,
  );

  const renderNavLink = (item: NavEntry, rail: boolean) => {
    const active = pathname === item.href;
    return (
      <motion.div
        key={item.href}
        whileHover={rail ? { scale: 1.07 } : { x: 2.5 }}
        whileTap={SQUISH_TAP}
        transition={BOUNCY_SPRING}
      >
        <Link
          href={item.href}
          aria-current={active ? 'page' : undefined}
          title={rail ? item.label : undefined}
          className={cn(
            'relative z-10 flex items-center rounded-full text-[0.8125rem] font-medium transition-colors',
            rail ? 'h-9 w-9 justify-center mx-auto' : 'h-9 w-full gap-2.5 px-3',
            active
              ? 'text-primary-foreground font-semibold'
              : 'text-[var(--sidebar-muted)] hover:bg-[var(--sidebar-hover)] hover:text-[var(--sidebar-fg)]',
          )}
        >
          {active && (
            <motion.span
              layoutId="sidebar-active-bubble"
              transition={BOUNCY_SPRING}
              aria-hidden="true"
              className="absolute inset-0 -z-10 rounded-full bg-primary shadow-xs"
            />
          )}
          <MotionIcon
            icon={item.icon}
            effect={item.effect}
            active={active}
            className="text-base text-current"
          />
          {!rail && <span className="truncate">{item.label}</span>}
        </Link>
      </motion.div>
    );
  };

  return (
    <div className="flex min-h-dvh w-full flex-col bg-[var(--sidebar-bg)] text-foreground">
      {/* Mobile / iPhone 12+ Compact Top Bar */}
      <header className="sticky top-0 z-40 flex min-h-12 items-center justify-between gap-2 border-b border-border bg-[var(--sidebar-bg)] px-3 pt-[env(safe-area-inset-top)] lg:hidden">
        <Link href="/" className="inline-flex min-h-11 items-center gap-2 text-sm font-bold tracking-tight">
          <RippleDropLogo className="h-5 w-5 text-primary" />
          <span>Lifune.</span>
        </Link>

        <div className="flex items-center gap-1">
          <motion.button
            type="button"
            whileTap={SQUISH_TAP}
            transition={BOUNCY_SPRING}
            onClick={() => setMobileSheetOpen(true)}
            className="inline-flex h-8 max-w-[9.5rem] items-center gap-1.5 rounded-full border border-border bg-background px-2.5 text-[0.75rem] font-semibold text-foreground cursor-pointer"
          >
            <SpaceIcon icon={activeSpace.icon} className="text-xs text-primary" />
            <span className="truncate">{getSpaceDisplayName(activeSpace, locale)}</span>
          </motion.button>

          <motion.button
            type="button"
            whileTap={SQUISH_TAP}
            transition={BOUNCY_SPRING}
            onClick={() => setPaletteOpen(true)}
            aria-label={t.nav.searchShortcut}
            className="inline-flex h-9 w-9 items-center justify-center rounded-full text-muted-foreground hover:bg-[var(--sidebar-hover)] hover:text-foreground cursor-pointer"
          >
            <MotionIcon icon={Search} effect="tilt" className="text-base" />
          </motion.button>

          <motion.button
            ref={mobileThemeBtnRef}
            type="button"
            whileTap={SQUISH_TAP}
            transition={BOUNCY_SPRING}
            onClick={() => setMobileThemeOpen((v) => !v)}
            aria-label={t.appearance.title}
            className="inline-flex h-9 w-9 items-center justify-center rounded-full text-muted-foreground hover:bg-[var(--sidebar-hover)] hover:text-foreground cursor-pointer"
          >
            <span
              className="h-4 w-4 rounded-full border border-black/15"
              style={{ backgroundColor: currentSwatch }}
            />
          </motion.button>

          <AnchoredPopover
            open={mobileThemeOpen}
            anchorRef={mobileThemeBtnRef}
            onClose={() => setMobileThemeOpen(false)}
            preferredSide="bottom"
            align="end"
            className="w-[min(19rem,calc(100vw-24px))]"
          >
            <AppearancePanel />
          </AnchoredPopover>
        </div>
      </header>

      <div className="flex min-h-0 flex-1">
        {/* Desktop Sidebar (z-40 + rem-scaled width for synchronized zoom) */}
        <aside
          className={cn(
            'hidden lg:flex z-40 shrink-0 flex-col sticky top-0 h-dvh select-none transition-[width] duration-200',
            collapsed ? 'w-[3.75rem]' : 'w-[14.25rem]',
          )}
        >
          {/* Brand + Collapse Toggle */}
          <div className={cn('flex h-14 items-center px-3', collapsed ? 'justify-center' : 'justify-between')}>
            <Link
              href="/"
              className="inline-flex items-center gap-2 text-sm font-bold tracking-tight text-[var(--sidebar-fg)] overflow-hidden"
              title="Lifune Portal"
            >
              <RippleDropLogo className="h-[1.25rem] w-[1.25rem] text-primary" />
              {!collapsed && <span>Lifune.</span>}
            </Link>
            {!collapsed && (
              <motion.button
                type="button"
                whileTap={SQUISH_TAP}
                transition={BOUNCY_SPRING}
                onClick={toggleCollapsed}
                title={`${t.nav.collapseSidebar} ([)`}
                aria-label={t.nav.collapseSidebar}
                className="inline-flex h-7 w-7 items-center justify-center rounded-full text-[var(--sidebar-muted)] hover:bg-[var(--sidebar-hover)] hover:text-[var(--sidebar-fg)] cursor-pointer"
              >
                <MotionIcon icon={PanelLeftClose} effect="pop" className="text-sm" />
              </motion.button>
            )}
          </div>

          {collapsed && (
            <motion.button
              type="button"
              whileTap={SQUISH_TAP}
              transition={BOUNCY_SPRING}
              onClick={toggleCollapsed}
              title={`${t.nav.expandSidebar} ([)`}
              aria-label={t.nav.expandSidebar}
              className="mx-auto mb-2 inline-flex h-8 w-8 items-center justify-center rounded-full text-[var(--sidebar-muted)] hover:bg-[var(--sidebar-hover)] hover:text-[var(--sidebar-fg)] cursor-pointer"
            >
              <MotionIcon icon={PanelLeftOpen} effect="pop" className="text-base" />
            </motion.button>
          )}

          {/* Quick Search Trigger */}
          <div className="px-2.5 pb-2">
            <motion.button
              type="button"
              whileTap={SQUISH_TAP}
              transition={BOUNCY_SPRING}
              onClick={() => setPaletteOpen(true)}
              className={cn(
                'flex items-center rounded-full border border-[var(--sidebar-border)] bg-background/80 text-[var(--sidebar-muted)] transition-colors hover:bg-background hover:text-foreground cursor-pointer',
                collapsed ? 'h-9 w-9 justify-center mx-auto' : 'h-9 w-full justify-between px-3 text-xs',
              )}
              title="Ctrl/Cmd + K"
            >
              <span className="flex items-center gap-2 min-w-0">
                <MotionIcon icon={Search} effect="tilt" className="text-sm" />
                {!collapsed && <span className="truncate">{t.nav.searchShortcut}</span>}
              </span>
              {!collapsed && (
                <kbd className="rounded-full border border-border bg-muted px-1.5 text-[0.6875rem] font-mono">
                  ⌘K
                </kbd>
              )}
            </motion.button>
          </div>

          {/* Multi-Space Switcher (opens to the right as a bouncy bubble) */}
          <div className="px-2.5 pb-3">
            <motion.button
              ref={spaceBtnRef}
              type="button"
              whileTap={SQUISH_TAP}
              transition={BOUNCY_SPRING}
              onClick={() => {
                setThemeOpen(false);
                setSpaceOpen((v) => !v);
              }}
              aria-expanded={spaceOpen}
              title={getSpaceDisplayName(activeSpace, locale)}
              className={cn(
                'flex items-center border border-[var(--sidebar-border)] bg-background/85 text-left text-foreground transition-colors hover:bg-background cursor-pointer',
                collapsed ? 'h-9 w-9 justify-center mx-auto rounded-full' : 'h-11 w-full gap-2 px-2.5 rounded-2xl',
              )}
            >
              <span
                className={cn(
                  'flex shrink-0 items-center justify-center rounded-full border',
                  collapsed
                    ? 'h-full w-full border-transparent bg-primary text-primary-foreground'
                    : 'h-7 w-7 border-primary/25 bg-primary/10 text-primary',
                )}
              >
                <SpaceIcon
                  icon={activeSpace.icon}
                  active={spaceOpen}
                  className={collapsed ? 'text-base' : 'text-xs'}
                />
              </span>
              {!collapsed && (
                <>
                  <span className="min-w-0 flex-1 leading-tight">
                    <span className="block truncate text-xs font-semibold">
                      {getSpaceDisplayName(activeSpace, locale)}
                    </span>
                    <span className="block truncate text-[0.6875rem] text-muted-foreground">
                      {activeSpace.type === 'PERSONAL'
                        ? t.workspace.personalDesc
                        : `${activeSpace.memberCount} ${t.workspace.membersUnit}`}
                    </span>
                  </span>
                  <MotionIcon icon={ChevronsUpDown} effect="pop" className="text-xs text-muted-foreground" />
                </>
              )}
            </motion.button>

            <AnchoredPopover
              open={spaceOpen}
              anchorRef={spaceBtnRef}
              onClose={() => setSpaceOpen(false)}
              preferredSide="right"
              align="start"
              className="w-[18.75rem]"
            >
              <SpaceSwitcherPanel onSelect={() => setSpaceOpen(false)} />
            </AnchoredPopover>
          </div>

          {/* Navigation Groups */}
          <nav className="flex-1 overflow-y-auto px-2.5 space-y-4">
            <div className="space-y-1">
              {!collapsed && (
                <div className="px-2.5 pb-1 text-[0.6875rem] font-semibold uppercase tracking-wider text-[var(--sidebar-muted)]">
                  {t.nav.groupLife}
                </div>
              )}
              {lifeNav.map((item) => renderNavLink(item, collapsed))}
            </div>

            <div className="space-y-1 border-t border-[var(--sidebar-border)] pt-3">
              {!collapsed && (
                <div className="px-2.5 pb-1 text-[0.6875rem] font-semibold uppercase tracking-wider text-[var(--sidebar-muted)]">
                  {t.nav.groupSystem}
                </div>
              )}
              {systemNav.map((item) => renderNavLink(item, collapsed))}
            </div>
          </nav>

          {/* Aquatic Seaweed Horizon + Right-Opening Appearance Popover Footer */}
          <div className="px-2.5 pb-2.5 pt-1">
            {!collapsed && <SidebarSeaweedHorizon className="-mx-2.5 -mb-1 w-auto" />}
            <div className="border-t border-[var(--sidebar-border)] pt-2">
              <motion.button
                ref={desktopThemeBtnRef}
                type="button"
                whileTap={SQUISH_TAP}
                transition={BOUNCY_SPRING}
                onClick={() => {
                  setSpaceOpen(false);
                  setThemeOpen((v) => !v);
                }}
                className={cn(
                  'flex items-center rounded-full border border-[var(--sidebar-border)] bg-background/85 text-xs font-medium text-foreground transition-colors hover:bg-background cursor-pointer',
                  collapsed ? 'h-9 w-9 justify-center mx-auto' : 'h-9 w-full justify-between px-3',
                )}
                title={`${currentPalette.name} (${resolvedMode}, ${zoom}%)`}
              >
                <span className="flex items-center gap-2 min-w-0">
                  <span
                    className="h-3 w-3 shrink-0 rounded-full"
                    style={{ backgroundColor: currentSwatch }}
                  />
                  {!collapsed && <span className="truncate">{currentPalette.name}</span>}
                </span>
                {!collapsed && (
                  <span className="flex items-center gap-1.5 text-muted-foreground">
                    <span className="font-mono text-[0.6875rem]">{zoom}%</span>
                    <MotionIcon
                      icon={resolvedMode === 'dark' ? Moon : Sun}
                      effect={resolvedMode === 'dark' ? 'tilt' : 'spin'}
                      className="text-xs"
                    />
                  </span>
                )}
              </motion.button>

              <AnchoredPopover
                open={themeOpen}
                anchorRef={desktopThemeBtnRef}
                onClose={() => setThemeOpen(false)}
                preferredSide="right"
                align="end"
                className="w-[18.75rem]"
              >
                <AppearancePanel />
              </AnchoredPopover>
            </div>
          </div>
        </aside>

        {/* Soft Aquatic Inset Workspace Panel (rounded-3xl) */}
        <div className="flex min-w-0 flex-1 flex-col pb-[calc(4.25rem+env(safe-area-inset-bottom))] lg:pb-0 lg:py-2 lg:pr-2">
          <main id="main-content" tabIndex={-1} className="flex min-w-0 flex-1 flex-col">
            <div className="workspace-water-aura flex min-w-0 flex-1 flex-col overflow-x-clip bg-background text-foreground lg:rounded-3xl lg:border lg:border-border">
              {children}
            </div>
          </main>
        </div>
      </div>

      {/* Fixed Bottom Tab Bar (iPhone 12+) with Sliding Bouncy Bubble */}
      <nav
        aria-label="Mobile Navigation"
        className="fixed inset-x-0 bottom-0 z-30 grid grid-cols-5 border-t border-border bg-background px-1.5 pt-1.5 pb-[calc(6px+env(safe-area-inset-bottom))] lg:hidden"
      >
        {mobileTabs.map((tab) => {
          const active = pathname === tab.href;
          return (
            <motion.div key={tab.href} whileTap={SQUISH_TAP} transition={BOUNCY_SPRING}>
              <Link
                href={tab.href}
                aria-current={active ? 'page' : undefined}
                className={cn(
                  'relative z-10 flex min-h-11 flex-col items-center justify-center gap-0.5 rounded-full px-1 text-[0.6875rem] font-medium transition-colors',
                  active ? 'text-primary-foreground font-semibold' : 'text-muted-foreground hover:text-foreground',
                )}
              >
                {active && (
                  <motion.span
                    layoutId="mobile-tab-bubble"
                    transition={BOUNCY_SPRING}
                    aria-hidden="true"
                    className="absolute inset-0.5 -z-10 rounded-full bg-primary shadow-xs"
                  />
                )}
                <MotionIcon icon={tab.icon} effect={tab.effect} active={active} className="text-[1.15rem]" />
                <span className="truncate max-w-full">{tab.label}</span>
              </Link>
            </motion.div>
          );
        })}

        <motion.button
          type="button"
          whileTap={SQUISH_TAP}
          transition={BOUNCY_SPRING}
          onClick={() => setMobileSheetOpen(true)}
          aria-expanded={mobileSheetOpen}
          className={cn(
            'relative z-10 flex min-h-11 flex-col items-center justify-center gap-0.5 rounded-full px-1 text-[0.6875rem] font-medium transition-colors cursor-pointer',
            isMoreRouteActive || mobileSheetOpen
              ? 'text-primary-foreground font-semibold'
              : 'text-muted-foreground hover:text-foreground',
          )}
        >
          {(isMoreRouteActive || mobileSheetOpen) && (
            <motion.span
              layoutId="mobile-tab-bubble"
              transition={BOUNCY_SPRING}
              aria-hidden="true"
              className="absolute inset-0.5 -z-10 rounded-full bg-primary shadow-xs"
            />
          )}
          <MotionIcon icon={MoreHorizontal} effect="pop" className="text-[1.15rem]" />
          <span>{t.nav.more}</span>
        </motion.button>
      </nav>

      {/* Mobile "More" Bottom Sheet (Portaled z-[80], rounded-t-3xl + grab handle) */}
      {mounted &&
        createPortal(
          <AnimatePresence>
            {mobileSheetOpen && (
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.16 }}
                className="fixed inset-0 z-[80] flex items-end bg-black/45 lg:hidden"
                onClick={() => setMobileSheetOpen(false)}
                role="dialog"
                aria-modal="true"
                aria-label={t.nav.more}
              >
                <motion.div
                  initial={{ y: 44, opacity: 0.9 }}
                  animate={{ y: 0, opacity: 1 }}
                  exit={{ y: 36, opacity: 0 }}
                  transition={BOUNCY_SPRING}
                  className="w-full max-h-[85dvh] overflow-y-auto rounded-t-3xl border-t border-border bg-popover p-4 pt-2.5 pb-[calc(18px+env(safe-area-inset-bottom))] shadow-2xl space-y-4"
                  onClick={(e) => e.stopPropagation()}
                >
                  <div className="flex justify-center pb-1" aria-hidden="true">
                    <span className="h-1 w-10 rounded-full bg-border" />
                  </div>

                  <div className="flex items-center justify-between border-b border-border pb-2.5">
                    <div className="flex items-center gap-2 font-bold text-sm">
                      <RippleDropLogo className="h-5 w-5 text-primary" />
                      <span>Lifune.</span>
                    </div>
                    <motion.button
                      type="button"
                      whileTap={SQUISH_TAP}
                      transition={BOUNCY_SPRING}
                      onClick={() => setMobileSheetOpen(false)}
                      className="inline-flex h-9 w-9 items-center justify-center rounded-full text-muted-foreground hover:bg-muted cursor-pointer"
                      aria-label="Close"
                    >
                      <MotionIcon icon={X} effect="spin" className="text-base" />
                    </motion.button>
                  </div>

                  {/* Multi-Space Switcher */}
                  <div className="space-y-1.5">
                    <div className="text-[0.6875rem] font-semibold uppercase tracking-wider text-muted-foreground">
                      {t.workspace.label}
                    </div>
                    <SpaceSwitcherPanel onSelect={() => setMobileSheetOpen(false)} />
                  </div>

                  {/* Secondary Routes */}
                  <div className="grid grid-cols-2 gap-2">
                    {[
                      { href: '/calendar', label: t.nav.calendar, icon: CalendarDays, effect: 'bounce' as const },
                      { href: '/habits', label: t.nav.habits, icon: Flame, effect: 'tilt' as const },
                      ...(workspaceType === 'PERSONAL'
                        ? [{ href: '/nutrition', label: t.nav.nutrition, icon: Salad, effect: 'bounce' as const }]
                        : []),
                      { href: '/roadmap', label: t.nav.roadmap, icon: MapIcon, effect: 'bounce' as const },
                      { href: '/api-docs', label: t.nav.apiDocs, icon: Braces, effect: 'tilt' as const },
                    ].map((item) => {
                      const active = pathname === item.href;
                      return (
                        <Link
                          key={item.href}
                          href={item.href}
                          className={cn(
                            'flex h-11 items-center gap-2.5 rounded-full border px-3.5 text-xs font-semibold',
                            active
                              ? 'border-primary/50 bg-primary/12 text-primary'
                              : 'border-border bg-background text-foreground',
                          )}
                        >
                          <MotionIcon icon={item.icon} effect={item.effect} className="text-base" />
                          <span className="truncate">{item.label}</span>
                        </Link>
                      );
                    })}
                  </div>

                  {/* Appearance controls */}
                  <div className="border-t border-border pt-3">
                    <div className="mb-2 flex items-center gap-1.5 text-[0.6875rem] font-semibold uppercase tracking-wider text-muted-foreground">
                      <MotionIcon icon={Palette} effect="tilt" className="text-xs" />
                      {t.appearance.title}
                    </div>
                    <AppearancePanel />
                  </div>
                </motion.div>
              </motion.div>
            )}
          </AnimatePresence>,
          document.body,
        )}

      {/* Floating Bottom-Right Sticky Bubble "Ask Otti" Button */}
      {pathname !== '/ai' && !aiDrawerOpen && (
        <div className="fixed right-4 bottom-[calc(4.9rem+env(safe-area-inset-bottom))] lg:bottom-5 z-20">
          <SquishyPill strength={4}>
            <button
              type="button"
              onClick={() => setAiDrawerOpen(true)}
              className="inline-flex h-11 cursor-pointer items-center gap-2 rounded-full border border-primary/25 bg-popover pl-2 pr-4 text-xs font-semibold text-popover-foreground shadow-lg transition-colors hover:border-primary/60 hover:text-primary"
            >
              <OttiMascot size="xs" pose="idle" interactive={false} />
              <span>{t.nav.askAi}</span>
            </button>
          </SquishyPill>
        </div>
      )}

      <QuickAiDrawer open={aiDrawerOpen} onClose={() => setAiDrawerOpen(false)} />
      <CommandPalette open={paletteOpen} onClose={() => setPaletteOpen(false)} />
    </div>
  );
}
