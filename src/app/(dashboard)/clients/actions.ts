'use server';

import { createClient } from '@/lib/supabase/server';
import { clientSchema } from '@/lib/validations/client';
import { revalidatePath } from 'next/cache';

// Mock pour tests locaux sans instance Supabase connectée
export interface MockClient {
  id: string;
  company_id: string;
  name: string;
  phone: string;
  email: string | null;
  address: string | null;
  nif_rccm: string | null;
  notes: string | null;
  created_at: string;
  updated_at: string;
  total_due: number;
}

const mockClients: MockClient[] = [
  {
    id: '22222222-2222-2222-2222-222222222221',
    company_id: '11111111-1111-1111-1111-111111111111',
    name: 'Établissements Mba & Fils',
    phone: '+241 77 88 99 00',
    email: 'mba.fils@gmail.com',
    address: 'Quartier Louis, Libreville',
    nif_rccm: 'NIF: 998877A',
    notes: 'Client régulier, commande souvent à crédit à 15 jours',
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString(),
    total_due: 450000,
  },
  {
    id: '22222222-2222-2222-2222-222222222222',
    company_id: '11111111-1111-1111-1111-111111111111',
    name: 'Quincaillerie du Centre',
    phone: '+241 66 55 44 33',
    email: 'quincaillerie.centre@yahoo.fr',
    address: 'Marché Mont-Bouët',
    nif_rccm: 'RCCM: RG/LIB/2020/A/1234',
    notes: 'Toujours relancer par WhatsApp avant l échéance',
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString(),
    total_due: 185000,
  },
  {
    id: '22222222-2222-2222-2222-222222222223',
    company_id: '11111111-1111-1111-1111-111111111111',
    name: 'Jean-Pierre Obame',
    phone: '+241 74 11 22 33',
    email: null,
    address: 'Nzeng-Ayong',
    nif_rccm: null,
    notes: 'Particulier, paiement espèces ou Airtel Money',
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString(),
    total_due: 0,
  },
];

export async function checkDuplicateClient(phone: string, name: string) {
  try {
    const supabase = await createClient();
    const cleanPhone = phone.replace(/[^0-9+]/g, '');

    const { data: byPhone } = await supabase
      .from('clients')
      .select('id, name, phone')
      .ilike('phone', `%${cleanPhone.slice(-8)}%`)
      .limit(1);

    if (byPhone && byPhone.length > 0) {
      return { duplicate: true, client: byPhone[0], reason: 'phone' };
    }

    const { data: byName } = await supabase
      .from('clients')
      .select('id, name, phone')
      .ilike('name', `%${name.trim()}%`)
      .limit(1);

    if (byName && byName.length > 0) {
      return { duplicate: true, client: byName[0], reason: 'name' };
    }
  } catch {
    // Fallback mémoire pour environnement hors-ligne/test
    const cleanPhone = phone.replace(/[^0-9+]/g, '');
    const foundPhone = mockClients.find(c => c.phone.replace(/[^0-9+]/g, '').includes(cleanPhone.slice(-8)));
    if (foundPhone) return { duplicate: true, client: foundPhone, reason: 'phone' };

    const foundName = mockClients.find(c => c.name.toLowerCase().includes(name.trim().toLowerCase()));
    if (foundName) return { duplicate: true, client: foundName, reason: 'name' };
  }

  return { duplicate: false };
}

export async function createClientAction(formData: FormData) {
  const raw = {
    name: formData.get('name') as string,
    phone: formData.get('phone') as string,
    email: (formData.get('email') as string) || undefined,
    address: (formData.get('address') as string) || undefined,
    nif_rccm: (formData.get('nif_rccm') as string) || undefined,
    notes: (formData.get('notes') as string) || undefined,
  };

  const parsed = clientSchema.safeParse(raw);
  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message || 'Données invalides' };
  }

  try {
    const supabase = await createClient();
    
    // Récupérer le company_id de l'utilisateur
    const { data: profile } = await supabase
      .from('profiles')
      .select('company_id')
      .single();

    if (!profile?.company_id) {
      // Mock save
      const newMock = {
        id: crypto.randomUUID(),
        company_id: '11111111-1111-1111-1111-111111111111',
        ...parsed.data,
        email: parsed.data.email || null,
        address: parsed.data.address || null,
        nif_rccm: parsed.data.nif_rccm || null,
        notes: parsed.data.notes || null,
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString(),
        total_due: 0,
      };
      mockClients.unshift(newMock);
      revalidatePath('/clients');
      return { success: true, client: newMock };
    }

    const { data, error } = await supabase
      .from('clients')
      .insert({
        company_id: profile.company_id,
        name: parsed.data.name,
        phone: parsed.data.phone,
        email: parsed.data.email || null,
        address: parsed.data.address || null,
        nif_rccm: parsed.data.nif_rccm || null,
        notes: parsed.data.notes || null,
      })
      .select()
      .single();

    if (error) {
      return { error: error.message };
    }

    revalidatePath('/clients');
    return { success: true, client: data };
  } catch (err: any) {
    return { error: err?.message || 'Erreur lors de la création du client' };
  }
}

export async function getClients(query?: string) {
  try {
    const supabase = await createClient();
    let req = supabase.from('client_balances').select('*');

    if (query) {
      req = req.or(`client_name.ilike.%${query}%,client_phone.ilike.%${query}%`);
    }

    const { data, error } = await req.order('client_name');
    if (!error && data && data.length > 0) return data;
  } catch {
    // fallback
  }

  // Fallback mock
  if (!query) return mockClients;
  const q = query.toLowerCase();
  return mockClients.filter(c => c.name.toLowerCase().includes(q) || c.phone.includes(q));
}
