import { z } from 'zod';

export const companySettingsSchema = z.object({
  name: z.string().min(2, "Le nom de l'entreprise est obligatoire"),
  phone: z.string().min(6, 'Le téléphone est obligatoire'),
  email: z.string().email('Email invalide').optional().or(z.literal('')),
  address: z.string().optional().or(z.literal('')),
  city: z.string().default('Libreville'),
  nif: z.string().optional().or(z.literal('')),
  rccm: z.string().optional().or(z.literal('')),
  tax_regime: z.string().default('Simplifié'),
  airtel_money: z.string().optional().or(z.literal('')),
  moov_money: z.string().optional().or(z.literal('')),
  bank_name: z.string().optional().or(z.literal('')),
  bank_iban: z.string().optional().or(z.literal('')),
});

export type CompanySettingsData = z.infer<typeof companySettingsSchema>;
