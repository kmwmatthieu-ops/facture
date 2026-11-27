'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { formatFCFA } from '@/lib/utils/currency';
import { formatDate } from '@/lib/utils/date';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { PaymentModal } from './payment-modal';
import { 
  Printer, 
  Share2, 
  ShieldAlert, 
  Building2, 
  Phone, 
  Smartphone, 
  Landmark, 
  CheckCircle2, 
  Clock, 
  AlertCircle,
  PlusCircle
} from 'lucide-react';

interface DocumentViewProps {
  document: any;
  company: any;
  isPublic?: boolean;
}

export function DocumentView({ document, company, isPublic = false }: DocumentViewProps) {
  const [isPaymentModalOpen, setIsPaymentModalOpen] = useState(false);
  const statusLabels: Record<string, { label: string; variant: any; icon: any }> = {
    paid: { label: 'RÉGLÉ (COMPTANT)', variant: 'success', icon: CheckCircle2 },
    partially_paid: { label: 'PARTIELLEMENT RÉGLÉ', variant: 'warning', icon: Clock },
    issued: { label: 'EN ATTENTE DE RÈGLEMENT', variant: 'info', icon: Clock },
    overdue: { label: 'EN RETARD', variant: 'danger', icon: AlertCircle },
    cancelled: { label: 'ANNULÉ', variant: 'danger', icon: AlertCircle },
  };

  const statusConfig = statusLabels[document.status] || statusLabels.issued;
  const isPaid = (document.remaining_balance ?? 0) <= 0;

  const handlePrint = () => {
    window.print();
  };

  const shareText = `Bonjour ${document.client_name}, voici votre document de gestion ${document.document_number} d'un montant de ${formatFCFA(document.total_ttc)}. Reste à régler : ${formatFCFA(document.remaining_balance)}. Consulter en ligne : ${typeof window !== 'undefined' ? window.location.origin : ''}/d/${document.public_share_token}`;

  return (
    <div className="space-y-4">
      {/* Barre d'actions supérieures (non imprimable) */}
      <div className="flex flex-wrap items-center justify-between gap-3 print:hidden">
        <div className="flex items-center gap-2">
          <Badge variant={statusConfig.variant} className="text-xs px-3 py-1">
            {statusConfig.label}
          </Badge>
          <span className="text-xs font-semibold text-slate-500">
            Émis le {formatDate(document.issue_date)}
          </span>
        </div>

        <div className="flex items-center gap-2">
          {!isPublic && !isPaid && (
            <Button
              size="sm"
              onClick={() => setIsPaymentModalOpen(true)}
              className="bg-blue-700 hover:bg-blue-800 text-white gap-1.5 font-bold shadow-sm"
            >
              <PlusCircle className="h-4 w-4" />
              Enregistrer un règlement
            </Button>
          )}

          <Button
            size="sm"
            variant="outline"
            onClick={handlePrint}
            className="gap-1.5 font-bold shadow-sm"
          >
            <Printer className="h-4 w-4" />
            Imprimer / PDF
          </Button>

          <Link
            href={`https://wa.me/${(document.client_phone || '').replace(/[^0-9]/g, '')}?text=${encodeURIComponent(shareText)}`}
            target="_blank"
          >
            <Button size="sm" className="bg-emerald-700 hover:bg-emerald-800 text-white gap-1.5 font-bold shadow-sm">
              <Share2 className="h-4 w-4" />
              Partager WhatsApp
            </Button>
          </Link>
        </div>
      </div>

      {/* FEUILLE DU DOCUMENT DE GESTION (FORMAT A4 / ÉCRAN) */}
      <div className="rounded-2xl border border-slate-200 bg-white p-6 sm:p-10 shadow-sm print:border-none print:shadow-none print:p-0 text-slate-900">
        {/* BANDEAU OBLIGATOIRE OPTION A (Section 10 du cahier des charges) */}
        <div className="rounded-xl border border-amber-300 bg-amber-50/80 p-3 text-center mb-6">
          <p className="font-extrabold text-xs sm:text-sm text-amber-950 uppercase tracking-wide">
            DOCUMENT DE GESTION
          </p>
          <p className="text-[11px] text-amber-900 font-medium">
            Ne constitue pas une facture électronique normalisée DGI
          </p>
        </div>

        {/* En-tête : Société & Numéro de document */}
        <div className="flex flex-col sm:flex-row justify-between items-start gap-6 pb-6 border-b border-slate-200">
          <div>
            <div className="flex items-center gap-2 mb-1">
              <div className="h-8 w-8 rounded-lg bg-blue-700 text-white font-black flex items-center justify-center text-sm">
                IM
              </div>
              <h2 className="text-lg sm:text-xl font-black text-slate-900 tracking-tight">
                {company.name}
              </h2>
            </div>
            <div className="text-xs text-slate-600 space-y-0.5">
              <p>{company.address || 'Libreville, Gabon'}</p>
              <p>Tél : {company.phone}</p>
              {company.email && <p>Email : {company.email}</p>}
              {(company.nif || company.rccm) && (
                <p className="font-medium text-slate-700 pt-1">
                  {[company.nif ? `NIF: ${company.nif}` : null, company.rccm ? `RCCM: ${company.rccm}` : null]
                    .filter(Boolean)
                    .join(' • ')}
                </p>
              )}
            </div>
          </div>

          <div className="text-left sm:text-right">
            <span className="text-[11px] font-bold text-slate-500 uppercase tracking-widest block">
              {document.doc_type === 'opening_balance' ? 'Reprise de solde client' : 'Document de vente'}
            </span>
            <div className="text-xl sm:text-2xl font-black text-blue-900 tracking-tight">
              {document.document_number}
            </div>
            <div className="text-xs text-slate-600 mt-2 space-y-0.5">
              <p><span className="text-slate-400">{document.doc_type === 'opening_balance' ? 'Date de reprise :' : "Date d'émission :"}</span> <strong>{formatDate(document.issue_date)}</strong></p>
              <p><span className="text-slate-400">Date d'échéance :</span> <strong>{formatDate(document.due_date)}</strong></p>
              <p><span className="text-slate-400">Nature :</span> <strong>{document.doc_type === 'opening_balance' ? 'Reprise de créance antérieure' : (document.sale_type === 'cash' ? 'Vente au comptant' : 'Vente à crédit')}</strong></p>
            </div>
          </div>
        </div>

        {/* Destinataire Client */}
        <div className="my-6 p-4 rounded-xl bg-slate-50 border border-slate-200/80 max-w-sm ml-auto">
          <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block mb-1">
            Destinataire / Client
          </span>
          <p className="font-bold text-sm text-slate-900">{document.client_name}</p>
          <p className="text-xs text-slate-600 mt-0.5">Tél : {document.client_phone}</p>
          {document.client_address && <p className="text-xs text-slate-600">{document.client_address}</p>}
          {document.client_nif && <p className="text-[11px] text-slate-500 font-mono mt-1">{document.client_nif}</p>}
        </div>

        {/* Tableau des articles */}
        <div className="overflow-x-auto my-6">
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="border-b-2 border-slate-300 text-slate-500 uppercase tracking-wider text-[11px]">
                <th className="py-2.5 font-bold">Désignation</th>
                <th className="py-2.5 font-bold text-center">Qté</th>
                <th className="py-2.5 font-bold text-right">Prix Unitaire</th>
                <th className="py-2.5 font-bold text-right">Total</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {document.items.map((item: any) => (
                <tr key={item.id}>
                  <td className="py-3 font-medium text-slate-900">
                    {item.description}
                  </td>
                  <td className="py-3 text-center text-slate-600 font-mono">
                    {item.quantity} {item.unit !== 'unité' ? item.unit : ''}
                  </td>
                  <td className="py-3 text-right text-slate-600 font-mono">
                    {formatFCFA(item.unit_price)}
                  </td>
                  <td className="py-3 text-right font-bold text-slate-900 font-mono">
                    {formatFCFA(item.total_price)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {/* Totaux & Règlements */}
        <div className="flex flex-col sm:flex-row justify-between items-start gap-6 pt-4 border-t border-slate-200">
          {/* Coordonnées de règlement */}
          <div className="w-full sm:max-w-md space-y-2 text-xs">
            <span className="font-bold text-slate-800 uppercase text-[11px] tracking-wider block">
              Règlement accepté (Mobile Money & Banque) :
            </span>
            <div className="rounded-xl border border-slate-200 p-3 bg-slate-50/50 space-y-1.5">
              {company.airtel_money && (
                <div className="flex items-center justify-between">
                  <span className="text-slate-500 font-medium flex items-center gap-1.5">
                    <Smartphone className="h-3.5 w-3.5 text-red-600" /> Airtel Money :
                  </span>
                  <strong className="font-mono text-slate-900">{company.airtel_money}</strong>
                </div>
              )}
              {company.moov_money && (
                <div className="flex items-center justify-between">
                  <span className="text-slate-500 font-medium flex items-center gap-1.5">
                    <Smartphone className="h-3.5 w-3.5 text-blue-600" /> Moov Money :
                  </span>
                  <strong className="font-mono text-slate-900">{company.moov_money}</strong>
                </div>
              )}
              {company.bank_name && (
                <div className="flex items-center justify-between pt-1 border-t border-slate-200/60">
                  <span className="text-slate-500 font-medium flex items-center gap-1.5">
                    <Landmark className="h-3.5 w-3.5 text-slate-600" /> {company.bank_name} :
                  </span>
                  <strong className="font-mono text-[11px] text-slate-800">{company.bank_iban || 'Compte pro'}</strong>
                </div>
              )}
            </div>

            {document.notes && (
              <p className="text-[11px] text-slate-500 italic mt-2">
                Note : {document.notes}
              </p>
            )}

            {document.official_dgi_ref && (
              <p className="text-[11px] text-slate-500 font-mono mt-1 bg-slate-100 p-2 rounded">
                Réf. machine officielle DGI : <strong>{document.official_dgi_ref}</strong>
              </p>
            )}
          </div>

          {/* Cartouche des montants */}
          <div className="w-full sm:w-64 space-y-2 text-xs">
            <div className="flex justify-between py-1 text-slate-600">
              <span>Total Hors Taxes :</span>
              <span className="font-mono">{formatFCFA(document.total_ht)}</span>
            </div>

            {document.tax_rate > 0 && (
              <div className="flex justify-between py-1 text-slate-600">
                <span>TVA ({document.tax_rate}%) :</span>
                <span className="font-mono">{formatFCFA(document.tax_amount)}</span>
              </div>
            )}

            <div className="flex justify-between py-2 border-t-2 border-slate-900 text-slate-900 font-black text-sm">
              <span>TOTAL NET :</span>
              <span className="font-mono text-blue-900">{formatFCFA(document.total_ttc)}</span>
            </div>

            <div className="flex justify-between py-1 text-slate-600 border-t border-slate-100">
              <span>Total encaissé :</span>
              <span className="font-mono text-emerald-700 font-bold">{formatFCFA(document.total_paid)}</span>
            </div>

            <div className="flex justify-between py-2 bg-slate-100 px-3 rounded-lg font-black text-sm">
              <span className={isPaid ? 'text-emerald-800' : 'text-red-700'}>
                {isPaid ? 'SOLDE SOLDÉ' : 'RESTE À PAYER :'}
              </span>
              <span className={`font-mono ${isPaid ? 'text-emerald-800' : 'text-red-700'}`}>
                {formatFCFA(document.remaining_balance)}
              </span>
            </div>
          </div>
        </div>

        {/* Pied de page du document */}
        <div className="mt-10 pt-4 border-t border-slate-200 text-center text-[10px] text-slate-400">
          Document commercial de gestion interne édité via Invoice Manager • Mention légale Option A applicable au Gabon.
        </div>
      </div>

      {/* Modal d'encaissement */}
      {!isPublic && (
        <PaymentModal
          isOpen={isPaymentModalOpen}
          onClose={() => setIsPaymentModalOpen(false)}
          documentId={document.id}
          documentNumber={document.document_number}
          remainingBalance={document.remaining_balance}
        />
      )}
    </div>
  );
}
