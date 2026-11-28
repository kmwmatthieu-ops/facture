import React from 'react';
import Link from 'next/link';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { formatFCFA } from '@/lib/utils/currency';
import { formatDate } from '@/lib/utils/date';
import { generateWhatsAppReminderUrl } from '@/lib/utils/whatsapp';
import { getDocuments } from '@/app/(dashboard)/documents/actions';
import { getCompanySettings } from '@/app/(dashboard)/parametres/actions';
import { 
  AlertTriangle, 
  Clock, 
  MessageCircle, 
  FileText, 
  ChevronRight, 
  CheckCircle2,
  Calendar,
  Phone
} from 'lucide-react';

export default async function CreancesPage({
  searchParams,
}: {
  searchParams?: Promise<{ filter?: string }>;
}) {
  const params = searchParams ? await searchParams : {};
  const currentFilter = params.filter || 'all';

  const documents = await getDocuments();
  const company = await getCompanySettings();

  // Documents non soldés (reste dû > 0 et non annulés)
  const unpaidDocs = documents.filter(
    (d: any) => (d.remaining_balance ?? 0) > 0 && d.status !== 'cancelled'
  );

  const totalCreances = unpaidDocs.reduce(
    (acc: number, d: any) => acc + (d.remaining_balance || 0),
    0
  );

  const today = new Date().toISOString().split('T')[0];

  // Calcul du retard en jours
  const getOverdueDays = (dueDateStr: string) => {
    const due = new Date(dueDateStr).getTime();
    const now = new Date(today).getTime();
    const diff = Math.floor((now - due) / (1000 * 60 * 60 * 24));
    return diff;
  };

  const overdueDocs = unpaidDocs.filter((d: any) => d.due_date < today);
  const totalOverdueAmount = overdueDocs.reduce(
    (acc: number, d: any) => acc + (d.remaining_balance || 0),
    0
  );

  // Filtrage 1-clic actif
  let displayedDocs = unpaidDocs;
  if (currentFilter === 'overdue') {
    displayedDocs = unpaidDocs.filter((d: any) => d.due_date < today);
  } else if (currentFilter === 'critical') {
    displayedDocs = unpaidDocs.filter((d: any) => getOverdueDays(d.due_date) > 15);
  } else if (currentFilter === 'opening') {
    displayedDocs = unpaidDocs.filter((d: any) => d.doc_type === 'opening_balance');
  }

  return (
    <div className="space-y-6">
      {/* En-tête */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h1 className="text-xl sm:text-2xl font-black text-stone-900 dark:text-slate-100 tracking-tight flex items-center gap-2">
            <AlertTriangle className="h-6 w-6 text-red-600 dark:text-red-400" />
            Suivi des Créances & Recouvrement
          </h1>
          <p className="text-xs text-stone-500 dark:text-slate-400 mt-0.5">
            Sachez qui vous doit quoi et relancez en 1 clic sur WhatsApp avec un message prérempli.
          </p>
        </div>

        <Link href="/documents/new">
          <Button size="sm" className="bg-emerald-700 hover:bg-emerald-800 text-white font-bold gap-1.5 shadow-sm">
            Nouvelle vente à crédit
          </Button>
        </Link>
      </div>

      {/* Cartes d'indicateurs de créances */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        {/* Total créances en cours */}
        <Card className="border-l-4 border-l-amber-500 p-4">
          <span className="text-[11px] font-bold text-stone-500 dark:text-slate-400 uppercase tracking-wider block">
            Total créances en cours
          </span>
          <div className="text-2xl font-black text-stone-900 dark:text-slate-100 mt-1">
            {formatFCFA(totalCreances)}
          </div>
          <p className="text-[11px] text-stone-500 dark:text-slate-400 mt-1">
            {unpaidDocs.length} facture(s) en attente de solde
          </p>
        </Card>

        {/* Créances en retard */}
        <Card className="border-l-4 border-l-red-600 p-4">
          <span className="text-[11px] font-bold text-red-600 dark:text-red-400 uppercase tracking-wider block">
            Factures échues en retard
          </span>
          <div className="text-2xl font-black text-red-600 dark:text-red-400 mt-1">
            {formatFCFA(totalOverdueAmount)}
          </div>
          <p className="text-[11px] text-stone-500 dark:text-slate-400 mt-1">
            {overdueDocs.length} facture(s) nécessitant une relance urgente
          </p>
        </Card>

        {/* Rapidité relance */}
        <Card className="border-l-4 border-l-emerald-600 p-4">
          <span className="text-[11px] font-bold text-emerald-700 dark:text-emerald-400 uppercase tracking-wider block">
            Relance WhatsApp 1-Clic
          </span>
          <div className="text-2xl font-black text-emerald-700 dark:text-emerald-400 mt-1">
            Actif
          </div>
          <p className="text-[11px] text-stone-500 dark:text-slate-400 mt-1">
            Message poli avec lien direct et numéros Mobile Money
          </p>
        </Card>
      </div>

      {/* Filtres 1-clic mobile */}
      <div className="flex gap-2 border-b border-stone-200/80 dark:border-slate-800 pb-2 overflow-x-auto text-xs no-scrollbar">
        <Link
          href="/creances"
          className={`px-3 py-1.5 rounded-lg font-bold transition-colors whitespace-nowrap ${
            currentFilter === 'all'
              ? 'bg-red-700 text-white shadow-sm'
              : 'text-stone-600 dark:text-slate-400 hover:bg-stone-100 dark:hover:bg-slate-800'
          }`}
        >
          Tous les impayés ({unpaidDocs.length})
        </Link>
        <Link
          href="/creances?filter=overdue"
          className={`px-3 py-1.5 rounded-lg font-bold transition-colors whitespace-nowrap ${
            currentFilter === 'overdue'
              ? 'bg-red-700 text-white shadow-sm'
              : 'text-stone-600 dark:text-slate-400 hover:bg-stone-100 dark:hover:bg-slate-800'
          }`}
        >
          En retard ({overdueDocs.length})
        </Link>
        <Link
          href="/creances?filter=critical"
          className={`px-3 py-1.5 rounded-lg font-bold transition-colors whitespace-nowrap ${
            currentFilter === 'critical'
              ? 'bg-red-900 text-white shadow-sm'
              : 'text-stone-600 dark:text-slate-400 hover:bg-stone-100 dark:hover:bg-slate-800'
          }`}
        >
          Retard critique &gt; 15j
        </Link>
        <Link
          href="/creances?filter=opening"
          className={`px-3 py-1.5 rounded-lg font-bold transition-colors whitespace-nowrap ${
            currentFilter === 'opening'
              ? 'bg-stone-800 dark:bg-slate-700 text-white shadow-sm'
              : 'text-stone-600 dark:text-slate-400 hover:bg-stone-100 dark:hover:bg-slate-800'
          }`}
        >
          Reprises de solde
        </Link>
      </div>

      {/* Liste des factures impayées à recouvrer */}
      <div className="space-y-3">
        <div className="flex justify-between items-center">
          <h2 className="font-bold text-sm text-stone-800 dark:text-slate-200">
            Créances affichées ({displayedDocs.length})
          </h2>
        </div>

        {displayedDocs.map((doc: any) => {
          const overdueDays = getOverdueDays(doc.due_date);
          const isOverdue = overdueDays > 0;

          // Génération URL WhatsApp personnalisée
          const waUrl = generateWhatsAppReminderUrl({
            clientName: doc.client_name,
            clientPhone: doc.client_phone,
            documentNumber: doc.document_number,
            remainingBalance: doc.remaining_balance,
            totalTTC: doc.total_ttc,
            dueDate: doc.due_date,
            shareToken: doc.public_share_token,
            companyName: company.name,
            airtelMoney: company.airtel_money,
            moovMoney: company.moov_money,
          });

          return (
            <Card
              key={doc.id}
              className={`p-4 transition-all hover:shadow-md ${
                isOverdue ? 'border-red-300 dark:border-red-900/60 bg-red-50/20 dark:bg-red-950/20' : ''
              }`}
            >
              <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
                {/* Infos client et document */}
                <div className="space-y-1.5">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="font-mono font-black text-sm text-blue-900 dark:text-blue-400">
                      {doc.document_number}
                    </span>
                    {isOverdue ? (
                      <Badge variant="danger" className="text-[10px] font-bold">
                        En retard de {overdueDays} jour{overdueDays > 1 ? 's' : ''}
                      </Badge>
                    ) : (
                      <Badge variant="info" className="text-[10px] font-semibold">
                        Échéance dans {Math.abs(overdueDays)} jour{Math.abs(overdueDays) > 1 ? 's' : ''}
                      </Badge>
                    )}
                    <span className="text-[11px] text-stone-500 dark:text-slate-400">
                      Émis le {formatDate(doc.issue_date)}
                    </span>
                  </div>

                  <div>
                    <Link
                      href={`/clients/${doc.client_id}`}
                      className="text-sm font-bold text-stone-900 dark:text-slate-100 hover:text-blue-700 dark:hover:text-blue-400 transition-colors"
                    >
                      {doc.client_name}
                    </Link>
                    <div className="flex items-center gap-1.5 text-xs text-stone-600 dark:text-slate-300 mt-0.5">
                      <Phone className="h-3 w-3 text-stone-400 dark:text-slate-500" />
                      <span>{doc.client_phone}</span>
                    </div>
                  </div>

                  <div className="text-[11px] text-stone-500 dark:text-slate-400 flex items-center gap-1">
                    <Calendar className="h-3 w-3 text-stone-400 dark:text-slate-500" />
                    <span>Date limite de paiement : <strong>{formatDate(doc.due_date)}</strong></span>
                  </div>
                </div>

                {/* Montants et boutons d'action rapide */}
                <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between lg:justify-end gap-4 pt-3 lg:pt-0 border-t lg:border-t-0 border-stone-200/80 dark:border-slate-800">
                  <div className="text-left sm:text-right">
                    <span className="text-[10px] font-bold text-stone-500 dark:text-slate-400 uppercase tracking-wider block">
                      Reste dû
                    </span>
                    <span className="text-xl font-black font-mono text-red-600 dark:text-red-400 block">
                      {formatFCFA(doc.remaining_balance)}
                    </span>
                    <span className="text-[11px] text-stone-500 dark:text-slate-400">
                      Sur total initial de {formatFCFA(doc.total_ttc)}
                    </span>
                  </div>

                  <div className="flex items-center gap-2 w-full sm:w-auto">
                    {/* Bouton WhatsApp 1-Clic */}
                    <Link
                      href={waUrl}
                      target="_blank"
                      className="flex-1 sm:flex-none"
                    >
                      <Button
                        size="sm"
                        className="w-full bg-emerald-700 hover:bg-emerald-800 text-white font-bold gap-1.5 shadow-sm"
                      >
                        <MessageCircle className="h-4 w-4" />
                        Relancer WhatsApp
                      </Button>
                    </Link>

                    {/* Accès document */}
                    <Link href={`/documents/${doc.id}`}>
                      <Button size="sm" variant="outline" className="font-semibold gap-1">
                        <FileText className="h-4 w-4" />
                        Détails
                      </Button>
                    </Link>
                  </div>
                </div>
              </div>
            </Card>
          );
        })}

        {unpaidDocs.length === 0 && (
          <Card className="py-12 text-center text-stone-400 dark:text-slate-500">
            <CheckCircle2 className="h-8 w-8 text-emerald-600 dark:text-emerald-400 mx-auto mb-2" />
            <p className="font-bold text-sm text-stone-700 dark:text-slate-200">Toutes les créances sont soldées !</p>
            <p className="text-xs text-stone-400 dark:text-slate-500 mt-0.5">Aucun retard ni impayé en cours.</p>
          </Card>
        )}
      </div>
    </div>
  );
}
