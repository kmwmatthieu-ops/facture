import React from 'react';
import Link from 'next/link';
import { Card, CardHeader, CardTitle } from '@/components/ui/card';
import { QuickSaleForm } from '@/components/documents/quick-sale-form';
import { getClients } from '@/app/(dashboard)/clients/actions';
import { getProducts } from '@/app/(dashboard)/catalogue/actions';
import { ArrowLeft, Clock, ShieldCheck } from 'lucide-react';

export default async function NewSalePage({
  searchParams,
}: {
  searchParams: Promise<{ client_id?: string }>;
}) {
  const { client_id } = await searchParams;
  const clients = await getClients();
  const products = await getProducts();

  return (
    <div className="max-w-2xl mx-auto space-y-4">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <Link
            href="/documents"
            className="flex h-9 w-9 items-center justify-center rounded-lg border border-stone-200/80 bg-white text-stone-600 hover:bg-stone-100 dark:border-slate-800 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700"
          >
            <ArrowLeft className="h-4 w-4" />
          </Link>
          <div>
            <h1 className="text-lg font-black text-stone-900 dark:text-slate-100 tracking-tight">Nouvelle Vente Express</h1>
            <div className="flex items-center gap-1.5 text-xs text-emerald-700 dark:text-emerald-400 font-semibold">
              <Clock className="h-3.5 w-3.5" />
              <span>Règle d'or : enregistrée en moins d'une minute</span>
            </div>
          </div>
        </div>

        <span className="hidden sm:inline-flex items-center gap-1 rounded bg-amber-100 px-2 py-0.5 text-[10px] font-bold text-amber-900 dark:bg-amber-950/60 dark:text-amber-300">
          <ShieldCheck className="h-3 w-3 text-amber-700 dark:text-amber-400" /> Option A (Document de gestion)
        </span>
      </div>

      <QuickSaleForm
        clients={clients}
        products={products}
        preselectedClientId={client_id}
      />
    </div>
  );
}
