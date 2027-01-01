'use client';

import { Suspense } from 'react';
import { NavigationProgress } from '@/components/shared/navigation-progress';
import React, { createContext, useContext, useState, useEffect } from 'react';
import { ThemeProvider } from 'next-themes';
import { dictionaries, type Dictionary } from '@/lib/i18n/dictionaries';
import type { SupportedLang } from '@/types/database';

interface LanguageContextValue {
  lang: SupportedLang;
  dir: 'rtl' | 'ltr';
  t: Dictionary;
  setLang: (lang: SupportedLang) => void;
  toggleLang: () => void;
}

const LanguageContext = createContext<LanguageContextValue | null>(null);

export function AppProviders({
  children,
  initialLang = 'ar',
}: {
  children: React.ReactNode;
  initialLang?: SupportedLang;
}) {
  const [lang, setLangState] = useState<SupportedLang>(initialLang);

  const dir = lang === 'ar' ? 'rtl' : 'ltr';

  useEffect(() => {
    document.documentElement.lang = lang;
    document.documentElement.dir = dir;
  }, [lang, dir]);

  const setLang = (newLang: SupportedLang) => {
    setLangState(newLang);
    document.cookie = `studio_lang=${newLang}; path=/; max-age=31536000; SameSite=Lax`;
  };

  const toggleLang = () => {
    setLang(lang === 'ar' ? 'en' : 'ar');
  };

  return (
    <ThemeProvider attribute="class" defaultTheme="dark" enableSystem disableTransitionOnChange>
      <LanguageContext.Provider
        value={{
          lang,
          dir,
          t: dictionaries[lang],
          setLang,
          toggleLang,
        }}
      >
        <Suspense fallback={null}><NavigationProgress /></Suspense>
      {children}
      </LanguageContext.Provider>
    </ThemeProvider>
  );
}

export function useLanguage() {
  const ctx = useContext(LanguageContext);
  if (!ctx) {
    throw new Error('useLanguage must be used within AppProviders');
  }
  return ctx;
}