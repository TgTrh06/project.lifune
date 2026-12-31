'use client';

import React, { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';
import {
  RoomWorkspaceStateSchema,
  type ChibiAvatar,
  type ChibiEmote,
  type PlacedFurniture,
  type RoomEventItem,
  type RoomFinanceEntry,
  type RoomMealItem,
  type RoomReminder,
  type RoomWorkspaceState,
  type TransactionType,
} from '@lifune/shared';
import { CATALOG_2D_MAP, ROOM_CATALOG_2D } from '@/components/game2d/catalog2d';
import { useWorkspace } from '@/providers/workspace-provider';

const STORAGE_PREFIX = 'lifune.room.v4.';

export interface CoinBurstEvent {
  id: number;
  gx: number;
  gz: number;
  amount: number;
}

export interface LifeSimStats {
  focusPct: number;
  energyPct: number;
  vibePct: number;
  mood: 'excited' | 'chill' | 'rest';
}

const STARTER_IDS = ROOM_CATALOG_2D.filter((c) => c.starter).map((c) => c.id);

function buildDefaultPersonalState(spaceId: string): RoomWorkspaceState {
  return {
    version: 4,
    spaceId,
    gridSize: 8,
    furniture: [
      { instanceId: 'rug-1', catalogId: 'round_rug', gx: 2, gz: 2, flipped: false },
      { instanceId: 'spk-1', catalogId: 'speaker_tower', gx: 0, gz: 1, flipped: false },
      { instanceId: 'pc-1', catalogId: 'pc_desk', gx: 0, gz: 2, flipped: false },
      { instanceId: 'chair-1', catalogId: 'office_chair', gx: 2, gz: 2, flipped: true },
      { instanceId: 'spk-2', catalogId: 'speaker_tower', gx: 0, gz: 4, flipped: false },
      { instanceId: 'lamp-1', catalogId: 'floor_lamp', gx: 1, gz: 0, flipped: false },
      { instanceId: 'bin-1', catalogId: 'trash_bin', gx: 2, gz: 0, flipped: false },
      { instanceId: 'retro-1', catalogId: 'retro_desk', gx: 3, gz: 0, flipped: false },
      { instanceId: 'tv-1', catalogId: 'retro_tv', gx: 4, gz: 0, flipped: false },
      { instanceId: 'stool-1', catalogId: 'stool', gx: 3, gz: 1, flipped: false },
      { instanceId: 'tuni-1', catalogId: 'tuni_robot', gx: 5, gz: 1, flipped: false },
      { instanceId: 'pig-1', catalogId: 'piggy_bank', gx: 6, gz: 2, flipped: true },
      { instanceId: 'fridge-1', catalogId: 'mini_fridge', gx: 6, gz: 0, flipped: false },
      { instanceId: 'box-1', catalogId: 'cardboard_boxes', gx: 2, gz: 5, flipped: false },
      { instanceId: 'poster-1', catalogId: 'wall_poster', gx: 0, gz: 1, flipped: false, wallSide: 'left' },
      { instanceId: 'clock-1', catalogId: 'wall_clock', gx: 0, gz: 3, flipped: false, wallSide: 'left' },
      { instanceId: 'pin-1', catalogId: 'wall_pinboard', gx: 0, gz: 5, flipped: false, wallSide: 'left' },
      { instanceId: 'shelf-1', catalogId: 'wall_shelf', gx: 4, gz: 0, flipped: true, wallSide: 'right' },
    ],
    reminders: [
      {
        id: 'rem-1',
        kind: 'wall-note',
        text: 'Hoàn thiện góc phòng Cozy trước tối nay!',
        color: '#ffe082',
        authorId: 'me',
        authorName: 'Bạn',
        wall: 'left',
        wallU: 4.6,
        wallV: 0.45,
        dueLabel: 'Hôm nay',
        completed: false,
        createdAt: new Date().toISOString(),
      },
      {
        id: 'rem-2',
        kind: 'object-bubble',
        text: '3 việc ưu tiên trên bàn PC',
        color: '#a5d8ff',
        authorId: 'me',
        authorName: 'Bạn',
        targetInstanceId: 'pc-1',
        dueLabel: '18:00',
        completed: false,
        createdAt: new Date().toISOString(),
      },
      {
        id: 'rem-3',
        kind: 'chibi-status',
        text: 'Chill & làm việc hiệu quả!',
        color: '#d8f5a2',
        authorId: 'me',
        authorName: 'Bạn',
        targetChibiId: 'chibi-me',
        completed: false,
        createdAt: new Date().toISOString(),
      },
    ],
    chibis: [
      {
        id: 'chibi-me',
        name: 'Bạn',
        presetId: 'chibi_1',
        badgeColor: '#3b5998',
        statusText: 'Chill & làm việc hiệu quả!',
        gx: 4,
        gz: 3,
      },
    ],
    wallet: {
      coins: 150,
      unlockedCatalogIds: STARTER_IDS,
      earnedToday: 35,
    },
    tasks: [
      { id: 't-1', title: 'Sắp xếp lại góc phòng Cozy 2D', dueLabel: 'Hôm nay', priority: 'high', done: true },
      { id: 't-2', title: 'Ghim lời nhắc tuần mới lên bảng', dueLabel: '18:00', priority: 'medium', done: false },
      { id: 't-3', title: 'Rà soát ngân sách tháng dương lịch', dueLabel: 'Thứ Sáu', priority: 'medium', done: false },
      { id: 't-4', title: 'Chuẩn bị schema Auth Phase 1', dueLabel: 'Tuần sau', priority: 'low', done: false },
    ],
    habits: [
      { id: 'h-1', title: 'Tập gym 45 phút', days: [true, false, true, true, true, false, false] },
      { id: 'h-2', title: 'Đọc sách 20 trang', days: [true, true, true, true, false, false, false] },
      { id: 'h-3', title: 'Uống đủ 2.5L nước', days: [true, true, true, true, true, false, false] },
    ],
    finance: [
      { id: 'f-1', title: 'Lương / Thu nhập phụ', amountVnd: 15_000_000, type: 'INCOME', dateLabel: '01/12' },
      { id: 'f-2', title: 'Ăn uống & cà phê', amountVnd: 185_000, type: 'EXPENSE', dateLabel: 'Hôm nay' },
      { id: 'f-3', title: 'Chuyển sang ví tiết kiệm', amountVnd: 2_000_000, type: 'TRANSFER', dateLabel: '28/12' },
    ],
    meals: [
      { id: 'm-1', name: '200g ức gà + 150g cơm trắng', calories: 530, protein: 64, carbs: 42, fat: 8 },
      { id: 'm-2', name: '2 quả trứng + bánh mì nguyên cám', calories: 380, protein: 22, carbs: 36, fat: 14 },
    ],
    events: [
      { id: 'e-1', title: 'Tập gym buổi chiều', timeLabel: '18:00–19:15', dayLabel: 'T2 / T4 / T6', shared: false },
      { id: 'e-2', title: 'Họp nhóm chốt Phase 1', timeLabel: '20:00–21:00', dayLabel: 'T5', shared: true },
      { id: 'e-3', title: 'Ăn tối cuối tuần', timeLabel: '19:00–21:00', dayLabel: 'T7', shared: true },
    ],
  };
}

function buildDefaultSharedState(spaceId: string): RoomWorkspaceState {
  // Rule #6: NO mini_fridge (Nutrition) inside Shared Spaces!
  return {
    version: 4,
    spaceId,
    gridSize: 10,
    furniture: [
      { instanceId: 's-rug-1', catalogId: 'round_rug', gx: 3, gz: 3, flipped: false },
      { instanceId: 's-pc-1', catalogId: 'pc_desk', gx: 0, gz: 2, flipped: false },
      { instanceId: 's-chair-1', catalogId: 'office_chair', gx: 2, gz: 2, flipped: true },
      { instanceId: 's-spk-1', catalogId: 'speaker_tower', gx: 0, gz: 4, flipped: false },
      { instanceId: 's-book-1', catalogId: 'bookshelf', gx: 2, gz: 0, flipped: true },
      { instanceId: 's-retro-1', catalogId: 'retro_desk', gx: 5, gz: 0, flipped: false },
      { instanceId: 's-tv-1', catalogId: 'retro_tv', gx: 6, gz: 0, flipped: false },
      { instanceId: 's-tuni-1', catalogId: 'tuni_robot', gx: 7, gz: 1, flipped: false },
      { instanceId: 's-pig-1', catalogId: 'piggy_bank', gx: 8, gz: 3, flipped: true },
      { instanceId: 's-table-1', catalogId: 'coffee_table', gx: 3, gz: 4, flipped: false },
      { instanceId: 's-bean-1', catalogId: 'beanbag', gx: 6, gz: 5, flipped: false },
      { instanceId: 's-plant-1', catalogId: 'potted_plant', gx: 8, gz: 0, flipped: false },
      { instanceId: 's-lamp-1', catalogId: 'floor_lamp', gx: 1, gz: 0, flipped: false },
      { instanceId: 's-pin-1', catalogId: 'wall_pinboard', gx: 0, gz: 5, flipped: false, wallSide: 'left' },
      { instanceId: 's-cal-1', catalogId: 'wall_calendar', gx: 0, gz: 3, flipped: false, wallSide: 'left' },
      { instanceId: 's-clock-1', catalogId: 'wall_clock', gx: 4, gz: 0, flipped: true, wallSide: 'right' },
    ],
    reminders: [
      {
        id: 'sr-1',
        kind: 'wall-note',
        text: 'Tối T7 19h cả nhóm ăn tối chung nhé!',
        color: '#ffab91',
        authorId: 'an',
        authorName: 'An',
        wall: 'left',
        wallU: 5.5,
        wallV: 0.45,
        dueLabel: 'T7 19:00',
        completed: false,
        createdAt: new Date().toISOString(),
      },
      {
        id: 'sr-2',
        kind: 'object-bubble',
        text: 'Quỹ chung tháng 12 còn dư 2.4M',
        color: '#b2f2bb',
        authorId: 'minh',
        authorName: 'Minh',
        targetInstanceId: 's-pig-1',
        dueLabel: 'Tháng 12',
        completed: false,
        createdAt: new Date().toISOString(),
      },
    ],
    chibis: [
      {
        id: 'chibi-me',
        name: 'Minh',
        presetId: 'chibi_3',
        badgeColor: '#3f7650',
        statusText: 'Vừa thêm note tường!',
        gx: 4,
        gz: 6,
      },
      {
        id: 'chibi-an',
        name: 'An',
        presetId: 'chibi_2',
        badgeColor: '#cf6b4e',
        statusText: 'Hẹn tối T7 nha!',
        gx: 6,
        gz: 3,
      },
      {
        id: 'chibi-lan',
        name: 'Lan',
        presetId: 'chibi_4',
        badgeColor: '#3b5998',
        gx: 2,
        gz: 6,
      },
    ],
    wallet: {
      coins: 220,
      unlockedCatalogIds: STARTER_IDS.filter((id) => id !== 'mini_fridge'),
      earnedToday: 50,
    },
    tasks: [
      { id: 'st-1', title: 'Chốt địa điểm ăn tối cuối tuần', dueLabel: 'T6', priority: 'high', done: false },
      { id: 'st-2', title: 'Đóng quỹ phòng chung tháng 1', dueLabel: '05/01', priority: 'medium', done: true },
    ],
    habits: [
      { id: 'sh-1', title: 'Uống nước & check-in nhóm', days: [true, true, true, true, true, false, false] },
      { id: 'sh-2', title: 'Chạy bộ cuối tuần', days: [false, false, false, false, false, true, true] },
    ],
    finance: [
      { id: 'sf-1', title: 'Đóng góp quỹ chung (3 thành viên)', amountVnd: 3_000_000, type: 'INCOME', dateLabel: '01/12' },
      { id: 'sf-2', title: 'Đồ ăn vặt phòng chung', amountVnd: 420_000, type: 'EXPENSE', dateLabel: '29/12' },
    ],
    meals: [],
    events: [
      { id: 'se-1', title: 'Ăn tối chung cuối tuần', timeLabel: '19:00–21:00', dayLabel: 'T7', shared: true },
      { id: 'se-2', title: 'Dọn dẹp phòng chung', timeLabel: '10:00–11:00', dayLabel: 'CN', shared: true },
    ],
  };
}

function getDefaultState(spaceId: string, isPersonal: boolean): RoomWorkspaceState {
  return isPersonal ? buildDefaultPersonalState(spaceId) : buildDefaultSharedState(spaceId);
}

interface RoomContextValue {
  room: RoomWorkspaceState;
  isPersonal: boolean;
  lifeSim: LifeSimStats;
  coinBurst: CoinBurstEvent | null;
  canPlaceFurniture: (
    catalogId: string,
    gx: number,
    gz: number,
    flipped: boolean,
    ignoreInstanceId?: string,
  ) => boolean;
  placeFurniture: (catalogId: string, gx: number, gz: number, flipped?: boolean) => boolean;
  moveFurniture: (instanceId: string, gx: number, gz: number) => boolean;
  flipFurniture: (instanceId: string) => void;
  removeFurniture: (instanceId: string) => void;
  buyCatalogItem: (catalogId: string) => boolean;
  addReminder: (rem: Omit<RoomReminder, 'id' | 'createdAt' | 'completed'>) => void;
  toggleReminder: (id: string) => void;
  deleteReminder: (id: string) => void;
  updatePrimaryChibi: (patch: Partial<Omit<ChibiAvatar, 'id' | 'gx' | 'gz'>>) => void;
  movePrimaryChibiTo: (gx: number, gz: number) => void;
  triggerEmote: (emote: ChibiEmote) => void;
  toggleTask: (taskId: string) => boolean;
  addTask: (title: string, dueLabel?: string, priority?: 'low' | 'medium' | 'high') => void;
  deleteTask: (taskId: string) => void;
  toggleHabitDay: (habitId: string, dayIdx: number) => boolean;
  addHabit: (title: string) => void;
  addFinanceEntry: (title: string, amountVnd: number, type: TransactionType) => void;
  addMealItem: (name: string, calories: number, protein: number, carbs: number, fat: number) => void;
  addEventItem: (title: string, timeLabel: string, dayLabel: string, shared: boolean) => void;
  exportRoomJson: () => string;
  importRoomJson: (raw: string) => boolean;
  resetRoom: () => void;
}

const RoomContext = createContext<RoomContextValue | null>(null);

export function RoomProvider({ children }: { children: React.ReactNode }) {
  const { activeSpace, workspaceType } = useWorkspace();
  const isPersonal = workspaceType === 'PERSONAL';
  const spaceId = activeSpace.id;

  const [room, setRoom] = useState<RoomWorkspaceState>(() =>
    getDefaultState(spaceId, isPersonal),
  );
  const [coinBurst, setCoinBurst] = useState<CoinBurstEvent | null>(null);
  const burstSeq = useRef(0);
  const emoteTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    const fallback = getDefaultState(spaceId, isPersonal);
    try {
      const raw = localStorage.getItem(`${STORAGE_PREFIX}${spaceId}`);
      if (!raw) {
        setRoom(fallback);
        return;
      }
      const parsed = RoomWorkspaceStateSchema.safeParse(JSON.parse(raw));
      if (!parsed.success) {
        setRoom(fallback);
        return;
      }
      if (!isPersonal) {
        parsed.data.furniture = parsed.data.furniture.filter(
          (f) => !CATALOG_2D_MAP.get(f.catalogId)?.personalOnly,
        );
      }
      setRoom(parsed.data);
    } catch {
      setRoom(fallback);
    }
  }, [spaceId, isPersonal]);

  const updateRoom = useCallback(
    (updater: (prev: RoomWorkspaceState) => RoomWorkspaceState) => {
      setRoom((prev) => {
        const next = updater(prev);
        try {
          localStorage.setItem(`${STORAGE_PREFIX}${next.spaceId}`, JSON.stringify(next));
        } catch {
          // ignore quota errors
        }
        return next;
      });
    },
    [],
  );

  const triggerCoinBurst = useCallback((amount: number, gx = 3, gz = 3) => {
    burstSeq.current += 1;
    setCoinBurst({ id: burstSeq.current, gx, gz, amount });
  }, []);

  const canPlaceFurniture = useCallback(
    (
      catalogId: string,
      gx: number,
      gz: number,
      flipped: boolean,
      ignoreInstanceId?: string,
    ): boolean => {
      const item = CATALOG_2D_MAP.get(catalogId);
      if (!item) return false;
      if (item.personalOnly && !isPersonal) return false;
      const g = room.gridSize;
      if (item.slot === 'wall-left' || item.slot === 'wall-right') {
        return gx >= 0 && gx <= g - 1 && gz >= 0 && gz <= g - 1;
      }
      const [w, d] = flipped ? [item.footprint[1], item.footprint[0]] : item.footprint;
      const rx = Math.round(gx);
      const rz = Math.round(gz);
      if (rx < 0 || rz < 0 || rx + w > g || rz + d > g) return false;
      if (item.slot === 'rug') return true;

      for (const existing of room.furniture) {
        if (existing.instanceId === ignoreInstanceId) continue;
        const exItem = CATALOG_2D_MAP.get(existing.catalogId);
        if (!exItem || exItem.slot !== 'floor') continue;
        const [ew, ed] = existing.flipped
          ? [exItem.footprint[1], exItem.footprint[0]]
          : exItem.footprint;
        const ex = Math.floor(existing.gx);
        const ez = Math.floor(existing.gz);
        const overlaps = rx < ex + ew && rx + w > ex && rz < ez + ed && rz + d > ez;
        if (overlaps) return false;
      }
      return true;
    },
    [isPersonal, room.furniture, room.gridSize],
  );

  const placeFurniture = useCallback(
    (catalogId: string, gx: number, gz: number, flipped = false): boolean => {
      const item = CATALOG_2D_MAP.get(catalogId);
      if (!item || (item.personalOnly && !isPersonal)) return false;
      if (!canPlaceFurniture(catalogId, gx, gz, flipped)) return false;
      const instance: PlacedFurniture = {
        instanceId: `${catalogId}-${Date.now()}`,
        catalogId,
        gx: Math.round(gx),
        gz: Math.round(gz),
        flipped,
        wallSide:
          item.slot === 'wall-left'
            ? 'left'
            : item.slot === 'wall-right'
              ? 'right'
              : undefined,
        placedBy: 'me',
      };
      updateRoom((prev) => ({ ...prev, furniture: [...prev.furniture, instance] }));
      return true;
    },
    [canPlaceFurniture, isPersonal, updateRoom],
  );

  const moveFurniture = useCallback(
    (instanceId: string, gx: number, gz: number): boolean => {
      const target = room.furniture.find((f) => f.instanceId === instanceId);
      if (!target) return false;
      if (!canPlaceFurniture(target.catalogId, gx, gz, target.flipped, instanceId)) return false;
      updateRoom((prev) => ({
        ...prev,
        furniture: prev.furniture.map((f) =>
          f.instanceId === instanceId ? { ...f, gx: Math.round(gx), gz: Math.round(gz) } : f,
        ),
      }));
      return true;
    },
    [canPlaceFurniture, room.furniture, updateRoom],
  );

  const flipFurniture = useCallback(
    (instanceId: string) => {
      updateRoom((prev) => ({
        ...prev,
        furniture: prev.furniture.map((f) =>
          f.instanceId === instanceId ? { ...f, flipped: !f.flipped } : f,
        ),
      }));
    },
    [updateRoom],
  );

  const removeFurniture = useCallback(
    (instanceId: string) => {
      updateRoom((prev) => ({
        ...prev,
        furniture: prev.furniture.filter((f) => f.instanceId !== instanceId),
        reminders: prev.reminders.filter((r) => r.targetInstanceId !== instanceId),
      }));
    },
    [updateRoom],
  );

  const buyCatalogItem = useCallback(
    (catalogId: string): boolean => {
      const item = CATALOG_2D_MAP.get(catalogId);
      if (!item || (item.personalOnly && !isPersonal)) return false;
      if (room.wallet.unlockedCatalogIds.includes(catalogId)) return true;
      if (room.wallet.coins < item.priceCoins) return false;
      updateRoom((prev) => ({
        ...prev,
        wallet: {
          ...prev.wallet,
          coins: prev.wallet.coins - item.priceCoins,
          unlockedCatalogIds: [...prev.wallet.unlockedCatalogIds, catalogId],
        },
      }));
      return true;
    },
    [isPersonal, room.wallet.coins, room.wallet.unlockedCatalogIds, updateRoom],
  );

  const addReminder = useCallback(
    (rem: Omit<RoomReminder, 'id' | 'createdAt' | 'completed'>) => {
      const created: RoomReminder = {
        ...rem,
        id: `rem-${Date.now()}`,
        completed: false,
        createdAt: new Date().toISOString(),
      };
      updateRoom((prev) => ({
        ...prev,
        reminders: [created, ...prev.reminders],
        chibis:
          rem.kind === 'chibi-status' && rem.targetChibiId
            ? prev.chibis.map((c) =>
                c.id === rem.targetChibiId ? { ...c, statusText: rem.text } : c,
              )
            : prev.chibis,
      }));
    },
    [updateRoom],
  );

  const toggleReminder = useCallback(
    (id: string) => {
      updateRoom((prev) => ({
        ...prev,
        reminders: prev.reminders.map((r) =>
          r.id === id ? { ...r, completed: !r.completed } : r,
        ),
      }));
    },
    [updateRoom],
  );

  const deleteReminder = useCallback(
    (id: string) => {
      updateRoom((prev) => ({
        ...prev,
        reminders: prev.reminders.filter((r) => r.id !== id),
      }));
    },
    [updateRoom],
  );

  const updatePrimaryChibi = useCallback(
    (patch: Partial<Omit<ChibiAvatar, 'id' | 'gx' | 'gz'>>) => {
      updateRoom((prev) => ({
        ...prev,
        chibis: prev.chibis.map((c, idx) => (idx === 0 ? { ...c, ...patch } : c)),
      }));
    },
    [updateRoom],
  );

  const movePrimaryChibiTo = useCallback(
    (gx: number, gz: number) => {
      updateRoom((prev) => {
        const clampedX = Math.max(0, Math.min(prev.gridSize - 1, Math.round(gx)));
        const clampedZ = Math.max(0, Math.min(prev.gridSize - 1, Math.round(gz)));
        return {
          ...prev,
          chibis: prev.chibis.map((c, idx) =>
            idx === 0 ? { ...c, gx: clampedX, gz: clampedZ } : c,
          ),
        };
      });
    },
    [updateRoom],
  );

  const triggerEmote = useCallback(
    (emote: ChibiEmote) => {
      updateRoom((prev) => ({
        ...prev,
        chibis: prev.chibis.map((c, idx) => (idx === 0 ? { ...c, activeEmote: emote } : c)),
      }));
      if (emoteTimer.current) clearTimeout(emoteTimer.current);
      emoteTimer.current = setTimeout(() => {
        updateRoom((prev) => ({
          ...prev,
          chibis: prev.chibis.map((c, idx) =>
            idx === 0 ? { ...c, activeEmote: undefined } : c,
          ),
        }));
      }, 4500);
    },
    [updateRoom],
  );

  const toggleTask = useCallback(
    (taskId: string): boolean => {
      let rewarded = false;
      const ch = room.chibis[0];
      updateRoom((prev) => {
        const tasks = prev.tasks.map((t) => {
          if (t.id !== taskId) return t;
          if (!t.done) rewarded = true;
          return { ...t, done: !t.done };
        });
        return {
          ...prev,
          tasks,
          wallet: rewarded
            ? {
                ...prev.wallet,
                coins: prev.wallet.coins + 10,
                earnedToday: prev.wallet.earnedToday + 10,
              }
            : prev.wallet,
        };
      });
      if (rewarded) triggerCoinBurst(10, ch?.gx ?? 3, ch?.gz ?? 3);
      return rewarded;
    },
    [room.chibis, triggerCoinBurst, updateRoom],
  );

  const addTask = useCallback(
    (title: string, dueLabel = 'Hôm nay', priority: 'low' | 'medium' | 'high' = 'medium') => {
      const clean = title.trim();
      if (!clean) return;
      updateRoom((prev) => ({
        ...prev,
        tasks: [
          { id: `t-${Date.now()}`, title: clean, dueLabel, priority, done: false },
          ...prev.tasks,
        ],
      }));
    },
    [updateRoom],
  );

  const deleteTask = useCallback(
    (taskId: string) => {
      updateRoom((prev) => ({ ...prev, tasks: prev.tasks.filter((t) => t.id !== taskId) }));
    },
    [updateRoom],
  );

  const toggleHabitDay = useCallback(
    (habitId: string, dayIdx: number): boolean => {
      let rewarded = false;
      const ch = room.chibis[0];
      updateRoom((prev) => {
        const habits = prev.habits.map((h) => {
          if (h.id !== habitId) return h;
          const nextDays = [...h.days];
          if (!nextDays[dayIdx]) rewarded = true;
          nextDays[dayIdx] = !nextDays[dayIdx];
          return { ...h, days: nextDays };
        });
        return {
          ...prev,
          habits,
          wallet: rewarded
            ? {
                ...prev.wallet,
                coins: prev.wallet.coins + 15,
                earnedToday: prev.wallet.earnedToday + 15,
              }
            : prev.wallet,
        };
      });
      if (rewarded) triggerCoinBurst(15, ch?.gx ?? 3, ch?.gz ?? 3);
      return rewarded;
    },
    [room.chibis, triggerCoinBurst, updateRoom],
  );

  const addHabit = useCallback(
    (title: string) => {
      const clean = title.trim();
      if (!clean) return;
      updateRoom((prev) => ({
        ...prev,
        habits: [
          ...prev.habits,
          { id: `h-${Date.now()}`, title: clean, days: [false, false, false, false, false, false, false] },
        ],
      }));
    },
    [updateRoom],
  );

  const addFinanceEntry = useCallback(
    (title: string, amountVnd: number, type: TransactionType) => {
      const clean = title.trim();
      if (!clean || !Number.isFinite(amountVnd) || amountVnd <= 0) return;
      const entry: RoomFinanceEntry = {
        id: `f-${Date.now()}`,
        title: clean,
        amountVnd: Math.round(amountVnd),
        type,
        dateLabel: 'Hôm nay',
      };
      updateRoom((prev) => ({ ...prev, finance: [entry, ...prev.finance] }));
    },
    [updateRoom],
  );

  const addMealItem = useCallback(
    (name: string, calories: number, protein: number, carbs: number, fat: number) => {
      const clean = name.trim();
      if (!clean) return;
      const meal: RoomMealItem = {
        id: `m-${Date.now()}`,
        name: clean,
        calories: Math.max(0, Math.round(calories)),
        protein: Math.max(0, Math.round(protein)),
        carbs: Math.max(0, Math.round(carbs)),
        fat: Math.max(0, Math.round(fat)),
      };
      updateRoom((prev) => ({ ...prev, meals: [meal, ...prev.meals] }));
    },
    [updateRoom],
  );

  const addEventItem = useCallback(
    (title: string, timeLabel: string, dayLabel: string, shared: boolean) => {
      const clean = title.trim();
      if (!clean) return;
      const ev: RoomEventItem = {
        id: `e-${Date.now()}`,
        title: clean,
        timeLabel: timeLabel.trim() || '19:00',
        dayLabel: dayLabel.trim() || 'Hôm nay',
        shared,
      };
      updateRoom((prev) => ({ ...prev, events: [ev, ...prev.events] }));
    },
    [updateRoom],
  );

  const exportRoomJson = useCallback(() => JSON.stringify(room, null, 2), [room]);

  const importRoomJson = useCallback(
    (raw: string): boolean => {
      try {
        const parsed = RoomWorkspaceStateSchema.safeParse(JSON.parse(raw));
        if (!parsed.success) return false;
        const next: RoomWorkspaceState = {
          ...parsed.data,
          spaceId,
          furniture: !isPersonal
            ? parsed.data.furniture.filter((f) => !CATALOG_2D_MAP.get(f.catalogId)?.personalOnly)
            : parsed.data.furniture,
        };
        updateRoom(() => next);
        return true;
      } catch {
        return false;
      }
    },
    [isPersonal, spaceId, updateRoom],
  );

  const resetRoom = useCallback(() => {
    updateRoom(() => getDefaultState(spaceId, isPersonal));
  }, [isPersonal, spaceId, updateRoom]);

  // 3 Positive Life-Sim Gauges (never penalize below comfortable baseline)
  const lifeSim = useMemo<LifeSimStats>(() => {
    const totalTasks = Math.max(1, room.tasks.length);
    const doneTasks = room.tasks.filter((t) => t.done).length;
    const focusPct = Math.min(100, Math.max(25, Math.round(30 + (doneTasks / totalTasks) * 70)));

    let energyPct = 60;
    if (isPersonal && room.meals.length > 0) {
      const kcal = room.meals.reduce((s, m) => s + m.calories, 0);
      energyPct = Math.min(100, Math.max(35, Math.round(35 + Math.min(1, kcal / 2200) * 65)));
    } else if (!isPersonal) {
      const totalH = Math.max(1, room.habits.length * 7);
      const checkedH = room.habits.reduce((s, h) => s + h.days.filter(Boolean).length, 0);
      energyPct = Math.min(100, Math.max(35, Math.round(35 + (checkedH / totalH) * 65)));
    }

    const totalChecks = Math.max(1, room.habits.length * 7);
    const doneChecks = room.habits.reduce((s, h) => s + h.days.filter(Boolean).length, 0);
    const vibePct = Math.min(100, Math.max(30, Math.round(30 + (doneChecks / totalChecks) * 70)));

    const avg = (focusPct + energyPct + vibePct) / 3;
    const mood: LifeSimStats['mood'] = avg >= 72 ? 'excited' : avg >= 52 ? 'chill' : 'rest';
    return { focusPct, energyPct, vibePct, mood };
  }, [isPersonal, room.habits, room.meals, room.tasks]);

  const value = useMemo<RoomContextValue>(
    () => ({
      room,
      isPersonal,
      lifeSim,
      coinBurst,
      canPlaceFurniture,
      placeFurniture,
      moveFurniture,
      flipFurniture,
      removeFurniture,
      buyCatalogItem,
      addReminder,
      toggleReminder,
      deleteReminder,
      updatePrimaryChibi,
      movePrimaryChibiTo,
      triggerEmote,
      toggleTask,
      addTask,
      deleteTask,
      toggleHabitDay,
      addHabit,
      addFinanceEntry,
      addMealItem,
      addEventItem,
      exportRoomJson,
      importRoomJson,
      resetRoom,
    }),
    [
      room,
      isPersonal,
      lifeSim,
      coinBurst,
      canPlaceFurniture,
      placeFurniture,
      moveFurniture,
      flipFurniture,
      removeFurniture,
      buyCatalogItem,
      addReminder,
      toggleReminder,
      deleteReminder,
      updatePrimaryChibi,
      movePrimaryChibiTo,
      triggerEmote,
      toggleTask,
      addTask,
      deleteTask,
      toggleHabitDay,
      addHabit,
      addFinanceEntry,
      addMealItem,
      addEventItem,
      exportRoomJson,
      importRoomJson,
      resetRoom,
    ],
  );

  return <RoomContext.Provider value={value}>{children}</RoomContext.Provider>;
}

export function useRoom() {
  const ctx = useContext(RoomContext);
  if (!ctx) throw new Error('useRoom must be used inside RoomProvider');
  return ctx;
}
