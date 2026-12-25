'use client';

import React, { createContext, useContext, useEffect, useState } from 'react';
import { MotionConfig } from 'motion/react';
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
    id: 'pine',
    name: 'Pine Canopy',
    taglineVi: 'Xanh rừng nguyên bản',
    taglineEn: 'Original forest green',
    outerSwatch: '#1d3e2e',
    accentLight: '#1d6b48',
    accentDark: '#34d399',
  },
  {
    id: 'coastal',
    name: 'Coastal Mist',
    taglineVi: 'Xanh ngọc trầm dịu mắt',
    taglineEn: 'Calm misty teal',
    outerSwatch: '#173c46',
    accentLight: '#0e697d',
    accentDark: '#38bdf8',
  },
  {
    id: 'cedar',
    name: 'Cedar Warmth',
    taglineVi: 'Gỗ tuyết tùng ấm áp',
    taglineEn: 'Warm amber cedar',
    outerSwatch: '#432b1c',
    accentLight: '#b45309',
    accentDark: '#fbbf24',
  },
  {
    id: 'slate',
    name: 'Nordic Slate',
    taglineVi: 'Xám xanh chính xác',
    taglineEn: 'Crisp indigo slate',
    outerSwatch: '#253344',
    accentLight: '#3755db',
    accentDark: '#818cf8',
  },
  {
    id: 'berry',
    name: 'Dusk Berry',
    taglineVi: 'Tím mận chiều tĩnh lặng',
    taglineEn: 'Quiet dusk plum',
    outerSwatch: '#3c2238',
    accentLight: '#9d2b6b',
    accentDark: '#f472b6',
  },
];

export const ZOOM_LEVELS: readonly UiZoom[] = [90, 100, 110];

const THEME_KEY = 'lifune.theme';
const PALETTE_KEY = 'lifune.palette';
const ZOOM_KEY = 'lifune.zoom';

const validTheme = (val: unknown): ThemeMode =>
  val === 'light' || val === 'dark' ? val : 'system';

const validPalette = (val: unknown): ThemePalette =>
  val === 'coastal' || val === 'cedar' || val === 'slate' || val === 'berry' ? val : 'pine';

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

export function runThemeTransition(
  originEl: HTMLElement | null | undefined,
  mutate: () => void,
): void {
  if (typeof document === 'undefined' || typeof window === 'undefined') {
    mutate();
    return;
  }

  const reducedMotion =
    typeof window.matchMedia === 'function' &&
    window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const doc = document as Document & {
    startViewTransition?: (cb: () => void) => { ready: Promise<void> };
  };

  if (reducedMotion || typeof doc.startViewTransition !== 'function') {
    mutate();
    return;
  }

  const rect = originEl?.getBoundingClientRect();
  const hasRect = Boolean(rect && rect.width > 0 && rect.height > 0);
  const x = hasRect ? rect!.left + rect!.width / 2 : window.innerWidth - 40;
  const y = hasRect ? rect!.top + rect!.height / 2 : 36;
  const endRadius = Math.hypot(
    Math.max(x, window.innerWidth - x),
    Math.max(y, window.innerHeight - y),
  );

  let mutated = false;
  const runMutate = () => {
    if (!mutated) {
      mutated = true;
      mutate();
    }
  };

  try {
    const transition = doc.startViewTransition(runMutate);
    transition.ready
      .then(() => {
        document.documentElement.animate(
          {
            clipPath: [
              `circle(0px at ${x}px ${y}px)`,
              `circle(${endRadius}px at ${x}px ${y}px)`,
            ],
          },
          {
            duration: 460,
            easing: 'cubic-bezier(0.22, 1, 0.36, 1)',
            pseudoElement: '::view-transition-new(root)',
          },
        );
      })
      .catch(() => {});
  } catch {
    runMutate();
  }
}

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
  const [mode, setModeState] = useState<ThemeMode>('system');
  const [resolvedMode, setResolvedMode] = useState<'light' | 'dark'>('light');
  const [palette, setPaletteState] = useState<ThemePalette>('pine');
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
        meta.setAttribute('content', resolved === 'dark' ? '#0f1412' : '#fbfdfb');
      }
    }
  };

  useEffect(() => {
    let savedMode: ThemeMode = 'system';
    let savedPalette: ThemePalette = 'pine';
    let savedZoom: UiZoom = 100;
    try {
      savedMode = validTheme(localStorage.getItem(THEME_KEY));
      savedPalette = validPalette(localStorage.getItem(PALETTE_KEY));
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
        const current = validTheme(localStorage.getItem(THEME_KEY));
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

  const setMode = (nextMode: ThemeMode, originEl?: HTMLElement | null) => {
    const clean = validTheme(nextMode);
    runThemeTransition(originEl, () => {
      setModeState(clean);
      try {
        localStorage.setItem(THEME_KEY, clean);
      } catch {
        // ignore
      }
      applyToDom(clean, palette, zoom);
    });
  };

  const setPalette = (nextPalette: ThemePalette, originEl?: HTMLElement | null) => {
    const clean = validPalette(nextPalette);
    runThemeTransition(originEl, () => {
      setPaletteState(clean);
      try {
        localStorage.setItem(PALETTE_KEY, clean);
      } catch {
        // ignore
      }
      applyToDom(mode, clean, zoom);
    });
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
    const next = ZOOM_LEVELS[Math.min(idx + 1, ZOOM_LEVELS.length - 1)];
    setZoom(next);
  };

  const zoomOut = () => {
    const idx = ZOOM_LEVELS.indexOf(zoom);
    const next = ZOOM_LEVELS[Math.max(idx - 1, 0)];
    setZoom(next);
  };

  const resetZoom = () => setZoom(100);

  const toggleSkeletonPreview = () => setSkeletonPreview((prev) => !prev);

  return (
    <MotionConfig reducedMotion="user">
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
    </MotionConfig>
  );
}

export function useTheme() {
  const ctx = useContext(ThemeContext);
  if (!ctx) throw new Error('useTheme must be used inside ThemeProvider');
  return ctx;
}
