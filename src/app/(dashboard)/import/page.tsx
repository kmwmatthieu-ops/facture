import React from 'react';
import { createClient } from '@/lib/supabase/server';
import { redirect } from 'next/navigation';
import { ImportWizard } from '@/components/import/import-wizard';
import { getImportBatchesAction } from './actions';
import { ShieldAlert, ArrowLeft } from 'lucide-react';
import Link from 'next/link';
import { Button } from '@/components/ui/button';

export const metadata = {
  title: 'Importer des créances & clients | Invoice Manager',
};

export default async function ImportPage() {
  let userRole = 'owner';
  let companyName = 'Mon Entreprise';

  try {
    const supabase = await createClient();
    const { data: { user } } = await supabase.auth.getUser();

    if (user) {
      const { data: profile } = await supabase
        .from('profiles')
        .select('role, companies(name)')
        .eq('id', user.id)
        .single();

      if (profile) {
        userRole = profile.role;
        companyName = (profile.companies as any)?.name || companyName;
      }
    }
  } catch {
    // Mode démo / hors-ligne
    userRole = 'owner';
  }

  // Contrôle strict des rôles : le commercial ne peut pas accéder à cette page
  if (userRole === 'salesperson') {
    return (
      <div className="max-w-xl mx-auto py-12 px-4 text-center space-y-4">
        <div className="h-16 w-16 rounded-full bg-red-100 text-red-600 flex items-center justify-center mx-auto">
          <ShieldAlert className="h-8 w-8" />
        </div>
        <h1 className="text-xl font-black text-slate-900">Accès réservé</h1>
        <p className="text-xs text-slate-600 leading-relaxed">
          L'importation de clients et la reprise de soldes d'ouverture sont réservées au propriétaire et au comptable de l'entreprise.
        </p>
        <div className="pt-2">
          <Link href="/documents">
            <Button variant="outline" size="sm" className="gap-2">
              <ArrowLeft className="h-4 w-4" /> Retour aux documents de vente
            </Button>
          </Link>
        </div>
      </div>
    );
  }

  const initialBatches = await getImportBatchesAction(userRole);

  return (
    <div className="space-y-6 max-w-5xl mx-auto pb-12">
      <div>
        <h1 className="text-xl sm:text-2xl font-black text-slate-900 tracking-tight">
          Reprise d'antériorité & Import de données
        </h1>
        <p className="text-xs sm:text-sm text-slate-500 mt-1">
          Intégrez rapidement vos listes de clients et créances existantes (Google Sheets / Excel) en un solde d'ouverture tracé.
        </p>
      </div>

      <ImportWizard initialBatches={initialBatches} userRole={userRole} />
    </div>
  );
}
