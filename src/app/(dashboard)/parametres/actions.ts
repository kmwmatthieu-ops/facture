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
};

export async function getCompanySettings() {
  try {
    const supabase = await createClient();
    const { data } = await supabase.from('companies').select('*').single();
    if (data) return data;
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
