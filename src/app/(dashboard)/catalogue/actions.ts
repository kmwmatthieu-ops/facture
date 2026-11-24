'use server';

import { createClient } from '@/lib/supabase/server';
import { revalidatePath } from 'next/cache';

export interface MockProduct {
  id: string;
  company_id: string;
  name: string;
  description: string | null;
  unit: string;
  unit_price: number;
  is_active: boolean;
}

const mockProducts: MockProduct[] = [
  {
    id: '33333333-3333-3333-3333-333333333331',
    company_id: '11111111-1111-1111-1111-111111111111',
    name: 'Carton de Rames Papier A4 80g (5 rames)',
    description: 'Papier haute blancheur pour bureau',
    unit: 'carton',
    unit_price: 18500,
    is_active: true,
  },
  {
    id: '33333333-3333-3333-3333-333333333332',
    company_id: '11111111-1111-1111-1111-111111111111',
    name: 'Pack Toners Laser Compatible HP',
    description: 'Noir et couleurs haute capacité',
    unit: 'pack',
    unit_price: 85000,
    is_active: true,
  },
  {
    id: '33333333-3333-3333-3333-333333333333',
    company_id: '11111111-1111-1111-1111-111111111111',
    name: 'Prestation Maintenance Informatique Standard',
    description: 'Intervention sur site à Libreville (demi-journée)',
    unit: 'prestation',
    unit_price: 50000,
    is_active: true,
  },
];

export async function getProducts() {
  try {
    const supabase = await createClient();
    const { data } = await supabase.from('products').select('*').eq('is_active', true);
    if (data && data.length > 0) return data;
  } catch {
    // fallback
  }
  return mockProducts;
}

export async function addProduct(formData: FormData): Promise<void> {
  const name = formData.get('name') as string;
  const unit = (formData.get('unit') as string) || 'unité';
  const unit_price = parseInt((formData.get('unit_price') as string) || '0', 10);
  const description = (formData.get('description') as string) || null;

  if (!name || isNaN(unit_price)) return;

  mockProducts.push({
    id: crypto.randomUUID(),
    company_id: '11111111-1111-1111-1111-111111111111',
    name,
    description,
    unit,
    unit_price,
    is_active: true,
  });

  revalidatePath('/catalogue');
}
