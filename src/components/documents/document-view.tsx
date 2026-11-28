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
  PlusCircle,
  LayoutTemplate,
  FileText,
  Receipt,
  Building,
  Scan,
  Sliders
} from 'lucide-react';

interface DocumentViewProps {
  document: any;
  company: any;
  isPublic?: boolean;
}

export function DocumentView({ document, company, isPublic = false }: DocumentViewProps) {
  const [isPaymentModalOpen, setIsPaymentModalOpen] = useState(false);
  const [activeTemplate, setActiveTemplate] = useState<
    'modern_clean' | 'compact_receipt' | 'corporate_pro' | 'scanned_physical'
  >(company.default_template || 'modern_clean');

  const [printWithBg, setPrintWithBg] = useState<boolean>(company.print_with_bg ?? true);
  const scannedUrl = company.scanned_paper_url || null;
  const paperTopMargin = company.paper_top_margin || 120;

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
      {/* SÉLECTEUR DE MODÈLE (PRINT:HIDDEN) */}
      <div className="flex flex-wrap items-center justify-between gap-3 p-3 rounded-xl border border-stone-200/80 bg-[#FCFAF7] dark:border-slate-800 dark:bg-[#181D24] print:hidden shadow-sm">
        <div className="flex items-center gap-2">
          <LayoutTemplate className="h-4 w-4 text-amber-700 dark:text-amber-400" />
          <span className="text-xs font-bold text-stone-800 dark:text-slate-200">
            Modèle de document :
          </span>
          <div className="flex items-center gap-1.5 overflow-x-auto">
            <button
              type="button"
              onClick={() => setActiveTemplate('modern_clean')}
              className={`flex items-center gap-1 px-2.5 py-1 rounded-lg text-xs font-semibold transition-colors ${
                activeTemplate === 'modern_clean'
                  ? 'bg-blue-700 text-white shadow-sm'
                  : 'bg-stone-100 text-stone-600 hover:bg-stone-200 dark:bg-slate-800 dark:text-slate-300'
              }`}
            >
              <FileText className="h-3.5 w-3.5" /> Moderne Gabon
            </button>
            <button
              type="button"
              onClick={() => setActiveTemplate('compact_receipt')}
              className={`flex items-center gap-1 px-2.5 py-1 rounded-lg text-xs font-semibold transition-colors ${
                activeTemplate === 'compact_receipt'
                  ? 'bg-emerald-700 text-white shadow-sm'
                  : 'bg-stone-100 text-stone-600 hover:bg-stone-200 dark:bg-slate-800 dark:text-slate-300'
              }`}
            >
              <Receipt className="h-3.5 w-3.5" /> Ticket / Reçu A5
            </button>
            <button
              type="button"
              onClick={() => setActiveTemplate('corporate_pro')}
              className={`flex items-center gap-1 px-2.5 py-1 rounded-lg text-xs font-semibold transition-colors ${
                activeTemplate === 'corporate_pro'
                  ? 'bg-stone-900 text-white dark:bg-slate-700 shadow-sm'
                  : 'bg-stone-100 text-stone-600 hover:bg-stone-200 dark:bg-slate-800 dark:text-slate-300'
              }`}
            >
              <Building className="h-3.5 w-3.5" /> Corporate B2B
            </button>
            <button
              type="button"
              onClick={() => setActiveTemplate('scanned_physical')}
              className={`flex items-center gap-1 px-2.5 py-1 rounded-lg text-xs font-semibold transition-colors ${
                activeTemplate === 'scanned_physical'
                  ? 'bg-amber-700 text-white shadow-sm'
                  : 'bg-stone-100 text-stone-600 hover:bg-stone-200 dark:bg-slate-800 dark:text-slate-300'
              }`}
            >
              <Scan className="h-3.5 w-3.5" /> Papier Scanné {scannedUrl ? '✓' : ''}
            </button>
          </div>
        </div>

        {activeTemplate === 'scanned_physical' && (
          <div className="flex items-center gap-3 text-xs text-stone-600 dark:text-slate-400">
            <label className="flex items-center gap-1.5 cursor-pointer">
              <input
                type="checkbox"
                checked={printWithBg}
                onChange={(e) => setPrintWithBg(e.target.checked)}
                className="rounded text-amber-600 focus:ring-amber-500"
              />
              <span className="text-[11px]">Imprimer le scan de fond</span>
            </label>
            <Link
              href="/parametres"
              className="text-[11px] text-amber-800 dark:text-amber-300 underline font-semibold flex items-center gap-1"
            >
              <Sliders className="h-3 w-3" /> Calibrer scan
            </Link>
          </div>
        )}
      </div>

      {/* Barre d'actions supérieures (non imprimable) */}
      <div className="flex flex-wrap items-center justify-between gap-3 print:hidden">
        <div className="flex items-center gap-2">
          <Badge variant={statusConfig.variant} className="text-xs px-3 py-1">
            {statusConfig.label}
          </Badge>
          <span className="text-xs font-semibold text-stone-500 dark:text-slate-400">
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
            className="gap-1.5 font-bold shadow-sm border-stone-300 text-stone-800 hover:bg-stone-100 dark:border-slate-700 dark:text-slate-200 dark:hover:bg-slate-800"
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

      {/* ========================================================================= */}
      {/* 1. TEMPLATE : PAPIER SCANNÉ / FACTURE PHYSIQUE PRÉ-IMPRIMÉE               */}
      {/* ========================================================================= */}
      {activeTemplate === 'scanned_physical' ? (
        <div
          className={`relative rounded-2xl border border-stone-300/80 bg-white p-6 sm:p-10 shadow-sm print:border-none print:shadow-none print:p-0 text-slate-900 overflow-hidden ${
            !printWithBg ? 'print:bg-transparent' : ''
          }`}
          style={{
            minHeight: '800px',
            backgroundImage: scannedUrl ? `url("${scannedUrl}")` : 'none',
            backgroundSize: '100% auto',
            backgroundRepeat: 'no-repeat',
            backgroundPosition: 'top center',
          }}
        >
          {/* Si pas d'image scannée enregistrée */}
          {!scannedUrl && (
            <div className="p-4 mb-6 rounded-xl border border-amber-300 bg-amber-50 text-amber-900 text-xs print:hidden flex items-center justify-between">
              <span>
                <strong>Aucun scan configuré :</strong> Vous pouvez téléverser votre facture physique scannée ou papier à en-tête dans les paramètres.
              </span>
              <Link href="/parametres">
                <Button size="sm" className="bg-amber-700 hover:bg-amber-800 text-white font-bold text-xs">
                  Téléverser mon scan
                </Button>
              </Link>
            </div>
          )}

          {/* Bandeau Option A */}
          <div className="rounded-xl border border-amber-300 bg-amber-50/90 p-2 text-center mb-4">
            <p className="font-extrabold text-xs text-amber-950 uppercase tracking-wide">
              DOCUMENT DE GESTION — NE CONSTITUE PAS UNE FACTURE ÉLECTRONIQUE NORMALISÉE DGI
            </p>
          </div>

          {/* Espace de calibrage d'en-tête (évite de chevaucher le logo physique du papier) */}
          <div style={{ height: `${paperTopMargin}px` }} className="transition-all" />

          {/* Contenu calibré : Destinataire et Réf */}
          <div className="flex justify-between items-start gap-4 pb-4 border-b border-slate-300 bg-white/85 p-3 rounded-lg backdrop-blur-xs">
            <div>
              <span className="text-[10px] font-bold text-slate-500 uppercase tracking-wider block">
                Client / Destinataire :
              </span>
              <p className="font-black text-sm text-slate-900">{document.client_name}</p>
              <p className="text-xs text-slate-700">Tél : {document.client_phone}</p>
              {document.client_address && <p className="text-xs text-slate-600">{document.client_address}</p>}
            </div>
            <div className="text-right">
              <span className="text-[10px] font-bold text-slate-500 uppercase tracking-widest block">
                {document.doc_type === 'opening_balance' ? 'Reprise de Solde' : 'Facture / Vente N°'}
              </span>
              <div className="text-lg font-black text-blue-900 font-mono">
                {document.document_number}
              </div>
              <p className="text-xs text-slate-600 mt-0.5">
                Date : <strong>{formatDate(document.issue_date)}</strong>
              </p>
            </div>
          </div>

          {/* Articles */}
          <div className="overflow-x-auto my-4 bg-white/90 rounded-lg p-2">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="border-b-2 border-slate-400 text-slate-700 uppercase tracking-wider text-[11px]">
                  <th className="py-2 font-bold">Désignation</th>
                  <th className="py-2 font-bold text-center">Qté</th>
                  <th className="py-2 font-bold text-right">P.U. (FCFA)</th>
                  <th className="py-2 font-bold text-right">Total (FCFA)</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200">
                {document.items.map((item: any) => (
                  <tr key={item.id}>
                    <td className="py-2.5 font-semibold text-slate-900">{item.description}</td>
                    <td className="py-2.5 text-center text-slate-700 font-mono">{item.quantity}</td>
                    <td className="py-2.5 text-right text-slate-700 font-mono">{formatFCFA(item.unit_price)}</td>
                    <td className="py-2.5 text-right font-black text-slate-900 font-mono">{formatFCFA(item.total_price)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Totaux */}
          <div className="flex justify-end pt-3 border-t-2 border-slate-400 bg-white/90 p-3 rounded-lg">
            <div className="w-64 space-y-1.5 text-xs">
              <div className="flex justify-between text-slate-700 font-medium">
                <span>Total HT :</span>
                <span className="font-mono">{formatFCFA(document.total_ht)}</span>
              </div>
              {document.tax_rate > 0 && (
                <div className="flex justify-between text-slate-700 font-medium">
                  <span>TVA ({document.tax_rate}%) :</span>
                  <span className="font-mono">{formatFCFA(document.tax_amount)}</span>
                </div>
              )}
              <div className="flex justify-between py-1.5 border-t border-b border-slate-900 text-slate-900 font-black text-sm">
                <span>TOTAL TTC :</span>
                <span className="font-mono text-blue-900">{formatFCFA(document.total_ttc)}</span>
              </div>
              <div className="flex justify-between pt-1 font-bold">
                <span className={isPaid ? 'text-emerald-800' : 'text-red-700'}>
                  {isPaid ? 'SOLDÉ' : 'RESTE À PAYER :'}
                </span>
                <span className={`font-mono ${isPaid ? 'text-emerald-800' : 'text-red-700'}`}>
                  {formatFCFA(document.remaining_balance)}
                </span>
              </div>
            </div>
          </div>
        </div>
      ) : activeTemplate === 'compact_receipt' ? (
        /* ========================================================================= */
        /* 2. TEMPLATE : TICKET DE CAISSE / REÇU COMPACT A5                         */
        /* ========================================================================= */
        <div className="max-w-md mx-auto rounded-2xl border-2 border-dashed border-stone-300 bg-white p-5 sm:p-6 shadow-sm print:border-none print:shadow-none print:p-0 text-slate-900 font-mono text-xs">
          {/* Bandeau Option A */}
          <div className="border border-amber-300 bg-amber-50 p-1.5 text-center mb-4 rounded text-[10px] text-amber-950 font-bold uppercase">
            Document de gestion • Non certifié DGI
          </div>

          <div className="text-center pb-3 border-b-2 border-dashed border-slate-300">
            <h2 className="text-base font-black uppercase tracking-tight">{company.name}</h2>
            <p className="text-[11px] text-slate-600">{company.address || 'Libreville, Gabon'}</p>
            <p className="text-[11px] text-slate-600">Tél : {company.phone}</p>
            {company.nif && <p className="text-[10px] text-slate-500">NIF : {company.nif}</p>}
          </div>

          <div className="py-2.5 border-b border-dashed border-slate-300 flex justify-between items-center text-[11px]">
            <div>
              <p className="font-bold">{document.document_number}</p>
              <p className="text-slate-500">{formatDate(document.issue_date)}</p>
            </div>
            <div className="text-right">
              <p className="font-bold">{document.client_name}</p>
              <p className="text-slate-500">{document.client_phone}</p>
            </div>
          </div>

          <table className="w-full text-left my-3 text-[11px]">
            <thead>
              <tr className="border-b border-slate-400 text-slate-500 uppercase">
                <th className="py-1">Art.</th>
                <th className="py-1 text-center">Qté</th>
                <th className="py-1 text-right">Total</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {document.items.map((item: any) => (
                <tr key={item.id}>
                  <td className="py-1.5 font-bold truncate max-w-[140px]">{item.description}</td>
                  <td className="py-1.5 text-center">{item.quantity}</td>
                  <td className="py-1.5 text-right font-bold">{formatFCFA(item.total_price)}</td>
                </tr>
              ))}
            </tbody>
          </table>

          <div className="border-t-2 border-slate-900 pt-2 space-y-1 text-xs">
            <div className="flex justify-between font-bold text-sm">
              <span>TOTAL TTC :</span>
              <span>{formatFCFA(document.total_ttc)}</span>
            </div>
            <div className="flex justify-between text-slate-600">
              <span>Encaissé :</span>
              <span className="text-emerald-700">{formatFCFA(document.total_paid)}</span>
            </div>
            <div className="flex justify-between font-black text-sm pt-1 border-t border-dashed border-slate-300">
              <span className={isPaid ? 'text-emerald-800' : 'text-red-700'}>
                {isPaid ? 'SOLDÉ (COMPTANT)' : 'RESTE DU :'}
              </span>
              <span className={isPaid ? 'text-emerald-800' : 'text-red-700'}>
                {formatFCFA(document.remaining_balance)}
              </span>
            </div>
          </div>

          {(company.airtel_money || company.moov_money) && (
            <div className="mt-4 pt-3 border-t border-dashed border-slate-300 text-[10px] text-center text-slate-600">
              Mobile Money : {company.airtel_money ? `Airtel: ${company.airtel_money}` : ''} {company.moov_money ? `Moov: ${company.moov_money}` : ''}
            </div>
          )}

          <div className="mt-4 text-center text-[9px] text-slate-400">
            Merci de votre confiance !
          </div>
        </div>
      ) : activeTemplate === 'corporate_pro' ? (
        /* ========================================================================= */
        /* 3. TEMPLATE : CORPORATE PRO / B2B ENTREPRISE                              */
        /* ========================================================================= */
        <div className="rounded-2xl border border-slate-300 bg-white shadow-sm print:border-none print:shadow-none print:p-0 text-slate-900 overflow-hidden">
          {/* Bandeau d'en-tête bleu nuit institutionnel */}
          <div className="bg-[#172554] text-white p-6 sm:p-8 flex flex-col sm:flex-row justify-between items-start gap-4">
            <div>
              <span className="text-[10px] font-bold tracking-widest text-blue-200 uppercase block mb-1">
                DOCUMENT DE GESTION COMMERCIALE
              </span>
              <h2 className="text-xl sm:text-2xl font-black tracking-tight">{company.name}</h2>
              <p className="text-xs text-blue-100 mt-1">{company.address || 'Libreville, Gabon'}</p>
              <p className="text-xs text-blue-100">Tél : {company.phone} {company.email ? `• ${company.email}` : ''}</p>
            </div>
            <div className="text-left sm:text-right bg-blue-900/40 p-3 rounded-xl border border-blue-400/30">
              <span className="text-[10px] font-mono text-blue-200 uppercase tracking-wider block">
                RÉFÉRENCE PIÈCE
              </span>
              <div className="text-xl font-black text-white font-mono tracking-wide">
                {document.document_number}
              </div>
              <p className="text-xs text-blue-200 mt-1">
                Date : <strong>{formatDate(document.issue_date)}</strong>
              </p>
            </div>
          </div>

          <div className="p-6 sm:p-8 space-y-6">
            {/* Bandeau Option A */}
            <div className="rounded-lg border border-amber-300 bg-amber-50 p-2 text-center text-xs font-bold text-amber-950">
              Document de gestion interne — Ne constitue pas une facture électronique normalisée DGI
            </div>

            {/* Identifiants légaux & Destinataire */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pb-4 border-b border-slate-200 text-xs">
              <div className="p-3 bg-slate-50 rounded-xl border border-slate-200">
                <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block mb-1">
                  Émetteur / Identifiants
                </span>
                <p className="font-bold text-slate-900">{company.name}</p>
                <p className="text-slate-600 font-mono mt-0.5">NIF : {company.nif || 'Non communiqué'}</p>
                <p className="text-slate-600 font-mono">RCCM : {company.rccm || 'Non communiqué'}</p>
                <p className="text-slate-600">Régime : {company.tax_regime || 'Simplifié'}</p>
              </div>

              <div className="p-3 bg-slate-50 rounded-xl border border-slate-200">
                <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block mb-1">
                  Client / Tiers
                </span>
                <p className="font-bold text-sm text-slate-900">{document.client_name}</p>
                <p className="text-slate-600 mt-0.5">Tél : {document.client_phone}</p>
                {document.client_address && <p className="text-slate-600">{document.client_address}</p>}
                {document.client_nif && <p className="text-slate-500 font-mono mt-1">{document.client_nif}</p>}
              </div>
            </div>

            {/* Tableau Articles Corporate */}
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead>
                  <tr className="bg-slate-100 border-y border-slate-300 text-slate-700 uppercase tracking-wider text-[11px]">
                    <th className="py-2.5 px-3 font-bold">Désignation</th>
                    <th className="py-2.5 px-3 font-bold text-center">Qté</th>
                    <th className="py-2.5 px-3 font-bold text-right">Prix Unitaire</th>
                    <th className="py-2.5 px-3 font-bold text-right">Montant Total</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200">
                  {document.items.map((item: any) => (
                    <tr key={item.id} className="hover:bg-slate-50/50">
                      <td className="py-3 px-3 font-semibold text-slate-900">{item.description}</td>
                      <td className="py-3 px-3 text-center text-slate-600 font-mono">{item.quantity}</td>
                      <td className="py-3 px-3 text-right text-slate-600 font-mono">{formatFCFA(item.unit_price)}</td>
                      <td className="py-3 px-3 text-right font-black text-slate-900 font-mono">{formatFCFA(item.total_price)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {/* Totaux & Règlements */}
            <div className="flex flex-col sm:flex-row justify-between items-start gap-6 pt-4 border-t border-slate-200">
              <div className="w-full sm:max-w-md space-y-2 text-xs">
                <span className="font-bold text-slate-800 uppercase text-[11px] tracking-wider block">
                  Modalités & Règlement :
                </span>
                <div className="p-3 bg-slate-50 rounded-xl border border-slate-200 space-y-1">
                  {company.bank_name && (
                    <p className="text-slate-700 font-medium">
                      Banque : <strong>{company.bank_name}</strong> • IBAN : <span className="font-mono">{company.bank_iban}</span>
                    </p>
                  )}
                  {company.airtel_money && <p className="text-slate-700">Airtel Money : <strong className="font-mono">{company.airtel_money}</strong></p>}
                  {company.moov_money && <p className="text-slate-700">Moov Money : <strong className="font-mono">{company.moov_money}</strong></p>}
                </div>
              </div>

              <div className="w-full sm:w-64 space-y-1.5 text-xs">
                <div className="flex justify-between text-slate-600">
                  <span>Total HT :</span>
                  <span className="font-mono">{formatFCFA(document.total_ht)}</span>
                </div>
                {document.tax_rate > 0 && (
                  <div className="flex justify-between text-slate-600">
                    <span>TVA ({document.tax_rate}%) :</span>
                    <span className="font-mono">{formatFCFA(document.tax_amount)}</span>
                  </div>
                )}
                <div className="flex justify-between py-2 border-t-2 border-slate-900 font-black text-sm text-slate-900">
                  <span>TOTAL NET :</span>
                  <span className="font-mono text-blue-900">{formatFCFA(document.total_ttc)}</span>
                </div>
                <div className="flex justify-between py-1 text-slate-600 border-t border-slate-100">
                  <span>Encaissé :</span>
                  <span className="font-mono text-emerald-700 font-bold">{formatFCFA(document.total_paid)}</span>
                </div>
                <div className="flex justify-between py-1.5 bg-slate-100 px-2.5 rounded font-black text-sm">
                  <span className={isPaid ? 'text-emerald-800' : 'text-red-700'}>
                    {isPaid ? 'SOLDÉ' : 'RESTE À PAYER :'}
                  </span>
                  <span className={`font-mono ${isPaid ? 'text-emerald-800' : 'text-red-700'}`}>
                    {formatFCFA(document.remaining_balance)}
                  </span>
                </div>
              </div>
            </div>

            {/* Zone Signature & Cachet de l'entreprise */}
            <div className="grid grid-cols-2 gap-6 pt-6 border-t border-slate-200 text-xs">
              <div className="border border-slate-200 rounded-xl p-3 h-24 flex flex-col justify-between text-slate-500">
                <span className="font-bold text-[10px] uppercase">Bon pour accord client :</span>
                <span className="text-[10px] italic">Date et signature</span>
              </div>
              <div className="border border-slate-200 rounded-xl p-3 h-24 flex flex-col justify-between text-slate-500 text-right">
                <span className="font-bold text-[10px] uppercase">Cachet de l'entreprise :</span>
                <span className="text-[10px] italic">Signature autorisée</span>
              </div>
            </div>
          </div>
        </div>
      ) : (
        /* ========================================================================= */
        /* 4. TEMPLATE : GABON MODERNE SOBRE (PAR DÉFAUT)                            */
        /* ========================================================================= */
        <div className="rounded-2xl border border-stone-200/80 bg-white p-6 sm:p-10 shadow-sm print:border-none print:shadow-none print:p-0 text-slate-900">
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
      )}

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
