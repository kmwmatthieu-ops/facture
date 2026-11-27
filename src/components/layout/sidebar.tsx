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
    <aside className="hidden lg:flex w-64 flex-col border-r border-slate-200 bg-white min-h-[calc(100vh-4rem)] p-4">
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
                  ? 'bg-blue-50 text-blue-700 font-bold'
                  : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
              )}
            >
              <Icon className={clsx('h-4 w-4 shrink-0', isActive ? 'text-blue-700' : 'text-slate-400')} />
              {item.label}
            </Link>
          );
        })}
      </nav>

      {/* Rappel réglementaire Option A */}
      <div className="mt-auto rounded-xl border border-amber-200 bg-amber-50/70 p-3 text-[11px] text-amber-900 space-y-1">
        <div className="flex items-center gap-1.5 font-bold text-amber-950">
          <ShieldAlert className="h-4 w-4 text-amber-700 shrink-0" />
          Réglementation Gabon
        </div>
        <p className="leading-tight text-amber-800">
          Documents de gestion commerciale interne. Non certifiés DGI.
        </p>
      </div>
    </aside>
  );
}
