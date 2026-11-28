import React from 'react';
import Link from 'next/link';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { formatFCFA } from '@/lib/utils/currency';
import { 
  PlusCircle, 
  Search, 
  Users, 
  AlertCircle, 
  FileText, 
  ArrowUpRight,
  ShieldCheck,
  CheckCircle2,
  Download
} from 'lucide-react';
import { getClients } from './clients/actions';
import { getDocuments } from './documents/actions';
import { SalesActivityChart } from '@/components/dashboard/sales-activity-chart';

export default async function DashboardPage() {
  const clients = await getClients();
  const documents = await getDocuments();
  const allPayments = documents.flatMap((d: any) => d.payments || []);
  const totalImpayes = clients.reduce((acc: number, c: any) => acc + (c.total_due || 0), 0);
  const clientsDebiteurs = clients.filter((c: any) => (c.total_due || 0) > 0);

  const totalInvoiced = documents.reduce((acc: number, d: any) => acc + (d.total_ttc || 0), 0);
  const totalCollected = documents.reduce((acc: number, d: any) => acc + (d.total_paid || 0), 0);

  return (
    <div className="space-y-6">
      {/* Bannière d'accueil & Règle d'or */}
      <div className="rounded-2xl bg-gradient-to-r from-blue-900 via-blue-800 to-indigo-900 text-white p-5 sm:p-6 shadow-md border border-blue-700/40">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="space-y-1.5">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-blue-700/80 px-3 py-1 text-xs font-semibold text-blue-100">
              <ShieldCheck className="h-3.5 w-3.5 text-emerald-400" />
              Option A : Outil de gestion & recouvrement
            </span>
            <h1 className="text-xl sm:text-2xl font-black tracking-tight">
              Tableau de bord — Invoice Manager
            </h1>
            <p className="text-xs text-blue-200">
              Règle d'or : enregistrez une vente en &lt; 1 min, retrouvez soldes et créances en &lt; 5s.
            </p>
          </div>

          <div className="flex flex-wrap gap-2.5">
            <Link href="/documents/new">
              <Button className="bg-emerald-600 hover:bg-emerald-500 text-white font-bold gap-2 shadow">
                <PlusCircle className="h-4 w-4" />
                Vente express (&lt; 1 min)
              </Button>
            </Link>
            <Link href="/clients/new">
              <Button variant="outline" className="bg-white/10 hover:bg-white/20 text-white border-white/20 gap-2">
                <Users className="h-4 w-4" />
                Client express (&lt; 10s)
              </Button>
            </Link>
          </div>
        </div>
      </div>

      {/* Cartes d'indicateurs clés */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        {/* Total Créances en cours */}
        <Card className="border-l-4 border-l-red-600 p-4">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-stone-500 dark:text-slate-400 uppercase tracking-wider">
              Créances à recouvrer
            </span>
            <AlertCircle className="h-4 w-4 text-red-600 dark:text-red-400" />
          </div>
          <div className="text-2xl font-black text-red-600 dark:text-red-400 mt-2">
            {formatFCFA(totalImpayes)}
          </div>
          <p className="text-[11px] text-stone-500 dark:text-slate-400 mt-1">
            {clientsDebiteurs.length} client(s) avec des factures en attente
          </p>
        </Card>

        {/* Fichier clients */}
        <Card className="border-l-4 border-l-blue-600 p-4">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-stone-500 dark:text-slate-400 uppercase tracking-wider">
              Clients enregistrés
            </span>
            <Users className="h-4 w-4 text-blue-600 dark:text-blue-400" />
          </div>
          <div className="text-2xl font-black text-stone-900 dark:text-slate-100 mt-2">
            {clients.length}
          </div>
          <p className="text-[11px] text-stone-500 dark:text-slate-400 mt-1">
            Création en 10s avec détection de doublons
          </p>
        </Card>

        {/* Vue fin de journée */}
        <Card className="border-l-4 border-l-emerald-600 p-4 flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold text-stone-500 dark:text-slate-400 uppercase tracking-wider">
                Fin de journée comptable
              </span>
              <CheckCircle2 className="h-4 w-4 text-emerald-600 dark:text-emerald-400" />
            </div>
            <div className="text-xl font-black text-stone-900 dark:text-slate-100 mt-2">
              {formatFCFA(totalCollected)}
            </div>
            <p className="text-[11px] text-stone-500 dark:text-slate-400 mt-0.5">
              Encaissé au comptoir sur {formatFCFA(totalInvoiced)} facturés
            </p>
          </div>

          <div className="pt-3 mt-2 border-t border-stone-200/80 dark:border-slate-800">
            <a
              href="/api/exports/sales"
              download
              className="inline-flex items-center gap-1.5 text-xs font-bold text-emerald-700 dark:text-emerald-400 hover:underline"
            >
              <Download className="h-3.5 w-3.5" />
              Télécharger export CSV Excel
            </a>
          </div>
        </Card>
      </div>

      {/* 2. GRAPHIQUE D'ACTIVITÉ VISUEL DE LA SEMAINE */}
      <SalesActivityChart documents={documents} payments={allPayments} />

      {/* Raccourcis et Débiteurs prioritaires */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Principaux débiteurs */}
        <Card>
          <div className="flex items-center justify-between border-b border-stone-200/80 dark:border-slate-800 pb-3 mb-3">
            <h2 className="font-bold text-sm text-stone-900 dark:text-slate-100 flex items-center gap-2">
              <AlertCircle className="h-4 w-4 text-red-600 dark:text-red-400" />
              Clients avec solde dû (Recouvrement)
            </h2>
            <Link href="/creances" className="text-xs font-semibold text-blue-700 dark:text-blue-400 hover:underline flex items-center gap-1">
              Voir tout <ArrowUpRight className="h-3 w-3" />
            </Link>
          </div>

          <div className="divide-y divide-stone-100 dark:divide-slate-800">
            {clientsDebiteurs.slice(0, 5).map((client: any) => (
              <div key={client.id || client.client_id} className="py-2.5 flex items-center justify-between">
                <div>
                  <span className="font-bold text-xs text-stone-900 dark:text-slate-100">{client.name || client.client_name}</span>
                  <p className="text-[11px] text-stone-500 dark:text-slate-400">{client.phone || client.client_phone}</p>
                </div>
                <div className="text-right">
                  <span className="font-black text-xs text-red-600 dark:text-red-400">{formatFCFA(client.total_due)}</span>
                  <Link
                    href={`https://wa.me/${(client.phone || '').replace(/[^0-9]/g, '')}`}
                    target="_blank"
                    className="block text-[10px] font-bold text-emerald-700 dark:text-emerald-400 hover:underline"
                  >
                    Relancer WhatsApp
                  </Link>
                </div>
              </div>
            ))}

            {clientsDebiteurs.length === 0 && (
              <div className="py-6 text-center text-xs text-stone-500 dark:text-slate-400">
                Aucun impayé enregistré actuellement.
              </div>
            )}
          </div>
        </Card>

        {/* Parcours clés rapides */}
        <Card>
          <h2 className="font-bold text-sm text-stone-900 dark:text-slate-100 border-b border-stone-200/80 dark:border-slate-800 pb-3 mb-3">
            Parcours rapides & Règle d'or
          </h2>
          <div className="space-y-2.5">
            <Link
              href="/documents/new"
              className="flex items-center justify-between p-3 rounded-xl border border-stone-200/80 dark:border-slate-800 bg-white/60 dark:bg-slate-900/40 hover:border-emerald-500 dark:hover:border-emerald-500 hover:bg-emerald-50/30 dark:hover:bg-emerald-950/20 transition-colors"
            >
              <div>
                <span className="font-bold text-xs text-stone-900 dark:text-slate-100 block">1. Vente au comptoir (&lt; 1 min)</span>
                <span className="text-[11px] text-stone-500 dark:text-slate-400">Vente comptant ou à crédit avec acompte et échéance</span>
              </div>
              <ArrowUpRight className="h-4 w-4 text-emerald-600 dark:text-emerald-400" />
            </Link>

            <Link
              href="/clients/new"
              className="flex items-center justify-between p-3 rounded-xl border border-stone-200/80 dark:border-slate-800 bg-white/60 dark:bg-slate-900/40 hover:border-blue-500 dark:hover:border-blue-500 hover:bg-blue-50/30 dark:hover:bg-blue-950/20 transition-colors"
            >
              <div>
                <span className="font-bold text-xs text-stone-900 dark:text-slate-100 block">2. Nouveau client express (&lt; 10s)</span>
                <span className="text-[11px] text-stone-500 dark:text-slate-400">Nom + Téléphone avec détection instantanée de doublon</span>
              </div>
              <ArrowUpRight className="h-4 w-4 text-blue-600 dark:text-blue-400" />
            </Link>

            <Link
              href="/creances"
              className="flex items-center justify-between p-3 rounded-xl border border-stone-200/80 dark:border-slate-800 bg-white/60 dark:bg-slate-900/40 hover:border-amber-500 dark:hover:border-amber-500 hover:bg-amber-50/30 dark:hover:bg-amber-950/20 transition-colors"
            >
              <div>
                <span className="font-bold text-xs text-stone-900 dark:text-slate-100 block">3. Relance des impayés</span>
                <span className="text-[11px] text-stone-500 dark:text-slate-400">Bouton WhatsApp 1-clic avec message poli prérempli</span>
              </div>
              <ArrowUpRight className="h-4 w-4 text-amber-600 dark:text-amber-400" />
            </Link>
          </div>
        </Card>
      </div>
    </div>
  );
}
