'use client';

import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import type { WorkspaceType } from '@lifune/shared';

export type SpaceIconKey =
  | 'user'
  | 'home'
  | 'users'
  | 'briefcase'
  | 'heart'
  | 'compass'
  | 'coffee';

export const SHARED_SPACE_ICON_KEYS: readonly SpaceIconKey[] = [
  'home',
  'users',
  'briefcase',
  'heart',
  'compass',
  'coffee',
] as const;

export interface WorkspaceItem {
  id: string;
  name: string;
  nameEn?: string;
  type: WorkspaceType;
  icon: SpaceIconKey;
  memberCount: number;
  builtIn?: boolean;
}

const SPACES_STORAGE_KEY = 'lifune.spaces';
const ACTIVE_SPACE_STORAGE_KEY = 'lifune.activeSpace';

const VALID_ICONS = new Set<string>(['user', ...SHARED_SPACE_ICON_KEYS]);

export const DEFAULT_PERSONAL_SPACE: WorkspaceItem = {
  id: 'personal',
  name: 'Cá nhân',
  nameEn: 'Personal',
  type: 'PERSONAL',
  icon: 'user',
  memberCount: 1,
  builtIn: true,
};

export const DEFAULT_SPACES: readonly WorkspaceItem[] = [
  DEFAULT_PERSONAL_SPACE,
  {
    id: 'shared-family',
    name: 'Gia đình',
    nameEn: 'Family',
    type: 'SHARED',
    icon: 'home',
    memberCount: 4,
    builtIn: true,
  },
  {
    id: 'shared-friends',
    name: 'Nhóm bạn',
    nameEn: 'Friends',
    type: 'SHARED',
    icon: 'users',
    memberCount: 3,
    builtIn: true,
  },
];

export function getSpaceDisplayName(space: WorkspaceItem, locale: 'vi' | 'en'): string {
  return locale === 'en' && space.nameEn ? space.nameEn : space.name;
}

function normalizeSpaces(raw: unknown): WorkspaceItem[] {
  if (!Array.isArray(raw)) return [...DEFAULT_SPACES];
  const validShared: WorkspaceItem[] = [];
  for (const item of raw) {
    if (!item || typeof item !== 'object') continue;
    const obj = item as Partial<WorkspaceItem>;
    if (typeof obj.id !== 'string' || !obj.id.trim()) continue;
    if (obj.id === 'personal' || obj.type === 'PERSONAL') continue;
    if (typeof obj.name !== 'string' || !obj.name.trim()) continue;
    const icon: SpaceIconKey =
      typeof obj.icon === 'string' && VALID_ICONS.has(obj.icon) && obj.icon !== 'user'
        ? (obj.icon as SpaceIconKey)
        : 'users';
    const memberCount =
      typeof obj.memberCount === 'number' && Number.isFinite(obj.memberCount) && obj.memberCount >= 1
        ? Math.floor(obj.memberCount)
        : 1;
    validShared.push({
      id: obj.id,
      name: obj.name.trim().slice(0, 32),
      nameEn: typeof obj.nameEn === 'string' && obj.nameEn.trim() ? obj.nameEn.trim() : undefined,
      type: 'SHARED',
      icon,
      memberCount,
      builtIn: Boolean(obj.builtIn),
    });
  }
  return [DEFAULT_PERSONAL_SPACE, ...validShared];
}

interface WorkspaceContextValue {
  spaces: WorkspaceItem[];
  activeSpace: WorkspaceItem;
  activeSpaceId: string;
  workspaceType: WorkspaceType;
  setActiveSpaceId: (id: string) => void;
  setWorkspaceType: (type: WorkspaceType) => void;
  createSharedSpace: (name: string, icon: SpaceIconKey) => WorkspaceItem;
  deleteSharedSpace: (id: string) => void;
}

const WorkspaceContext = createContext<WorkspaceContextValue | null>(null);

export function WorkspaceProvider({ children }: { children: React.ReactNode }) {
  const [spaces, setSpaces] = useState<WorkspaceItem[]>(() => [...DEFAULT_SPACES]);
  const [activeSpaceId, setActiveSpaceIdState] = useState<string>('personal');

  useEffect(() => {
    try {
      const savedSpaces = localStorage.getItem(SPACES_STORAGE_KEY);
      const nextSpaces = savedSpaces ? normalizeSpaces(JSON.parse(savedSpaces)) : [...DEFAULT_SPACES];
      setSpaces(nextSpaces);

      const savedActive = localStorage.getItem(ACTIVE_SPACE_STORAGE_KEY);
      if (savedActive && nextSpaces.some((s) => s.id === savedActive)) {
        setActiveSpaceIdState(savedActive);
      } else {
        setActiveSpaceIdState('personal');
      }
    } catch {
      setSpaces([...DEFAULT_SPACES]);
      setActiveSpaceIdState('personal');
    }
  }, []);

  const persistSpaces = useCallback((next: WorkspaceItem[]) => {
    try {
      localStorage.setItem(SPACES_STORAGE_KEY, JSON.stringify(next));
    } catch {
      // ignore quota / private mode
    }
  }, []);

  const persistActive = useCallback((id: string) => {
    try {
      localStorage.setItem(ACTIVE_SPACE_STORAGE_KEY, id);
    } catch {
      // ignore
    }
  }, []);

  const setActiveSpaceId = useCallback(
    (id: string) => {
      setSpaces((current) => {
        const exists = current.some((s) => s.id === id);
        const resolved = exists ? id : 'personal';
        setActiveSpaceIdState(resolved);
        persistActive(resolved);
        return current;
      });
    },
    [persistActive],
  );

  const setWorkspaceType = useCallback(
    (type: WorkspaceType) => {
      if (type === 'PERSONAL') {
        setActiveSpaceIdState('personal');
        persistActive('personal');
        return;
      }
      setSpaces((current) => {
        const firstShared = current.find((s) => s.type === 'SHARED');
        const resolved = firstShared?.id ?? 'personal';
        setActiveSpaceIdState(resolved);
        persistActive(resolved);
        return current;
      });
    },
    [persistActive],
  );

  const createSharedSpace = useCallback(
    (name: string, icon: SpaceIconKey): WorkspaceItem => {
      const trimmed = name.trim().slice(0, 32);
      const safeIcon: SpaceIconKey = icon === 'user' ? 'users' : icon;
      const item: WorkspaceItem = {
        id: `shared-${Date.now()}`,
        name: trimmed,
        type: 'SHARED',
        icon: safeIcon,
        memberCount: 1,
        builtIn: false,
      };
      setSpaces((prev) => {
        const next = [...prev, item];
        persistSpaces(next);
        return next;
      });
      setActiveSpaceIdState(item.id);
      persistActive(item.id);
      return item;
    },
    [persistActive, persistSpaces],
  );

  const deleteSharedSpace = useCallback(
    (id: string) => {
      setSpaces((prev) => {
        const target = prev.find((s) => s.id === id);
        if (!target || target.type === 'PERSONAL' || target.builtIn) return prev;
        const next = prev.filter((s) => s.id !== id);
        persistSpaces(next);
        setActiveSpaceIdState((currentId) => {
          if (currentId !== id) return currentId;
          persistActive('personal');
          return 'personal';
        });
        return next;
      });
    },
    [persistActive, persistSpaces],
  );

  const activeSpace = useMemo(
    () => spaces.find((s) => s.id === activeSpaceId) ?? DEFAULT_PERSONAL_SPACE,
    [spaces, activeSpaceId],
  );

  const value = useMemo<WorkspaceContextValue>(
    () => ({
      spaces,
      activeSpace,
      activeSpaceId: activeSpace.id,
      workspaceType: activeSpace.type,
      setActiveSpaceId,
      setWorkspaceType,
      createSharedSpace,
      deleteSharedSpace,
    }),
    [
      spaces,
      activeSpace,
      setActiveSpaceId,
      setWorkspaceType,
      createSharedSpace,
      deleteSharedSpace,
    ],
  );

  return <WorkspaceContext.Provider value={value}>{children}</WorkspaceContext.Provider>;
}

export function useWorkspace() {
  const ctx = useContext(WorkspaceContext);
  if (!ctx) throw new Error('useWorkspace must be used inside WorkspaceProvider');
  return ctx;
}
