'use client';

import React, { useEffect, useMemo, useRef, useState } from 'react';
import dynamic from 'next/dynamic';
import { useRouter, useSearchParams } from 'next/navigation';
import {
  Coins,
  Hammer,
  Compass,
  Volume2,
  VolumeX,
  RotateCcw,
  StickyNote,
  UserCircle2,
  CheckSquare,
  Wallet,
  CalendarDays,
  Flame,
  Salad,
  Bot,
  Download,
  Upload,
  RefreshCw,
} from 'lucide-react';
import type { PlacedFurniture, RoomModuleId } from '@lifune/shared';
import { getCatalog2D, type CatalogItem2D } from '@/components/game2d/catalog2d';
import { BuildToolbar2D } from '@/components/game2d/BuildToolbar2D';
import { HudPanels2D, type ActiveHudPanel } from '@/components/game2d/HudPanels2D';
import { LifeSimBar } from '@/components/game2d/LifeSimBar';
import { AnchoredPopover } from '@/components/ui/anchored-popover';
import { SpaceIcon } from '@/components/layout/space-switcher';
import { isSfxEnabled, setSfxEnabled, sfx } from '@/lib/sfx';
import { useTheme } from '@/providers/theme-provider';
import { useI18n } from '@/providers/i18n-provider';
import { getSpaceDisplayName, useWorkspace } from '@/providers/workspace-provider';
import { useRoom } from '@/providers/room-provider';
import { cn } from '@/lib/utils';

const PixiRoomCanvas = dynamic(() => import('@/components/game2d/PixiRoomCanvas'), {
  ssr: false,
  loading: () => (
    <div className="flex h-full w-full items-center justify-center bg-background text-xs font-medium text-muted-foreground">
      Loading Cozy 2D Room…
    </div>
  ),
});

export function GameRoomHub() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { resolvedMode } = useTheme();
  const { locale, t } = useI18n();
  const { activeSpace } = useWorkspace();
  const {
    room,
    isPersonal,
    lifeSim,
    coinBurst,
    canPlaceFurniture,
    placeFurniture,
    moveFurniture,
    flipFurniture,
    removeFurniture,
    movePrimaryChibiTo,
    triggerEmote,
    exportRoomJson,
    importRoomJson,
    resetRoom,
  } = useRoom();

  const [buildMode, setBuildMode] = useState(false);
  const [activePanel, setActivePanel] = useState<ActiveHudPanel>(null);
  const [selectedInstanceId, setSelectedInstanceId] = useState<string | null>(null);
  const [placingCatalogId, setPlacingCatalogId] = useState<string | null>(null);
  const [ghostFlipped, setGhostFlipped] = useState(false);
  const [focusTile, setFocusTile] = useState<{ gx: number; gz: number; seq: number } | null>(null);
  const [resetSignal, setResetSignal] = useState(0);
  const [sfxOn, setSfxOn] = useState(true);
  const [menuOpen, setMenuOpen] = useState(false);
  const [toast, setToast] = useState<string | null>(null);

  const menuBtnRef = useRef<HTMLButtonElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const focusSeq = useRef(0);

  useEffect(() => {
    setSfxOn(isSfxEnabled());
  }, []);

  const showToast = (msg: string) => {
    setToast(msg);
    setTimeout(() => setToast(null), 2200);
  };

  useEffect(() => {
    const p = searchParams.get('panel') as RoomModuleId | null;
    if (!p) return;
    if (p === 'nutrition' && !isPersonal) {
      setActivePanel(null);
      return;
    }
    if (['tasks', 'finance', 'calendar', 'habits', 'nutrition', 'ai', 'reminders'].includes(p)) {
      setBuildMode(false);
      setActivePanel(p);
      const targetInst = room.furniture.find((f) => getCatalog2D(f.catalogId)?.module === p);
      if (targetInst) {
        focusSeq.current += 1;
        setFocusTile({ gx: targetInst.gx, gz: targetInst.gz, seq: focusSeq.current });
      }
    }
  }, [searchParams, isPersonal]);

  const selectedInstance = useMemo(
    () => room.furniture.find((f) => f.instanceId === selectedInstanceId) ?? null,
    [room.furniture, selectedInstanceId],
  );

  const openModule = (mod: ActiveHudPanel, target?: { gx: number; gz: number }) => {
    sfx.openHud();
    setBuildMode(false);
    setActivePanel(mod);
    if (target) {
      focusSeq.current += 1;
      setFocusTile({ gx: target.gx, gz: target.gz, seq: focusSeq.current });
    }
  };

  const closePanel = () => {
    setActivePanel(null);
    setResetSignal((n) => n + 1);
    if (searchParams.get('panel')) {
      router.replace('/dashboard', { scroll: false });
    }
  };

  const handleFloorClick = (gx: number, gz: number) => {
    if (buildMode) {
      if (placingCatalogId) {
        const ok = placeFurniture(placingCatalogId, gx, gz, ghostFlipped);
        if (ok) sfx.place();
        else sfx.error();
      } else if (selectedInstance) {
        const ok = moveFurniture(selectedInstance.instanceId, gx, gz);
        if (ok) sfx.place();
        else sfx.error();
      }
      return;
    }
    sfx.step();
    movePrimaryChibiTo(gx, gz);
  };

  const handleFurnitureSelect = (instance: PlacedFurniture, item: CatalogItem2D) => {
    if (buildMode) {
      sfx.pickup();
      setPlacingCatalogId(null);
      setSelectedInstanceId(instance.instanceId);
      return;
    }
    if (item.module) {
      openModule(item.module, { gx: instance.gx, gz: instance.gz });
    } else {
      sfx.pop();
    }
  };

  const handleToggleSfx = () => {
    const next = !sfxOn;
    setSfxEnabled(next);
    setSfxOn(next);
    if (next) sfx.pop();
  };

  const handleExport = () => {
    const blob = new Blob([exportRoomJson()], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `lifune-room-${activeSpace.id}.json`;
    a.click();
    URL.revokeObjectURL(url);
    setMenuOpen(false);
    sfx.pop();
  };

  const handleImportFile = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const raw = await file.text();
    const ok = importRoomJson(raw);
    showToast(ok ? t.room.importOk : t.room.importErr);
    if (ok) sfx.coinChime();
    else sfx.error();
    setMenuOpen(false);
    e.target.value = '';
  };

  const activeRemindersCount = room.reminders.filter((r) => !r.completed).length;

  const dockItems: { id: RoomModuleId; label: string; icon: React.ReactNode }[] = [
    { id: 'tasks', label: t.nav.tasks, icon: <CheckSquare className="h-4 w-4" /> },
    { id: 'finance', label: t.nav.finance, icon: <Wallet className="h-4 w-4" /> },
    { id: 'calendar', label: t.nav.calendar, icon: <CalendarDays className="h-4 w-4" /> },
    { id: 'habits', label: t.nav.habits, icon: <Flame className="h-4 w-4" /> },
    ...(isPersonal
      ? [{ id: 'nutrition' as RoomModuleId, label: t.nav.nutrition, icon: <Salad className="h-4 w-4" /> }]
      : []),
    { id: 'reminders', label: t.room.reminders, icon: <StickyNote className="h-4 w-4" /> },
    { id: 'ai', label: 'Tuni', icon: <Bot className="h-4 w-4" /> },
  ];

  return (
    <div className="relative flex flex-1 min-h-[calc(100dvh-7.5rem)] lg:min-h-[calc(100dvh-1rem)] overflow-hidden lg:rounded-3xl bg-background">
      {/* Persistent PixiJS v8 Cozy 2D Isometric Stage */}
      <div className="absolute inset-0 z-0">
        <PixiRoomCanvas
          gridSize={room.gridSize}
          isDark={resolvedMode === 'dark'}
          furniture={room.furniture}
          reminders={room.reminders}
          chibis={room.chibis}
          coinBurst={coinBurst}
          buildMode={buildMode}
          selectedInstanceId={selectedInstanceId}
          placingCatalogId={placingCatalogId}
          ghostFlipped={ghostFlipped}
          resetSignal={resetSignal}
          focusTile={focusTile}
          canPlaceCheck={(id, gx, gz, fl) => canPlaceFurniture(id, gx, gz, fl)}
          onFloorClick={handleFloorClick}
          onFurnitureSelect={handleFurnitureSelect}
          onReminderClick={() => openModule('reminders')}
          onChibiClick={() => openModule('chibi')}
        />
      </div>

      {/* Top Game HUD Bar */}
      <div className="pointer-events-none absolute inset-x-0 top-0 z-20 flex flex-wrap items-start justify-between gap-2 p-3 sm:p-4">
        <div className="pointer-events-auto flex flex-wrap items-center gap-1.5">
          <div className="inline-flex h-9 items-center gap-1.5 rounded-full border border-border bg-popover/92 px-3 text-xs font-semibold shadow-sm">
            <SpaceIcon icon={activeSpace.icon} className="text-xs text-primary" />
            <span>{getSpaceDisplayName(activeSpace, locale)}</span>
            <span className="font-mono text-[0.65rem] text-muted-foreground">
              {room.gridSize}×{room.gridSize}
            </span>
          </div>

          <div className="inline-flex items-center rounded-full border border-border bg-popover/92 p-0.5 shadow-sm">
            <button
              type="button"
              onClick={() => {
                sfx.pop();
                setBuildMode(false);
                setPlacingCatalogId(null);
                setSelectedInstanceId(null);
              }}
              className={cn(
                'inline-flex h-8 items-center gap-1 rounded-full px-2.5 text-xs font-semibold cursor-pointer transition-colors',
                !buildMode ? 'bg-primary text-primary-foreground' : 'text-muted-foreground hover:text-foreground',
              )}
            >
              <Compass className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">{t.room.liveMode}</span>
            </button>
            <button
              type="button"
              onClick={() => {
                sfx.pop();
                setBuildMode(true);
                setActivePanel(null);
              }}
              className={cn(
                'inline-flex h-8 items-center gap-1 rounded-full px-2.5 text-xs font-semibold cursor-pointer transition-colors',
                buildMode ? 'bg-primary text-primary-foreground' : 'text-muted-foreground hover:text-foreground',
              )}
            >
              <Hammer className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">{t.room.buildMode}</span>
            </button>
          </div>
        </div>

        <div className="pointer-events-auto flex flex-wrap items-center gap-1.5">
          <div className="inline-flex h-9 items-center gap-1 rounded-full border border-amber-500/35 bg-popover/92 px-3 font-mono text-xs font-bold text-amber-600 dark:text-amber-300 shadow-sm">
            <Coins className="h-3.5 w-3.5" />
            <span>{room.wallet.coins}</span>
          </div>

          <button
            type="button"
            onClick={() => openModule('reminders')}
            className="inline-flex h-9 items-center gap-1 rounded-full border border-border bg-popover/92 px-2.5 text-xs font-semibold shadow-sm hover:bg-muted cursor-pointer"
            title={t.room.reminders}
          >
            <StickyNote className="h-3.5 w-3.5 text-primary" />
            <span className="font-mono">{activeRemindersCount}</span>
          </button>

          <button
            type="button"
            onClick={() => openModule('chibi')}
            className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-border bg-popover/92 shadow-sm hover:bg-muted cursor-pointer"
            title={t.room.chibi}
            aria-label={t.room.chibi}
          >
            <UserCircle2 className="h-4 w-4 text-primary" />
          </button>

          <button
            type="button"
            onClick={handleToggleSfx}
            className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-border bg-popover/92 shadow-sm hover:bg-muted cursor-pointer"
            title={sfxOn ? t.room.soundOn : t.room.soundOff}
            aria-label={sfxOn ? t.room.soundOn : t.room.soundOff}
          >
            {sfxOn ? <Volume2 className="h-4 w-4" /> : <VolumeX className="h-4 w-4 text-muted-foreground" />}
          </button>

          <button
            type="button"
            onClick={() => {
              sfx.pop();
              setResetSignal((n) => n + 1);
            }}
            className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-border bg-popover/92 shadow-sm hover:bg-muted cursor-pointer"
            title={t.room.resetCam}
            aria-label={t.room.resetCam}
          >
            <RotateCcw className="h-4 w-4" />
          </button>

          <button
            ref={menuBtnRef}
            type="button"
            onClick={() => setMenuOpen((v) => !v)}
            className="inline-flex h-9 items-center gap-1 rounded-full border border-border bg-popover/92 px-2.5 text-xs font-semibold shadow-sm hover:bg-muted cursor-pointer"
            title={t.room.dataMenu}
          >
            <Download className="h-3.5 w-3.5" />
            <span className="hidden sm:inline">JSON</span>
          </button>

          <AnchoredPopover
            open={menuOpen}
            anchorRef={menuBtnRef}
            onClose={() => setMenuOpen(false)}
            preferredSide="bottom"
            align="end"
            className="w-48 p-2"
          >
            <div className="space-y-1 text-xs">
              <button
                type="button"
                onClick={handleExport}
                className="flex w-full items-center gap-2 rounded-xl px-2.5 py-2 font-medium hover:bg-muted cursor-pointer"
              >
                <Download className="h-3.5 w-3.5 text-primary" />
                {t.room.exportJson}
              </button>
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                className="flex w-full items-center gap-2 rounded-xl px-2.5 py-2 font-medium hover:bg-muted cursor-pointer"
              >
                <Upload className="h-3.5 w-3.5 text-primary" />
                {t.room.importJson}
              </button>
              <button
                type="button"
                onClick={() => {
                  resetRoom();
                  setMenuOpen(false);
                  sfx.pop();
                }}
                className="flex w-full items-center gap-2 rounded-xl px-2.5 py-2 font-medium text-destructive hover:bg-destructive/10 cursor-pointer"
              >
                <RefreshCw className="h-3.5 w-3.5" />
                {t.room.resetRoom}
              </button>
            </div>
          </AnchoredPopover>
          <input
            ref={fileInputRef}
            type="file"
            accept="application/json"
            onChange={(e) => void handleImportFile(e)}
            className="hidden"
          />
        </div>
      </div>

      {/* Bottom Life-Sim + Emote + Module Dock (Live Mode when no panel open) */}
      {!buildMode && !activePanel && (
        <div className="pointer-events-none absolute inset-x-2 bottom-3 z-20 flex flex-col items-center gap-2">
          <LifeSimBar
            stats={lifeSim}
            activeEmote={room.chibis[0]?.activeEmote}
            onEmote={triggerEmote}
          />
          <div className="pointer-events-auto flex max-w-full items-center gap-1 overflow-x-auto rounded-full border border-border bg-popover/94 p-1 shadow-xl">
            {dockItems.map((d) => (
              <button
                key={d.id}
                type="button"
                onClick={() => openModule(d.id)}
                className="inline-flex h-9 shrink-0 items-center gap-1.5 rounded-full px-3 text-xs font-semibold text-foreground transition-colors hover:bg-primary hover:text-primary-foreground cursor-pointer"
              >
                {d.icon}
                <span className="hidden sm:inline">{d.label}</span>
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Build Mode Toolbar */}
      {buildMode && (
        <BuildToolbar2D
          selectedInstance={selectedInstance}
          placingCatalogId={placingCatalogId}
          onSelectPlacing={setPlacingCatalogId}
          onFlipSelected={() => {
            if (selectedInstance) flipFurniture(selectedInstance.instanceId);
          }}
          onStoreSelected={() => {
            if (selectedInstance) {
              removeFurniture(selectedInstance.instanceId);
              setSelectedInstanceId(null);
            }
          }}
          onFlipGhost={() => setGhostFlipped((v) => !v)}
          onClose={() => {
            setBuildMode(false);
            setPlacingCatalogId(null);
            setSelectedInstanceId(null);
          }}
        />
      )}

      {/* Instant 2D CSS HUD Panels */}
      <HudPanels2D panel={activePanel} onClose={closePanel} />

      {toast && (
        <div className="hud-popover pointer-events-none absolute top-16 left-1/2 z-40 -translate-x-1/2 rounded-full border border-border bg-popover px-4 py-1.5 text-xs font-semibold shadow-lg">
          {toast}
        </div>
      )}
    </div>
  );
}
