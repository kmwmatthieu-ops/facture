import React from 'react';
import Link from 'next/link';
import { ArrowLeft } from 'lucide-react';
import { Button } from '@/components/ui/button';

export const metadata = {
  title: 'Mentions Légales | Invoice Manager',
  description: 'Mentions légales et informations sur l’éditeur d’Invoice Manager.',
};

export default function MentionsLegalesPage() {
  return (
    <div className="min-h-screen bg-slate-50 py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-3xl mx-auto space-y-8 bg-white p-6 sm:p-10 rounded-2xl border border-slate-200 shadow-sm text-slate-800 text-sm leading-relaxed">
        <div className="flex items-center justify-between border-b border-slate-200 pb-4">
          <div>
            <h1 className="text-xl sm:text-2xl font-black text-slate-900 tracking-tight">
              Mentions Légales
            </h1>
            <p className="text-xs text-slate-500 mt-1">Conformément aux dispositions légales en vigueur</p>
          </div>
          <Link href="/">
            <Button variant="outline" size="sm" className="text-xs gap-1.5">
              <ArrowLeft className="h-4 w-4" /> Retour
            </Button>
          </Link>
        </div>

        {/* ÉDITEUR */}
        <section className="space-y-2">
          <h2 className="text-base font-bold text-slate-900">1. Éditeur de la Plateforme</h2>
          <div className="rounded-xl border border-slate-200 bg-slate-50 p-4 space-y-1 text-xs text-slate-700">
            <p><strong>Raison sociale :</strong> [NOM DE L'ENTREPRISE ÉDITRICE]</p>
            <p><strong>Forme juridique :</strong> [FORME JURIDIQUE] au capital de [CAPITAL SOCIAL] FCFA</p>
            <p><strong>Siège social :</strong> [ADRESSE DU SIÈGE SOCIAL], [VILLE], Gabon</p>
            <p><strong>Immatriculation RCCM :</strong> [RCCM]</p>
            <p><strong>Identifiant Fiscal (NIF) :</strong> [NIF]</p>
            <p><strong>Directeur de la publication :</strong> [DIRECTEUR DE LA PUBLICATION]</p>
            <p><strong>E-mail de contact :</strong> [E-MAIL DE CONTACT]</p>
            <p><strong>Téléphone :</strong> [TÉLÉPHONE DE CONTACT]</p>
          </div>
        </section>

        {/* HÉBERGEUR */}
        <section className="space-y-2">
          <h2 className="text-base font-bold text-slate-900">2. Hébergement de l'Infrastructure</h2>
          <div className="rounded-xl border border-slate-200 bg-slate-50 p-4 space-y-1 text-xs text-slate-700">
            <p><strong>Hébergement Frontend & Fonctions applicatives :</strong></p>
            <p>[NOM DE L'HÉBERGEUR FRONTEND — ex. Vercel Inc., 440 N Barranca Ave #4133 Covina, CA 91723, États-Unis]</p>
            <p className="pt-2"><strong>Hébergement Base de Données & Authentification :</strong></p>
            <p>[NOM DE L'HÉBERGEUR BDD — ex. Supabase Inc., 970 Toa Payoh North #07-04, Singapour / Infrastructure AWS Francfort]</p>
          </div>
        </section>

        {/* CADRE FISCAL OPTION A */}
        <section className="space-y-2">
          <h2 className="text-base font-bold text-slate-900">3. Nature des Documents Émis</h2>
          <p>
            La solution logicielle <strong>Invoice Manager</strong> est un outil de productivité commerciale, de gestion des crédits clients et de préparation comptable.
          </p>
          <p>
            Les documents émis via la plateforme constituent des <strong>documents de gestion commerciale interne</strong> et ne sauraient être assimilés à des factures électroniques normalisées délivrées par un système de facturation certifié ou homologué par la Direction Générale des Impôts (DGI) du Gabon.
          </p>
        </section>

        {/* PROPRIÉTÉ INTELLECTUELLE */}
        <section className="space-y-2">
          <h2 className="text-base font-bold text-slate-900">4. Propriété Intellectuelle</h2>
          <p>
            L’ensemble des éléments graphiques, codes sources, logos, icônes et interfaces de la plateforme Invoice Manager sont la propriété exclusive de [NOM DE L'ENTREPRISE ÉDITRICE]. Toute reproduction, représentation ou diffusion, totale ou partielle, sans autorisation écrite préalable est strictement interdite.
          </p>
        </section>

        <div className="pt-6 border-t border-slate-200 flex flex-wrap justify-between items-center text-xs text-slate-500 gap-4">
          <div className="flex gap-4">
            <Link href="/cgu" className="text-blue-700 hover:underline">Conditions Générales d’Utilisation</Link>
            <Link href="/confidentialite" className="text-blue-700 hover:underline">Politique de Confidentialité</Link>
          </div>
          <p>© 2026 [NOM DE L'ENTREPRISE ÉDITRICE].</p>
        </div>
      </div>
    </div>
  );
}
