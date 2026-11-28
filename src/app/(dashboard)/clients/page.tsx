import React from 'react';
import Link from 'next/link';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { formatFCFA } from '@/lib/utils/currency';
import { getClients } from './actions';
import { UserPlus, Phone, Search, ChevronRight, AlertCircle } from 'lucide-react';

export default async function ClientsPage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string }>;
}) {
  const { q } = await searchParams;
  const clients = await getClients(q);

  return (
    <div className="space-y-5">
      {/* En-tête de section */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h1 className="text-xl sm:text-2xl font-black text-stone-900 dark:text-slate-100 tracking-tight">
            Fichier Clients
          </h1>
          <p className="text-xs text-stone-500 dark:text-slate-400 mt-0.5">
            Création en 10 secondes, suivi des soldes et détection des doublons.
          </p>
        </div>

        <Link href="/clients/new">
          <Button className="w-full sm:w-auto bg-blue-700 hover:bg-blue-800 text-white gap-2 shadow-sm font-bold">
            <UserPlus className="h-4 w-4" />
            Nouveau client (&lt; 10s)
          </Button>
        </Link>
      </div>

      {/* Barre de recherche locale */}
      <form method="GET" className="relative">
        <Search className="absolute left-3.5 top-3.5 h-4 w-4 text-stone-400 dark:text-slate-500" />
        <input
          name="q"
          defaultValue={q || ''}
          placeholder="Rechercher par nom ou téléphone..."
          className="w-full h-11 pl-10 pr-4 rounded-xl border border-stone-300 dark:border-slate-700 bg-white dark:bg-[#12151B] text-stone-900 dark:text-slate-100 placeholder:text-stone-400 dark:placeholder:text-slate-500 text-sm focus:border-blue-600 focus:outline-none focus:ring-2 focus:ring-blue-100 dark:focus:ring-blue-900/40"
        />
      </form>

      {/* Liste des clients */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3.5">
        {clients.map((client: any) => {
          const totalDue = client.total_due ?? client.remaining_balance ?? 0;
          const hasDebt = totalDue > 0;

          return (
            <Link key={client.id || client.client_id} href={`/clients/${client.id || client.client_id}`}>
              <Card className="hover:border-blue-400 dark:hover:border-blue-500 transition-all hover:shadow-md cursor-pointer flex flex-col justify-between h-full group p-4">
                <div>
                  <div className="flex items-start justify-between gap-2">
                    <h2 className="font-bold text-sm text-stone-900 dark:text-slate-100 group-hover:text-blue-700 dark:group-hover:text-blue-400 transition-colors line-clamp-1">
                      {client.name || client.client_name}
                    </h2>
                    <ChevronRight className="h-4 w-4 text-stone-400 dark:text-slate-500 shrink-0 group-hover:translate-x-0.5 transition-transform" />
                  </div>

                  <div className="flex items-center gap-1.5 text-xs text-stone-600 dark:text-slate-300 mt-1">
                    <Phone className="h-3.5 w-3.5 text-stone-400 dark:text-slate-500 shrink-0" />
                    <span>{client.phone || client.client_phone}</span>
                  </div>

                  {(client.address || client.nif_rccm) && (
                    <p className="text-[11px] text-stone-400 dark:text-slate-500 mt-1 line-clamp-1">
                      {[client.address, client.nif_rccm].filter(Boolean).join(' • ')}
                    </p>
                  )}
                </div>

                {/* Solde dû affiché en évidence (Règle d'or) */}
                <div className="mt-4 pt-3 border-t border-stone-200/80 dark:border-slate-800 flex items-center justify-between">
                  <span className="text-[11px] font-semibold text-stone-500 dark:text-slate-400 uppercase tracking-wider">
                    Solde dû :
                  </span>
                  <div className="text-right">
                    <span
                      className={`text-sm font-black ${
                        hasDebt ? 'text-red-600 dark:text-red-400' : 'text-emerald-700 dark:text-emerald-400'
                      }`}
                    >
                      {formatFCFA(totalDue)}
                    </span>
                    {hasDebt && (
                      <span className="flex items-center gap-1 text-[10px] text-red-500 dark:text-red-400 font-semibold justify-end">
                        <AlertCircle className="h-3 w-3" /> À recouvrer
                      </span>
                    )}
                  </div>
                </div>
              </Card>
            </Link>
          );
        })}
      </div>
    </div>
  );
}
