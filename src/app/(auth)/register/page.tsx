'use client';

import React, { useState, useTransition } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardHeader, CardTitle } from '@/components/ui/card';
import { registerAction } from '@/app/(auth)/actions';

export default function RegisterPage() {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setError(null);
    const formData = new FormData(e.currentTarget);

    startTransition(async () => {
      const res = await registerAction(formData);
      if (res?.error) {
        setError(res.error);
      } else {
        router.push('/');
        router.refresh();
      }
    });
  };

  return (
    <Card className="shadow-lg border-slate-200">
      <CardHeader>
        <CardTitle className="text-center">Inscrire votre entreprise</CardTitle>
      </CardHeader>

      <form onSubmit={handleSubmit} className="space-y-3.5">
        {error && (
          <div className="rounded-lg bg-red-50 p-3 text-xs font-semibold text-red-700 border border-red-200">
            {error}
          </div>
        )}

        <Input
          label="Nom de l'entreprise"
          name="companyName"
          placeholder="ex. Épicerie Moderne SARL"
          required
        />

        <Input
          label="Votre nom complet"
          name="fullName"
          placeholder="ex. Marcel Mba"
          required
        />

        <Input
          label="Téléphone professionnel"
          name="phone"
          placeholder="ex. +241 77 12 34 56"
          required
        />

        <Input
          label="Email de connexion"
          type="email"
          name="email"
          placeholder="ex. gerant@entreprise.ga"
          required
        />

        <Input
          label="Mot de passe"
          type="password"
          name="password"
          placeholder="Au moins 6 caractères"
          required
        />

        {/* Case à cocher obligatoire CGU / Confidentialité */}
        <div className="flex items-start gap-2.5 pt-1 text-xs text-slate-600">
          <input
            type="checkbox"
            id="acceptTerms"
            name="acceptTerms"
            required
            className="mt-0.5 h-4 w-4 rounded border-slate-300 text-blue-700 focus:ring-blue-600 cursor-pointer"
          />
          <label htmlFor="acceptTerms" className="leading-tight cursor-pointer">
            J'accepte sans réserve les{' '}
            <Link href="/cgu" target="_blank" className="font-semibold text-blue-700 hover:underline">
              Conditions Générales d'Utilisation
            </Link>{' '}
            et la{' '}
            <Link href="/confidentialite" target="_blank" className="font-semibold text-blue-700 hover:underline">
              Politique de Confidentialité
            </Link>.
          </label>
        </div>

        <Button type="submit" className="w-full mt-2" isLoading={isPending}>
          Créer mon compte (Gérant)
        </Button>

        <div className="text-center pt-2 space-y-3">
          <Link href="/login" className="text-xs font-medium text-blue-700 hover:underline block">
            Déjà inscrit ? Se connecter
          </Link>
          
          <div className="flex justify-center gap-3 text-[11px] text-slate-400 pt-2 border-t border-slate-100">
            <Link href="/cgu" className="hover:text-slate-600">CGU</Link>
            <span>•</span>
            <Link href="/confidentialite" className="hover:text-slate-600">Confidentialité</Link>
            <span>•</span>
            <Link href="/mentions-legales" className="hover:text-slate-600">Mentions Légales</Link>
          </div>
        </div>
      </form>
    </Card>
  );
}
