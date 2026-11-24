import { z } from 'zod';

export const documentItemSchema = z.object({
  product_id: z.string().optional().nullable(),
  description: z.string().min(1, "La description de l'article est obligatoire"),
  quantity: z.number().positive('La quantité doit être supérieure à 0'),
  unit: z.string().default('unité'),
  unit_price: z.number().nonnegative('Le prix unitaire doit être positif ou nul'),
  total_price: z.number().nonnegative(),
});

export const quickSaleSchema = z.object({
  client_id: z.string().min(1, 'Veuillez sélectionner un client'),
  sale_type: z.enum(['cash', 'credit'], {
    errorMap: () => ({ message: 'Type de vente invalide' }),
  }),
  issue_date: z.string().default(() => new Date().toISOString().split('T')[0]),
  due_date: z.string(),
  tax_rate: z.number().default(0), // 0% par défaut, 18% si assujetti TVA
  items: z.array(documentItemSchema).min(1, 'Ajoutez au moins une ligne de vente'),
  initial_payment: z.number().nonnegative().optional().default(0), // Acompte si vente à crédit
  payment_method: z.enum(['cash', 'airtel_money', 'moov_money', 'bank_transfer', 'check']).default('cash'),
  notes: z.string().optional().nullable(),
  official_dgi_ref: z.string().optional().nullable(), // Référence machine DGI optionnelle
});

export type QuickSaleData = z.infer<typeof quickSaleSchema>;
export type DocumentItemData = z.infer<typeof documentItemSchema>;
