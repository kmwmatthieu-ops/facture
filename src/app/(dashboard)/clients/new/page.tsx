import React from 'react';
import Link from 'next/link';
import { Card, CardHeader, CardTitle } from '@/components/ui/card';
import { QuickClientForm } from '@/components/clients/quick-client-form';
import { ArrowLeft, Clock } from 'lucide-react';

export default function NewClientPage() {
  return (
    <div className="max-w-xl mx-auto space-y-4">
      <div className="flex items-center gap-2">
        <Link
          href="/clients"
          className="flex h-9 w-9 items-center justify-center rounded-lg border border-stone-200/80 bg-white text-stone-600 hover:bg-stone-100 dark:border-slate-800 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700"
        >
          <ArrowLeft className="h-4 w-4" />
        </Link>
        <div>
          <h1 className="text-lg font-black text-stone-900 dark:text-slate-100 tracking-tight">Nouveau client express</h1>
          <div className="flex items-center gap-1.5 text-xs text-emerald-700 dark:text-emerald-400 font-semibold">
            <Clock className="h-3.5 w-3.5" />
            <span>Objectif : Enregistré en moins de 10 secondes</span>
          </div>
        </div>
      </div>

      <Card className="shadow-md">
        <CardHeader className="border-b border-stone-100 dark:border-slate-800 pb-3 mb-4">
          <CardTitle className="text-sm font-bold text-stone-800 dark:text-slate-200">
            Coordonnées du client
          </CardTitle>
          <p className="text-xs text-stone-500 dark:text-slate-400">
            Le nom et le numéro de téléphone suffisent pour démarrer une vente.
          </p>
        </CardHeader>

        <QuickClientForm />
      </Card>
    </div>
  );
}
