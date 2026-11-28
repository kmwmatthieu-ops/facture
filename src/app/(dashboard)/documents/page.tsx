import React from 'react';
import Link from 'next/link';
import { getDocuments } from './actions';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { formatFCFA } from '@/lib/utils/currency';
import { formatDate } from '@/lib/utils/date';
import { PlusCircle, Search, FileText, ChevronRight, CheckCircle2, Clock, AlertCircle } from 'lucide-react';

export default async function DocumentsPage({
  searchParams,
}: {
  searchParams: Promise<{ status?: string }>;
}) {
  const { status } = await searchParams;
  const documents = await getDocuments(status);

  const statusConfig: Record<string, { label: string; variant: any }> = {
    paid: { label: 'Comptant réglé', variant: 'success' },
    partially_paid: { label: 'Acompte versé', variant: 'warning' },
    issued: { label: 'À crédit (En attente)', variant: 'info' },
    overdue: { label: 'En retard', variant: 'danger' },
    cancelled: { label: 'Annulé', variant: 'danger' },
  };

  return (
    <div className="space-y-5">
      {/* En-tête */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h1 className="text-xl sm:text-2xl font-black text-stone-900 dark:text-slate-100 tracking-tight">
            Documents de Vente
          </h1>
          <p className="text-xs text-stone-500 dark:text-slate-400 mt-0.5">
            Documents de gestion commerciale avec numérotation séquentielle sans trou.
          </p>
        </div>

        <Link href="/documents/new">
          <Button className="w-full sm:w-auto bg-emerald-700 hover:bg-emerald-800 text-white gap-2 font-bold shadow-sm">
            <PlusCircle className="h-4 w-4" />
            Nouvelle vente (&lt; 1 min)
          </Button>
        </Link>
      </div>

      {/* Onglets de filtrage rapide (1-clic mobile) */}
      <div className="flex gap-2 border-b border-stone-200/80 dark:border-slate-800 pb-2 overflow-x-auto text-xs no-scrollbar">
        <Link
          href="/documents"
          className={`px-3 py-1.5 rounded-lg font-bold transition-colors whitespace-nowrap ${
            !status || status === 'all'
              ? 'bg-blue-700 text-white shadow-sm'
              : 'text-stone-600 dark:text-slate-400 hover:bg-stone-100 dark:hover:bg-slate-800'
          }`}
        >
          Tous ({documents.length})
        </Link>
        <Link
          href="/documents?status=cash"
          className={`px-3 py-1.5 rounded-lg font-bold transition-colors whitespace-nowrap ${
            status === 'cash'
              ? 'bg-emerald-700 text-white shadow-sm'
              : 'text-stone-600 dark:text-slate-400 hover:bg-stone-100 dark:hover:bg-slate-800'
          }`}
        >
          Comptant
        </Link>
        <Link
          href="/documents?status=credit"
          className={`px-3 py-1.5 rounded-lg font-bold transition-colors whitespace-nowrap ${
            status === 'credit'
              ? 'bg-blue-700 text-white shadow-sm'
              : 'text-stone-600 dark:text-slate-400 hover:bg-stone-100 dark:hover:bg-slate-800'
          }`}
        >
          À crédit
        </Link>
        <Link
          href="/documents?status=overdue"
          className={`px-3 py-1.5 rounded-lg font-bold transition-colors whitespace-nowrap ${
            status === 'overdue'
              ? 'bg-red-700 text-white shadow-sm'
              : 'text-stone-600 dark:text-slate-400 hover:bg-stone-100 dark:hover:bg-slate-800'
          }`}
        >
          En retard
        </Link>
        <Link
          href="/documents?status=paid"
          className={`px-3 py-1.5 rounded-lg font-bold transition-colors whitespace-nowrap ${
            status === 'paid'
              ? 'bg-emerald-700 text-white shadow-sm'
              : 'text-stone-600 dark:text-slate-400 hover:bg-stone-100 dark:hover:bg-slate-800'
          }`}
        >
          Soldés
        </Link>
        <Link
          href="/documents?status=opening_balance"
          className={`px-3 py-1.5 rounded-lg font-bold transition-colors whitespace-nowrap ${
            status === 'opening_balance'
              ? 'bg-stone-800 dark:bg-slate-700 text-white shadow-sm'
              : 'text-stone-600 dark:text-slate-400 hover:bg-stone-100 dark:hover:bg-slate-800'
          }`}
        >
          Reprises de solde
        </Link>
      </div>

      {/* Liste des documents */}
      <div className="space-y-3">
        {documents.map((doc: any) => {
          const cfg = statusConfig[doc.status] || statusConfig.issued;
          const isSettled = (doc.remaining_balance ?? 0) <= 0;

          return (
            <Link key={doc.id} href={`/documents/${doc.id}`}>
              <Card className="hover:border-blue-400 transition-all hover:shadow-md cursor-pointer p-4 group">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div className="space-y-1">
                    <div className="flex items-center gap-2">
                      <span className="font-mono font-black text-sm text-blue-900 dark:text-blue-400 group-hover:text-blue-700 dark:group-hover:text-blue-300">
                        {doc.document_number}
                      </span>
                      <Badge variant={cfg.variant}>{cfg.label}</Badge>
                      <span className="text-[11px] text-stone-400 dark:text-slate-500">
                        {formatDate(doc.issue_date)}
                      </span>
                    </div>

                    <div className="text-xs text-stone-800 dark:text-slate-200 font-bold">
                      {doc.client_name}
                      {doc.client_phone && <span className="font-normal text-stone-500 dark:text-slate-400 ml-1.5">({doc.client_phone})</span>}
                    </div>

                    <div className="text-[11px] text-stone-500 dark:text-slate-400">
                      {doc.items.length} article(s) • Échéance : {formatDate(doc.due_date)}
                    </div>
                  </div>

                  <div className="flex items-center justify-between sm:justify-end gap-4 pt-2 sm:pt-0 border-t sm:border-t-0 border-stone-200/80 dark:border-slate-800">
                    <div className="text-left sm:text-right">
                      <div className="text-base font-black text-stone-900 dark:text-slate-100 font-mono">
                        {formatFCFA(doc.total_ttc)}
                      </div>
                      <div className="text-[11px] font-bold">
                        {isSettled ? (
                          <span className="text-emerald-700 dark:text-emerald-400 flex items-center sm:justify-end gap-1">
                            <CheckCircle2 className="h-3 w-3" /> Intégralement réglé
                          </span>
                        ) : (
                          <span className="text-red-600 dark:text-red-400">
                            Reste dû : {formatFCFA(doc.remaining_balance)}
                          </span>
                        )}
                      </div>
                    </div>

                    <ChevronRight className="h-5 w-5 text-stone-400 dark:text-slate-500 shrink-0 group-hover:translate-x-1 transition-transform" />
                  </div>
                </div>
              </Card>
            </Link>
          );
        })}

        {documents.length === 0 && (
          <div className="text-center py-12 text-stone-400 dark:text-slate-500 text-xs">
            Aucun document trouvé pour ce critère.
          </div>
        )}
      </div>
    </div>
  );
}
