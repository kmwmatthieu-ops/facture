'use server';

import { createClient } from '@/lib/supabase/server';
import { inviteUserSchema } from '@/lib/validations/auth';
import { revalidatePath } from 'next/cache';

// Mock pour tests locaux
export interface MockMember {
  id: string;
  full_name: string;
  email: string;
  phone: string | null;
  role: 'owner' | 'accountant' | 'salesperson';
  is_active: boolean;
}

const mockTeam: MockMember[] = [
  {
    id: 'user-1',
    full_name: 'Marcel Mba (Vous)',
    email: 'gerant@gabon-distribution.ga',
    phone: '+241 77 12 34 56',
    role: 'owner',
    is_active: true,
  },
  {
    id: 'user-2',
    full_name: 'Sylvie Ondo (Comptable)',
    email: 'sylvie.compta@gabon-distribution.ga',
    phone: '+241 66 11 22 33',
    role: 'accountant',
    is_active: true,
  },
  {
    id: 'user-3',
    full_name: 'Paul Nguema (Commercial)',
    email: 'paul.vente@gabon-distribution.ga',
    phone: '+241 74 99 88 77',
    role: 'salesperson',
    is_active: true,
  },
];

export async function getTeamMembers() {
  try {
    const supabase = await createClient();
    const { data } = await supabase.from('profiles').select('*');
    if (data && data.length > 0) return data;
  } catch {
    // fallback
  }
  return mockTeam;
}

export async function inviteTeamMember(formData: FormData): Promise<void> {
  const raw = {
    fullName: formData.get('fullName') as string,
    email: formData.get('email') as string,
    phone: (formData.get('phone') as string) || undefined,
    role: formData.get('role') as any,
  };

  const parsed = inviteUserSchema.safeParse(raw);
  if (!parsed.success) {
    return;
  }

  // Ajout mock
  mockTeam.push({
    id: crypto.randomUUID(),
    full_name: parsed.data.fullName,
    email: parsed.data.email,
    phone: parsed.data.phone || null,
    role: parsed.data.role,
    is_active: true,
  });

  revalidatePath('/equipe');
}
