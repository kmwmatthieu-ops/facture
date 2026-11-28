import React from 'react';
import { createClient } from '@/lib/supabase/server';
import { AccountForm } from '@/components/account/account-form';

export const metadata = {
  title: 'Mon Compte | Invoice Manager',
};

export default async function MonComptePage() {
  let initialUser = {
    id: 'user-default',
    email: 'contact@entreprise.ga',
    fullName: 'Administrateur',
    phone: '+241 77 00 00 00',
    role: 'owner',
    companyName: 'Mon Entreprise',
  };

  try {
    const supabase = await createClient();
    const { data: { user } } = await supabase.auth.getUser();

    if (user) {
      initialUser.id = user.id;
      initialUser.email = user.email || initialUser.email;

      const { data: profile } = await supabase
        .from('profiles')
        .select('full_name, phone, role, companies(name)')
        .eq('id', user.id)
        .single();

      if (profile) {
        initialUser.fullName = profile.full_name || initialUser.fullName;
        initialUser.phone = profile.phone || initialUser.phone;
        initialUser.role = profile.role || initialUser.role;
        initialUser.companyName = (profile.companies as any)?.name || initialUser.companyName;
      }
    }
  } catch {
    // Mode local / démo
  }

  return (
    <div className="space-y-6 max-w-4xl mx-auto pb-12">
      <div>
        <h1 className="text-xl sm:text-2xl font-black text-stone-900 dark:text-slate-100 tracking-tight">
          Mon Compte & Sécurité
        </h1>
        <p className="text-xs sm:text-sm text-stone-500 dark:text-slate-400 mt-1">
          Gérez vos identifiants de connexion, votre mot de passe et vos informations personnelles.
        </p>
      </div>

      <AccountForm initialUser={initialUser} />
    </div>
  );
}
