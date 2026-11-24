import React from 'react';
import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { FileQuestion, Home } from 'lucide-react';

export default function NotFound() {
  return (
    <div className="min-h-screen flex flex-col items-center justify-center p-4 bg-slate-50 text-center">
      <div className="w-full max-w-md rounded-2xl bg-white p-6 sm:p-8 shadow-xl border border-slate-200 space-y-4">
        <div className="h-12 w-12 rounded-full bg-blue-100 text-blue-700 flex items-center justify-center mx-auto">
          <FileQuestion className="h-6 w-6" />
        </div>

        <h1 className="text-lg sm:text-xl font-black text-slate-900">
          Page ou document introuvable
        </h1>

        <p className="text-xs text-slate-500 leading-relaxed">
          Le document ou la page demandée n'existe pas ou vous n'avez pas l'autorisation d'y accéder.
        </p>

        <Link href="/" className="block pt-2">
          <Button className="w-full bg-blue-700 hover:bg-blue-800 text-white font-bold gap-2">
            <Home className="h-4 w-4" />
            Retourner au tableau de bord
          </Button>
        </Link>
      </div>
    </div>
  );
}
