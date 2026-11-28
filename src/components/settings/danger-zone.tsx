'use client';

import React, { useState } from 'react';
import { 
  Download, 
  Trash2, 
  AlertTriangle, 
  RotateCcw, 
  ShieldAlert, 
  Lock, 
  CheckCircle2 
} from 'lucide-react';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { requestCompanyDeletionAction, cancelCompanyDeletionAction } from '@/app/(dashboard)/parametres/actions';

interface DangerZoneProps {
  initialStatus: 'active' | 'pending_deletion' | 'purged';
  deletionEffectiveAt?: string | null;
  userRole?: string;
}

export function DangerZone({ initialStatus, deletionEffectiveAt, userRole = 'owner' }: DangerZoneProps) {
  const [status, setStatus] = useState(initialStatus);
  const [effectiveDate, setEffectiveDate] = useState(deletionEffectiveAt);
  const [password, setPassword] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);

  const isOwner = userRole === 'owner';

  const handleRequestDeletion = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!password) {
      setError('Veuillez saisir votre mot de passe pour confirmer la demande.');
      return;
    }

    if (!confirm('Êtes-vous certain de vouloir demander la suppression de votre entreprise ? Vous aurez un délai de 30 jours pour annuler.')) {
      return;
    }

    setIsSubmitting(true);
    setError(null);

    const res = await requestCompanyDeletionAction(password, userRole);
    if (res.success && res.effectiveDate) {
      setStatus('pending_deletion');
      setEffectiveDate(res.effectiveDate);
      setSuccessMessage('La suppression de votre entreprise a été programmée. Elle sera effective dans 30 jours.');
      setPassword('');
    } else {
      setError(res.error || 'Erreur lors de la demande de suppression.');
    }
    setIsSubmitting(false);
  };

  const handleCancelDeletion = async () => {
    setIsSubmitting(true);
    setError(null);

    const res = await cancelCompanyDeletionAction(userRole);
    if (res.success) {
      setStatus('active');
      setEffectiveDate(null);
      setSuccessMessage(res.message || 'La demande de suppression a été annulée.');
    } else {
      setError(res.error || "Erreur lors de l'annulation.");
    }
    setIsSubmitting(false);
  };

  return (
    <div className="space-y-6 pt-6 border-t border-stone-200/80 dark:border-slate-800">
      {/* 1. EXPORT COMPLET DES DONNÉES */}
      <Card className="p-6 space-y-4">
        <div className="flex items-center gap-2">
          <Download className="h-5 w-5 text-blue-700 dark:text-blue-400" />
          <div>
            <h3 className="text-sm font-bold text-stone-900 dark:text-slate-100">
              Exportation intégrale des données d'entreprise
            </h3>
            <p className="text-xs text-stone-500 dark:text-slate-400">
              Téléchargez une archive complète de vos clients, documents, articles et règlements.
            </p>
          </div>
        </div>

        <div className="rounded-xl border border-blue-200 bg-blue-50/70 dark:border-blue-900/50 dark:bg-blue-950/20 p-3.5 text-xs text-blue-950 dark:text-blue-200 space-y-1">
          <p className="font-bold">Portabilité & Archivage légal :</p>
          <p>
            Vous êtes propriétaire de vos données. Nous vous recommandons d'exporter régulièrement cette archive pour satisfaire à vos obligations d'archivage comptable local.
          </p>
        </div>

        <div>
          <a href="/api/exports/archive" download>
            <Button type="button" variant="outline" size="sm" className="gap-2 text-xs border-stone-300 font-semibold">
              <Download className="h-4 w-4 text-blue-700 dark:text-blue-400" />
              Télécharger l'archive complète (.json)
            </Button>
          </a>
        </div>
      </Card>

      {/* 2. ZONE DE DANGER : SUPPRESSION DE L'ENTREPRISE */}
      <Card className="border-red-200 dark:border-red-900/50 bg-red-50/20 dark:bg-red-950/20 p-6 space-y-6">
        <div className="flex items-center gap-2 border-b border-red-100 dark:border-red-900/30 pb-3">
          <Trash2 className="h-5 w-5 text-red-600 dark:text-red-400" />
          <div>
            <h3 className="text-sm font-bold text-red-950 dark:text-red-200">
              Zone critique — Suppression de l'entreprise
            </h3>
            <p className="text-[11px] text-red-700 dark:text-red-300">
              Procédure réservée au propriétaire avec préavis de rétractation de 30 jours.
            </p>
          </div>
        </div>

        {error && (
          <div className="p-3 rounded-lg text-xs bg-red-100 dark:bg-red-950/60 text-red-800 dark:text-red-300 border border-red-200 dark:border-red-800 flex items-center gap-2">
            <AlertTriangle className="h-4 w-4 shrink-0 text-red-600 dark:text-red-400" />
            <span>{error}</span>
          </div>
        )}

        {successMessage && (
          <div className="p-3 rounded-lg text-xs bg-emerald-100 dark:bg-emerald-950/60 text-emerald-900 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-800 flex items-center gap-2">
            <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-600 dark:text-emerald-400" />
            <span>{successMessage}</span>
          </div>
        )}

        {/* Avertissement de conservation 10 ans */}
        <div className="rounded-xl border border-amber-300 dark:border-amber-900/50 bg-amber-50 dark:bg-amber-950/20 p-4 text-xs text-amber-950 dark:text-amber-200 space-y-1.5">
          <div className="flex items-center gap-2 font-bold uppercase tracking-wider text-amber-900 dark:text-amber-300">
            <ShieldAlert className="h-4 w-4 text-amber-700 dark:text-amber-400" />
            Rappel légal : Conservation des pièces comptables (10 ans)
          </div>
          <p>
            Selon le droit commercial OHADA (article 39 de l'Acte Uniforme portant sur le Droit Commercial Général) et le Code Général des Impôts gabonais, vous devez obligatoirement conserver vos pièces justificatives de vente pendant <strong>10 ans</strong>.
          </p>
          <p className="font-semibold text-amber-900 dark:text-amber-300">
            Assurez-vous d'avoir téléchargé l'archive complète ci-dessus avant d'engager la suppression définitive.
          </p>
        </div>

        {status === 'pending_deletion' ? (
          /* BANDEAU SUPPRESSION EN ATTENTE */
          <div className="rounded-2xl border-2 border-red-500 bg-red-100/70 dark:bg-red-950/40 p-6 text-center space-y-4">
            <div className="h-12 w-12 rounded-full bg-red-200 dark:bg-red-900/60 text-red-700 dark:text-red-300 flex items-center justify-center mx-auto">
              <AlertTriangle className="h-6 w-6" />
            </div>
            <div>
              <h4 className="text-base font-black text-red-950 dark:text-red-200">
                Suppression de l'entreprise programmée
              </h4>
              <p className="text-xs text-red-800 dark:text-red-300 mt-1 max-w-md mx-auto">
                La purge définitive de toutes les données aura lieu le <strong>{effectiveDate ? new Date(effectiveDate).toLocaleDateString('fr-FR') : 'dans 30 jours'}</strong>.
              </p>
            </div>

            <Button
              type="button"
              onClick={handleCancelDeletion}
              disabled={isSubmitting || !isOwner}
              className="bg-stone-900 dark:bg-slate-700 hover:bg-stone-800 text-white font-bold gap-2 text-xs"
            >
              <RotateCcw className="h-4 w-4" />
              {isSubmitting ? 'Annulation en cours...' : 'Annuler la demande de suppression (1-clic)'}
            </Button>
          </div>
        ) : (
          /* FORMULAIRE DE DEMANDE DE SUPPRESSION */
          <form onSubmit={handleRequestDeletion} className="space-y-4">
            <p className="text-xs text-stone-600 dark:text-slate-400">
              Pour engager la suppression, veuillez saisir votre mot de passe administrateur. Votre compte entrera dans une phase d'attente de 30 jours pendant laquelle vous pourrez annuler la demande à tout moment.
            </p>

            <div className="max-w-md">
              <label className="block text-xs font-semibold text-stone-700 dark:text-slate-300 mb-1">
                Mot de passe administrateur *
              </label>
              <input
                type="password"
                required
                disabled={!isOwner}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Votre mot de passe actuel"
                className="w-full text-xs rounded-lg border border-stone-300 dark:border-slate-700 p-2.5 bg-white dark:bg-[#12151B] text-stone-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-red-600"
              />
              {!isOwner && (
                <p className="text-[11px] text-red-600 dark:text-red-400 mt-1">
                  Seul le compte Propriétaire peut demander la suppression de l'entreprise.
                </p>
              )}
            </div>

            <Button
              type="submit"
              disabled={isSubmitting || !password || !isOwner}
              className="bg-red-700 hover:bg-red-800 text-white font-bold text-xs gap-1.5"
            >
              <Trash2 className="h-4 w-4" />
              {isSubmitting ? 'Traitement...' : 'Programmer la suppression de l\'entreprise (30 jours)'}
            </Button>
          </form>
        )}
      </Card>
    </div>
  );
}
