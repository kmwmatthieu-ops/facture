'use client';

import React, { useEffect } from 'react';
import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { AlertTriangle, Home, RefreshCw } from 'lucide-react';
import { captureSanitizedError } from '@/lib/monitoring/error-tracker';

export default function GlobalError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    // Journalisation anonymisée (Zero PII, Zero montant)
    captureSanitizedError(error, { digest: error.digest });
  }, [error]);

  return (
    <div className="min-h-screen flex flex-col items-center justify-center p-4 bg-slate-50 text-center">
      <div className="w-full max-w-md rounded-2xl bg-white p-6 sm:p-8 shadow-xl border border-slate-200 space-y-4">
        <div className="h-12 w-12 rounded-full bg-red-100 text-red-600 flex items-center justify-center mx-auto">
          <AlertTriangle className="h-6 w-6" />
        </div>

        <h1 className="text-lg sm:text-xl font-black text-slate-900">
          Une erreur inattendue est survenue
        </h1>

        <p className="text-xs text-slate-500 leading-relaxed">
          L'application a rencontré une interruption. Aucune donnée n'a été perdue.
        </p>

        <div className="flex flex-col sm:flex-row gap-2 pt-2">
          <Button
            onClick={() => reset()}
            className="w-full bg-blue-700 hover:bg-blue-800 text-white font-bold gap-2"
          >
            <RefreshCw className="h-4 w-4" />
            Réessayer
          </Button>

          <Link href="/" className="w-full">
            <Button variant="outline" className="w-full font-semibold gap-2">
              <Home className="h-4 w-4" />
              Accueil
            </Button>
          </Link>
        </div>
      </div>
    </div>
  );
}
