'use client';

import React, { useCallback, useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { motion, useReducedMotion } from 'motion/react';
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
  Star,
  Timer,
  Users,
  LogOut,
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
import { NAV_PILL_SPRING } from '@/components/ui/motion-tokens';
import { CommandPalette } from '@/components/layout/command-palette';
import { QuickAiDrawer } from '@/components/layout/quick-ai-drawer';
import { PALETTES, useTheme } from '@/providers/theme-provider';
import { useI18n } from '@/providers/i18n-provider';
import { useCompanion } from '@/providers/companion-provider';
import { cn } from '@/lib/utils';

const COLLAPSE_KEY = 'lifune.sidebar-collapsed';

interface NavEntry {
  href: string;
  label: string;
  icon: LucideIcon;
  badge?: number;
}

export function AppShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const prefersReducedMotion = useReducedMotion();
  const { palette, resolvedMode, zoom, zoomIn, zoomOut, resetZoom } = useTheme();
  const { locale, t } = useI18n();
  const {
    authUser,
    activeActor,
    otherMember,
    activePeeks,
    pendingIncomingCount,
    readyCapsulesCount,
    openStudioFor,
    setComposerOpen,
    openStarJarTab,
    focus,
    setFocusViewMode,
    logoutAccount,
  } = useCompanion();

  const [mounted, setMounted] = useState(false);
  const [collapsed, setCollapsed] = useState(false);
  const [paletteOpen, setPaletteOpen] = useState(false);
  const [themeOpen, setThemeOpen] = useState(false);
  const [mobileThemeOpen, setMobileThemeOpen] = useState(false);
  const [mobileSheetOpen, setMobileSheetOpen] = useState(false);
  const [aiDrawerOpen, setAiDrawerOpen] = useState(false);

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
    setThemeOpen(false);
    setMobileThemeOpen(false);
    if (pathname === '/ai') setAiDrawerOpen(false);
  }, [pathname]);

  const currentPalette = PALETTES.find((p) => p.id === palette) ?? PALETTES[0];
  const currentSwatch =
    resolvedMode === 'dark' ? currentPalette.accentDark : currentPalette.accentLight;

  const lifeItems: readonly NavEntry[] = [
    { href: '/dashboard', label: t.nav.dashboard, icon: LayoutDashboard },
    { href: '/tasks', label: t.nav.tasks, icon: CheckSquare },
    { href: '/calendar', label: t.nav.calendar, icon: CalendarDays },
    { href: '/habits', label: t.nav.habits, icon: Flame },
    { href: '/nutrition', label: t.nav.nutrition, icon: Salad },
    { href: '/finance', label: t.nav.finance, icon: Wallet },
    { href: '/friends', label: locale === 'en' ? 'Friends' : 'Bạn bè', icon: Users, badge: pendingIncomingCount },
    { href: '/ai', label: t.nav.ai, icon: Sparkles },
  ];

  const systemItems: readonly NavEntry[] = [
    { href: '/roadmap', label: t.nav.roadmap, icon: MapIcon },
    { href: '/api-docs', label: t.nav.apiDocs, icon: Braces },
  ];

  // Mobile keeps the exact 5 clean tabs requested by user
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
    isRouteActive('/friends') ||
    isRouteActive('/ai') ||
    isRouteActive('/roadmap') ||
    isRouteActive('/api-docs');

  const renderDesktopLink = (item: NavEntry) => {
    const active = isRouteActive(item.href);
    const Icon = item.icon;
    return (
      <Link
        key={item.href}
        href={item.href}
        title={collapsed ? item.label : undefined}
        aria-current={active ? 'page' : undefined}
        className={cn(
          'relative flex h-9 items-center rounded-lg text-[0.8125rem] font-medium transition-colors duration-150',
          collapsed ? 'justify-center px-0' : 'gap-2.5 px-3',
          active
            ? 'font-semibold text-[var(--sidebar-active-fg)]'
            : 'text-[var(--sidebar-muted)] hover:bg-[var(--sidebar-hover)] hover:text-foreground',
        )}
      >
        {active && (
          <motion.span
            layoutId={prefersReducedMotion ? undefined : 'sidebar-active-pill-desktop'}
            transition={NAV_PILL_SPRING}
            aria-hidden="true"
            className="absolute inset-0 overflow-hidden rounded-lg bg-[var(--sidebar-active-bg)] shadow-xs ring-1 ring-primary/20"
          >
            {/* Verune-style 3px left vertical accent bar */}
            <span className="absolute inset-y-2 left-0 w-[3px] rounded-r-full bg-primary" />
          </motion.span>
        )}
        <Icon
          className={cn(
            'relative z-10 h-4 w-4 shrink-0 transition-colors duration-150',
            active && 'text-primary',
          )}
        />
        {!collapsed && <span className="relative z-10 min-w-0 flex-1 truncate">{item.label}</span>}
        {!collapsed && item.badge && item.badge > 0 ? (
          <span className="relative z-10 inline-flex min-w-5 items-center justify-center rounded-full bg-primary px-1.5 py-0.5 font-mono text-[0.62rem] font-bold leading-none text-primary-foreground">
            {item.badge}
          </span>
        ) : null}
      </Link>
    );
  };

  return (
    <div className="flex h-[100dvh] w-full flex-col overflow-hidden bg-[var(--sidebar-bg)] text-foreground lg:flex-row">
      {/* Desktop Collapsible Pastel Sidebar with Verune Gliding Active Pill */}
      <aside
        className={cn(
          'relative hidden h-full shrink-0 flex-col overflow-hidden bg-[var(--sidebar-bg)] text-[var(--sidebar-fg)] transition-[width] duration-200 lg:flex',
          collapsed ? 'w-[4.75rem]' : 'w-[15.25rem]',
        )}
      >
        {/* Brand row */}
        <div
          className={cn(
            'flex h-[3.5rem] shrink-0 items-center px-3',
            collapsed ? 'justify-center' : 'justify-between',
          )}
        >
          <Link
            href="/"
            className="flex min-w-0 items-center gap-2.5 rounded-lg px-1.5 py-1 hover:bg-[var(--sidebar-hover)]"
            title="Lifune"
          >
            <LifuneMark />
            {!collapsed && (
              <span className="truncate text-[0.95rem] font-bold tracking-tight">Lifune</span>
            )}
          </Link>
          {!collapsed && (
            <button
              type="button"
              onClick={toggleCollapsed}
              title={`${t.nav.collapseSidebar} ([)`}
              aria-label={t.nav.collapseSidebar}
              className="btn-soft inline-flex h-8 w-8 cursor-pointer items-center justify-center rounded-lg text-[var(--sidebar-muted)] hover:bg-[var(--sidebar-hover)] hover:text-foreground"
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
              className="btn-soft inline-flex h-8 w-8 cursor-pointer items-center justify-center rounded-lg text-[var(--sidebar-muted)] hover:bg-[var(--sidebar-hover)] hover:text-foreground"
            >
              <PanelLeftOpen className="h-4 w-4" />
            </button>
          </div>
        )}

        {/* Account & Avatar Quick Strip (Replaces old Workspace Switcher) */}
        {!collapsed ? (
          <div className="grid grid-cols-[1fr_auto] gap-1.5 px-3 pb-2.5">
            <button
              type="button"
              onClick={() => openStudioFor(activeActor.id)}
              className="btn-soft flex cursor-pointer items-center gap-2 rounded-xl border border-[var(--sidebar-border)] bg-card/85 px-2.5 py-1.5 text-left hover:border-primary/40"
            >
              <CharacterAvatar config={activeActor.avatar} size={30} showBackdrop />
              <div className="min-w-0 flex-1">
                <div className="truncate text-xs font-semibold text-foreground">
                  {activeActor.name}
                </div>
                <div className="truncate font-mono text-[0.6rem] text-muted-foreground">
                  @{authUser.username}
                </div>
              </div>
            </button>
            <button
              type="button"
              onClick={() => setComposerOpen(true)}
              title={locale === 'en' ? 'Peeking reminder window' : 'Cửa sổ nhân vật ngó'}
              className="btn-soft relative inline-flex h-11 w-11 cursor-pointer items-center justify-center rounded-xl border border-[var(--sidebar-border)] bg-card/85 hover:border-primary/40"
            >
              <CharacterAvatar
                config={otherMember.avatar}
                expression={activePeeks.length > 0 ? 'mischievous' : 'calm'}
                size={28}
                showBackdrop
              />
              {activePeeks.length > 0 && (
                <span className="absolute -top-1 -right-1 inline-flex h-4 min-w-[1rem] items-center justify-center rounded-full bg-primary px-1 text-[0.58rem] font-bold text-primary-foreground">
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
        <div className="px-3 pb-2.5">
          <button
            type="button"
            onClick={() => setPaletteOpen(true)}
            className={cn(
              'btn-soft flex w-full cursor-pointer items-center rounded-lg border border-[var(--sidebar-border)] bg-background/70 text-xs text-[var(--sidebar-muted)] hover:border-primary/40 hover:text-foreground',
              collapsed ? 'h-9 justify-center px-0' : 'h-8.5 justify-between px-3',
            )}
            title="Ctrl/Cmd + K"
          >
            <span className="flex items-center gap-2">
              <Search className="h-3.5 w-3.5" />
              {!collapsed && <span>{t.nav.searchShortcut}</span>}
            </span>
            {!collapsed && (
              <kbd className="rounded border border-border bg-muted px-1.5 py-0.5 font-mono text-[0.58rem]">
                ⌘K
              </kbd>
            )}
          </button>
        </div>

        {/* Nav lists with Verune section dividers */}
        <nav className="flex-1 space-y-4 overflow-y-auto px-2.5 pb-4" aria-label="Main navigation">
          <div className="space-y-0.5">
            {!collapsed && (
              <div className="mb-1.5 flex items-center gap-2 px-3">
                <span className="shrink-0 text-[0.65rem] font-bold uppercase tracking-[0.08em] text-primary">
                  {t.nav.groupLife}
                </span>
                <span className="h-px flex-1 bg-gradient-to-r from-primary/35 to-transparent" />
              </div>
            )}
            {lifeItems.map(renderDesktopLink)}
          </div>

          {/* Cozy Extras */}
          <div className="space-y-0.5">
            {!collapsed && (
              <div className="mb-1.5 flex items-center gap-2 px-3">
                <span className="shrink-0 text-[0.65rem] font-bold uppercase tracking-[0.08em] text-primary">
                  {locale === 'en' ? 'Companion' : 'Đồng hành'}
                </span>
                <span className="h-px flex-1 bg-gradient-to-r from-primary/35 to-transparent" />
              </div>
            )}
            <button
              type="button"
              onClick={() => openStarJarTab('jar')}
              title={locale === 'en' ? 'Star Jar & Capsules' : 'Hũ sao & Hộp thư'}
              className={cn(
                'btn-soft flex h-9 w-full cursor-pointer items-center rounded-lg text-[0.8125rem] font-medium text-[var(--sidebar-muted)] hover:bg-[var(--sidebar-hover)] hover:text-foreground',
                collapsed ? 'justify-center px-0' : 'justify-between px-3',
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
              onClick={() =>
                setFocusViewMode(focus.viewMode === 'closed' ? 'fullscreen' : 'card')
              }
              title="Focus Room"
              className={cn(
                'btn-soft flex h-9 w-full cursor-pointer items-center rounded-lg text-[0.8125rem] font-medium',
                collapsed ? 'justify-center px-0' : 'justify-between px-3',
                focus.viewMode !== 'closed' || focus.running
                  ? 'bg-[var(--sidebar-active-bg)] text-primary'
                  : 'text-[var(--sidebar-muted)] hover:bg-[var(--sidebar-hover)] hover:text-foreground',
              )}
            >
              <span className="flex items-center gap-2.5">
                <Timer className="h-4 w-4 shrink-0" />
                {!collapsed && <span>Focus Room</span>}
              </span>
              {!collapsed && focus.running && <span className="h-2 w-2 rounded-full bg-primary" />}
            </button>
          </div>

          <div className="space-y-0.5">
            {!collapsed && (
              <div className="mb-1.5 flex items-center gap-2 px-3">
                <span className="shrink-0 text-[0.65rem] font-bold uppercase tracking-[0.08em] text-primary">
                  {t.nav.groupSystem}
                </span>
                <span className="h-px flex-1 bg-gradient-to-r from-primary/35 to-transparent" />
              </div>
            )}
            {systemItems.map(renderDesktopLink)}
          </div>
        </nav>

        {/* Bottom Appearance + Sign Out */}
        <div className="shrink-0 space-y-1.5 border-t border-[var(--sidebar-border)] p-3">
          <button
            ref={desktopThemeBtnRef}
            type="button"
            onClick={() => setThemeOpen((v) => !v)}
            aria-expanded={themeOpen}
            className={cn(
              'btn-soft flex w-full cursor-pointer items-center rounded-lg border border-[var(--sidebar-border)] bg-background/85 text-xs font-medium text-foreground hover:border-primary/40',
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
                <span className="font-mono text-[0.6rem]">{zoom}%</span>
                {resolvedMode === 'dark' ? (
                  <Moon className="h-3.5 w-3.5" />
                ) : (
                  <Sun className="h-3.5 w-3.5" />
                )}
              </span>
            )}
          </button>

          {!collapsed && (
            <button
              type="button"
              onClick={() => {
                logoutAccount();
                router.push('/login');
              }}
              className="btn-soft flex h-8 w-full cursor-pointer items-center justify-center gap-1.5 rounded-lg text-[0.7rem] font-medium text-[var(--sidebar-muted)] hover:bg-[var(--sidebar-hover)] hover:text-foreground"
            >
              <LogOut className="h-3.5 w-3.5" />
              <span>{authUser.isDemoMode ? (locale === 'en' ? 'Sign in / Register' : 'Đăng nhập / Đăng ký') : (locale === 'en' ? 'Sign out' : 'Đăng xuất')}</span>
            </button>
          )}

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

      {/* Mobile Top Header (Friends + Avatar shortcut top-right) */}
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
            <span className="max-w-[5rem] truncate">{activeActor.name}</span>
          </button>
        </div>

        <div className="flex shrink-0 items-center gap-1">
          <Link
            href="/friends"
            aria-label={locale === 'en' ? 'Friends' : 'Bạn bè'}
            className="btn-soft relative inline-flex h-9 w-9 items-center justify-center rounded-full border border-border bg-card/90 text-foreground"
          >
            <Users className="h-4 w-4 text-primary" />
            {pendingIncomingCount > 0 && (
              <span className="absolute -top-0.5 -right-0.5 inline-flex h-4 min-w-[1rem] items-center justify-center rounded-full bg-primary px-1 text-[0.58rem] font-bold text-primary-foreground">
                {pendingIncomingCount}
              </span>
            )}
          </Link>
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

      {/* Main Content Inset Canvas */}
      <div className="flex min-h-0 flex-1 flex-col lg:p-2 lg:pl-0">
        <main
          id="main-content"
          tabIndex={-1}
          className="flex min-h-0 flex-1 flex-col overflow-y-auto bg-background pb-[calc(4.75rem+env(safe-area-inset-bottom))] lg:rounded-xl lg:border lg:border-border/90 lg:pb-0 lg:shadow-xs"
        >
          {children}
        </main>
      </div>

      {/* Mobile Fixed 5-Tab Bottom Tab Bar (exact 5 tabs kept) */}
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
                  'btn-soft flex min-h-[2.75rem] flex-col items-center justify-center gap-0.5 rounded-xl px-1 text-[0.65rem] font-medium',
                  active ? 'bg-accent text-primary' : 'text-muted-foreground hover:text-foreground',
                )}
              >
                <Icon className="h-[1.1rem] w-[1.1rem]" />
                <span className="max-w-full truncate">{tab.label}</span>
              </Link>
            );
          })}
          <button
            type="button"
            onClick={() => setMobileSheetOpen(true)}
            className={cn(
              'btn-soft flex min-h-[2.75rem] cursor-pointer flex-col items-center justify-center gap-0.5 rounded-xl px-1 text-[0.65rem] font-medium',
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
                    setFocusViewMode('fullscreen');
                  }}
                  className="btn-soft flex min-h-[2.75rem] cursor-pointer items-center gap-2 rounded-2xl border border-border bg-background px-3 text-xs font-medium"
                >
                  <Timer className="h-4 w-4 text-primary" />
                  <span>Focus Room</span>
                </button>
              </div>

              <div className="grid grid-cols-2 gap-2 border-t border-border pt-4">
                {[
                  { href: '/friends', label: locale === 'en' ? 'Friends' : 'Bạn bè', icon: Users },
                  { href: '/habits', label: t.nav.habits, icon: Flame },
                  { href: '/nutrition', label: t.nav.nutrition, icon: Salad },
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
      {pathname !== '/ai' && !aiDrawerOpen && focus.viewMode !== 'fullscreen' && (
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

      {/* Companion Overlays */}
      {focus.viewMode !== 'fullscreen' && <PeekingReminderOverlay />}
      <AvatarStudioDrawer />
      <NudgeComposerDrawer />
      <StarJarDrawer />
      <FocusBuddyWidget />
      <QuickAiDrawer open={aiDrawerOpen} onClose={() => setAiDrawerOpen(false)} />
      <CommandPalette open={paletteOpen} onClose={() => setPaletteOpen(false)} />
    </div>
  );
}
