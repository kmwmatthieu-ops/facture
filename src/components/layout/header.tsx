'use client';

import React from 'react';
import Link from 'next/link';
import { Search, PlusCircle, Building2 } from 'lucide-react';
import { Button } from '@/components/ui/button';

interface HeaderProps {
  companyName?: string;
  userRole?: string;
}

export function Header({ companyName = 'Mon Entreprise', userRole = 'Gérant' }: HeaderProps) {
  return (
    <header className="sticky top-0 z-30 flex h-16 w-full items-center justify-between border-b border-slate-200 bg-white/95 px-4 sm:px-6 backdrop-blur">
      <div className="flex items-center gap-3">
        <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-blue-700 text-white font-black shadow-sm">
          IM
        </div>
        <div>
          <div className="flex items-center gap-1.5">
            <span className="font-bold text-sm text-slate-900 tracking-tight line-clamp-1">{companyName}</span>
            <span className="rounded bg-blue-100 px-1.5 py-0.5 text-[10px] font-semibold text-blue-800 uppercase">
              {userRole}
            </span>
          </div>
          <p className="text-[11px] text-slate-500 font-medium">Outil de gestion & recouvrement</p>
        </div>
      </div>

      <div className="flex items-center gap-2">
        {/* Barre de recherche globale toujours visible */}
        <Link
          href="/documents"
          className="flex h-10 items-center gap-2 rounded-lg border border-slate-300 bg-slate-50 px-3 text-xs text-slate-500 hover:bg-slate-100 transition-colors sm:w-64"
        >
          <Search className="h-4 w-4 text-slate-400 shrink-0" />
          <span className="truncate">Recherche express (&lt; 5s)...</span>
          <kbd className="hidden sm:inline-block ml-auto rounded bg-white px-1.5 py-0.5 text-[10px] text-slate-400 border border-slate-200">
            Ctrl K
          </kbd>
        </Link>

        {/* Bouton vente express < 1 min */}
        <Link href="/documents/new">
          <Button size="sm" className="hidden sm:inline-flex bg-emerald-700 hover:bg-emerald-800 text-white gap-1.5 shadow-sm">
            <PlusCircle className="h-4 w-4" />
            Vente express
          </Button>
        </Link>
      </div>
    </header>
  );
}
