import { z } from 'zod';

export const clientSchema = z.object({
  name: z.string().min(2, 'Le nom du client est obligatoire'),
  phone: z.string().min(6, 'Le numéro de téléphone est obligatoire (ex. +241 77 12 34 56)'),
  email: z.string().email('Adresse email invalide').optional().or(z.literal('')),
  address: z.string().optional().or(z.literal('')),
  nif_rccm: z.string().optional().or(z.literal('')),
  notes: z.string().optional().or(z.literal('')),
});

export type ClientFormData = z.infer<typeof clientSchema>;
