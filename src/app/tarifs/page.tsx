import React from 'react';
import Link from 'next/link';
import { Check, ArrowRight } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';

export const metadata = {
  title: 'Tarifs simples & transparents en FCFA | Invoice Manager',
  description: 'Abonnements adaptés aux commerçants, revendeurs et TPE au Gabon. Dès 0 FCFA/mois.',
  openGraph: {
    title: 'Tarifs Invoice Manager Gabon — Dès 0 FCFA',
    description: 'Facturation, suivi des crédits et relances WhatsApp en moins d’une minute.',
    url: 'https://facture.ga/tarifs',
  },
};

export default function TarifsPage() {
  const plans = [
    {
      name: 'Gratuit',
      price: '0',
      period: 'pour toujours',
      description: 'Pour démarrer et tester avec 1 collaborateur.',
      features: [
        '1 utilisateur unique',
        'Vente express au comptant & crédit',
        'Recherche globale en < 5s',
        'Documents avec logo et PDF',
        'Relance WhatsApp 1-clic',
      ],
      highlighted: false,
      cta: 'Commencer gratuitement',
    },
    {
      name: 'Starter',
      price: '3 000',
      period: 'FCFA / mois',
      description: 'Idéal pour le duo gérant + 1 commercial.',
      features: [
        'Jusqu’à 2 utilisateurs',
        'Catalogue produits & services',
        'Suivi des échéances et acomptes',
        'Documents de gestion professionnels',
        'Support standard',
      ],
      highlighted: false,
      cta: 'Choisir Starter',
    },
    {
      name: 'Professionnel',
      price: '6 000',
      period: 'FCFA / mois',
      description: 'Pour les petites équipes de vente et comptable.',
      features: [
        'Jusqu’à 5 utilisateurs avec rôles distincts',
        'Commercial sans accès aux marges',
        'Vue fin de journée & exports comptables CSV',
        'Import clients & reprises de solde en 1 clic',
        'Portail client sécurisé par lien',
      ],
      highlighted: true,
      badge: 'Le plus populaire',
      cta: 'Démarrer l’essai 30 jours',
    },
    {
      name: 'Business',
      price: '12 000',
      period: 'FCFA / mois',
      description: 'Pour distributeurs, grossistes et revendeurs structurés.',
      features: [
        'Jusqu’à 15 utilisateurs',
        'Contrôle et validation comptable avancée',
        'Calcul des marges par produit et période',
        'Journal d’activité immuable complet',
        'Support technique prioritaire',
      ],
      highlighted: false,
      cta: 'Choisir Business',
    },
  ];

  return (
    <div className="min-h-screen bg-slate-50 py-16 px-4 sm:px-6 lg:px-8">
      <div className="max-w-6xl mx-auto space-y-12">
        {/* En-tête */}
        <div className="text-center space-y-3">
          <div className="inline-flex items-center gap-1.5 rounded-full bg-blue-100 px-3 py-1 text-xs font-bold text-blue-800">
            Paiement par Airtel Money, Moov Money ou virement
          </div>
          <h1 className="text-3xl sm:text-4xl font-black text-slate-900 tracking-tight">
            Des forfaits transparents, pensés pour le Gabon
          </h1>
          <p className="text-sm sm:text-base text-slate-600 max-w-2xl mx-auto">
            Pas de mauvaise surprise en devises étrangères : facturation en Francs CFA (FCFA) entiers, adaptée à la réalité de votre entreprise.
          </p>
        </div>

        {/* Grille des tarifs */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {plans.map((p) => (
            <Card
              key={p.name}
              className={`p-6 flex flex-col justify-between relative ${
                p.highlighted
                  ? 'border-2 border-blue-600 shadow-xl bg-white'
                  : 'border border-slate-200 bg-white shadow-sm'
              }`}
            >
              {p.badge && (
                <span className="absolute -top-3 left-1/2 -translate-x-1/2 bg-blue-700 text-white text-[10px] font-black uppercase tracking-wider px-3 py-0.5 rounded-full shadow-sm">
                  {p.badge}
                </span>
              )}

              <div className="space-y-4">
                <div>
                  <h3 className="text-base font-black text-slate-900">{p.name}</h3>
                  <p className="text-xs text-slate-500 mt-1 min-h-[32px]">{p.description}</p>
                </div>

                <div className="border-t border-b border-slate-100 py-4">
                  <div className="flex items-baseline gap-1">
                    <span className="text-3xl font-black text-slate-900">{p.price}</span>
                    <span className="text-xs font-semibold text-slate-500">{p.period}</span>
                  </div>
                </div>

                <ul className="space-y-2.5 text-xs text-slate-700">
                  {p.features.map((f, i) => (
                    <li key={i} className="flex items-start gap-2">
                      <Check className="h-4 w-4 text-emerald-600 shrink-0 mt-0.5" />
                      <span>{f}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="pt-6 mt-6 border-t border-slate-100">
                <Link href="/register">
                  <Button
                    className={`w-full text-xs font-bold ${
                      p.highlighted
                        ? 'bg-blue-700 hover:bg-blue-800 text-white'
                        : 'bg-slate-900 hover:bg-slate-800 text-white'
                    }`}
                  >
                    {p.cta}
                  </Button>
                </Link>
              </div>
            </Card>
          ))}
        </div>

        {/* Pied de page et liens légaux */}
        <div className="pt-12 border-t border-slate-200 text-center space-y-4 text-xs text-slate-500">
          <p className="leading-relaxed max-w-xl mx-auto">
            Les documents générés par Invoice Manager sont des documents de gestion commerciale interne et ne constituent pas des factures normalisées au sens de la Direction Générale des Impôts (DGI) du Gabon.
          </p>
          <div className="flex justify-center gap-4 text-slate-600 font-medium">
            <Link href="/" className="hover:text-blue-700">Accueil</Link>
            <span>•</span>
            <Link href="/login" className="hover:text-blue-700">Connexion</Link>
            <span>•</span>
            <Link href="/cgu" className="hover:text-blue-700">CGU</Link>
            <span>•</span>
            <Link href="/confidentialite" className="hover:text-blue-700">Confidentialité</Link>
            <span>•</span>
            <Link href="/mentions-legales" className="hover:text-blue-700">Mentions Légales</Link>
          </div>
        </div>
      </div>
    </div>
  );
}
