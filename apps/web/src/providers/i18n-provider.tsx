'use client';

import React, { createContext, useContext, useEffect, useState } from 'react';
import type { Locale } from '@lifune/shared';
import { vi } from '@/i18n/vi';
import { en } from '@/i18n/en';

type AnyDict = typeof vi | typeof en;

interface I18nContextValue {
  locale: Locale;
  t: AnyDict;
  setLocale: (locale: Locale) => void;
  toggleLocale: () => void;
}

const I18nContext = createContext<I18nContextValue | null>(null);

export function I18nProvider({ children }: { children: React.ReactNode }) {
  const [locale, setLocaleState] = useState<Locale>('vi');

  useEffect(() => {
    const saved = localStorage.getItem('lifune.locale');
    if (saved === 'en' || saved === 'vi') {
      setLocaleState(saved);
    }
  }, []);

  const setLocale = (next: Locale) => {
    setLocaleState(next);
    localStorage.setItem('lifune.locale', next);
    document.documentElement.lang = next;
  };

  const toggleLocale = () => setLocale(locale === 'vi' ? 'en' : 'vi');

  const t = locale === 'en' ? en : vi;

  return (
    <I18nContext.Provider value={{ locale, t, setLocale, toggleLocale }}>
      {children}
    </I18nContext.Provider>
  );
}

export function useI18n() {
  const ctx = useContext(I18nContext);
  if (!ctx) throw new Error('useI18n must be used inside I18nProvider');
  return ctx;
}
