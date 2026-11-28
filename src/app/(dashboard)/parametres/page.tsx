import React from 'react';
import { Card, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { getCompanySettings, updateCompanySettings } from './actions';
import { Building2, Smartphone, Landmark, ShieldCheck } from 'lucide-react';
import { DangerZone } from '@/components/settings/danger-zone';
import { InvoiceTemplateSettings } from '@/components/settings/invoice-template-settings';
import { createClient } from '@/lib/supabase/server';

export default async function ParametresPage() {
  const company = await getCompanySettings();
  let userRole = 'owner';

  try {
    const supabase = await createClient();
    const { data: { user } } = await supabase.auth.getUser();
    if (user) {
      const { data: profile } = await supabase
        .from('profiles')
        .select('role')
        .eq('id', user.id)
        .single();
      if (profile) userRole = profile.role;
    }
  } catch {
    // mode local
  }

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <div>
        <h1 className="text-xl sm:text-2xl font-black text-stone-900 dark:text-slate-100 tracking-tight">
          Paramètres de l'entreprise
        </h1>
        <p className="text-xs text-stone-500 dark:text-slate-400 mt-0.5">
          Identifiants professionnels, coordonnées de règlement (Mobile Money, RIB) et mentions légales.
        </p>
      </div>

      <form action={updateCompanySettings} className="space-y-6">
        {/* Identité & Coordonnées */}
        <Card>
          <CardHeader className="border-b border-stone-100 dark:border-slate-800 pb-3 flex items-center gap-2">
            <Building2 className="h-4 w-4 text-blue-700 dark:text-blue-400" />
            <CardTitle className="text-sm font-bold text-stone-800 dark:text-slate-200">
              Identité de l'entreprise & Fiscalité
            </CardTitle>
          </CardHeader>

          <div className="space-y-4 pt-2">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
              <Input
                label="Raison sociale / Nom commercial *"
                name="name"
                defaultValue={company.name}
                required
              />
              <Input
                label="Téléphone principal *"
                name="phone"
                defaultValue={company.phone}
                required
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
              <Input
                label="Email de contact"
                type="email"
                name="email"
                defaultValue={company.email || ''}
              />
              <Input
                label="Adresse & Quartier"
                name="address"
                defaultValue={company.address || ''}
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5">
              <Input
                label="NIF (Numéro Fiscal Gabon)"
                name="nif"
                defaultValue={company.nif || ''}
                placeholder="ex. 078912345678B"
              />
              <Input
                label="RCCM"
                name="rccm"
                defaultValue={company.rccm || ''}
                placeholder="ex. RG/LIB/2021/B/5678"
              />
              <Input
                label="Régime fiscal"
                name="tax_regime"
                defaultValue={company.tax_regime || 'Simplifié'}
              />
            </div>
          </div>
        </Card>

        {/* Coordonnées de règlement (Mobile Money & Banque) */}
        <Card>
          <CardHeader className="border-b border-stone-100 dark:border-slate-800 pb-3 flex items-center gap-2">
            <Smartphone className="h-4 w-4 text-emerald-700 dark:text-emerald-400" />
            <CardTitle className="text-sm font-bold text-stone-800 dark:text-slate-200">
              Coordonnées de règlement (affichées sur les documents)
            </CardTitle>
          </CardHeader>

          <div className="space-y-4 pt-2">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
              <Input
                label="Numéro Airtel Money (Marchand ou Tel)"
                name="airtel_money"
                defaultValue={company.airtel_money || ''}
                placeholder="ex. +241 74 00 11 22"
              />
              <Input
                label="Numéro Moov Money"
                name="moov_money"
                defaultValue={company.moov_money || ''}
                placeholder="ex. +241 66 33 44 55"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
              <Input
                label="Nom de la banque"
                name="bank_name"
                defaultValue={company.bank_name || ''}
                placeholder="ex. BGFIBank Gabon"
              />
              <Input
                label="RIB / IBAN"
                name="bank_iban"
                defaultValue={company.bank_iban || ''}
                placeholder="ex. GA39 2000 1000..."
              />
            </div>
          </div>
        </Card>

        {/* Rappel réglementaire Option A */}
        <Card className="border-amber-300/80 dark:border-amber-900/50 bg-amber-50/70 dark:bg-amber-950/20">
          <div className="flex items-start gap-3">
            <ShieldCheck className="h-5 w-5 text-amber-700 dark:text-amber-400 shrink-0 mt-0.5" />
            <div className="text-xs text-amber-900 dark:text-amber-200 space-y-1">
              <p className="font-bold">Mention obligatoire sur tous les documents de vente :</p>
              <p className="italic font-mono bg-white/80 dark:bg-[#12151B] p-2 rounded border border-amber-200 dark:border-amber-800/60 text-stone-900 dark:text-slate-100">
                « Document de gestion — Ne constitue pas une facture électronique normalisée DGI »
              </p>
              <p className="text-[11px] text-amber-800 dark:text-amber-300">
                Conformément à l'Option A, cette mention est imprimée automatiquement sur chaque document pour protéger votre entreprise.
              </p>
            </div>
          </div>
        </Card>

        <div className="flex justify-end">
          <Button type="submit" className="bg-blue-700 hover:bg-blue-800 text-white font-bold px-8">
            Enregistrer les coordonnées
          </Button>
        </div>
      </form>

      {/* MODÈLES DE FACTURE & SCAN PHYSIQUE PRÉ-IMPRIMÉ */}
      <InvoiceTemplateSettings initialSettings={company} />

      {/* ZONE DE DANGER : EXPORT ARCHIVE & SUPPRESSION DIFFÉRÉE (30 JOURS) */}
      <DangerZone
        initialStatus={(company as any).deletion_status || 'active'}
        deletionEffectiveAt={(company as any).deletion_effective_at}
        userRole={userRole}
      />
    </div>
  );
}
