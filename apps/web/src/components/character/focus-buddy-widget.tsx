'use client';

import React, { useEffect, useState } from 'react';
import { createPortal } from 'react-dom';
import {
  Check,
  CloudRain,
  Coffee,
  Headphones,
  ListTodo,
  Maximize2,
  Minimize2,
  Moon,
  Pause,
  Play,
  Plus,
  RotateCcw,
  Star,
  Trash2,
  Trees,
  Users,
  Volume2,
  VolumeX,
  X,
  BookOpen,
  User,
} from 'lucide-react';
import type { FocusActivity, FocusAmbience, FocusVenue } from '@lifune/shared';
import { CharacterAvatar } from '@/components/character/character-avatar';
import { FOCUS_VENUE_META, FocusVenueScene } from '@/components/character/focus-venue-scene';
import { FocusDeskStage } from '@/components/character/focus-desk-stage';
import { useCompanion } from '@/providers/companion-provider';
import { useI18n } from '@/providers/i18n-provider';
import { cn } from '@/lib/utils';

const ACTIVITY_CYCLE: readonly FocusActivity[] = ['typing', 'reading', 'lofi', 'sketching'];

const VENUE_ORDER: readonly FocusVenue[] = [
  'coffee-shop',
  'sunset-library',
  'starry-window',
  'pine-cabin',
];

const VENUE_ICONS: Record<FocusVenue, React.ComponentType<{ className?: string }>> = {
  'coffee-shop': Coffee,
  'sunset-library': BookOpen,
  'starry-window': Moon,
  'pine-cabin': Trees,
};

const AMBIENCE_OPTIONS: readonly { id: FocusAmbience; vi: string; en: string }[] = [
  { id: 'off', vi: 'Tắt tiếng', en: 'Mute' },
  { id: 'cafe', vi: 'Quán cà phê', en: 'Café' },
  { id: 'rain', vi: 'Mưa rơi', en: 'Rain' },
  { id: 'library', vi: 'Thư viện', en: 'Library' },
  { id: 'brown-noise', vi: 'Brown noise', en: 'Brown' },
  { id: 'forest', vi: 'Rừng thông', en: 'Forest' },
];

function formatTimer(sec: number): string {
  const m = Math.floor(sec / 60);
  const s = sec % 60;
  return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
}

/**
 * 3-State Focus Room:
 * 1) Mini Pill (compact timer + venue + expand)
 * 2) Floating Card (mini live scene + quick venue/sound controls + fullscreen button)
 * 3) Fullscreen Immersive Focus Room (100% animated scenery + Solo/Friends mode + collapsible checklist)
 */
export function FocusBuddyWidget() {
  const { locale } = useI18n();
  const {
    focus,
    setFocusViewMode,
    startFocus,
    pauseFocus,
    resetFocus,
    setFocusDuration,
    setFocusVenue,
    setFocusMode,
    toggleInviteFriend,
    cheerFriend,
    setFocusAmbience,
    setFocusAmbienceVolume,
    setFocusActivity,
    addFocusTask,
    toggleFocusTask,
    removeFocusTask,
    completeFocusNow,
    authUser,
    friends,
  } = useCompanion();

  const [mounted, setMounted] = useState(false);
  const [panelOpen, setPanelOpen] = useState(true);
  const [newTask, setNewTask] = useState('');

  useEffect(() => {
    setMounted(true);
  }, []);

  useEffect(() => {
    if (focus.viewMode !== 'fullscreen') return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setFocusViewMode('card');
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [focus.viewMode, setFocusViewMode]);

  if (!mounted || focus.viewMode === 'closed') return null;

  const venueMeta = FOCUS_VENUE_META[focus.venue];
  const VenueIcon = VENUE_ICONS[focus.venue];
  const invitedFriends = friends.filter((f) => focus.invitedFriendIds.includes(f.id));

  const handleCycleActivity = () => {
    const idx = ACTIVITY_CYCLE.indexOf(focus.activity);
    setFocusActivity(ACTIVITY_CYCLE[(idx + 1) % ACTIVITY_CYCLE.length]);
  };

  const handleEmptySeatClick = () => {
    const unseated = friends.find((f) => !focus.invitedFriendIds.includes(f.id));
    if (unseated) {
      toggleInviteFriend(unseated.id);
    } else {
      setFocusMode('friends');
      setPanelOpen(true);
    }
  };

  // STATE 1: MINI PILL
  if (focus.viewMode === 'pill') {
    return (
      <div className="hud-enter fixed left-3 bottom-[calc(4.85rem+env(safe-area-inset-bottom))] z-[60] flex items-center gap-1 rounded-full border border-primary/30 bg-card/95 p-1 shadow-xl lg:bottom-5 lg:left-[16.25rem]">
        <button
          type="button"
          onClick={focus.running ? pauseFocus : startFocus}
          aria-label={focus.running ? 'Pause' : 'Play'}
          className="btn-soft inline-flex h-8 w-8 cursor-pointer items-center justify-center rounded-full bg-primary text-primary-foreground"
        >
          {focus.running ? <Pause className="h-3.5 w-3.5" /> : <Play className="h-3.5 w-3.5" />}
        </button>
        <button
          type="button"
          onClick={() => setFocusViewMode('card')}
          className="flex cursor-pointer items-center gap-1.5 px-2 text-xs font-semibold text-foreground"
        >
          <VenueIcon className="h-3.5 w-3.5 text-primary" />
          <span className="font-mono tabular-nums">{formatTimer(focus.remainingSeconds)}</span>
        </button>
        <button
          type="button"
          onClick={() => setFocusViewMode('fullscreen')}
          title={locale === 'en' ? 'Fullscreen Focus Room' : 'Phóng to Toàn màn hình'}
          aria-label="Fullscreen"
          className="btn-soft inline-flex h-8 w-8 cursor-pointer items-center justify-center rounded-full text-muted-foreground hover:bg-muted hover:text-foreground"
        >
          <Maximize2 className="h-3.5 w-3.5" />
        </button>
        <button
          type="button"
          onClick={() => setFocusViewMode('closed')}
          aria-label="Close"
          className="btn-soft inline-flex h-7 w-7 cursor-pointer items-center justify-center rounded-full text-muted-foreground hover:bg-muted hover:text-foreground"
        >
          <X className="h-3.5 w-3.5" />
        </button>
      </div>
    );
  }

  // STATE 2: FLOATING COMPACT CARD
  if (focus.viewMode === 'card') {
    return (
      <section
        aria-label="Focus Buddy"
        className="hud-enter fixed inset-x-3 bottom-[calc(4.85rem+env(safe-area-inset-bottom))] z-[60] overflow-hidden rounded-2xl border border-primary/25 bg-card shadow-2xl sm:left-4 sm:right-auto sm:w-[21.5rem] lg:bottom-5 lg:left-[16.25rem]"
      >
        {/* Mini Live Animated Scene Preview with Seated Characters */}
        <div className="relative h-32 w-full overflow-hidden">
          <FocusVenueScene venue={focus.venue} className="absolute inset-0 h-full w-full" />
          <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/35 via-transparent to-black/35" />

          <div className="absolute top-2 inset-x-2.5 z-40 flex items-center justify-between gap-2">
            <span className="inline-flex items-center gap-1 rounded-full bg-black/50 px-2.5 py-0.5 text-[0.65rem] font-semibold text-white">
              <VenueIcon className="h-3 w-3" />
              {locale === 'en' ? venueMeta.labelEn : venueMeta.labelVi}
            </span>
            <div className="flex items-center gap-1">
              <button
                type="button"
                onClick={() => setFocusViewMode('pill')}
                title={locale === 'en' ? 'Minimize to pill' : 'Thu gọn thành thanh nhỏ'}
                aria-label="Minimize"
                className="inline-flex h-7 w-7 cursor-pointer items-center justify-center rounded-full bg-black/50 text-white hover:bg-black/70"
              >
                <Minimize2 className="h-3.5 w-3.5" />
              </button>
              <button
                type="button"
                onClick={() => setFocusViewMode('fullscreen')}
                title={locale === 'en' ? 'Enter Fullscreen Room' : 'Phóng to phòng Focus'}
                aria-label="Fullscreen"
                className="inline-flex h-7 w-7 cursor-pointer items-center justify-center rounded-full bg-black/50 text-white hover:bg-black/70"
              >
                <Maximize2 className="h-3.5 w-3.5" />
              </button>
              <button
                type="button"
                onClick={() => setFocusViewMode('closed')}
                aria-label="Close"
                className="inline-flex h-7 w-7 cursor-pointer items-center justify-center rounded-full bg-black/50 text-white hover:bg-black/70"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            </div>
          </div>

          <div className="pointer-events-none absolute top-9 left-3 z-40 font-mono text-xl font-bold tracking-tight text-white drop-shadow-sm tabular-nums">
            {formatTimer(focus.remainingSeconds)}
          </div>

          <div className="relative z-10 h-full">
            <FocusDeskStage
              venue={focus.venue}
              size="card"
              running={focus.running}
              locale={locale}
              selfName={authUser.name}
              selfAvatar={authUser.avatar}
              selfActivity={focus.activity}
              mode={focus.mode}
              invitedFriends={invitedFriends}
              cheeredFriendId={focus.cheeredFriendId}
            />
          </div>
        </div>

        <div className="space-y-2.5 p-3">
          {/* 4 Venues */}
          <div className="grid grid-cols-4 gap-1">
            {VENUE_ORDER.map((v) => {
              const Icon = VENUE_ICONS[v];
              const active = focus.venue === v;
              return (
                <button
                  key={v}
                  type="button"
                  onClick={() => setFocusVenue(v)}
                  title={locale === 'en' ? FOCUS_VENUE_META[v].labelEn : FOCUS_VENUE_META[v].labelVi}
                  className={cn(
                    'btn-soft flex h-8 cursor-pointer items-center justify-center gap-1 rounded-lg border text-[0.65rem] font-medium',
                    active
                      ? 'border-primary bg-accent text-primary'
                      : 'border-border bg-background text-muted-foreground hover:text-foreground',
                  )}
                >
                  <Icon className="h-3.5 w-3.5" />
                </button>
              );
            })}
          </div>

          {/* Durations + Mode */}
          <div className="flex items-center justify-between gap-2">
            <div className="flex gap-1">
              {([15, 25, 45] as const).map((min) => (
                <button
                  key={min}
                  type="button"
                  onClick={() => setFocusDuration(min)}
                  className={cn(
                    'btn-soft h-7 cursor-pointer rounded-full border px-2.5 text-[0.68rem] font-medium',
                    focus.durationMinutes === min
                      ? 'border-primary bg-primary text-primary-foreground'
                      : 'border-border bg-background text-muted-foreground',
                  )}
                >
                  {min}p
                </button>
              ))}
            </div>
            <button
              type="button"
              onClick={() => setFocusMode(focus.mode === 'solo' ? 'friends' : 'solo')}
              className="btn-soft inline-flex h-7 cursor-pointer items-center gap-1 rounded-full border border-border bg-background px-2.5 text-[0.65rem] font-medium text-foreground"
            >
              {focus.mode === 'solo' ? (
                <>
                  <User className="h-3 w-3 text-muted-foreground" />
                  {locale === 'en' ? 'Solo' : 'Một mình'}
                </>
              ) : (
                <>
                  <Users className="h-3 w-3 text-primary" />
                  {invitedFriends.length} {locale === 'en' ? 'friends' : 'bạn'}
                </>
              )}
            </button>
          </div>

          {/* Controls */}
          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={focus.running ? pauseFocus : startFocus}
              className="btn-soft inline-flex h-9 flex-1 cursor-pointer items-center justify-center gap-1.5 rounded-full bg-primary text-xs font-semibold text-primary-foreground hover:bg-primary-hover"
            >
              {focus.running ? <Pause className="h-3.5 w-3.5" /> : <Play className="h-3.5 w-3.5" />}
              {focus.running
                ? locale === 'en'
                  ? 'Pause'
                  : 'Tạm dừng'
                : locale === 'en'
                  ? 'Start'
                  : 'Bắt đầu'}
            </button>
            <button
              type="button"
              onClick={resetFocus}
              aria-label="Reset"
              className="btn-soft inline-flex h-9 w-9 cursor-pointer items-center justify-center rounded-full border border-border bg-background text-muted-foreground hover:text-foreground"
            >
              <RotateCcw className="h-3.5 w-3.5" />
            </button>
            <button
              type="button"
              onClick={completeFocusNow}
              title="+1 Sao"
              className="btn-soft inline-flex h-9 cursor-pointer items-center gap-1 rounded-full border border-amber-400/60 bg-amber-100/80 px-2.5 text-[0.68rem] font-semibold text-amber-900 dark:bg-amber-900/30 dark:text-amber-200"
            >
              <Star className="h-3 w-3" />
              +1
            </button>
          </div>
        </div>
      </section>
    );
  }

  // STATE 3: FULLSCREEN IMMERSIVE FOCUS ROOM
  const handleAddChecklist = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTask.trim()) return;
    addFocusTask(newTask);
    setNewTask('');
  };

  return createPortal(
    <div
      className="page-enter fixed inset-0 z-[88] flex flex-col overflow-hidden bg-slate-950 text-white"
      role="dialog"
      aria-modal="true"
      aria-label="Immersive Focus Room"
    >
      {/* 100% Animated Scenery */}
      <FocusVenueScene venue={focus.venue} className="absolute inset-0 h-full w-full" />
      <div className="pointer-events-none absolute inset-0 bg-gradient-to-b from-black/45 via-transparent to-black/55" />

      {/* Slim Floating Top Control Bar */}
      <header className="relative z-10 flex flex-wrap items-center justify-between gap-2 px-4 pt-3.5 pb-2 sm:px-6">
        <div className="flex flex-wrap items-center gap-1.5 rounded-full border border-white/20 bg-black/40 p-1">
          {VENUE_ORDER.map((v) => {
            const Icon = VENUE_ICONS[v];
            const active = focus.venue === v;
            return (
              <button
                key={v}
                type="button"
                onClick={() => setFocusVenue(v)}
                className={cn(
                  'btn-soft inline-flex h-8 cursor-pointer items-center gap-1.5 rounded-full px-3 text-xs font-medium transition-colors',
                  active
                    ? 'bg-white text-slate-900 shadow-sm'
                    : 'text-white/80 hover:bg-white/10 hover:text-white',
                )}
              >
                <Icon className="h-3.5 w-3.5" />
                <span className="hidden md:inline">
                  {locale === 'en' ? FOCUS_VENUE_META[v].labelEn : FOCUS_VENUE_META[v].labelVi}
                </span>
              </button>
            );
          })}
        </div>

        <div className="flex flex-wrap items-center gap-1.5">
          {/* Solo / Friends 1-tap toggle */}
          <div className="inline-flex rounded-full border border-white/20 bg-black/40 p-0.5">
            <button
              type="button"
              onClick={() => setFocusMode('solo')}
              className={cn(
                'inline-flex h-7 cursor-pointer items-center gap-1 rounded-full px-2.5 text-[0.7rem] font-medium',
                focus.mode === 'solo' ? 'bg-white text-slate-900' : 'text-white/75 hover:text-white',
              )}
            >
              <User className="h-3 w-3" />
              {locale === 'en' ? 'Solo' : 'Một mình'}
            </button>
            <button
              type="button"
              onClick={() => setFocusMode('friends')}
              className={cn(
                'inline-flex h-7 cursor-pointer items-center gap-1 rounded-full px-2.5 text-[0.7rem] font-medium',
                focus.mode === 'friends' ? 'bg-white text-slate-900' : 'text-white/75 hover:text-white',
              )}
            >
              <Users className="h-3 w-3" />
              {locale === 'en' ? 'Friends' : 'Bạn bè'}
            </button>
          </div>

          <button
            type="button"
            onClick={() => setPanelOpen((v) => !v)}
            className={cn(
              'btn-soft inline-flex h-8 cursor-pointer items-center gap-1.5 rounded-full border border-white/20 px-3 text-xs font-medium',
              panelOpen ? 'bg-white text-slate-900' : 'bg-black/40 text-white hover:bg-black/55',
            )}
          >
            <ListTodo className="h-3.5 w-3.5" />
            <span className="hidden sm:inline">
              {locale === 'en' ? 'Checklist' : 'Việc & Bạn bè'}
            </span>
          </button>

          <button
            type="button"
            onClick={() => setFocusViewMode('card')}
            title={locale === 'en' ? 'Minimize to card' : 'Thu nhỏ'}
            className="btn-soft inline-flex h-8 cursor-pointer items-center gap-1 rounded-full border border-white/20 bg-black/40 px-2.5 text-xs text-white hover:bg-black/60"
          >
            <Minimize2 className="h-3.5 w-3.5" />
          </button>
          <button
            type="button"
            onClick={() => setFocusViewMode('closed')}
            aria-label="Close"
            className="btn-soft inline-flex h-8 w-8 cursor-pointer items-center justify-center rounded-full border border-white/20 bg-black/40 text-white hover:bg-black/60"
          >
            <X className="h-4 w-4" />
          </button>
        </div>
      </header>

      {/* Main Immersive Stage: Upper-sky Timer + 4-Layer Seated Desk anchored bottom */}
      <div className="relative z-10 flex min-h-0 flex-1 overflow-hidden">
        <div className="flex min-w-0 flex-1 flex-col justify-between overflow-y-auto">
          {/* Upper Sky Timer Pill — completely clears the window horizon, chairs & desk */}
          <div className="flex flex-col items-center px-4 pt-3 sm:pt-5">
            <div className="flex flex-col items-center gap-2.5 rounded-3xl border border-white/20 bg-black/42 px-6 py-4 text-center shadow-2xl">
              <div className="flex items-center gap-2 text-[0.65rem] font-semibold uppercase tracking-widest text-white/75">
                <VenueIcon className="h-3.5 w-3.5" />
                <span>{locale === 'en' ? venueMeta.labelEn : venueMeta.labelVi}</span>
              </div>
              <div className="font-mono text-4xl font-bold leading-none tracking-tight tabular-nums sm:text-5xl">
                {formatTimer(focus.remainingSeconds)}
              </div>
              <div className="flex flex-wrap items-center justify-center gap-1.5">
                {([15, 25, 45] as const).map((min) => (
                  <button
                    key={min}
                    type="button"
                    onClick={() => setFocusDuration(min)}
                    className={cn(
                      'h-6 cursor-pointer rounded-full border px-2.5 text-[0.68rem] font-medium',
                      focus.durationMinutes === min
                        ? 'border-white bg-white text-slate-900'
                        : 'border-white/25 bg-white/10 text-white/85 hover:bg-white/20',
                    )}
                  >
                    {min}p
                  </button>
                ))}
              </div>
              <div className="flex items-center justify-center gap-2">
                <button
                  type="button"
                  onClick={focus.running ? pauseFocus : startFocus}
                  className="btn-soft inline-flex h-9 cursor-pointer items-center gap-1.5 rounded-full bg-white px-5 text-xs font-bold text-slate-900 shadow-md hover:bg-white/90"
                >
                  {focus.running ? <Pause className="h-3.5 w-3.5" /> : <Play className="h-3.5 w-3.5" />}
                  {focus.running
                    ? locale === 'en'
                      ? 'Pause'
                      : 'Tạm dừng'
                    : locale === 'en'
                      ? 'Start'
                      : 'Bắt đầu'}
                </button>
                <button
                  type="button"
                  onClick={resetFocus}
                  aria-label="Reset"
                  className="btn-soft inline-flex h-9 w-9 cursor-pointer items-center justify-center rounded-full border border-white/25 bg-white/10 text-white hover:bg-white/20"
                >
                  <RotateCcw className="h-3.5 w-3.5" />
                </button>
                <button
                  type="button"
                  onClick={completeFocusNow}
                  className="btn-soft inline-flex h-9 cursor-pointer items-center gap-1 rounded-full border border-amber-300/60 bg-amber-300/20 px-3 text-xs font-semibold text-amber-200 hover:bg-amber-300/30"
                >
                  <Star className="h-3 w-3" />
                  +1
                </button>
              </div>
            </div>
          </div>

          {/* True 4-Layer Seated Desk Stage anchored cleanly to bottom edge */}
          <div className="relative mt-auto w-full pt-6">
            <FocusDeskStage
              venue={focus.venue}
              size="fullscreen"
              running={focus.running}
              locale={locale}
              selfName={authUser.name}
              selfAvatar={authUser.avatar}
              selfActivity={focus.activity}
              mode={focus.mode}
              invitedFriends={invitedFriends}
              cheeredFriendId={focus.cheeredFriendId}
              onCycleSelfActivity={handleCycleActivity}
              onCheerFriend={cheerFriend}
              onEmptySeatClick={handleEmptySeatClick}
            />
            <div className="pointer-events-none absolute inset-x-0 bottom-1.5 z-40 hidden justify-center sm:flex">
              <span className="rounded-full bg-black/45 px-3 py-0.5 text-[0.62rem] font-medium text-white/80">
                {locale === 'en'
                  ? 'Click yourself to switch activity · Click empty seat to invite · Click a friend to cheer'
                  : 'Bấm vào mình để đổi hoạt động · Bấm ghế trống để rủ bạn · Bấm bạn để cổ vũ'}
              </span>
            </div>
          </div>
        </div>

        {/* Collapsible Right Panel: Soundscape, Checklist & Friends */}
        {panelOpen && (
          <aside className="hud-enter m-3 ml-0 hidden w-[19.5rem] shrink-0 space-y-4 overflow-y-auto rounded-2xl border border-white/20 bg-black/60 p-4 shadow-2xl lg:block">
            {/* Soundscape */}
            <div className="space-y-2">
              <div className="flex items-center justify-between text-[0.68rem] font-semibold uppercase tracking-wider text-white/75">
                <span className="flex items-center gap-1.5">
                  <Headphones className="h-3.5 w-3.5" />
                  {locale === 'en' ? 'Soundscape' : 'Âm thanh nền'}
                </span>
                <span className="font-mono">{Math.round(focus.ambienceVolume * 100)}%</span>
              </div>
              <div className="flex flex-wrap gap-1.5">
                {AMBIENCE_OPTIONS.map((opt) => (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => setFocusAmbience(opt.id)}
                    className={cn(
                      'inline-flex h-7 cursor-pointer items-center gap-1 rounded-full border px-2.5 text-[0.68rem] font-medium',
                      focus.ambience === opt.id
                        ? 'border-white bg-white text-slate-900'
                        : 'border-white/20 bg-white/10 text-white/80 hover:bg-white/20',
                    )}
                  >
                    {opt.id === 'off' ? <VolumeX className="h-3 w-3" /> : <CloudRain className="h-3 w-3" />}
                    {locale === 'en' ? opt.en : opt.vi}
                  </button>
                ))}
              </div>
              <div className="flex items-center gap-2 pt-1">
                <Volume2 className="h-3.5 w-3.5 text-white/70" />
                <input
                  type="range"
                  min={0.1}
                  max={1}
                  step={0.05}
                  value={focus.ambienceVolume}
                  onChange={(e) => setFocusAmbienceVolume(Number(e.target.value))}
                  aria-label="Ambience volume"
                  className="w-full accent-white"
                />
              </div>
            </div>

            {/* Focus Checklist */}
            <div className="space-y-2 border-t border-white/15 pt-3.5">
              <div className="text-[0.68rem] font-semibold uppercase tracking-wider text-white/75">
                {locale === 'en' ? 'Session Checklist' : 'Việc cần làm phiên này'}
              </div>
              <form onSubmit={handleAddChecklist} className="flex gap-1.5">
                <input
                  type="text"
                  value={newTask}
                  onChange={(e) => setNewTask(e.target.value)}
                  placeholder={locale === 'en' ? 'Add focus task…' : 'Thêm đầu việc…'}
                  className="h-9 min-w-0 flex-1 rounded-xl border border-white/20 bg-white/10 px-3 text-base text-white placeholder:text-white/50 outline-none focus:border-white sm:text-xs"
                />
                <button
                  type="submit"
                  aria-label="Add"
                  className="btn-soft inline-flex h-9 w-9 shrink-0 cursor-pointer items-center justify-center rounded-xl bg-white text-slate-900"
                >
                  <Plus className="h-4 w-4" />
                </button>
              </form>
              <div className="space-y-1.5">
                {focus.checklist.map((item) => (
                  <div
                    key={item.id}
                    className="flex items-center gap-2 rounded-xl border border-white/10 bg-white/10 px-2.5 py-2 text-xs"
                  >
                    <button
                      type="button"
                      onClick={() => toggleFocusTask(item.id)}
                      className={cn(
                        'inline-flex h-5 w-5 shrink-0 cursor-pointer items-center justify-center rounded-md border',
                        item.done
                          ? 'border-emerald-300 bg-emerald-400 text-slate-950'
                          : 'border-white/40 text-transparent',
                      )}
                    >
                      <Check className="h-3 w-3" />
                    </button>
                    <span className={cn('min-w-0 flex-1 truncate', item.done && 'line-through opacity-60')}>
                      {item.title}
                    </span>
                    <button
                      type="button"
                      onClick={() => removeFocusTask(item.id)}
                      aria-label="Remove"
                      className="cursor-pointer text-white/45 hover:text-rose-300"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                ))}
              </div>
            </div>

            {/* Friends sitting together */}
            <div className="space-y-2 border-t border-white/15 pt-3.5">
              <div className="text-[0.68rem] font-semibold uppercase tracking-wider text-white/75">
                {locale === 'en' ? 'Invite friends (up to 3)' : 'Mời bạn ngồi cùng (tối đa 3)'}
              </div>
              <div className="space-y-1.5">
                {friends.map((f) => {
                  const invited = focus.invitedFriendIds.includes(f.id);
                  return (
                    <button
                      key={f.id}
                      type="button"
                      onClick={() => toggleInviteFriend(f.id)}
                      className={cn(
                        'flex w-full cursor-pointer items-center justify-between gap-2 rounded-xl border px-2.5 py-2 text-left text-xs transition-colors',
                        invited
                          ? 'border-amber-300/60 bg-amber-300/15 text-white'
                          : 'border-white/15 bg-white/5 text-white/80 hover:bg-white/15',
                      )}
                    >
                      <span className="flex min-w-0 items-center gap-2">
                        <CharacterAvatar config={f.avatar} size={28} showBackdrop />
                        <span className="min-w-0">
                          <span className="block truncate font-semibold">{f.name}</span>
                          <span className="block truncate text-[0.62rem] text-white/65">
                            {f.focusTask ?? f.tagline}
                          </span>
                        </span>
                      </span>
                      <span className="shrink-0 text-[0.62rem] font-semibold">
                        {invited
                          ? locale === 'en'
                            ? 'Seated'
                            : 'Đang ngồi'
                          : locale === 'en'
                            ? 'Invite'
                            : 'Rủ ngồi'}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>
          </aside>
        )}
      </div>
    </div>,
    document.body,
  );
}
