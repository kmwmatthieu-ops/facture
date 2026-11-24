import React from 'react';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { Card, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { formatFCFA } from '@/lib/utils/currency';
import { ArrowLeft, Phone, Mail, MapPin, PlusCircle, AlertTriangle, FileText } from 'lucide-react';
import { getClients } from '@/app/(dashboard)/clients/actions';

export default async function ClientDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const clients = await getClients();
  const client = clients.find((c: any) => (c.id || c.client_id) === id);

  if (!client) {
    notFound();
  }

  const totalDue = client.total_due ?? 0;
  const hasDebt = totalDue > 0;

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <div className="flex items-center justify-between">
        <Link
          href="/clients"
          className="flex items-center gap-2 text-xs font-semibold text-slate-600 hover:text-slate-900"
        >
          <ArrowLeft className="h-4 w-4" />
          Retour au répertoire clients
        </Link>

        <Link href={`/documents/new?client_id=${client.id || client.client_id}`}>
          <Button size="sm" className="bg-emerald-700 hover:bg-emerald-800 text-white gap-1.5 font-bold">
            <PlusCircle className="h-4 w-4" />
            Nouvelle vente (&lt; 1 min)
          </Button>
        </Link>
      </div>

      {/* Fiche solde & synthèse (Règle d'or : solde dû en grand) */}
      <Card className="bg-gradient-to-br from-white to-slate-50 border-slate-200">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h1 className="text-xl sm:text-2xl font-black text-slate-900">
              {client.name || client.client_name}
            </h1>
            <div className="flex flex-wrap items-center gap-3 mt-2 text-xs text-slate-600">
              <span className="flex items-center gap-1">
                <Phone className="h-3.5 w-3.5 text-slate-400" />
                {client.phone || client.client_phone}
              </span>
              {client.email && (
                <span className="flex items-center gap-1">
                  <Mail className="h-3.5 w-3.5 text-slate-400" />
                  {client.email}
                </span>
              )}
              {client.address && (
                <span className="flex items-center gap-1">
                  <MapPin className="h-3.5 w-3.5 text-slate-400" />
                  {client.address}
                </span>
              )}
            </div>
          </div>

          <div className="rounded-xl border border-slate-200 bg-white p-4 text-center sm:text-right shadow-sm shrink-0">
            <span className="text-[11px] font-bold text-slate-500 uppercase tracking-wider block">
              Solde actuel dû
            </span>
            <div className={`text-2xl font-black mt-0.5 ${hasDebt ? 'text-red-600' : 'text-emerald-700'}`}>
              {formatFCFA(totalDue)}
            </div>
            {hasDebt ? (
              <span className="inline-flex items-center gap-1 text-[11px] font-bold text-red-600 mt-1">
                <AlertTriangle className="h-3.5 w-3.5" /> Créance en cours
              </span>
            ) : (
              <span className="text-[11px] font-semibold text-emerald-700 mt-1 block">
                À jour de tout règlement
              </span>
            )}
          </div>
        </div>
      </Card>

      {/* Documents associés */}
      <Card>
        <CardHeader className="border-b border-slate-100 pb-3">
          <CardTitle className="text-sm font-bold text-slate-800 flex items-center gap-2">
            <FileText className="h-4 w-4 text-blue-700" />
            Documents de facturation récents
          </CardTitle>
        </CardHeader>

        <div className="py-8 text-center text-xs text-slate-500">
          Aucun document émis pour ce client pour le moment.
          <div className="mt-3">
            <Link href={`/documents/new?client_id=${client.id || client.client_id}`}>
              <Button size="sm" variant="outline" className="text-xs">
                Créer une première vente au comptant ou à crédit
              </Button>
            </Link>
          </div>
        </div>
      </Card>
    </div>
  );
}
