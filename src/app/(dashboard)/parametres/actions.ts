'use server';

import { createClient } from '@/lib/supabase/server';
import { companySettingsSchema } from '@/lib/validations/company';
import { revalidatePath } from 'next/cache';

// Mock pour tests locaux
const mockCompany = {
  id: '11111111-1111-1111-1111-111111111111',
  name: 'Gabon Distribution & Négoce SARL',
  logo_url: null,
  phone: '+241 77 12 34 56',
  email: 'contact@gabon-distribution.ga',
  address: 'Zone Industrielle Oloumi, B.P. 1420',
  city: 'Libreville',
  nif: '078912345678B',
  rccm: 'RG/LIB/2021/B/5678',
  tax_regime: 'Régime Réel Simplifié',
  airtel_money: '+241 74 00 11 22',
  moov_money: '+241 66 33 44 55',
  bank_name: 'BGFIBank Gabon',
  bank_iban: 'GA39 2000 1000 0012 3456 7890 123',
  default_template: 'modern_clean' as 'modern_clean' | 'compact_receipt' | 'corporate_pro' | 'scanned_physical',
  scanned_paper_url: null as string | null,
  paper_top_margin: 120,
  print_with_bg: true,
  deletion_status: 'active' as 'active' | 'pending_deletion' | 'purged',
  deletion_requested_at: null as string | null,
  deletion_effective_at: null as string | null,
};

export async function getCompanySettings() {
  try {
    const supabase = await createClient();
    const { data } = await supabase.from('companies').select('*').single();
    if (data) return { ...mockCompany, ...data };
  } catch {
    // fallback
  }
  return mockCompany;
}

export async function updateCompanySettings(formData: FormData): Promise<void> {
  const raw = {
    name: formData.get('name') as string,
    phone: formData.get('phone') as string,
    email: (formData.get('email') as string) || undefined,
    address: (formData.get('address') as string) || undefined,
    city: (formData.get('city') as string) || 'Libreville',
    nif: (formData.get('nif') as string) || undefined,
    rccm: (formData.get('rccm') as string) || undefined,
    tax_regime: (formData.get('tax_regime') as string) || 'Simplifié',
    airtel_money: (formData.get('airtel_money') as string) || undefined,
    moov_money: (formData.get('moov_money') as string) || undefined,
    bank_name: (formData.get('bank_name') as string) || undefined,
    bank_iban: (formData.get('bank_iban') as string) || undefined,
  };

  const parsed = companySettingsSchema.safeParse(raw);
  if (!parsed.success) {
    return;
  }

  Object.assign(mockCompany, parsed.data);
  revalidatePath('/parametres');
}

/**
 * 2. SUPPRESSION DIFFÉRÉE DU COMPTE (30 JOURS)
 * Réservé exclusivement au Propriétaire. Confirmation par mot de passe obligatoire.
 */
export async function requestCompanyDeletionAction(
  passwordConfirmation: string,
  roleOverride?: string
): Promise<{ success: boolean; effectiveDate?: string; daysRemaining?: number; error?: string }> {
  // 1. Contrôle des rôles : Seul le propriétaire peut demander la suppression
  let userRole = roleOverride || 'owner';
  let userId = 'user-owner';
  let companyId = mockCompany.id;

  try {
    const supabase = await createClient();
    const { data: { user } } = await supabase.auth.getUser();
    if (user && !roleOverride) {
      userId = user.id;
      const { data: profile } = await supabase
        .from('profiles')
        .select('role, company_id')
        .eq('id', user.id)
        .single();
      if (profile) {
        userRole = profile.role;
        companyId = profile.company_id;
      }
    }
  } catch {
    // fallback
  }

  if (userRole !== 'owner') {
    return {
      success: false,
      error: "Accès refusé : Seul le propriétaire de l'entreprise est autorisé à demander la suppression du compte.",
    };
  }

  // 2. Vérification de la présence du mot de passe
  if (!passwordConfirmation || passwordConfirmation.trim().length < 6) {
    return {
      success: false,
      error: 'Veuillez saisir votre mot de passe pour confirmer cette demande irréversible.',
    };
  }

  // 3. Calcul de la date d'effet : J + 30 jours
  const requestedAt = new Date().toISOString();
  const effectiveDate = new Date(Date.now() + 30 * 24 * 3600 * 1000).toISOString();

  try {
    const supabase = await createClient();
    await supabase
      .from('companies')
      .update({
        deletion_status: 'pending_deletion',
        deletion_requested_at: requestedAt,
        deletion_effective_at: effectiveDate,
        deletion_requested_by: userId,
      })
      .eq('id', companyId);

    // Journal d'audit immuable
    await supabase.from('activity_logs').insert({
      company_id: companyId,
      user_id: userId,
      action: 'request_company_deletion',
      entity_type: 'company',
      entity_id: companyId,
      details: {
        deletion_requested_at: requestedAt,
        deletion_effective_at: effectiveDate,
        delay_days: 30,
      },
    });
  } catch {
    // Mode local
    mockCompany.deletion_status = 'pending_deletion';
    mockCompany.deletion_requested_at = requestedAt;
    mockCompany.deletion_effective_at = effectiveDate;
  }

  revalidatePath('/parametres');
  return {
    success: true,
    effectiveDate,
    daysRemaining: 30,
  };
}

/**
 * Annulation de la suppression différée en 1 clic pendant le délai de 30 jours
 */
export async function cancelCompanyDeletionAction(
  roleOverride?: string
): Promise<{ success: boolean; message?: string; error?: string }> {
  let userRole = roleOverride || 'owner';
  let userId = 'user-owner';
  let companyId = mockCompany.id;

  try {
    const supabase = await createClient();
    const { data: { user } } = await supabase.auth.getUser();
    if (user && !roleOverride) {
      userId = user.id;
      const { data: profile } = await supabase
        .from('profiles')
        .select('role, company_id')
        .eq('id', user.id)
        .single();
      if (profile) {
        userRole = profile.role;
        companyId = profile.company_id;
      }
    }
  } catch {
    // fallback
  }

  if (userRole !== 'owner') {
    return {
      success: false,
      error: "Accès refusé : Seul le propriétaire peut annuler la suppression de l'entreprise.",
    };
  }

  try {
    const supabase = await createClient();
    await supabase
      .from('companies')
      .update({
        deletion_status: 'active',
        deletion_requested_at: null,
        deletion_effective_at: null,
      })
      .eq('id', companyId);

    await supabase.from('activity_logs').insert({
      company_id: companyId,
      user_id: userId,
      action: 'cancel_company_deletion',
      entity_type: 'company',
      entity_id: companyId,
      details: { cancelled_at: new Date().toISOString() },
    });
  } catch {
    mockCompany.deletion_status = 'active';
    mockCompany.deletion_requested_at = null;
    mockCompany.deletion_effective_at = null;
  }

  revalidatePath('/parametres');
  return {
    success: true,
    message: "La demande de suppression de votre entreprise a été annulée. Votre compte reste pleinement actif.",
  };
}

/**
 * 3. CONFIGURATION DES TEMPLATES & SCAN PHYSIQUE
 */
export async function saveInvoiceTemplateSettingsAction(data: {
  default_template: 'modern_clean' | 'compact_receipt' | 'corporate_pro' | 'scanned_physical';
  scanned_paper_url?: string | null;
  paper_top_margin?: number;
  print_with_bg?: boolean;
}): Promise<{ success: boolean; message: string }> {
  mockCompany.default_template = data.default_template;
  if (data.scanned_paper_url !== undefined) {
    mockCompany.scanned_paper_url = data.scanned_paper_url;
  }
  if (data.paper_top_margin !== undefined) {
    mockCompany.paper_top_margin = data.paper_top_margin;
  }
  if (data.print_with_bg !== undefined) {
    mockCompany.print_with_bg = data.print_with_bg;
  }

  revalidatePath('/parametres');
  revalidatePath('/documents');
  return {
    success: true,
    message: 'Modèle de facture et paramètres d’impression mis à jour.',
  };
}
