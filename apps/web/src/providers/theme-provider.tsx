'use client';

import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { MotionConfig } from 'motion/react';
import type { SkyMood, SkyPreference, ThemeMode, ThemePalette, UiZoom } from '@lifune/shared';
import { SKY_ORDER } from '@/components/dreamy/sky-accents';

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
    taglineVi: 'Xanh rừng pastel dịu mắt',
    taglineEn: 'Soft pastel pine sage',
    outerSwatch: '#1f4d37',
    accentLight: '#256f4d',
    accentDark: '#57c48f',
  },
  {
    id: 'coastal',
    name: 'Coastal Mist',
    taglineVi: 'Sương biển xanh trong trẻo',
    taglineEn: 'Airy coastal mist blue',
    outerSwatch: '#164b58',
    accentLight: '#146a7e',
    accentDark: '#56c2dc',
  },
  {
    id: 'cedar',
    name: 'Cedar Warmth',
    taglineVi: 'Kem ấm & đất nung mật ong',
    taglineEn: 'Warm linen & honey cedar',
    outerSwatch: '#583018',
    accentLight: '#a35224',
    accentDark: '#efa16c',
  },
  {
    id: 'slate',
    name: 'Nordic Slate',
    taglineVi: 'Mây tím xanh thanh lịch',
    taglineEn: 'Calm periwinkle indigo',
    outerSwatch: '#273466',
    accentLight: '#3b53b5',
    accentDark: '#93a4f7',
  },
  {
    id: 'berry',
    name: 'Dusk Berry',
    taglineVi: 'Hồng mận chiều mộng mơ',
    taglineEn: 'Dreamy dusk rose berry',
    outerSwatch: '#4e213a',
    accentLight: '#8e3668',
    accentDark: '#ea8ec0',
  },
];

export const ZOOM_LEVELS: readonly UiZoom[] = [90, 100, 110];

const THEME_KEY = 'lifune.theme';
const PALETTE_KEY = 'lifune.palette';
const ZOOM_KEY = 'lifune.zoom';
const SKY_KEY = 'lifune.sky';
const SOUND_KEY = 'lifune.sound';

const LEGACY_PALETTE_MAP: Record<string, ThemePalette> = {
  kelp: 'pine',
  lagoon: 'coastal',
  coral: 'cedar',
  tide: 'slate',
  reef: 'berry',
  cozy: 'cedar',
};

const validTheme = (val: unknown): ThemeMode =>
  val === 'light' || val === 'dark' ? val : 'system';

const validPalette = (val: unknown): ThemePalette => {
  if (val === 'pine' || val === 'coastal' || val === 'cedar' || val === 'slate' || val === 'berry') {
    return val;
  }
  if (typeof val === 'string' && val in LEGACY_PALETTE_MAP) {
    return LEGACY_PALETTE_MAP[val];
  }
  return 'pine';
};

const validSkyPref = (val: unknown): SkyPreference =>
  val === 'dawn' || val === 'day' || val === 'sunset' || val === 'night' ? val : 'auto';

const validZoom = (val: unknown): UiZoom => {
  const num = Number(val);
  if (num === 90 || num === 75) return 90;
  if (num === 110 || num === 125) return 110;
  return 100;
};

export function resolveSkyFromHour(hour: number): SkyMood {
  if (hour >= 5 && hour < 9) return 'dawn';
  if (hour >= 9 && hour < 16) return 'day';
  if (hour >= 16 && hour < 19) return 'sunset';
  return 'night';
}

const getSystemDark = (): boolean => {
  try {
    return window.matchMedia('(prefers-color-scheme: dark)').matches;
  } catch {
    return false;
  }
};

interface ThemeContextValue {
  mode: ThemeMode;
  resolvedMode: 'light' | 'dark';
  palette: ThemePalette;
  zoom: UiZoom;
  skyPreference: SkyPreference;
  resolvedSky: SkyMood;
  soundEnabled: boolean;
  skeletonPreview: boolean;
  setMode: (mode: ThemeMode, originEl?: HTMLElement | null) => void;
  setPalette: (palette: ThemePalette, originEl?: HTMLElement | null) => void;
  setZoom: (zoom: UiZoom) => void;
  zoomIn: () => void;
  zoomOut: () => void;
  resetZoom: () => void;
  setSkyPreference: (pref: SkyPreference) => void;
  cycleSkyPreview: () => void;
  setSoundEnabled: (enabled: boolean) => void;
  toggleSound: () => void;
  setSkeletonPreview: (value: boolean) => void;
  toggleSkeletonPreview: () => void;
}

const ThemeContext = createContext<ThemeContextValue | null>(null);

export function ThemeProvider({ children }: { children: React.ReactNode }) {
  const [mode, setModeState] = useState<ThemeMode>('system');
  const [resolvedMode, setResolvedMode] = useState<'light' | 'dark'>('light');
  const [palette, setPaletteState] = useState<ThemePalette>('pine');
  const [zoom, setZoomState] = useState<UiZoom>(100);
  const [skyPreference, setSkyPrefState] = useState<SkyPreference>('auto');
  const [resolvedSky, setResolvedSky] = useState<SkyMood>('day');
  const [soundEnabled, setSoundState] = useState<boolean>(true);
  const [skeletonPreview, setSkeletonPreview] = useState(false);

  const applyToDom = useCallback(
    (nextMode: ThemeMode, nextPalette: ThemePalette, nextZoom: UiZoom, nextSkyPref: SkyPreference) => {
      const resolved = nextMode === 'system' ? (getSystemDark() ? 'dark' : 'light') : nextMode;
      const sky = nextSkyPref === 'auto' ? resolveSkyFromHour(new Date().getHours()) : nextSkyPref;
      setResolvedMode(resolved);
      setResolvedSky(sky);
      if (typeof document !== 'undefined') {
        const root = document.documentElement;
        root.dataset.theme = resolved;
        root.dataset.palette = nextPalette;
        root.dataset.zoom = String(nextZoom);
        root.dataset.sky = sky;
        root.classList.toggle('dark', resolved === 'dark');
        root.style.colorScheme = resolved;
        const meta = document.querySelector('meta[name="theme-color"]');
        if (meta) {
          meta.setAttribute('content', resolved === 'dark' ? '#141917' : '#fcfaf7');
        }
      }
    },
    [],
  );

  useEffect(() => {
    let savedMode: ThemeMode = 'system';
    let savedPalette: ThemePalette = 'pine';
    let savedZoom: UiZoom = 100;
    let savedSky: SkyPreference = 'auto';
    let savedSound = true;
    try {
      savedMode = validTheme(localStorage.getItem(THEME_KEY));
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
      savedSky = validSkyPref(localStorage.getItem(SKY_KEY));
      const rawSound = localStorage.getItem(SOUND_KEY);
      if (rawSound === '0') savedSound = false;
    } catch {
      // Storage optional
    }
    setModeState(savedMode);
    setPaletteState(savedPalette);
    setZoomState(savedZoom);
    setSkyPrefState(savedSky);
    setSoundState(savedSound);
    applyToDom(savedMode, savedPalette, savedZoom, savedSky);

    const mq = window.matchMedia('(prefers-color-scheme: dark)');
    const onSystemChange = () => {
      try {
        if (validTheme(localStorage.getItem(THEME_KEY)) === 'system') {
          applyToDom(
            'system',
            validPalette(localStorage.getItem(PALETTE_KEY)),
            validZoom(localStorage.getItem(ZOOM_KEY)),
            validSkyPref(localStorage.getItem(SKY_KEY)),
          );
        }
      } catch {
        // ignore
      }
    };
    mq.addEventListener('change', onSystemChange);

    // Refresh auto sky mood every 5 minutes
    const skyTimer = window.setInterval(() => {
      try {
        const pref = validSkyPref(localStorage.getItem(SKY_KEY));
        if (pref === 'auto') {
          const next = resolveSkyFromHour(new Date().getHours());
          setResolvedSky(next);
          document.documentElement.dataset.sky = next;
        }
      } catch {
        // ignore
      }
    }, 300_000);

    return () => {
      mq.removeEventListener('change', onSystemChange);
      window.clearInterval(skyTimer);
    };
  }, [applyToDom]);

  const setMode = useCallback(
    (nextMode: ThemeMode) => {
      const clean = validTheme(nextMode);
      setModeState(clean);
      try {
        localStorage.setItem(THEME_KEY, clean);
      } catch {
        // ignore
      }
      applyToDom(clean, palette, zoom, skyPreference);
    },
    [applyToDom, palette, zoom, skyPreference],
  );

  const setPalette = useCallback(
    (nextPalette: ThemePalette) => {
      const clean = validPalette(nextPalette);
      setPaletteState(clean);
      try {
        localStorage.setItem(PALETTE_KEY, clean);
      } catch {
        // ignore
      }
      applyToDom(mode, clean, zoom, skyPreference);
    },
    [applyToDom, mode, zoom, skyPreference],
  );

  const setZoom = useCallback((nextZoom: UiZoom) => {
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
  }, []);

  const zoomIn = useCallback(() => {
    setZoomState((prev) => {
      const idx = ZOOM_LEVELS.indexOf(prev);
      const next = ZOOM_LEVELS[Math.min(idx + 1, ZOOM_LEVELS.length - 1)];
      try {
        localStorage.setItem(ZOOM_KEY, String(next));
      } catch {
        // ignore
      }
      if (typeof document !== 'undefined') document.documentElement.dataset.zoom = String(next);
      return next;
    });
  }, []);

  const zoomOut = useCallback(() => {
    setZoomState((prev) => {
      const idx = ZOOM_LEVELS.indexOf(prev);
      const next = ZOOM_LEVELS[Math.max(idx - 1, 0)];
      try {
        localStorage.setItem(ZOOM_KEY, String(next));
      } catch {
        // ignore
      }
      if (typeof document !== 'undefined') document.documentElement.dataset.zoom = String(next);
      return next;
    });
  }, []);

  const resetZoom = useCallback(() => setZoom(100), [setZoom]);

  const setSkyPreference = useCallback(
    (pref: SkyPreference) => {
      const clean = validSkyPref(pref);
      setSkyPrefState(clean);
      try {
        localStorage.setItem(SKY_KEY, clean);
      } catch {
        // ignore
      }
      applyToDom(mode, palette, zoom, clean);
    },
    [applyToDom, mode, palette, zoom],
  );

  const cycleSkyPreview = useCallback(() => {
    const idx = SKY_ORDER.indexOf(resolvedSky);
    const next = SKY_ORDER[(idx + 1) % SKY_ORDER.length];
    setSkyPreference(next);
  }, [resolvedSky, setSkyPreference]);

  const setSoundEnabled = useCallback((enabled: boolean) => {
    setSoundState(enabled);
    try {
      localStorage.setItem(SOUND_KEY, enabled ? '1' : '0');
    } catch {
      // ignore
    }
  }, []);

  const toggleSound = useCallback(() => {
    setSoundState((prev) => {
      const next = !prev;
      try {
        localStorage.setItem(SOUND_KEY, next ? '1' : '0');
      } catch {
        // ignore
      }
      return next;
    });
  }, []);

  const toggleSkeletonPreview = useCallback(() => setSkeletonPreview((prev) => !prev), []);

  return (
    <MotionConfig reducedMotion="user">
      <ThemeContext.Provider
        value={{
          mode,
          resolvedMode,
          palette,
          zoom,
          skyPreference,
          resolvedSky,
          soundEnabled,
          skeletonPreview,
          setMode,
          setPalette,
          setZoom,
          zoomIn,
          zoomOut,
          resetZoom,
          setSkyPreference,
          cycleSkyPreview,
          setSoundEnabled,
          toggleSound,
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
