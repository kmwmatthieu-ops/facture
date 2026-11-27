'use client';

import React from 'react';
import Link from 'next/link';
import { 
  Zap, 
  Search, 
  MessageCircle, 
  ShieldCheck, 
  Clock, 
  CheckCircle2, 
  ArrowRight, 
  Smartphone, 
  Building2, 
  FileSpreadsheet, 
  Lock, 
  BadgePercent,
  Download
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';

export function LandingPageView() {
  return (
    <div className="min-h-screen bg-white text-slate-900 selection:bg-blue-100 selection:text-blue-900">
      {/* NAVBAR PUBLIQUE */}
      <nav className="sticky top-0 z-40 w-full border-b border-slate-200 bg-white/95 backdrop-blur px-4 sm:px-8 py-3.5">
        <div className="max-w-7xl mx-auto flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="h-10 w-10 rounded-xl bg-blue-700 text-white font-black flex items-center justify-center text-base shadow-sm">
              IM
            </div>
            <div>
              <span className="font-black text-base sm:text-lg text-slate-900 tracking-tight block">
                Invoice Manager
              </span>
              <span className="text-[10px] text-slate-500 font-medium hidden sm:block">
                Gestion des ventes & recouvrement • Gabon
              </span>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <Link href="/tarifs" className="text-xs font-bold text-slate-600 hover:text-blue-700 transition-colors hidden sm:inline-block">
              Tarifs
            </Link>
            <Link href="/login">
              <Button variant="outline" size="sm" className="text-xs font-bold border-slate-300 text-slate-700 hover:bg-slate-100">
                Se connecter
              </Button>
            </Link>
            <Link href="/register">
              <Button size="sm" className="text-xs font-bold bg-blue-700 hover:bg-blue-800 text-white shadow-sm">
                Essai 30 jours
              </Button>
            </Link>
          </div>
        </div>
      </nav>

      {/* HERO SECTION */}
      <section className="py-16 sm:py-24 px-4 sm:px-8 max-w-7xl mx-auto text-center space-y-8">
        <div className="inline-flex items-center gap-2 rounded-full border border-blue-200 bg-blue-50/80 px-4 py-1.5 text-xs font-bold text-blue-900 shadow-sm">
          <ShieldCheck className="h-4 w-4 text-emerald-600" />
          Conçu pour les commerçants, revendeurs et TPE au Gabon (FCFA)
        </div>

        <h1 className="text-3xl sm:text-5xl lg:text-6xl font-black text-slate-900 tracking-tight max-w-4xl mx-auto leading-[1.15]">
          Fini les factures sous Word et les impayés oubliés dans un cahier.
        </h1>

        <p className="text-base sm:text-lg text-slate-600 max-w-2xl mx-auto leading-relaxed">
          Enregistrez vos ventes au comptant ou à crédit en <strong>moins d’une minute</strong> sur smartphone. Sachez exactement qui vous doit quoi et relancez en <strong>1 clic par WhatsApp</strong>.
        </p>

        <div className="flex flex-col sm:flex-row justify-center gap-3.5 max-w-md mx-auto pt-2">
          <Link href="/register" className="w-full sm:w-auto">
            <Button size="lg" className="w-full bg-emerald-700 hover:bg-emerald-800 text-white font-black text-sm gap-2 shadow-md">
              Démarrer le test pilote 30 jours
              <ArrowRight className="h-4 w-4" />
            </Button>
          </Link>
          <Link href="/tarifs" className="w-full sm:w-auto">
            <Button variant="outline" size="lg" className="w-full border-slate-300 text-slate-800 font-bold text-sm hover:bg-slate-50">
              Voir les tarifs (dès 0 FCFA)
            </Button>
          </Link>
        </div>

        {/* REASSURANCE RAPIDE */}
        <div className="pt-6 flex flex-wrap justify-center gap-6 text-xs text-slate-500 font-semibold">
          <div className="flex items-center gap-1.5">
            <CheckCircle2 className="h-4 w-4 text-emerald-600" />
            Zéro carte bancaire requise
          </div>
          <div className="flex items-center gap-1.5">
            <CheckCircle2 className="h-4 w-4 text-emerald-600" />
            Règlement Airtel & Moov Money
          </div>
          <div className="flex items-center gap-1.5">
            <CheckCircle2 className="h-4 w-4 text-emerald-600" />
            Import direct de vos Google Sheets
          </div>
        </div>
      </section>

      {/* LES 3 PILIERS DE LA RÈGLE D'OR */}
      <section className="py-16 bg-slate-50 border-t border-b border-slate-200 px-4 sm:px-8">
        <div className="max-w-7xl mx-auto space-y-12">
          <div className="text-center space-y-2">
            <span className="text-xs font-black text-blue-700 uppercase tracking-widest">
              Conçu pour le terrain
            </span>
            <h2 className="text-2xl sm:text-3xl font-black text-slate-900 tracking-tight">
              La règle d'or : vitesse absolue et zéro oubli
            </h2>
            <p className="text-xs sm:text-sm text-slate-600 max-w-xl mx-auto">
              Chaque seconde compte au comptoir. L'application est pensée pour être manipulée d'une seule main sur smartphone.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {/* Pilier 1 */}
            <Card className="p-6 bg-white border-slate-200 shadow-sm space-y-4 hover:border-blue-300 transition-all">
              <div className="h-12 w-12 rounded-2xl bg-emerald-100 text-emerald-700 flex items-center justify-center font-black">
                <Zap className="h-6 w-6" />
              </div>
              <h3 className="text-base font-black text-slate-900">
                1. Vente express &lt; 1 minute
              </h3>
              <p className="text-xs text-slate-600 leading-relaxed">
                Client sélectionné en 1 clic, lignes rapides, bascule instantanée comptant ou crédit avec acompte. Le document est prêt et imprimable sur-le-champ.
              </p>
            </Card>

            {/* Pilier 2 */}
            <Card className="p-6 bg-white border-slate-200 shadow-sm space-y-4 hover:border-blue-300 transition-all">
              <div className="h-12 w-12 rounded-2xl bg-blue-100 text-blue-700 flex items-center justify-center font-black">
                <Search className="h-6 w-6" />
              </div>
              <h3 className="text-base font-black text-slate-900">
                2. Recherche en &lt; 5 secondes
              </h3>
              <p className="text-xs text-slate-600 leading-relaxed">
                Tapez un numéro de document, un nom de client ou un numéro de téléphone pour retrouver immédiatement l'historique complet et le solde restant dû.
              </p>
            </Card>

            {/* Pilier 3 */}
            <Card className="p-6 bg-white border-slate-200 shadow-sm space-y-4 hover:border-blue-300 transition-all">
              <div className="h-12 w-12 rounded-2xl bg-amber-100 text-amber-800 flex items-center justify-center font-black">
                <MessageCircle className="h-6 w-6" />
              </div>
              <h3 className="text-base font-black text-slate-900">
                3. Relance WhatsApp en 1 clic
              </h3>
              <p className="text-xs text-slate-600 leading-relaxed">
                Plus besoin de rédiger : l'application génère un message poli et complet avec le montant exact dû, le lien du document et vos numéros Airtel Money / Moov Money.
              </p>
            </Card>
          </div>
        </div>
      </section>

      {/* RETOUR TERRAIN : DUO COMMERCIAL & COMPTABLE */}
      <section className="py-16 px-4 sm:px-8 max-w-7xl mx-auto space-y-12">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
          <div className="space-y-6">
            <span className="text-xs font-black text-emerald-700 uppercase tracking-widest">
              Séparation des rôles & Sécurité
            </span>
            <h2 className="text-2xl sm:text-3xl font-black text-slate-900 tracking-tight leading-snug">
              Le commercial vend, le comptable contrôle et exporte en fin de journée sans ressaisie.
            </h2>
            <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
              Fini les disputes de fin de mois : une base de données partagée et étanche qui protège la rentabilité de votre entreprise.
            </p>

            <div className="space-y-3">
              <div className="flex items-start gap-3">
                <div className="h-6 w-6 rounded-full bg-blue-100 text-blue-700 flex items-center justify-center shrink-0 mt-0.5">
                  ✓
                </div>
                <div>
                  <p className="text-xs font-bold text-slate-900">Le commercial ne voit jamais les marges</p>
                  <p className="text-[11px] text-slate-500">Les prix d'achat et marges bénéficiaires sont strictement masqués côté serveur pour les vendeurs.</p>
                </div>
              </div>

              <div className="flex items-start gap-3">
                <div className="h-6 w-6 rounded-full bg-blue-100 text-blue-700 flex items-center justify-center shrink-0 mt-0.5">
                  ✓
                </div>
                <div>
                  <p className="text-xs font-bold text-slate-900">Export comptable normé en 1 clic</p>
                  <p className="text-[11px] text-slate-500">Générez chaque soir un export CSV compatible Microsoft Excel avec totaux TTC, TVA et règlements ventilés.</p>
                </div>
              </div>

              <div className="flex items-start gap-3">
                <div className="h-6 w-6 rounded-full bg-blue-100 text-blue-700 flex items-center justify-center shrink-0 mt-0.5">
                  ✓
                </div>
                <div>
                  <p className="text-xs font-bold text-slate-900">Mentions légales Option A intégrées</p>
                  <p className="text-[11px] text-slate-500">Chaque document porte obligatoirement la mention « Document de gestion », protégeant votre entreprise en attendant l'homologation.</p>
                </div>
              </div>
            </div>
          </div>

          {/* CARTOUCHE D'ILLUSTRATION */}
          <div className="rounded-2xl border border-slate-200 bg-slate-50 p-6 shadow-sm space-y-4">
            <div className="flex items-center justify-between border-b border-slate-200 pb-3">
              <span className="text-xs font-black text-slate-700 uppercase">Aperçu document émis</span>
              <span className="text-[10px] font-mono font-bold bg-blue-100 text-blue-800 px-2 py-0.5 rounded">
                FAC-2026-0042
              </span>
            </div>

            <div className="rounded-xl border border-amber-300 bg-amber-50 p-2.5 text-center text-[10px] font-bold text-amber-950 uppercase">
              DOCUMENT DE GESTION — NE CONSTITUE PAS UNE FACTURE NORMALISÉE DGI
            </div>

            <div className="space-y-2 text-xs">
              <div className="flex justify-between py-1 border-b border-slate-200">
                <span className="text-slate-500">Client :</span>
                <span className="font-bold text-slate-900">Quincaillerie du Centre</span>
              </div>
              <div className="flex justify-between py-1 border-b border-slate-200">
                <span className="text-slate-500">Mode :</span>
                <span className="font-semibold text-blue-900">Vente à crédit (+15j)</span>
              </div>
              <div className="flex justify-between py-1 border-b border-slate-200">
                <span className="text-slate-500">Total TTC :</span>
                <span className="font-black text-slate-900">350 000 FCFA</span>
              </div>
              <div className="flex justify-between py-1 border-b border-slate-200">
                <span className="text-slate-500">Acompte immédiat :</span>
                <span className="font-bold text-emerald-700">100 000 FCFA (Airtel Money)</span>
              </div>
              <div className="flex justify-between py-1 font-black text-sm text-red-600">
                <span>Reste à recouvrer :</span>
                <span>250 000 FCFA</span>
              </div>
            </div>

            <div className="pt-2">
              <Button size="sm" className="w-full bg-emerald-600 hover:bg-emerald-700 text-white font-bold gap-1.5 text-xs">
                <MessageCircle className="h-3.5 w-3.5" />
                Relancer le client sur WhatsApp
              </Button>
            </div>
          </div>
        </div>
      </section>

      {/* CTA FINAL */}
      <section className="py-16 bg-blue-900 text-white px-4 sm:px-8 text-center space-y-6">
        <h2 className="text-2xl sm:text-4xl font-black tracking-tight max-w-2xl mx-auto">
          Prêt à tester la facturation express dans votre entreprise ?
        </h2>
        <p className="text-xs sm:text-sm text-blue-200 max-w-xl mx-auto">
          Rejoignez le programme pilote de 30 jours. Importez vos clients existants en 2 minutes et commencez à émettre vos documents dès aujourd'hui.
        </p>
        <div className="pt-2">
          <Link href="/register">
            <Button size="lg" className="bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-black text-sm px-8 shadow-lg">
              Créer mon compte entreprise
            </Button>
          </Link>
        </div>
      </section>

      {/* FOOTER */}
      <footer className="border-t border-slate-200 bg-white py-12 px-4 sm:px-8 text-xs text-slate-500">
        <div className="max-w-7xl mx-auto flex flex-col sm:flex-row justify-between items-center gap-6">
          <div className="space-y-1 text-center sm:text-left">
            <p className="font-black text-slate-900 text-sm">Invoice Manager Gabon</p>
            <p>Outil de productivité commerciale et de recouvrement en FCFA.</p>
          </div>

          <div className="flex flex-wrap justify-center gap-4 font-semibold text-slate-600">
            <Link href="/tarifs" className="hover:text-blue-700">Tarifs</Link>
            <Link href="/login" className="hover:text-blue-700">Connexion</Link>
            <Link href="/register" className="hover:text-blue-700">Inscription</Link>
            <Link href="/cgu" className="hover:text-blue-700">CGU</Link>
            <Link href="/confidentialite" className="hover:text-blue-700">Confidentialité</Link>
            <Link href="/mentions-legales" className="hover:text-blue-700">Mentions Légales</Link>
          </div>
        </div>
      </footer>
    </div>
  );
}
