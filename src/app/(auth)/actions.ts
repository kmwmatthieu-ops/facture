'use server';

import { createClient } from '@/lib/supabase/server';
import { registerSchema, loginSchema } from '@/lib/validations/auth';

export async function loginAction(formData: FormData) {
  const raw = Object.fromEntries(formData.entries());
  const parsed = loginSchema.safeParse(raw);

  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message || 'Données invalides' };
  }

  const supabase = await createClient();

  const { error } = await supabase.auth.signInWithPassword({
    email: parsed.data.email,
    password: parsed.data.password,
  });

  if (error) {
    return { error: 'Identifiants incorrects ou compte inexistant' };
  }

  return { success: true };
}

export async function registerAction(formData: FormData) {
  const raw = Object.fromEntries(formData.entries());
  const parsed = registerSchema.safeParse(raw);

  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message || 'Données invalides' };
  }

  const supabase = await createClient();

  // 1. Création de l'utilisateur Auth
  const { data: authData, error: authError } = await supabase.auth.signUp({
    email: parsed.data.email,
    password: parsed.data.password,
  });

  if (authError || !authData.user) {
    return { error: authError?.message || "Erreur lors de l'inscription" };
  }

  // 2. Création de l'entreprise (Tenant)
  const { data: companyData, error: companyError } = await supabase
    .from('companies')
    .insert({
      name: parsed.data.companyName,
      phone: parsed.data.phone,
      email: parsed.data.email,
    })
    .select('id')
    .single();

  if (companyError || !companyData) {
    return { error: "Erreur lors de la création de l'entreprise" };
  }

  // 3. Création du profil utilisateur (Rôle Propriétaire/Gérant)
  const { error: profileError } = await supabase
    .from('profiles')
    .insert({
      id: authData.user.id,
      company_id: companyData.id,
      full_name: parsed.data.fullName,
      phone: parsed.data.phone,
      role: 'owner',
    });

  if (profileError) {
    return { error: 'Erreur lors de la configuration du profil' };
  }

  return { success: true };
}
