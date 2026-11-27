import React from 'react';
import Link from 'next/link';
import { ShieldAlert, ArrowLeft } from 'lucide-react';
import { Button } from '@/components/ui/button';

export const metadata = {
  title: 'Conditions Générales d’Utilisation (CGU) | Invoice Manager',
  description: 'Conditions générales d’utilisation du service Invoice Manager au Gabon.',
};

export default function CGUPage() {
  return (
    <div className="min-h-screen bg-slate-50 py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-3xl mx-auto space-y-8 bg-white p-6 sm:p-10 rounded-2xl border border-slate-200 shadow-sm text-slate-800 text-sm leading-relaxed">
        <div className="flex items-center justify-between border-b border-slate-200 pb-4">
          <div>
            <h1 className="text-xl sm:text-2xl font-black text-slate-900 tracking-tight">
              Conditions Générales d’Utilisation (CGU)
            </h1>
            <p className="text-xs text-slate-500 mt-1">Dernière mise à jour : 24 novembre 2026</p>
          </div>
          <Link href="/">
            <Button variant="outline" size="sm" className="text-xs gap-1.5">
              <ArrowLeft className="h-4 w-4" /> Retour
            </Button>
          </Link>
        </div>

        {/* ALERTE RÉGLEMENTAIRE OPTION A */}
        <div className="rounded-xl border border-amber-300 bg-amber-50 p-4 text-xs text-amber-950 space-y-1.5">
          <div className="flex items-center gap-2 font-bold uppercase tracking-wider text-amber-900">
            <ShieldAlert className="h-4 w-4 text-amber-700" />
            Article 1 — Nature des documents émis (Mention obligatoire)
          </div>
          <p className="font-semibold">
            Les documents générés par la plateforme (devis, documents de vente, reçus, bons de livraison et états de créances) sont des <strong>« documents de gestion commerciale interne »</strong>.
          </p>
          <p>
            Ils ne constituent en aucun cas des factures électroniques normalisées au sens des dispositions de la Direction Générale des Impôts (DGI) du Gabon. Tant qu’aucun connecteur technique homologué par l’administration fiscale n'est actif sur la plateforme, l’utilisateur ne doit jamais présenter ces pièces comme des factures certifiées ou homologuées.
          </p>
        </div>

        {/* ARTICLE 2 */}
        <section className="space-y-2">
          <h2 className="text-base font-bold text-slate-900">Article 2 — Objet du Service</h2>
          <p>
            Le service <strong>Invoice Manager</strong>, édité par [NOM DE L'ENTREPRISE ÉDITRICE], est un outil logiciel en ligne destiné aux entreprises et professionnels pour faciliter :
          </p>
          <ul className="list-disc pl-5 space-y-1 text-slate-700">
            <li>L’enregistrement rapide des ventes au comptant et à crédit ;</li>
            <li>Le suivi rigoureux des soldes clients et des échéances de paiement ;</li>
            <li>La préparation des relances commerciales via messagerie (WhatsApp, SMS, e-mail) ;</li>
            <li>L’export de journaux de ventes et récapitulatifs pour la comptabilité.</li>
          </ul>
        </section>

        {/* ARTICLE 3 */}
        <section className="space-y-2">
          <h2 className="text-base font-bold text-slate-900">Article 3 — Accès et Responsabilité des Comptes</h2>
          <p>
            L’accès au service s'effectue via des identifiants confidentiels. Chaque utilisateur autorisé (propriétaire, comptable, commercial) est responsable du maintien de la confidentialité de son mot de passe et de toute activité réalisée sous son profil.
          </p>
          <p>
            Le propriétaire du compte d’entreprise est seul responsable de l'exactitude des informations fiscales saisies (NIF, RCCM, taux de TVA applicable, coordonnées de règlement bancaire et Mobile Money).
          </p>
        </section>

        {/* ARTICLE 4 */}
        <section className="space-y-2">
          <h2 className="text-base font-bold text-slate-900">Article 4 — Propriété des Données et Récupération</h2>
          <p>
            L’utilisateur conserve l’entière et exclusive propriété de l'ensemble des données saisies sur la plateforme (fichiers clients, catalogue, pièces de gestion, historiques d'encaissement).
          </p>
          <p>
            L’utilisateur dispose à tout moment du droit et de la possibilité technique d’exporter l'intégralité de ses données aux formats standards (CSV, Excel, JSON).
          </p>
        </section>

        {/* ARTICLE 5 */}
        <section className="space-y-2">
          <h2 className="text-base font-bold text-slate-900">Article 5 — Obligation Légale de Conservation Comptable</h2>
          <p className="font-semibold text-slate-900">
            Avertissement légal impératif :
          </p>
          <p>
            Conformément aux règles du droit commercial OHADA (article 39 de l'Acte Uniforme portant sur le Droit Commercial Général) et aux dispositions du Code Général des Impôts du Gabon, les livres et pièces justificatives comptables doivent être conservés pendant une durée minimale de <strong>10 ans</strong>.
          </p>
          <p>
            L’utilisation de la plateforme ne dispense en aucun cas l’utilisateur d’assurer l’archivage légal de ses pièces de vente. En cas de clôture ou de demande de suppression de compte, l’utilisateur est tenu d’effectuer un export complet d’archive de ses opérations avant la purge définitive des serveurs.
          </p>
        </section>

        {/* ARTICLE 6 */}
        <section className="space-y-2">
          <h2 className="text-base font-bold text-slate-900">Article 6 — Résiliation et Suppression de Compte</h2>
          <p>
            Le propriétaire peut demander à tout moment la suppression de son entreprise depuis les paramètres de son compte. Pour prévenir toute perte accidentelle, un délai de rétractation de <strong>30 jours</strong> est automatiquement appliqué. Pendant cette période, l’annulation de la suppression est possible en un clic. À l’issue des 30 jours, les données sont définitivement purgées.
          </p>
        </section>

        {/* ARTICLE 7 */}
        <section className="space-y-2">
          <h2 className="text-base font-bold text-slate-900">Article 7 — Contact et Réclamations</h2>
          <p>
            Pour toute question relative aux présentes CGU, vous pouvez joindre l’éditeur du service par e-mail à : <strong>[E-MAIL DE CONTACT]</strong> ou par téléphone au <strong>[TÉLÉPHONE DE CONTACT]</strong>.
          </p>
        </section>

        <div className="pt-6 border-t border-slate-200 flex flex-wrap justify-between items-center text-xs text-slate-500 gap-4">
          <div className="flex gap-4">
            <Link href="/confidentialite" className="text-blue-700 hover:underline">Politique de Confidentialité</Link>
            <Link href="/mentions-legales" className="text-blue-700 hover:underline">Mentions Légales</Link>
          </div>
          <p>© 2026 [NOM DE L'ENTREPRISE ÉDITRICE]. Tous droits réservés.</p>
        </div>
      </div>
    </div>
  );
}
