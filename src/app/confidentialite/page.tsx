import React from 'react';
import Link from 'next/link';
import { ShieldCheck, ArrowLeft } from 'lucide-react';
import { Button } from '@/components/ui/button';

export const metadata = {
  title: 'Politique de Confidentialité | Invoice Manager',
  description: 'Politique de protection des données et de confidentialité d’Invoice Manager.',
};

export default function ConfidentialitePage() {
  return (
    <div className="min-h-screen bg-slate-50 py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-3xl mx-auto space-y-8 bg-white p-6 sm:p-10 rounded-2xl border border-slate-200 shadow-sm text-slate-800 text-sm leading-relaxed">
        <div className="flex items-center justify-between border-b border-slate-200 pb-4">
          <div>
            <h1 className="text-xl sm:text-2xl font-black text-slate-900 tracking-tight">
              Politique de Confidentialité & Protection des Données
            </h1>
            <p className="text-xs text-slate-500 mt-1">Dernière mise à jour : 24 novembre 2026</p>
          </div>
          <Link href="/">
            <Button variant="outline" size="sm" className="text-xs gap-1.5">
              <ArrowLeft className="h-4 w-4" /> Retour
            </Button>
          </Link>
        </div>

        <section className="space-y-2">
          <h2 className="text-base font-bold text-slate-900">1. Engagement de Confidentialité</h2>
          <p>
            [NOM DE L'ENTREPRISE ÉDITRICE] s’engage fermement à respecter la vie privée et la confidentialité des données de ses utilisateurs professionnels ainsi que celles de leurs propres clients.
          </p>
          <p>
            <strong>Règle d’or :</strong> Vos données commerciales et financières vous appartiennent intégralement. Elles ne sont ni vendues, ni louées, ni exploitées à des fins publicitaires.
          </p>
        </section>

        <section className="space-y-2">
          <h2 className="text-base font-bold text-slate-900">2. Données Traitées</h2>
          <p>Dans le cadre de l’utilisation d’Invoice Manager, nous traitons :</p>
          <ul className="list-disc pl-5 space-y-1 text-slate-700">
            <li><strong>Données de compte :</strong> nom complet, adresse e-mail professionnelle, numéro de téléphone, mot de passe chiffré.</li>
            <li><strong>Données d'entreprise :</strong> raison sociale, adresse, ville, NIF, RCCM, logo, coordonnées bancaires et numéros Mobile Money (Airtel Money, Moov Money).</li>
            <li><strong>Données commerciales :</strong> fiches clients (nom, contact, adresse), catalogue de produits/services, pièces de gestion et historiques de règlements.</li>
          </ul>
        </section>

        <section className="space-y-2">
          <h2 className="text-base font-bold text-slate-900">3. Étanchéité et Sécurité Technique</h2>
          <p>
            L’architecture repose sur un cloisonnement cryptographique et logique strict :
          </p>
          <ul className="list-disc pl-5 space-y-1 text-slate-700">
            <li><strong>Isolation multi-entreprises (Row Level Security) :</strong> Chaque requête en base de données est impérativement filtrée par l'identifiant unique de votre entreprise. Aucune donnée ne peut traverser les frontières d'une entreprise tierce.</li>
            <li><strong>Contrôle des rôles côté serveur :</strong> Les accès sont régis par les rôles (Gérant, Comptable, Commercial) avec blocage serveur systématique des données sensibles (les commerciaux n’ont aucun accès aux marges ni aux prix d'achat).</li>
            <li><strong>Chiffrement en transit et au repos :</strong> Toutes les communications sont chiffrées selon les protocoles sécurisés TLS / HTTPS.</li>
          </ul>
        </section>

        <section className="space-y-2">
          <h2 className="text-base font-bold text-slate-900">4. Surveillance des Erreurs et Données Anonymisées</h2>
          <p>
            Pour garantir la haute disponibilité et la stabilité du service, un outil de diagnostic technique automatisé (monitoring d'erreurs) est déployé.
          </p>
          <p>
            <strong>Garantie absolue d'anonymisation :</strong> Tout rapport d'erreur technique est filtré avant envoi. Les données à caractère personnel (noms, adresses e-mail, numéros de téléphone) et les montants financiers (chiffres d'affaires, prix, soldes) sont systématiquement supprimés et expurgés avant transmission.
          </p>
        </section>

        <section className="space-y-2">
          <h2 className="text-base font-bold text-slate-900">5. Conservation et Suppression (Droit à l'Oubli)</h2>
          <p>
            Vos données sont conservées pendant toute la durée active de votre abonnement. En cas de demande de suppression par le propriétaire, un préavis de sécurité de 30 jours est observé (durant lequel l'annulation est possible). Après ce délai, l’ensemble des données rattachées à l'entreprise est définitivement et irréversiblement purgé des bases de production.
          </p>
        </section>

        <section className="space-y-2">
          <h2 className="text-base font-bold text-slate-900">6. Contact Délégué à la Protection des Données</h2>
          <p>
            Pour toute demande d’accès, de rectification ou d’exercice de vos droits, contactez notre équipe : <strong>[E-MAIL DU DÉLÉGUÉ / CONTACT]</strong> — [ADRESSE DU SIÈGE SOCIAL].
          </p>
        </section>

        <div className="pt-6 border-t border-slate-200 flex flex-wrap justify-between items-center text-xs text-slate-500 gap-4">
          <div className="flex gap-4">
            <Link href="/cgu" className="text-blue-700 hover:underline">Conditions Générales d’Utilisation</Link>
            <Link href="/mentions-legales" className="text-blue-700 hover:underline">Mentions Légales</Link>
          </div>
          <p>© 2026 [NOM DE L'ENTREPRISE ÉDITRICE].</p>
        </div>
      </div>
    </div>
  );
}
