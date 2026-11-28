'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { Search, PlusCircle, User } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { GlobalSearchModal } from '@/components/search/global-search-modal';
import { ThemeToggle } from '@/components/theme/theme-toggle';

interface HeaderProps {
  companyName?: string;
  userRole?: string;
}

export function Header({ companyName = 'Mon Entreprise', userRole = 'Gérant' }: HeaderProps) {
  const [isSearchOpen, setIsSearchOpen] = useState(false);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key === 'k') {
        e.preventDefault();
        setIsSearchOpen(prev => !prev);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  return (
    <>
      <header className="sticky top-0 z-30 flex h-16 w-full items-center justify-between border-b border-stone-200/80 bg-[#FCFAF7]/95 px-4 sm:px-6 backdrop-blur dark:border-slate-800 dark:bg-[#181D24]/95 transition-colors">
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-blue-700 text-white font-black shadow-sm">
            IM
          </div>
          <div>
            <div className="flex items-center gap-1.5">
              <span className="font-bold text-sm text-stone-900 dark:text-slate-100 tracking-tight line-clamp-1">{companyName}</span>
              <span className="rounded bg-amber-100 px-1.5 py-0.5 text-[10px] font-semibold text-amber-900 uppercase dark:bg-blue-900/60 dark:text-blue-300">
                {userRole}
              </span>
            </div>
            <p className="text-[11px] text-stone-500 dark:text-slate-400 font-medium">Outil de gestion & recouvrement</p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          {/* Déclencheur modal recherche globale instantanée (< 5s) */}
          <button
            type="button"
            onClick={() => setIsSearchOpen(true)}
            className="flex h-9 items-center gap-2 rounded-lg border border-stone-300/80 bg-stone-50/80 px-3 text-xs text-stone-500 hover:bg-stone-100 transition-colors sm:w-64 text-left dark:border-slate-700 dark:bg-slate-800/80 dark:text-slate-300 dark:hover:bg-slate-800"
          >
            <Search className="h-4 w-4 text-stone-400 dark:text-slate-400 shrink-0" />
            <span className="truncate">Recherche express (&lt; 5s)...</span>
            <kbd className="hidden sm:inline-block ml-auto rounded bg-white px-1.5 py-0.5 text-[10px] text-stone-400 border border-stone-200 dark:bg-slate-900 dark:border-slate-700 dark:text-slate-400">
              Ctrl K
            </kbd>
          </button>

          {/* Bouton vente express < 1 min */}
          <Link href="/documents/new">
            <Button size="sm" className="hidden sm:inline-flex bg-emerald-700 hover:bg-emerald-800 text-white gap-1.5 shadow-sm font-bold">
              <PlusCircle className="h-4 w-4" />
              Vente express
            </Button>
          </Link>

          {/* Sélecteur de thème adaptatif (Système / Clair Beige / Sombre) */}
          <ThemeToggle />

          {/* Lien Mon compte */}
          <Link href="/mon-compte" title="Mon Compte">
            <Button size="sm" variant="outline" className="h-9 w-9 p-0 rounded-lg border-stone-300/80 text-stone-700 hover:bg-stone-100 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800">
              <User className="h-4 w-4 text-stone-600 dark:text-slate-300" />
            </Button>
          </Link>
        </div>
      </header>

      {/* Modal recherche universelle */}
      <GlobalSearchModal isOpen={isSearchOpen} onClose={() => setIsSearchOpen(false)} />
    </>
  );
}
