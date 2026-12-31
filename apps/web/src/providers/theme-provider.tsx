'use client';

import React, { createContext, useContext, useEffect, useState } from 'react';
import type { ThemeMode, ThemePalette, UiZoom } from '@lifune/shared';

export interface PaletteOption {
  id: ThemePalette;
  name: string;
  taglineVi: string;
  taglineEn: string;
  outerSwatch: string;
  accentLight: string;
  accentDark: string;
}

export const PALETTES: readonly PaletteOption[] = [
  {
    id: 'cozy',
    name: 'Cozy Cream & Navy',
    taglineVi: 'Đồng bộ phòng vẽ tay Ngày & Đêm',
    taglineEn: 'Matches illustrated Day & Night room',
    outerSwatch: '#1f2b48',
    accentLight: '#3b5998',
    accentDark: '#82aef7',
  },
];

export const ZOOM_LEVELS: readonly UiZoom[] = [90, 100, 110];

const THEME_KEY = 'lifune.theme';
const ZOOM_KEY = 'lifune.zoom';

const validTheme = (val: unknown): ThemeMode =>
  val === 'light' || val === 'dark' ? val : 'system';

const validZoom = (val: unknown): UiZoom => {
  const num = Number(val);
  if (num === 90 || num === 75) return 90;
  if (num === 110 || num === 125) return 110;
  return 100;
};

const getSystemDark = (): boolean => {
  try {
    return typeof window !== 'undefined' && window.matchMedia('(prefers-color-scheme: dark)').matches;
  } catch {
    return false;
  }
};

interface ThemeContextValue {
  mode: ThemeMode;
  resolvedMode: 'light' | 'dark';
  palette: ThemePalette;
  zoom: UiZoom;
  skeletonPreview: boolean;
  setMode: (mode: ThemeMode) => void;
  setPalette: (palette: ThemePalette) => void;
  setZoom: (zoom: UiZoom) => void;
  zoomIn: () => void;
  zoomOut: () => void;
  resetZoom: () => void;
  setSkeletonPreview: (value: boolean) => void;
  toggleSkeletonPreview: () => void;
}

const ThemeContext = createContext<ThemeContextValue | null>(null);

export function ThemeProvider({ children }: { children: React.ReactNode }) {
  const [mode, setModeState] = useState<ThemeMode>('light');
  const [resolvedMode, setResolvedMode] = useState<'light' | 'dark'>('light');
  const [zoom, setZoomState] = useState<UiZoom>(100);
  const [skeletonPreview, setSkeletonPreview] = useState(false);

  const applyToDom = (nextMode: ThemeMode, nextZoom: UiZoom) => {
    const resolved = nextMode === 'system' ? (getSystemDark() ? 'dark' : 'light') : nextMode;
    setResolvedMode(resolved);
    if (typeof document !== 'undefined') {
      const root = document.documentElement;
      root.dataset.theme = resolved;
      root.dataset.palette = 'cozy';
      root.dataset.zoom = String(nextZoom);
      root.classList.toggle('dark', resolved === 'dark');
      root.style.colorScheme = resolved;
      const meta = document.querySelector('meta[name="theme-color"]');
      if (meta) {
        meta.setAttribute('content', resolved === 'dark' ? '#171f33' : '#faf5ee');
      }
    }
  };

  useEffect(() => {
    let savedMode: ThemeMode = 'light';
    let savedZoom: UiZoom = 100;
    try {
      const rawTheme = localStorage.getItem(THEME_KEY);
      savedMode = rawTheme ? validTheme(rawTheme) : 'light';
      localStorage.setItem('lifune.palette', 'cozy');
      const rawZoom = localStorage.getItem(ZOOM_KEY);
      savedZoom = validZoom(rawZoom);
      if (rawZoom && rawZoom !== String(savedZoom)) {
        localStorage.setItem(ZOOM_KEY, String(savedZoom));
      }
    } catch {
      // ignore storage errors
    }
    setModeState(savedMode);
    setZoomState(savedZoom);
    applyToDom(savedMode, savedZoom);

    const mq = window.matchMedia('(prefers-color-scheme: dark)');
    const onSystemChange = () => {
      try {
        const current = validTheme(localStorage.getItem(THEME_KEY) ?? 'light');
        const currentZoom = validZoom(localStorage.getItem(ZOOM_KEY));
        if (current === 'system') applyToDom(current, currentZoom);
      } catch {
        // ignore
      }
    };
    mq.addEventListener('change', onSystemChange);
    return () => mq.removeEventListener('change', onSystemChange);
  }, []);

  const setMode = (nextMode: ThemeMode) => {
    const clean = validTheme(nextMode);
    setModeState(clean);
    try {
      localStorage.setItem(THEME_KEY, clean);
    } catch {
      // ignore
    }
    applyToDom(clean, zoom);
  };

  const setPalette = () => {
    applyToDom(mode, zoom);
  };

  const setZoom = (nextZoom: UiZoom) => {
    const clean = validZoom(nextZoom);
    setZoomState(clean);
    try {
      localStorage.setItem(ZOOM_KEY, String(clean));
    } catch {
      // ignore
    }
    if (typeof document !== 'undefined') {
      document.documentElement.dataset.zoom = String(clean);
    }
  };

  const zoomIn = () => setZoom(ZOOM_LEVELS[Math.min(ZOOM_LEVELS.indexOf(zoom) + 1, ZOOM_LEVELS.length - 1)]);
  const zoomOut = () => setZoom(ZOOM_LEVELS[Math.max(ZOOM_LEVELS.indexOf(zoom) - 1, 0)]);
  const resetZoom = () => setZoom(100);
  const toggleSkeletonPreview = () => setSkeletonPreview((prev) => !prev);

  return (
    <ThemeContext.Provider
      value={{
        mode,
        resolvedMode,
        palette: 'cozy',
        zoom,
        skeletonPreview,
        setMode,
        setPalette,
        setZoom,
        zoomIn,
        zoomOut,
        resetZoom,
        setSkeletonPreview,
        toggleSkeletonPreview,
      }}
    >
      {children}
    </ThemeContext.Provider>
  );
}

export function useTheme() {
  const ctx = useContext(ThemeContext);
  if (!ctx) throw new Error('useTheme must be used inside ThemeProvider');
  return ctx;
}
