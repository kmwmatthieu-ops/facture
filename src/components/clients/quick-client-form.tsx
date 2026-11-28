'use client';

import React, { useState, useTransition } from 'react';
import { useRouter } from 'next/navigation';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { checkDuplicateClient, createClientAction } from '@/app/(dashboard)/clients/actions';
import { AlertTriangle, CheckCircle2 } from 'lucide-react';

interface QuickClientFormProps {
  onSuccess?: (client: any) => void;
  standalone?: boolean;
}

export function QuickClientForm({ onSuccess, standalone = false }: QuickClientFormProps) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();
  const [error, setError] = useState<string | null>(null);
  const [duplicateWarning, setDuplicateWarning] = useState<string | null>(null);
  const [showOptionalFields, setShowOptionalFields] = useState(false);

  const handlePhoneBlur = async (e: React.FocusEvent<HTMLInputElement>) => {
    const phone = e.target.value;
    const nameInput = (e.target.form?.elements.namedItem('name') as HTMLInputElement)?.value;
    if (phone.length >= 8) {
      const res = await checkDuplicateClient(phone, nameInput || '');
      if (res.duplicate && res.client) {
        setDuplicateWarning(
          `Attention doublon possible : "${res.client.name}" (${res.client.phone}) existe déjà.`
        );
      } else {
        setDuplicateWarning(null);
      }
    }
  };

  const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setError(null);
    const formData = new FormData(e.currentTarget);

    startTransition(async () => {
      const res = await createClientAction(formData);
      if (res.error) {
        setError(res.error);
      } else {
        if (onSuccess) {
          onSuccess(res.client);
        } else {
          router.push('/clients');
          router.refresh();
        }
      }
    });
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-3.5">
      {error && (
        <div className="rounded-lg bg-red-50 dark:bg-red-950/40 p-2.5 text-xs font-semibold text-red-700 dark:text-red-300 border border-red-200 dark:border-red-800/60">
          {error}
        </div>
      )}

      {duplicateWarning && (
        <div className="rounded-lg bg-amber-50 dark:bg-amber-950/40 p-2.5 text-xs font-medium text-amber-900 dark:text-amber-200 border border-amber-300 dark:border-amber-800/60 flex items-start gap-2">
          <AlertTriangle className="h-4 w-4 text-amber-600 dark:text-amber-400 shrink-0 mt-0.5" />
          <span>{duplicateWarning}</span>
        </div>
      )}

      {/* RÈGLE D'OR : Nom + Téléphone suffisent pour créer en < 10 secondes */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        <Input
          label="Nom du client / Société *"
          name="name"
          placeholder="ex. Établissements Mba"
          required
          autoFocus
        />

        <Input
          label="Téléphone (WhatsApp) *"
          name="phone"
          placeholder="ex. +241 77 12 34 56"
          onBlur={handlePhoneBlur}
          required
        />
      </div>

      {!showOptionalFields ? (
        <button
          type="button"
          onClick={() => setShowOptionalFields(true)}
          className="text-xs font-semibold text-blue-700 dark:text-blue-400 hover:text-blue-800 underline block"
        >
          + Ajouter adresse, email ou NIF/RCCM (facultatif)
        </button>
      ) : (
        <div className="space-y-3 pt-2 border-t border-stone-200/80 dark:border-slate-800 animate-fadeIn">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <Input
              label="Email"
              type="email"
              name="email"
              placeholder="ex. contact@client.ga"
            />
            <Input
              label="Quartier / Ville"
              name="address"
              placeholder="ex. Louis, Libreville"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <Input
              label="NIF ou RCCM"
              name="nif_rccm"
              placeholder="ex. NIF 123456B"
            />
            <Input
              label="Notes internes"
              name="notes"
              placeholder="ex. Commande souvent à crédit"
            />
          </div>
        </div>
      )}

      <div className="flex gap-2 pt-2">
        <Button
          type="submit"
          className="w-full bg-blue-700 hover:bg-blue-800 text-white font-bold h-11"
          isLoading={isPending}
        >
          <CheckCircle2 className="h-4 w-4 mr-2" />
          Enregistrer le client
        </Button>
      </div>
    </form>
  );
}
