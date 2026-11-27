'use client';

import React, { useState, useTransition } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardHeader, CardTitle } from '@/components/ui/card';
import { loginAction } from '@/app/(auth)/actions';

export default function LoginPage() {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setError(null);
    const formData = new FormData(e.currentTarget);

    startTransition(async () => {
      const res = await loginAction(formData);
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
        <CardTitle className="text-center">Connexion à votre espace</CardTitle>
      </CardHeader>

      <form onSubmit={handleSubmit} className="space-y-4">
        {error && (
          <div className="rounded-lg bg-red-50 p-3 text-xs font-semibold text-red-700 border border-red-200">
            {error}
          </div>
        )}

        <Input
          label="Adresse email"
          type="email"
          name="email"
          placeholder="ex. contact@monentreprise.ga"
          required
        />

        <Input
          label="Mot de passe"
          type="password"
          name="password"
          placeholder="••••••••"
          required
        />

        <Button type="submit" className="w-full" isLoading={isPending}>
          Se connecter
        </Button>

        <div className="text-center pt-2 space-y-3">
          <Link href="/register" className="text-xs font-medium text-blue-700 hover:underline block">
            Pas encore de compte ? Inscrire votre entreprise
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
