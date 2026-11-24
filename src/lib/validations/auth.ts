import { z } from 'zod';

export const registerSchema = z.object({
  companyName: z.string().min(2, "Le nom de l'entreprise est obligatoire"),
  fullName: z.string().min(2, 'Le nom complet est obligatoire'),
  phone: z.string().min(6, 'Le numéro de téléphone est obligatoire'),
  email: z.string().email('Adresse email invalide'),
  password: z.string().min(6, 'Le mot de passe doit comporter au moins 6 caractères'),
});

export const loginSchema = z.object({
  email: z.string().email('Adresse email invalide'),
  password: z.string().min(1, 'Le mot de passe est obligatoire'),
});

export const inviteUserSchema = z.object({
  fullName: z.string().min(2, 'Le nom complet est obligatoire'),
  email: z.string().email('Adresse email invalide'),
  phone: z.string().optional(),
  role: z.enum(['owner', 'accountant', 'salesperson'], {
    errorMap: () => ({ message: 'Rôle invalide' }),
  }),
});
