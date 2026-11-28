'use client';

import React, { useState, useTransition } from 'react';
import { useRouter } from 'next/navigation';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { formatFCFA } from '@/lib/utils/currency';
import { formatDateIso } from '@/lib/utils/date';
import { recordPaymentAction } from '@/app/(dashboard)/documents/actions';
import { Banknote, Smartphone, CheckCircle2, X } from 'lucide-react';

interface PaymentModalProps {
  documentId: string;
  documentNumber: string;
  remainingBalance: number;
  isOpen: boolean;
  onClose: () => void;
}

export function PaymentModal({
  documentId,
  documentNumber,
  remainingBalance,
  isOpen,
  onClose,
}: PaymentModalProps) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();
  const [error, setError] = useState<string | null>(null);

  const [amount, setAmount] = useState<number>(remainingBalance);
  const [paymentMethod, setPaymentMethod] = useState<'cash' | 'airtel_money' | 'moov_money' | 'bank_transfer' | 'check'>('airtel_money');
  const [reference, setReference] = useState<string>('');
  const [paymentDate, setPaymentDate] = useState<string>(formatDateIso());

  if (!isOpen) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (amount <= 0) {
      setError('Le montant doit être supérieur à 0.');
      return;
    }

    if (amount > remainingBalance) {
      setError(`Le montant (${formatFCFA(amount)}) ne peut pas dépasser le reste dû (${formatFCFA(remainingBalance)}).`);
      return;
    }

    startTransition(async () => {
      const res = await recordPaymentAction({
        document_id: documentId,
        amount: Number(amount),
        payment_method: paymentMethod,
        payment_date: paymentDate,
        reference: reference || null,
      });

      if (res.error) {
        setError(res.error);
      } else {
        router.refresh();
        onClose();
      }
    });
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm animate-fadeIn">
      <div className="w-full max-w-md rounded-2xl bg-[#FCFAF7] dark:bg-[#181D24] p-6 shadow-2xl border border-stone-200/80 dark:border-slate-800 animate-scaleUp transition-colors">
        <div className="flex items-center justify-between pb-3 border-b border-stone-200/80 dark:border-slate-800">
          <div>
            <h3 className="text-base font-black text-stone-900 dark:text-slate-100">Enregistrer un règlement</h3>
            <p className="text-xs text-stone-500 dark:text-slate-400 font-mono mt-0.5">{documentNumber}</p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-lg text-stone-400 hover:text-stone-700 dark:text-slate-400 dark:hover:text-slate-200 hover:bg-stone-100 dark:hover:bg-slate-800 transition-colors"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4 pt-4">
          {error && (
            <div className="rounded-lg bg-red-50 dark:bg-red-950/40 p-2.5 text-xs font-semibold text-red-700 dark:text-red-300 border border-red-200 dark:border-red-800/60">
              {error}
            </div>
          )}

          {/* Reste à payer de référence */}
          <div className="rounded-xl bg-stone-100/70 dark:bg-slate-900/60 border border-stone-200/80 dark:border-slate-800 p-3 flex justify-between items-center">
            <span className="text-xs text-stone-500 dark:text-slate-400 font-medium">Reste à payer actuel :</span>
            <span className="font-mono font-black text-base text-red-600 dark:text-red-400">
              {formatFCFA(remainingBalance)}
            </span>
          </div>

          {/* Montant encaissé */}
          <div>
            <div className="flex justify-between items-center mb-1">
              <label className="text-xs font-semibold text-stone-700 dark:text-slate-300">Montant encaissé (FCFA) *</label>
              <button
                type="button"
                onClick={() => setAmount(remainingBalance)}
                className="text-[11px] font-bold text-blue-700 dark:text-blue-400 hover:underline"
              >
                Régler la totalité
              </button>
            </div>
            <Input
              type="number"
              value={amount || ''}
              onChange={e => setAmount(parseInt(e.target.value, 10) || 0)}
              className="text-base font-bold font-mono"
              required
              autoFocus
            />
          </div>

          {/* Mode de règlement */}
          <div>
            <label className="block text-xs font-semibold text-stone-700 dark:text-slate-300 mb-1.5">
              Mode d'encaissement *
            </label>
            <div className="grid grid-cols-3 gap-2">
              {[
                { id: 'airtel_money', label: 'Airtel Money' },
                { id: 'moov_money', label: 'Moov Money' },
                { id: 'cash', label: 'Espèces' },
                { id: 'bank_transfer', label: 'Virement' },
                { id: 'check', label: 'Chèque' },
              ].map(m => (
                <button
                  type="button"
                  key={m.id}
                  onClick={() => setPaymentMethod(m.id as any)}
                  className={`py-2 px-1 text-center rounded-lg text-xs font-bold border transition-colors ${
                    paymentMethod === m.id
                      ? 'bg-blue-700 text-white border-blue-700 shadow-sm'
                      : 'bg-white dark:bg-slate-800 text-stone-700 dark:text-slate-300 border-stone-200/80 dark:border-slate-700 hover:bg-stone-50 dark:hover:bg-slate-700'
                  }`}
                >
                  {m.label}
                </button>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <Input
              label="Date d'encaissement"
              type="date"
              value={paymentDate}
              onChange={e => setPaymentDate(e.target.value)}
              required
            />
            <Input
              label="Réf. transaction (optionnel)"
              placeholder="ex. Trans ID Airtel"
              value={reference}
              onChange={e => setReference(e.target.value)}
            />
          </div>

          <Button
            type="submit"
            className="w-full bg-emerald-700 hover:bg-emerald-800 text-white font-bold h-11"
            isLoading={isPending}
          >
            <CheckCircle2 className="h-4 w-4 mr-2" />
            Confirmer l'encaissement de {formatFCFA(amount)}
          </Button>
        </form>
      </div>
    </div>
  );
}
