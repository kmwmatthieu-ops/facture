'use client';

import React from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { LayoutDashboard, FileText, PlusCircle, Users, AlertCircle } from 'lucide-react';
import { clsx } from 'clsx';

export function MobileNav() {
  const pathname = usePathname();

  const links = [
    { label: 'Accueil', href: '/', icon: LayoutDashboard },
    { label: 'Documents', href: '/documents', icon: FileText },
    { label: 'Vente', href: '/documents/new', icon: PlusCircle, isPrimary: true },
    { label: 'Clients', href: '/clients', icon: Users },
    { label: 'Créances', href: '/creances', icon: AlertCircle },
  ];

  return (
    <nav className="lg:hidden fixed bottom-0 left-0 z-40 flex h-16 w-full items-center justify-around border-t border-stone-200/80 bg-[#FCFAF7]/95 dark:border-slate-800 dark:bg-[#181D24]/95 backdrop-blur px-2 shadow-lg transition-colors">
      {links.map((link) => {
        const Icon = link.icon;
        const isActive = pathname === link.href;

        if (link.isPrimary) {
          return (
            <Link
              key={link.href}
              href={link.href}
              className="flex flex-col items-center justify-center -mt-5"
            >
              <div className="flex h-12 w-12 items-center justify-center rounded-full bg-emerald-700 text-white shadow-md active:scale-95 transition-transform">
                <PlusCircle className="h-6 w-6" />
              </div>
              <span className="text-[10px] font-bold text-emerald-800 dark:text-emerald-400 mt-1">Vente</span>
            </Link>
          );
        }

        return (
          <Link
            key={link.href}
            href={link.href}
            className={clsx(
              'flex flex-col items-center justify-center py-1 px-2 text-[10px] font-medium transition-colors',
              isActive ? 'text-blue-800 dark:text-blue-400 font-bold' : 'text-stone-500 hover:text-stone-900 dark:text-slate-400 dark:hover:text-slate-100'
            )}
          >
            <Icon className={clsx('h-5 w-5 mb-0.5', isActive ? 'text-blue-800 dark:text-blue-400' : 'text-stone-400 dark:text-slate-400')} />
            {link.label}
          </Link>
        );
      })}
    </nav>
  );
}
