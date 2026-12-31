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
    id: 'cozy-gaming',
    name: 'Cozy Gaming',
    taglineVi: 'Phòng gỗ ấm & viền xanh studio',
    taglineEn: 'Warm wood & studio navy cornice',
    outerSwatch: '#1f2b48',
    accentLight: '#3b5998',
    accentDark: '#7ca7f5',
  },
  {
    id: 'matcha-study',
    name: 'Matcha Study',
    taglineVi: 'Góc học tập xanh trà dịu mắt',
    taglineEn: 'Calm sage & warm cream study',
    outerSwatch: '#274231',
    accentLight: '#3f7650',
    accentDark: '#78c88c',
  },
  {
    id: 'peach-loft',
    name: 'Peach Loft',
    taglineVi: 'Gác mái cam đào nắng ấm',
    taglineEn: 'Sunlit apricot & terracotta loft',
    outerSwatch: '#4c2c24',
    accentLight: '#c0583b',
    accentDark: '#f49b76',
  },
  {
    id: 'midnight-neon',
    name: 'Midnight Neon',
    taglineVi: 'Studio tím đêm ánh đèn LED',
    taglineEn: 'Deep indigo LED creator room',
    outerSwatch: '#1d2045',
    accentLight: '#4c4fd6',
    accentDark: '#8e96ff',
  },
  {
    id: 'pastel-studio',
    name: 'Pastel Studio',
    taglineVi: 'Xưởng đất sét tím phấn & bạc hà',
    taglineEn: 'Soft lilac & mint clay studio',
    outerSwatch: '#3b284d',
    accentLight: '#86499e',
    accentDark: '#cf96eb',
  },
];

export const ZOOM_LEVELS: readonly UiZoom[] = [90, 100, 110];

const THEME_KEY = 'lifune.theme';
const PALETTE_KEY = 'lifune.palette';
const ZOOM_KEY = 'lifune.zoom';

const LEGACY_PALETTE_MAP: Record<string, ThemePalette> = {
  lagoon: 'cozy-gaming',
  coastal: 'cozy-gaming',
  kelp: 'matcha-study',
  pine: 'matcha-study',
  coral: 'peach-loft',
  cedar: 'peach-loft',
  tide: 'midnight-neon',
  slate: 'midnight-neon',
  reef: 'pastel-studio',
  berry: 'pastel-studio',
};

const VALID_PALETTES = new Set<string>(PALETTES.map((p) => p.id));

const validTheme = (val: unknown): ThemeMode =>
  val === 'light' || val === 'dark' ? val : 'system';

const validPalette = (val: unknown): ThemePalette => {
  if (typeof val === 'string' && VALID_PALETTES.has(val)) {
    return val as ThemePalette;
  }
  if (typeof val === 'string' && val in LEGACY_PALETTE_MAP) {
    return LEGACY_PALETTE_MAP[val];
  }
  return 'cozy-gaming';
};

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
  setMode: (mode: ThemeMode, originEl?: HTMLElement | null) => void;
  setPalette: (palette: ThemePalette, originEl?: HTMLElement | null) => void;
  setZoom: (zoom: UiZoom) => void;
  zoomIn: () => void;
  zoomOut: () => void;
  resetZoom: () => void;
  setSkeletonPreview: (value: boolean) => void;
  toggleSkeletonPreview: () => void;
}

const ThemeContext = createContext<ThemeContextValue | null>(null);

export function ThemeProvider({ children }: { children: React.ReactNode }) {
  const [mode, setModeState] = useState<ThemeMode>('dark');
  const [resolvedMode, setResolvedMode] = useState<'light' | 'dark'>('dark');
  const [palette, setPaletteState] = useState<ThemePalette>('cozy-gaming');
  const [zoom, setZoomState] = useState<UiZoom>(100);
  const [skeletonPreview, setSkeletonPreview] = useState(false);

  const applyToDom = (nextMode: ThemeMode, nextPalette: ThemePalette, nextZoom: UiZoom) => {
    const resolved = nextMode === 'system' ? (getSystemDark() ? 'dark' : 'light') : nextMode;
    setResolvedMode(resolved);
    if (typeof document !== 'undefined') {
      const root = document.documentElement;
      root.dataset.theme = resolved;
      root.dataset.palette = nextPalette;
      root.dataset.zoom = String(nextZoom);
      root.classList.toggle('dark', resolved === 'dark');
      root.style.colorScheme = resolved;
      const meta = document.querySelector('meta[name="theme-color"]');
      if (meta) {
        meta.setAttribute('content', resolved === 'dark' ? '#171f33' : '#f9f5f0');
      }
    }
  };

  useEffect(() => {
    let savedMode: ThemeMode = 'dark';
    let savedPalette: ThemePalette = 'cozy-gaming';
    let savedZoom: UiZoom = 100;
    try {
      const rawTheme = localStorage.getItem(THEME_KEY);
      savedMode = rawTheme ? validTheme(rawTheme) : 'dark';
      const rawPalette = localStorage.getItem(PALETTE_KEY);
      savedPalette = validPalette(rawPalette);
      if (rawPalette && rawPalette !== savedPalette) {
        localStorage.setItem(PALETTE_KEY, savedPalette);
      }
      const rawZoom = localStorage.getItem(ZOOM_KEY);
      savedZoom = validZoom(rawZoom);
      if (rawZoom && rawZoom !== String(savedZoom)) {
        localStorage.setItem(ZOOM_KEY, String(savedZoom));
      }
    } catch {
      // Storage optional
    }
    setModeState(savedMode);
    setPaletteState(savedPalette);
    setZoomState(savedZoom);
    applyToDom(savedMode, savedPalette, savedZoom);

    const mq = window.matchMedia('(prefers-color-scheme: dark)');
    const onSystemChange = () => {
      try {
        const current = validTheme(localStorage.getItem(THEME_KEY) ?? 'dark');
        const currentPalette = validPalette(localStorage.getItem(PALETTE_KEY));
        const currentZoom = validZoom(localStorage.getItem(ZOOM_KEY));
        if (current === 'system') applyToDom(current, currentPalette, currentZoom);
      } catch {
        // ignore
      }
    };
    mq.addEventListener('change', onSystemChange);
    return () => mq.removeEventListener('change', onSystemChange);
  }, []);

  // Synchronous instant theme & mood switches (zero View Transition stutter!)
  const setMode = (nextMode: ThemeMode) => {
    const clean = validTheme(nextMode);
    setModeState(clean);
    try {
      localStorage.setItem(THEME_KEY, clean);
    } catch {
      // ignore
    }
    applyToDom(clean, palette, zoom);
  };

  const setPalette = (nextPalette: ThemePalette) => {
    const clean = validPalette(nextPalette);
    setPaletteState(clean);
    try {
      localStorage.setItem(PALETTE_KEY, clean);
    } catch {
      // ignore
    }
    applyToDom(mode, clean, zoom);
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

  const zoomIn = () => {
    const idx = ZOOM_LEVELS.indexOf(zoom);
    setZoom(ZOOM_LEVELS[Math.min(idx + 1, ZOOM_LEVELS.length - 1)]);
  };

  const zoomOut = () => {
    const idx = ZOOM_LEVELS.indexOf(zoom);
    setZoom(ZOOM_LEVELS[Math.max(idx - 1, 0)]);
  };

  const resetZoom = () => setZoom(100);

  const toggleSkeletonPreview = () => setSkeletonPreview((prev) => !prev);

  return (
    <ThemeContext.Provider
      value={{
        mode,
        resolvedMode,
        palette,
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
