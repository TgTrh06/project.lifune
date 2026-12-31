'use client';

import React, { useCallback, useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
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
  Star,
  Timer,
  type LucideIcon,
} from 'lucide-react';
import { LifuneMark } from '@/components/dreamy/sky-accents';
import { MartenMascot } from '@/components/marten/marten-mascot';
import { CharacterAvatar } from '@/components/character/character-avatar';
import { AvatarStudioDrawer } from '@/components/character/avatar-studio-drawer';
import { PeekingReminderOverlay } from '@/components/character/peeking-reminder-overlay';
import { NudgeComposerDrawer } from '@/components/character/nudge-composer-drawer';
import { StarJarDrawer } from '@/components/character/star-jar-drawer';
import { FocusBuddyWidget } from '@/components/character/focus-buddy-widget';
import { AppearancePanel } from '@/components/ui/palette-controls';
import { AnchoredPopover } from '@/components/ui/anchored-popover';
import { CommandPalette } from '@/components/layout/command-palette';
import { QuickAiDrawer } from '@/components/layout/quick-ai-drawer';
import { SpaceIcon, SpaceSwitcherPanel } from '@/components/layout/space-switcher';
import { PALETTES, useTheme } from '@/providers/theme-provider';
import { useI18n } from '@/providers/i18n-provider';
import { getSpaceDisplayName, useWorkspace } from '@/providers/workspace-provider';
import { useCompanion } from '@/providers/companion-provider';
import { cn } from '@/lib/utils';

const COLLAPSE_KEY = 'lifune.sidebar-collapsed';

interface NavEntry {
  href: string;
  label: string;
  icon: LucideIcon;
}

export function AppShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const { palette, resolvedMode, zoom, zoomIn, zoomOut, resetZoom } = useTheme();
  const { locale, t } = useI18n();
  const { activeSpace, workspaceType } = useWorkspace();
  const {
    activeActor,
    otherMember,
    activePeeks,
    readyCapsulesCount,
    openStudioFor,
    setComposerOpen,
    openStarJarTab,
    focus,
    setFocusOpen,
  } = useCompanion();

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
    setMobileSheetOpen(false);
    setSpaceOpen(false);
    setThemeOpen(false);
    setMobileThemeOpen(false);
    if (pathname === '/ai') {
      setAiDrawerOpen(false);
    }
  }, [pathname]);

  const currentPalette = PALETTES.find((p) => p.id === palette) ?? PALETTES[0];
  const currentSwatch =
    resolvedMode === 'dark' ? currentPalette.accentDark : currentPalette.accentLight;
  const activeSpaceName = getSpaceDisplayName(activeSpace, locale);

  const lifeItems: readonly NavEntry[] = [
    { href: '/dashboard', label: t.nav.dashboard, icon: LayoutDashboard },
    { href: '/tasks', label: t.nav.tasks, icon: CheckSquare },
    { href: '/calendar', label: t.nav.calendar, icon: CalendarDays },
    { href: '/habits', label: t.nav.habits, icon: Flame },
    ...(workspaceType === 'PERSONAL'
      ? [{ href: '/nutrition', label: t.nav.nutrition, icon: Salad }]
      : []),
    { href: '/finance', label: t.nav.finance, icon: Wallet },
    { href: '/ai', label: t.nav.ai, icon: Sparkles },
  ];

  const systemItems: readonly NavEntry[] = [
    { href: '/roadmap', label: t.nav.roadmap, icon: MapIcon },
    { href: '/api-docs', label: t.nav.apiDocs, icon: Braces },
  ];

  const mobileTabs = [
    { href: '/dashboard', label: t.nav.dashboard, icon: LayoutDashboard },
    { href: '/tasks', label: t.nav.tasks, icon: CheckSquare },
    { href: '/calendar', label: t.nav.calendar, icon: CalendarDays },
    { href: '/finance', label: t.nav.finance, icon: Wallet },
  ];

  const isRouteActive = (href: string) =>
    href === '/' ? pathname === '/' : pathname === href || pathname.startsWith(`${href}/`);

  const moreTabActive =
    mobileSheetOpen ||
    isRouteActive('/habits') ||
    isRouteActive('/nutrition') ||
    isRouteActive('/ai') ||
    isRouteActive('/roadmap') ||
    isRouteActive('/api-docs');

  return (
    <div className="flex h-[100dvh] w-full flex-col overflow-hidden bg-[var(--sidebar-bg)] text-foreground lg:flex-row">
      {/* Desktop Collapsible Sidebar */}
      <aside
        className={cn(
          'relative hidden h-full shrink-0 flex-col overflow-hidden bg-[var(--sidebar-bg)] text-[var(--sidebar-fg)] transition-[width] duration-200 lg:flex',
          collapsed ? 'w-[4.75rem]' : 'w-[15.5rem]',
        )}
      >
        {/* Brand row */}
        <div
          className={cn(
            'flex h-[3.75rem] shrink-0 items-center px-3',
            collapsed ? 'justify-center' : 'justify-between',
          )}
        >
          <Link
            href="/"
            className="flex min-w-0 items-center gap-2.5 rounded-xl px-1.5 py-1 hover:bg-[var(--sidebar-hover)]"
            title="Lifune"
          >
            <LifuneMark />
            {!collapsed && (
              <span className="truncate text-[0.95rem] font-semibold tracking-tight">Lifune</span>
            )}
          </Link>
          {!collapsed && (
            <button
              type="button"
              onClick={toggleCollapsed}
              title={`${t.nav.collapseSidebar} ([)`}
              aria-label={t.nav.collapseSidebar}
              className="btn-soft inline-flex h-8 w-8 cursor-pointer items-center justify-center rounded-full text-[var(--sidebar-muted)] hover:bg-[var(--sidebar-hover)] hover:text-foreground"
            >
              <PanelLeftClose className="h-4 w-4" />
            </button>
          )}
        </div>

        {collapsed && (
          <div className="mb-2 flex justify-center">
            <button
              type="button"
              onClick={toggleCollapsed}
              title={`${t.nav.expandSidebar} ([)`}
              aria-label={t.nav.expandSidebar}
              className="btn-soft inline-flex h-8 w-8 cursor-pointer items-center justify-center rounded-full text-[var(--sidebar-muted)] hover:bg-[var(--sidebar-hover)] hover:text-foreground"
            >
              <PanelLeftOpen className="h-4 w-4" />
            </button>
          </div>
        )}

        {/* Multi-Space Switcher */}
        <div className="px-3 pb-2">
          <button
            ref={spaceBtnRef}
            type="button"
            onClick={() => setSpaceOpen((v) => !v)}
            aria-expanded={spaceOpen}
            className={cn(
              'btn-soft flex w-full cursor-pointer items-center rounded-full border border-[var(--sidebar-border)] bg-background/85 text-xs font-medium text-foreground hover:border-primary/40',
              collapsed ? 'h-9 justify-center px-0' : 'h-9 justify-between gap-2 px-3',
            )}
            title={activeSpaceName}
          >
            <span className="flex min-w-0 items-center gap-2">
              <SpaceIcon icon={activeSpace.icon} className="h-3.5 w-3.5 shrink-0 text-primary" />
              {!collapsed && <span className="truncate">{activeSpaceName}</span>}
            </span>
            {!collapsed && (
              <ChevronsUpDown className="h-3.5 w-3.5 shrink-0 text-[var(--sidebar-muted)]" />
            )}
          </button>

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

        {/* Character Quick Strip: Avatar Studio + Peeking Window */}
        {!collapsed ? (
          <div className="grid grid-cols-[1fr_auto] gap-1.5 px-3 pb-2.5">
            <button
              type="button"
              onClick={() => openStudioFor(activeActor.id)}
              className="btn-soft flex cursor-pointer items-center gap-2 rounded-2xl border border-[var(--sidebar-border)] bg-card/85 px-2.5 py-1.5 text-left hover:border-primary/45"
            >
              <CharacterAvatar config={activeActor.avatar} size={30} showBackdrop />
              <div className="min-w-0 flex-1">
                <div className="truncate text-xs font-semibold text-foreground">
                  {activeActor.name}
                </div>
                <div className="truncate text-[0.62rem] text-muted-foreground">
                  {locale === 'en' ? 'Avatar Studio' : 'Sửa nhân vật'}
                </div>
              </div>
            </button>
            <button
              type="button"
              onClick={() => setComposerOpen(true)}
              title={locale === 'en' ? 'Peeking reminder window' : 'Cửa sổ nhân vật ngó'}
              className="btn-soft relative inline-flex h-11 w-11 cursor-pointer items-center justify-center rounded-2xl border border-[var(--sidebar-border)] bg-card/85 hover:border-primary/45"
            >
              <CharacterAvatar
                config={otherMember.avatar}
                expression={activePeeks.length > 0 ? 'mischievous' : 'calm'}
                size={28}
                showBackdrop
              />
              {activePeeks.length > 0 && (
                <span className="absolute -top-1 -right-1 inline-flex h-4 min-w-[1rem] items-center justify-center rounded-full bg-primary px-1 text-[0.6rem] font-bold text-primary-foreground">
                  {activePeeks.length}
                </span>
              )}
            </button>
          </div>
        ) : (
          <div className="flex flex-col items-center gap-1.5 pb-2">
            <button
              type="button"
              onClick={() => openStudioFor(activeActor.id)}
              title={activeActor.name}
              className="btn-soft inline-flex h-10 w-10 cursor-pointer items-center justify-center rounded-full border border-[var(--sidebar-border)] bg-card"
            >
              <CharacterAvatar config={activeActor.avatar} size={30} showBackdrop />
            </button>
            <button
              type="button"
              onClick={() => setComposerOpen(true)}
              title={locale === 'en' ? 'Peek window' : 'Nhắc & chọc ghẹo'}
              className="btn-soft relative inline-flex h-9 w-9 cursor-pointer items-center justify-center rounded-full border border-[var(--sidebar-border)] bg-card"
            >
              <CharacterAvatar config={otherMember.avatar} size={24} showBackdrop />
              {activePeeks.length > 0 && (
                <span className="absolute -top-1 -right-1 inline-flex h-4 min-w-[1rem] items-center justify-center rounded-full bg-primary px-1 text-[0.58rem] font-bold text-primary-foreground">
                  {activePeeks.length}
                </span>
              )}
            </button>
          </div>
        )}

        {/* Quick Search */}
        <div className="px-3 pb-3">
          <button
            type="button"
            onClick={() => setPaletteOpen(true)}
            className={cn(
              'btn-soft flex w-full cursor-pointer items-center rounded-full border border-[var(--sidebar-border)] bg-background/70 text-xs text-[var(--sidebar-muted)] hover:border-primary/40 hover:text-foreground',
              collapsed ? 'h-9 justify-center px-0' : 'h-9 justify-between px-3',
            )}
            title="Ctrl/Cmd + K"
          >
            <span className="flex items-center gap-2">
              <Search className="h-3.5 w-3.5" />
              {!collapsed && <span>{t.nav.searchShortcut}</span>}
            </span>
            {!collapsed && (
              <kbd className="rounded-full border border-border bg-muted px-1.5 py-0.5 font-mono text-[0.6rem]">
                ⌘K
              </kbd>
            )}
          </button>
        </div>

        {/* Nav lists */}
        <nav className="flex-1 space-y-5 overflow-y-auto px-3 pb-4" aria-label="Main navigation">
          <div className="space-y-1">
            {!collapsed && (
              <div className="px-3 pb-1 text-[0.65rem] font-semibold uppercase tracking-wider text-[var(--sidebar-muted)]">
                {t.nav.groupLife}
              </div>
            )}
            {lifeItems.map((item) => {
              const active = isRouteActive(item.href);
              const Icon = item.icon;
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  title={collapsed ? item.label : undefined}
                  className={cn(
                    'btn-soft flex items-center rounded-full text-[0.8125rem] font-medium',
                    collapsed ? 'h-9 justify-center px-0' : 'h-9 gap-2.5 px-3',
                    active
                      ? 'bg-[var(--sidebar-active-bg)] text-[var(--sidebar-active-fg)]'
                      : 'text-[var(--sidebar-muted)] hover:bg-[var(--sidebar-hover)] hover:text-foreground',
                  )}
                >
                  <Icon className={cn('h-4 w-4 shrink-0', active && 'text-primary')} />
                  {!collapsed && <span className="truncate">{item.label}</span>}
                </Link>
              );
            })}
          </div>

          {/* Cozy extras strip */}
          <div className="space-y-1">
            <button
              type="button"
              onClick={() => openStarJarTab('jar')}
              title={locale === 'en' ? 'Star Jar & Capsules' : 'Hũ sao & Hộp thư'}
              className={cn(
                'btn-soft flex w-full cursor-pointer items-center rounded-full text-[0.8125rem] font-medium text-[var(--sidebar-muted)] hover:bg-[var(--sidebar-hover)] hover:text-foreground',
                collapsed ? 'h-9 justify-center px-0' : 'h-9 justify-between px-3',
              )}
            >
              <span className="flex items-center gap-2.5">
                <Star className="h-4 w-4 shrink-0 text-amber-500" />
                {!collapsed && <span>{locale === 'en' ? 'Star Jar' : 'Hũ sao'}</span>}
              </span>
              {!collapsed && readyCapsulesCount > 0 && (
                <span className="rounded-full bg-amber-100 px-1.5 py-0.5 text-[0.6rem] font-bold text-amber-800 dark:bg-amber-900/40 dark:text-amber-200">
                  {readyCapsulesCount}
                </span>
              )}
            </button>
            <button
              type="button"
              onClick={() => setFocusOpen(!focus.open)}
              title="Focus Buddy"
              className={cn(
                'btn-soft flex w-full cursor-pointer items-center rounded-full text-[0.8125rem] font-medium',
                collapsed ? 'h-9 justify-center px-0' : 'h-9 justify-between px-3',
                focus.open || focus.running
                  ? 'bg-[var(--sidebar-active-bg)] text-primary'
                  : 'text-[var(--sidebar-muted)] hover:bg-[var(--sidebar-hover)] hover:text-foreground',
              )}
            >
              <span className="flex items-center gap-2.5">
                <Timer className="h-4 w-4 shrink-0" />
                {!collapsed && <span>Focus Buddy</span>}
              </span>
              {!collapsed && focus.running && (
                <span className="h-2 w-2 rounded-full bg-primary" />
              )}
            </button>
          </div>

          <div className="space-y-1">
            {!collapsed && (
              <div className="px-3 pb-1 text-[0.65rem] font-semibold uppercase tracking-wider text-[var(--sidebar-muted)]">
                {t.nav.groupSystem}
              </div>
            )}
            {systemItems.map((item) => {
              const active = isRouteActive(item.href);
              const Icon = item.icon;
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  title={collapsed ? item.label : undefined}
                  className={cn(
                    'btn-soft flex items-center rounded-full text-[0.8125rem] font-medium',
                    collapsed ? 'h-9 justify-center px-0' : 'h-9 gap-2.5 px-3',
                    active
                      ? 'bg-[var(--sidebar-active-bg)] text-[var(--sidebar-active-fg)]'
                      : 'text-[var(--sidebar-muted)] hover:bg-[var(--sidebar-hover)] hover:text-foreground',
                  )}
                >
                  <Icon className={cn('h-4 w-4 shrink-0', active && 'text-primary')} />
                  {!collapsed && <span className="truncate">{item.label}</span>}
                </Link>
              );
            })}
          </div>
        </nav>

        {/* Bottom Appearance Trigger */}
        <div className="shrink-0 border-t border-[var(--sidebar-border)] p-3">
          <button
            ref={desktopThemeBtnRef}
            type="button"
            onClick={() => setThemeOpen((v) => !v)}
            aria-expanded={themeOpen}
            className={cn(
              'btn-soft flex w-full cursor-pointer items-center rounded-full border border-[var(--sidebar-border)] bg-background/85 text-xs font-medium text-foreground hover:border-primary/40',
              collapsed ? 'h-9 justify-center px-0' : 'h-9 justify-between px-3',
            )}
            title={`${currentPalette.name} · ${zoom}%`}
          >
            <span className="flex min-w-0 items-center gap-2">
              <span
                className="flex h-4 w-4 shrink-0 items-center justify-center rounded-md border border-black/15"
                style={{ backgroundColor: currentPalette.outerSwatch }}
              >
                <span className="h-2 w-2 rounded-xs" style={{ backgroundColor: currentSwatch }} />
              </span>
              {!collapsed && <span className="truncate">{currentPalette.name}</span>}
            </span>
            {!collapsed && (
              <span className="flex shrink-0 items-center gap-1.5 text-[var(--sidebar-muted)]">
                <span className="font-mono text-[0.62rem]">{zoom}%</span>
                {resolvedMode === 'dark' ? (
                  <Moon className="h-3.5 w-3.5" />
                ) : (
                  <Sun className="h-3.5 w-3.5" />
                )}
              </span>
            )}
          </button>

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
      </aside>

      {/* Mobile Top Header */}
      <div className="sky-ribbon-header flex h-[3.25rem] shrink-0 items-center justify-between gap-2 border-b border-[var(--sidebar-border)] bg-[var(--sidebar-bg)] px-3 lg:hidden">
        <div className="flex min-w-0 items-center gap-2">
          <Link href="/" className="shrink-0" aria-label="Lifune">
            <LifuneMark className="h-7 w-7" />
          </Link>
          <button
            type="button"
            onClick={() => openStudioFor(activeActor.id)}
            className="btn-soft inline-flex min-w-0 cursor-pointer items-center gap-1.5 rounded-full border border-border bg-card/90 py-0.5 pl-1 pr-2.5 text-xs font-medium text-foreground"
          >
            <CharacterAvatar config={activeActor.avatar} size={22} showBackdrop />
            <span className="truncate max-w-[5rem]">{activeActor.name}</span>
          </button>
        </div>

        <div className="flex shrink-0 items-center gap-1">
          <button
            type="button"
            onClick={() => setComposerOpen(true)}
            aria-label={locale === 'en' ? 'Peek reminders' : 'Cửa sổ nhân vật ngó'}
            className="btn-soft relative inline-flex h-9 w-9 cursor-pointer items-center justify-center rounded-full border border-border bg-card/90"
          >
            <CharacterAvatar
              config={otherMember.avatar}
              expression={activePeeks.length > 0 ? 'mischievous' : 'calm'}
              size={24}
              showBackdrop
            />
            {activePeeks.length > 0 && (
              <span className="absolute -top-0.5 -right-0.5 inline-flex h-4 min-w-[1rem] items-center justify-center rounded-full bg-primary px-1 text-[0.58rem] font-bold text-primary-foreground">
                {activePeeks.length}
              </span>
            )}
          </button>
          <button
            ref={mobileThemeBtnRef}
            type="button"
            onClick={() => setMobileThemeOpen((v) => !v)}
            aria-label={t.appearance.title}
            className="btn-soft inline-flex h-9 w-9 cursor-pointer items-center justify-center rounded-full text-foreground"
          >
            <Palette className="h-4 w-4 text-primary" />
          </button>
          <button
            type="button"
            onClick={() => setPaletteOpen(true)}
            aria-label={t.nav.searchShortcut}
            className="btn-soft inline-flex h-9 w-9 cursor-pointer items-center justify-center rounded-full text-foreground"
          >
            <Search className="h-4 w-4" />
          </button>

          <AnchoredPopover
            open={mobileThemeOpen}
            anchorRef={mobileThemeBtnRef}
            onClose={() => setMobileThemeOpen(false)}
            preferredSide="bottom"
            align="end"
            className="w-[18.75rem] max-w-[calc(100vw-24px)]"
          >
            <AppearancePanel />
          </AnchoredPopover>
        </div>
      </div>

      {/* Main Content Surface */}
      <div className="flex min-h-0 flex-1 flex-col lg:p-2 lg:pl-0">
        <main
          id="main-content"
          tabIndex={-1}
          className="flex min-h-0 flex-1 flex-col overflow-y-auto bg-background pb-[calc(4.75rem+env(safe-area-inset-bottom))] lg:rounded-2xl lg:border lg:border-border lg:pb-0 lg:shadow-sm"
        >
          {children}
        </main>
      </div>

      {/* Mobile Fixed 5-Tab Bottom Tab Bar */}
      <nav
        aria-label="Mobile bottom navigation"
        className="fixed inset-x-0 bottom-0 z-30 border-t border-border bg-card/95 px-2 pt-1.5 pb-[calc(0.45rem+env(safe-area-inset-bottom))] shadow-[0_-6px_24px_-14px_rgba(0,0,0,0.16)] lg:hidden"
      >
        <div className="grid grid-cols-5 gap-1">
          {mobileTabs.map((tab) => {
            const active = isRouteActive(tab.href);
            const Icon = tab.icon;
            return (
              <Link
                key={tab.href}
                href={tab.href}
                className={cn(
                  'btn-soft flex min-h-[2.75rem] flex-col items-center justify-center gap-0.5 rounded-full px-1 text-[0.65rem] font-medium',
                  active
                    ? 'bg-accent text-primary'
                    : 'text-muted-foreground hover:text-foreground',
                )}
              >
                <Icon className="h-[1.1rem] w-[1.1rem]" />
                <span className="truncate max-w-full">{tab.label}</span>
              </Link>
            );
          })}
          <button
            type="button"
            onClick={() => setMobileSheetOpen(true)}
            className={cn(
              'btn-soft flex min-h-[2.75rem] cursor-pointer flex-col items-center justify-center gap-0.5 rounded-full px-1 text-[0.65rem] font-medium',
              moreTabActive
                ? 'bg-accent text-primary'
                : 'text-muted-foreground hover:text-foreground',
            )}
          >
            <MoreHorizontal className="h-[1.1rem] w-[1.1rem]" />
            <span>{t.nav.more}</span>
          </button>
        </div>
      </nav>

      {/* Mobile "More" Bottom Sheet */}
      {mounted &&
        mobileSheetOpen &&
        createPortal(
          <div
            className="fixed inset-0 z-[80] flex items-end bg-black/40 lg:hidden"
            onClick={() => setMobileSheetOpen(false)}
          >
            <div
              className="hud-enter max-h-[86dvh] w-full space-y-5 overflow-y-auto rounded-t-3xl border-t border-border bg-card px-4 pt-3 pb-[calc(1.75rem+env(safe-area-inset-bottom))] shadow-2xl"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="mx-auto h-1 w-10 rounded-full bg-border" />
              <div className="flex items-center justify-between">
                <span className="text-sm font-semibold">{t.nav.more}</span>
                <button
                  type="button"
                  onClick={() => setMobileSheetOpen(false)}
                  aria-label="Close"
                  className="btn-soft inline-flex h-9 w-9 cursor-pointer items-center justify-center rounded-full bg-muted/60 text-muted-foreground"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>

              {/* Character & Cozy Tools */}
              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={() => {
                    setMobileSheetOpen(false);
                    openStudioFor(activeActor.id);
                  }}
                  className="btn-soft flex min-h-[2.75rem] cursor-pointer items-center gap-2 rounded-2xl border border-border bg-background px-3 text-xs font-medium"
                >
                  <CharacterAvatar config={activeActor.avatar} size={26} showBackdrop />
                  <span>{locale === 'en' ? 'Avatar Studio' : 'Sửa nhân vật'}</span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setMobileSheetOpen(false);
                    setComposerOpen(true);
                  }}
                  className="btn-soft flex min-h-[2.75rem] cursor-pointer items-center gap-2 rounded-2xl border border-border bg-background px-3 text-xs font-medium"
                >
                  <CharacterAvatar config={otherMember.avatar} size={26} showBackdrop />
                  <span>{locale === 'en' ? 'Peek Window' : 'Nhắc & chọc'}</span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setMobileSheetOpen(false);
                    openStarJarTab('jar');
                  }}
                  className="btn-soft flex min-h-[2.75rem] cursor-pointer items-center gap-2 rounded-2xl border border-border bg-background px-3 text-xs font-medium"
                >
                  <Star className="h-4 w-4 text-amber-500" />
                  <span>{locale === 'en' ? 'Star Jar' : 'Hũ sao & Thư'}</span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setMobileSheetOpen(false);
                    setFocusOpen(true);
                  }}
                  className="btn-soft flex min-h-[2.75rem] cursor-pointer items-center gap-2 rounded-2xl border border-border bg-background px-3 text-xs font-medium"
                >
                  <Timer className="h-4 w-4 text-primary" />
                  <span>Focus Buddy</span>
                </button>
              </div>

              <div className="space-y-2 border-t border-border pt-4">
                <SpaceSwitcherPanel onSelect={() => setMobileSheetOpen(false)} />
              </div>

              <div className="grid grid-cols-2 gap-2">
                {[
                  { href: '/habits', label: t.nav.habits, icon: Flame },
                  ...(workspaceType === 'PERSONAL'
                    ? [{ href: '/nutrition', label: t.nav.nutrition, icon: Salad }]
                    : []),
                  { href: '/ai', label: t.nav.ai, icon: Sparkles },
                  { href: '/roadmap', label: t.nav.roadmap, icon: MapIcon },
                  { href: '/api-docs', label: t.nav.apiDocs, icon: Braces },
                ].map((item) => {
                  const Icon = item.icon;
                  return (
                    <Link
                      key={item.href}
                      href={item.href}
                      onClick={() => setMobileSheetOpen(false)}
                      className={cn(
                        'btn-soft flex min-h-[2.75rem] items-center gap-2.5 rounded-2xl border px-3 text-xs font-medium',
                        isRouteActive(item.href)
                          ? 'border-primary/40 bg-accent text-primary'
                          : 'border-border bg-background text-foreground',
                      )}
                    >
                      <Icon className="h-4 w-4" />
                      <span>{item.label}</span>
                    </Link>
                  );
                })}
              </div>

              <div className="space-y-2 border-t border-border pt-4">
                <div className="flex items-center gap-2 text-[0.68rem] font-semibold uppercase tracking-wider text-muted-foreground">
                  <Palette className="h-3.5 w-3.5" />
                  {t.appearance.title}
                </div>
                <AppearancePanel />
              </div>
            </div>
          </div>,
          document.body,
        )}

      {/* Floating Bottom-Right "Ask Marten" Button */}
      {pathname !== '/ai' && !aiDrawerOpen && (
        <div className="fixed right-4 bottom-[calc(4.9rem+env(safe-area-inset-bottom))] z-20 lg:bottom-5">
          <button
            type="button"
            onClick={() => setAiDrawerOpen(true)}
            className="btn-soft inline-flex h-11 cursor-pointer items-center gap-2 rounded-full border border-primary/25 bg-popover pl-2 pr-4 text-xs font-semibold text-popover-foreground shadow-lg hover:border-primary/60 hover:text-primary"
          >
            <MartenMascot size="xs" pose="idle" />
            <span>{t.nav.askAi}</span>
          </button>
        </div>
      )}

      {/* Companion Overlays (zero z-index conflicts) */}
      <PeekingReminderOverlay />
      <AvatarStudioDrawer />
      <NudgeComposerDrawer />
      <StarJarDrawer />
      <FocusBuddyWidget />
      <QuickAiDrawer open={aiDrawerOpen} onClose={() => setAiDrawerOpen(false)} />
      <CommandPalette open={paletteOpen} onClose={() => setPaletteOpen(false)} />
    </div>
  );
}
