'use client';

import React, { useEffect, useState } from 'react';
import { Sun, Moon, Laptop } from 'lucide-react';

export type ThemeMode = 'system' | 'light' | 'dark';

export function ThemeToggle() {
  const [theme, setTheme] = useState<ThemeMode>('system');
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
    const saved = localStorage.getItem('facture_theme') as ThemeMode | null;
    if (saved && ['system', 'light', 'dark'].includes(saved)) {
      setTheme(saved);
      applyTheme(saved);
    } else {
      setTheme('system');
      applyTheme('system');
    }

    // Écouter les changements de préférences du système si en mode 'system'
    const mediaQuery = window.matchMedia('(prefers-color-scheme: dark)');
    const handleChange = () => {
      const current = localStorage.getItem('facture_theme') as ThemeMode | null;
      if (!current || current === 'system') {
        applyTheme('system');
      }
    };

    mediaQuery.addEventListener('change', handleChange);
    return () => mediaQuery.removeEventListener('change', handleChange);
  }, []);

  const applyTheme = (mode: ThemeMode) => {
    const root = document.documentElement;
    if (mode === 'dark') {
      root.classList.add('dark');
    } else if (mode === 'light') {
      root.classList.remove('dark');
    } else {
      // Mode système automatique
      if (window.matchMedia('(prefers-color-scheme: dark)').matches) {
        root.classList.add('dark');
      } else {
        root.classList.remove('dark');
      }
    }
  };

  const handleToggle = () => {
    let next: ThemeMode = 'system';
    if (theme === 'system') next = 'light';
    else if (theme === 'light') next = 'dark';
    else if (theme === 'dark') next = 'system';

    setTheme(next);
    localStorage.setItem('facture_theme', next);
    applyTheme(next);
  };

  if (!mounted) {
    return (
      <div className="h-9 w-9 rounded-lg border border-stone-300/80 bg-stone-100/60 dark:border-slate-700 dark:bg-slate-800 animate-pulse" />
    );
  }

  return (
    <button
      type="button"
      onClick={handleToggle}
      title={`Thème actuel : ${theme === 'system' ? 'Automatique (navigateur)' : theme === 'light' ? 'Clair (Beige apaisant)' : 'Sombre'}. Cliquez pour changer.`}
      className="flex h-9 items-center gap-1.5 rounded-lg border border-stone-300/80 bg-stone-100/80 px-2.5 text-xs font-semibold text-stone-700 hover:bg-stone-200/80 transition-colors dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700 shadow-sm"
    >
      {theme === 'system' && (
        <>
          <Laptop className="h-4 w-4 text-stone-600 dark:text-slate-300" />
          <span className="hidden sm:inline text-[11px]">Auto</span>
        </>
      )}
      {theme === 'light' && (
        <>
          <Sun className="h-4 w-4 text-amber-600" />
          <span className="hidden sm:inline text-[11px]">Beige</span>
        </>
      )}
      {theme === 'dark' && (
        <>
          <Moon className="h-4 w-4 text-blue-400" />
          <span className="hidden sm:inline text-[11px]">Sombre</span>
        </>
      )}
    </button>
  );
}
