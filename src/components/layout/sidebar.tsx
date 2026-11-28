'use client';

import React from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { 
  FileText, 
  Users, 
  AlertCircle, 
  Settings, 
  UserCheck, 
  LayoutDashboard,
  ShieldAlert,
  UploadCloud,
  User
} from 'lucide-react';
import { clsx } from 'clsx';

export function Sidebar() {
  const pathname = usePathname();

  const navItems = [
    { label: 'Accueil / Fin de journée', href: '/', icon: LayoutDashboard },
    { label: 'Documents de vente', href: '/documents', icon: FileText },
    { label: 'Clients express', href: '/clients', icon: Users },
    { label: 'Créances & Relances', href: '/creances', icon: AlertCircle },
    { label: 'Importer des créances', href: '/import', icon: UploadCloud },
    { label: 'Équipe & Rôles', href: '/equipe', icon: UserCheck },
    { label: 'Paramètres entreprise', href: '/parametres', icon: Settings },
    { label: 'Mon compte', href: '/mon-compte', icon: User },
  ];

  return (
    <aside className="hidden lg:flex w-64 flex-col border-r border-stone-200/80 bg-[#FCFAF7] dark:border-slate-800 dark:bg-[#181D24] min-h-[calc(100vh-4rem)] p-4 transition-colors">
      <nav className="space-y-1">
        {navItems.map((item) => {
          const Icon = item.icon;
          const isActive = pathname === item.href || (item.href !== '/' && pathname.startsWith(item.href));
          return (
            <Link
              key={item.href}
              href={item.href}
              className={clsx(
                'flex items-center gap-3 rounded-lg px-3 py-2.5 text-xs font-semibold transition-colors',
                isActive
                  ? 'bg-stone-200/80 text-stone-900 font-bold dark:bg-blue-900/40 dark:text-blue-300'
                  : 'text-stone-600 hover:bg-stone-100 hover:text-stone-900 dark:text-slate-400 dark:hover:bg-slate-800 dark:hover:text-slate-100'
              )}
            >
              <Icon className={clsx('h-4 w-4 shrink-0', isActive ? 'text-blue-800 dark:text-blue-400' : 'text-stone-400 dark:text-slate-400')} />
              {item.label}
            </Link>
          );
        })}
      </nav>

      {/* Rappel réglementaire Option A */}
      <div className="mt-auto rounded-xl border border-amber-300/80 bg-amber-50/80 dark:border-amber-900/50 dark:bg-amber-950/30 p-3 text-[11px] text-amber-900 dark:text-amber-200 space-y-1">
        <div className="flex items-center gap-1.5 font-bold text-amber-950 dark:text-amber-100">
          <ShieldAlert className="h-4 w-4 text-amber-700 dark:text-amber-400 shrink-0" />
          Réglementation Gabon
        </div>
        <p className="leading-tight text-amber-800 dark:text-amber-300">
          Documents de gestion commerciale interne. Non certifiés DGI.
        </p>
      </div>
    </aside>
  );
}
