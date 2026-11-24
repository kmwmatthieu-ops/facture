'use client';

import React, { useState, useEffect, useTransition } from 'react';
import { useRouter } from 'next/navigation';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card } from '@/components/ui/card';
import { formatFCFA } from '@/lib/utils/currency';
import { formatDateIso } from '@/lib/utils/date';
import { createSaleAction } from '@/app/(dashboard)/documents/actions';
import { Plus, Trash2, CheckCircle2, Clock, Smartphone, Banknote, UserPlus } from 'lucide-react';
import Link from 'next/link';

interface QuickSaleFormProps {
  clients: any[];
  products: any[];
  preselectedClientId?: string;
}

export function QuickSaleForm({ clients, products, preselectedClientId }: QuickSaleFormProps) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();
  const [error, setError] = useState<string | null>(null);

  // Form State
  const [clientId, setClientId] = useState<string>(preselectedClientId || (clients[0]?.id || ''));
  const [saleType, setSaleType] = useState<'cash' | 'credit'>('cash');
  const [paymentMethod, setPaymentMethod] = useState<'cash' | 'airtel_money' | 'moov_money' | 'bank_transfer' | 'check'>('cash');
  const [dueDays, setDueDays] = useState<number>(15);
  const [initialPayment, setInitialPayment] = useState<number>(0);
  const [taxRate, setTaxRate] = useState<number>(0);
  const [notes, setNotes] = useState<string>('');
  const [officialDgiRef, setOfficialDgiRef] = useState<string>('');

  // Lignes de vente
  const [items, setItems] = useState<Array<{
    product_id: string | null;
    description: string;
    quantity: number;
    unit: string;
    unit_price: number;
  }>>([
    {
      product_id: null,
      description: '',
      quantity: 1,
      unit: 'unité',
      unit_price: 0,
    },
  ]);

  // Restauration du brouillon local en cas de coupure réseau
  useEffect(() => {
    try {
      const saved = localStorage.getItem('im_quick_sale_draft');
      if (saved) {
        const parsed = JSON.parse(saved);
        if (parsed.items && Array.isArray(parsed.items) && parsed.items.length > 0) {
          setItems(parsed.items);
        }
        if (parsed.clientId) setClientId(parsed.clientId);
        if (parsed.saleType) setSaleType(parsed.saleType);
        if (parsed.notes) setNotes(parsed.notes);
      }
    } catch {
      // ignore
    }
  }, []);

  // Sauvegarde automatique du brouillon
  useEffect(() => {
    try {
      if (items.some(it => it.description || it.unit_price > 0)) {
        localStorage.setItem(
          'im_quick_sale_draft',
          JSON.stringify({ items, clientId, saleType, notes })
        );
      }
    } catch {
      // ignore
    }
  }, [items, clientId, saleType, notes]);

  const handleClearDraft = () => {
    try {
      localStorage.removeItem('im_quick_sale_draft');
      setItems([{ product_id: null, description: '', quantity: 1, unit: 'unité', unit_price: 0 }]);
      setNotes('');
    } catch {
      // ignore
    }
  };

  // Calculs en temps réel
  const subtotal = items.reduce((acc, item) => acc + (Math.max(0, item.quantity) * Math.max(0, item.unit_price)), 0);
  const taxAmount = Math.round(subtotal * (taxRate / 100));
  const totalTTC = subtotal + taxAmount;
  const remainingBalance = saleType === 'cash' ? 0 : Math.max(0, totalTTC - initialPayment);

  // Calcul de la date d'échéance
  const getDueDate = () => {
    if (saleType === 'cash') return formatDateIso();
    const d = new Date();
    d.setDate(d.getDate() + dueDays);
    return formatDateIso(d);
  };

  const handleAddItem = () => {
    setItems(prev => [
      ...prev,
      {
        product_id: null,
        description: '',
        quantity: 1,
        unit: 'unité',
        unit_price: 0,
      },
    ]);
  };

  const handleRemoveItem = (index: number) => {
    if (items.length <= 1) return;
    setItems(prev => prev.filter((_, i) => i !== index));
  };

  const handleSelectProduct = (index: number, productId: string) => {
    const prod = products.find(p => p.id === productId);
    if (!prod) return;
    setItems(prev => {
      const copy = [...prev];
      copy[index] = {
        product_id: prod.id,
        description: prod.name,
        quantity: copy[index]?.quantity || 1,
        unit: prod.unit || 'unité',
        unit_price: prod.unit_price || 0,
      };
      return copy;
    });
  };

  const handleUpdateItem = (index: number, field: string, value: any) => {
    setItems(prev => {
      const copy = [...prev];
      copy[index] = { ...copy[index], [field]: value } as any;
      return copy;
    });
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (!clientId) {
      setError('Veuillez sélectionner un client.');
      return;
    }

    if (items.some(it => !it.description.trim() || it.unit_price <= 0)) {
      setError('Veuillez renseigner une désignation et un prix unitaire pour chaque ligne.');
      return;
    }

    const payload = {
      client_id: clientId,
      sale_type: saleType,
      issue_date: formatDateIso(),
      due_date: getDueDate(),
      tax_rate: taxRate,
      items: items.map(it => ({
        product_id: it.product_id,
        description: it.description,
        quantity: Number(it.quantity),
        unit: it.unit,
        unit_price: Number(it.unit_price),
        total_price: Math.round(Number(it.quantity) * Number(it.unit_price)),
      })),
      initial_payment: saleType === 'cash' ? totalTTC : Number(initialPayment),
      payment_method: paymentMethod,
      notes: notes || null,
      official_dgi_ref: officialDgiRef || null,
    };

    startTransition(async () => {
      const res = await createSaleAction(payload as any);
      if (res.error) {
        setError(res.error);
      } else if (res.document) {
        try {
          localStorage.removeItem('im_quick_sale_draft');
        } catch {
          // ignore
        }
        router.push(`/documents/${res.document.id}`);
      }
    });
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      {error && (
        <div className="rounded-xl bg-red-50 p-3 text-xs font-semibold text-red-700 border border-red-200">
          {error}
        </div>
      )}

      {/* 1. SÉLECTION OU CRÉATION CLIENT RAPIDE */}
      <Card>
        <div className="flex items-center justify-between mb-2">
          <label className="text-xs font-bold text-slate-700 uppercase tracking-wider">
            1. Client destinataire *
          </label>
          <Link href="/clients/new" className="text-xs font-semibold text-blue-700 hover:underline flex items-center gap-1">
            <UserPlus className="h-3.5 w-3.5" /> + Créer client en 10s
          </Link>
        </div>

        <select
          value={clientId}
          onChange={e => setClientId(e.target.value)}
          className="w-full h-11 rounded-lg border border-slate-300 bg-white px-3 text-sm text-slate-900 font-medium focus:border-blue-600 focus:outline-none focus:ring-2 focus:ring-blue-100"
          required
        >
          {clients.map(c => (
            <option key={c.id || c.client_id} value={c.id || c.client_id}>
              {c.name || c.client_name} ({c.phone || c.client_phone})
            </option>
          ))}
        </select>
      </Card>

      {/* 2. LIGNES D'ARTICLES OU LIGNES LIBRES */}
      <Card className="space-y-3">
        <div className="flex items-center justify-between border-b border-slate-100 pb-2">
          <label className="text-xs font-bold text-slate-700 uppercase tracking-wider">
            2. Articles & Lignes de vente *
          </label>
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={handleAddItem}
            className="text-xs h-8 gap-1"
          >
            <Plus className="h-3.5 w-3.5" /> Ajouter une ligne
          </Button>
        </div>

        <div className="space-y-3">
          {items.map((item, index) => (
            <div key={index} className="p-3 rounded-xl bg-slate-50 border border-slate-200 space-y-2">
              <div className="flex items-center gap-2">
                {/* Raccourci Catalogue */}
                <select
                  value={item.product_id || ''}
                  onChange={e => handleSelectProduct(index, e.target.value)}
                  className="h-9 rounded-lg border border-slate-300 bg-white px-2 text-xs text-slate-700 font-medium flex-1"
                >
                  <option value="">Sélectionner dans le catalogue (ou saisir libre)...</option>
                  {products.map(p => (
                    <option key={p.id} value={p.id}>
                      {p.name} — {formatFCFA(p.unit_price)}
                    </option>
                  ))}
                </select>

                {items.length > 1 && (
                  <button
                    type="button"
                    onClick={() => handleRemoveItem(index)}
                    className="p-2 text-slate-400 hover:text-red-600 transition-colors"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                )}
              </div>

              <div className="grid grid-cols-12 gap-2">
                <div className="col-span-12 sm:col-span-6">
                  <input
                    placeholder="Description de la ligne..."
                    value={item.description}
                    onChange={e => handleUpdateItem(index, 'description', e.target.value)}
                    className="w-full h-10 rounded-lg border border-slate-300 bg-white px-3 text-xs text-slate-900 focus:outline-none focus:border-blue-600"
                    required
                  />
                </div>
                <div className="col-span-4 sm:col-span-2">
                  <input
                    type="number"
                    step="any"
                    placeholder="Qté"
                    value={item.quantity || ''}
                    onChange={e => handleUpdateItem(index, 'quantity', parseFloat(e.target.value) || 0)}
                    className="w-full h-10 rounded-lg border border-slate-300 bg-white px-2 text-xs text-slate-900 text-center font-mono focus:outline-none focus:border-blue-600"
                    required
                  />
                </div>
                <div className="col-span-8 sm:col-span-4">
                  <div className="relative">
                    <input
                      type="number"
                      placeholder="Prix unit. FCFA"
                      value={item.unit_price || ''}
                      onChange={e => handleUpdateItem(index, 'unit_price', parseInt(e.target.value, 10) || 0)}
                      className="w-full h-10 rounded-lg border border-slate-300 bg-white pl-3 pr-12 text-xs text-slate-900 text-right font-mono font-bold focus:outline-none focus:border-blue-600"
                      required
                    />
                    <span className="absolute right-2 top-2.5 text-[10px] text-slate-400 font-bold">
                      FCFA
                    </span>
                  </div>
                </div>
              </div>

              <div className="text-right text-xs font-bold text-slate-700 font-mono">
                Sous-total ligne : {formatFCFA(item.quantity * item.unit_price)}
              </div>
            </div>
          ))}
        </div>
      </Card>

      {/* 3. TYPE DE VÈNTE : COMPTANT OU CRÉDIT */}
      <Card className="space-y-4">
        <label className="text-xs font-bold text-slate-700 uppercase tracking-wider block">
          3. Modalité de vente & Règlement *
        </label>

        <div className="grid grid-cols-2 gap-3">
          <button
            type="button"
            onClick={() => setSaleType('cash')}
            className={`p-4 rounded-xl border-2 text-left transition-all ${
              saleType === 'cash'
                ? 'border-emerald-600 bg-emerald-50/50 text-emerald-950 shadow-sm'
                : 'border-slate-200 bg-white text-slate-600 hover:border-slate-300'
            }`}
          >
            <div className="flex items-center gap-2 font-black text-sm">
              <Banknote className="h-4 w-4 text-emerald-600" /> Vente au comptant
            </div>
            <p className="text-[11px] text-slate-500 mt-1">
              Paiement intégral immédiat au comptoir. Solde à 0.
            </p>
          </button>

          <button
            type="button"
            onClick={() => setSaleType('credit')}
            className={`p-4 rounded-xl border-2 text-left transition-all ${
              saleType === 'credit'
                ? 'border-blue-600 bg-blue-50/50 text-blue-950 shadow-sm'
                : 'border-slate-200 bg-white text-slate-600 hover:border-slate-300'
            }`}
          >
            <div className="flex items-center gap-2 font-black text-sm">
              <Clock className="h-4 w-4 text-blue-600" /> Vente à crédit
            </div>
            <p className="text-[11px] text-slate-500 mt-1">
              Échéance fixée, avec ou sans acompte immédiat.
            </p>
          </button>
        </div>

        {/* Détails du mode de règlement */}
        {saleType === 'cash' ? (
          <div className="pt-2 border-t border-slate-100">
            <label className="block text-xs font-semibold text-slate-700 mb-1.5">
              Mode d'encaissement immédiat
            </label>
            <div className="grid grid-cols-3 sm:grid-cols-5 gap-2">
              {[
                { id: 'cash', label: 'Espèces' },
                { id: 'airtel_money', label: 'Airtel Money' },
                { id: 'moov_money', label: 'Moov Money' },
                { id: 'bank_transfer', label: 'Virement' },
                { id: 'check', label: 'Chèque' },
              ].map(m => (
                <button
                  type="button"
                  key={m.id}
                  onClick={() => setPaymentMethod(m.id as any)}
                  className={`py-2 px-1 text-center rounded-lg text-xs font-bold border transition-colors ${
                    paymentMethod === m.id
                      ? 'bg-slate-900 text-white border-slate-900'
                      : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-50'
                  }`}
                >
                  {m.label}
                </button>
              ))}
            </div>
          </div>
        ) : (
          <div className="space-y-3 pt-2 border-t border-slate-100">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                Délai d'échéance du crédit
              </label>
              <div className="grid grid-cols-4 gap-2">
                {[
                  { days: 7, label: '7 jours' },
                  { days: 15, label: '15 jours' },
                  { days: 30, label: '30 jours' },
                  { days: 60, label: '60 jours' },
                ].map(d => (
                  <button
                    type="button"
                    key={d.days}
                    onClick={() => setDueDays(d.days)}
                    className={`py-2 text-center rounded-lg text-xs font-bold border transition-colors ${
                      dueDays === d.days
                        ? 'bg-blue-700 text-white border-blue-700'
                        : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-50'
                    }`}
                  >
                    {d.label}
                  </button>
                ))}
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2">
              <Input
                label="Acompte versé immédiatement (FCFA)"
                type="number"
                value={initialPayment || ''}
                onChange={e => setInitialPayment(parseInt(e.target.value, 10) || 0)}
                placeholder="0 FCFA si aucun acompte"
              />

              <div className="space-y-1.5">
                <label className="block text-xs font-semibold text-slate-700">
                  Mode de règlement de l'acompte
                </label>
                <select
                  value={paymentMethod}
                  onChange={e => setPaymentMethod(e.target.value as any)}
                  className="w-full h-11 rounded-lg border border-slate-300 bg-white px-3 text-xs text-slate-900"
                >
                  <option value="cash">Espèces</option>
                  <option value="airtel_money">Airtel Money</option>
                  <option value="moov_money">Moov Money</option>
                  <option value="bank_transfer">Virement</option>
                  <option value="check">Chèque</option>
                </select>
              </div>
            </div>
          </div>
        )}
      </Card>

      {/* 4. TOTAL & SOUMISSION */}
      <Card className="bg-slate-900 text-white p-5 space-y-4">
        <div className="flex justify-between items-baseline border-b border-slate-800 pb-3">
          <span className="text-xs font-semibold text-slate-400 uppercase tracking-wider">
            Total net à payer
          </span>
          <span className="text-2xl sm:text-3xl font-black font-mono text-emerald-400">
            {formatFCFA(totalTTC)}
          </span>
        </div>

        {saleType === 'credit' && (
          <div className="space-y-1.5 text-xs">
            <div className="flex justify-between text-slate-300">
              <span>Acompte immédiat :</span>
              <span className="font-mono text-emerald-400 font-bold">{formatFCFA(initialPayment)}</span>
            </div>
            <div className="flex justify-between text-slate-300">
              <span>Solde restant dû (créance) :</span>
              <span className="font-mono text-red-400 font-bold">{formatFCFA(remainingBalance)}</span>
            </div>
            <div className="flex justify-between text-slate-400 text-[11px] pt-1 border-t border-slate-800">
              <span>Date d'échéance :</span>
              <span>{getDueDate()}</span>
            </div>
          </div>
        )}

        <Button
          type="submit"
          className="w-full h-13 text-base bg-emerald-600 hover:bg-emerald-500 text-white font-black shadow-lg"
          isLoading={isPending}
        >
          <CheckCircle2 className="h-5 w-5 mr-2" />
          Émettre le document (&lt; 1 min)
        </Button>
      </Card>
    </form>
  );
}
