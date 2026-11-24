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
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm animate-fadeIn">
      <div className="w-full max-w-md rounded-2xl bg-white p-6 shadow-2xl border border-slate-200 animate-scaleUp">
        <div className="flex items-center justify-between pb-3 border-b border-slate-100">
          <div>
            <h3 className="text-base font-black text-slate-900">Enregistrer un règlement</h3>
            <p className="text-xs text-slate-500 font-mono mt-0.5">{documentNumber}</p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-100 transition-colors"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4 pt-4">
          {error && (
            <div className="rounded-lg bg-red-50 p-2.5 text-xs font-semibold text-red-700 border border-red-200">
              {error}
            </div>
          )}

          {/* Reste à payer de référence */}
          <div className="rounded-xl bg-slate-50 border border-slate-200 p-3 flex justify-between items-center">
            <span className="text-xs text-slate-500 font-medium">Reste à payer actuel :</span>
            <span className="font-mono font-black text-base text-red-600">
              {formatFCFA(remainingBalance)}
            </span>
          </div>

          {/* Montant encaissé */}
          <div>
            <div className="flex justify-between items-center mb-1">
              <label className="text-xs font-semibold text-slate-700">Montant encaissé (FCFA) *</label>
              <button
                type="button"
                onClick={() => setAmount(remainingBalance)}
                className="text-[11px] font-bold text-blue-700 hover:underline"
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
            <label className="block text-xs font-semibold text-slate-700 mb-1.5">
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
                      : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-50'
                  }`}
                >
                  {m.label}
                </button>
              ))}
            </div>
          </div>

          {/* Référence et Date */}
          <div className="grid grid-cols-2 gap-3">
            <Input
              label="Réf. transaction / Chèque"
              placeholder="ex. TRX-987654"
              value={reference}
              onChange={e => setReference(e.target.value)}
            />
            <Input
              label="Date d'encaissement"
              type="date"
              value={paymentDate}
              onChange={e => setPaymentDate(e.target.value)}
              required
            />
          </div>

          <div className="flex gap-2 pt-2">
            <Button
              type="button"
              variant="outline"
              onClick={onClose}
              className="w-1/3"
            >
              Annuler
            </Button>
            <Button
              type="submit"
              className="w-2/3 bg-emerald-700 hover:bg-emerald-800 text-white font-bold"
              isLoading={isPending}
            >
              <CheckCircle2 className="h-4 w-4 mr-1.5" />
              Valider l'encaissement
            </Button>
          </div>
        </form>
      </div>
    </div>
  );
}
