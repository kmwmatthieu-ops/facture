import { z } from 'zod';

export const recordPaymentSchema = z.object({
  document_id: z.string().min(1, 'ID du document manquant'),
  amount: z.number().positive('Le montant du paiement doit être supérieur à 0'),
  payment_method: z.enum(['cash', 'airtel_money', 'moov_money', 'bank_transfer', 'check'], {
    errorMap: () => ({ message: 'Mode de règlement invalide' }),
  }),
  payment_date: z.string().default(() => new Date().toISOString().split('T')[0]),
  reference: z.string().optional().nullable(),
  notes: z.string().optional().nullable(),
});

export type RecordPaymentData = z.infer<typeof recordPaymentSchema>;
