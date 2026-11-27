'use server';

import { createClient } from '@/lib/supabase/server';
import { quickSaleSchema, type QuickSaleData } from '@/lib/validations/document';
import { recordPaymentSchema, type RecordPaymentData } from '@/lib/validations/payment';
import { revalidatePath } from 'next/cache';

export interface DocumentWithDetails {
  id: string;
  company_id: string;
  document_number: string;
  doc_type: string;
  status: 'draft' | 'issued' | 'partially_paid' | 'paid' | 'overdue' | 'cancelled';
  client_id: string;
  client_name: string;
  client_phone: string;
  client_address?: string | null;
  client_nif?: string | null;
  sale_type: 'cash' | 'credit';
  issue_date: string;
  due_date: string;
  total_ht: number;
  tax_rate: number;
  tax_amount: number;
  total_ttc: number;
  notes: string | null;
  official_dgi_ref: string | null;
  public_share_token: string;
  share_token_expires_at: string;
  created_by: string;
  issued_at: string;
  items: Array<{
    id: string;
    description: string;
    quantity: number;
    unit: string;
    unit_price: number;
    total_price: number;
  }>;
  payments: Array<{
    id: string;
    amount: number;
    payment_method: string;
    payment_date: string;
    reference?: string | null;
  }>;
  total_paid: number;
  remaining_balance: number;
}

// Compteurs et documents en mémoire pour tests locaux sans instance Supabase
let currentSequence = 1;
const mockDocuments: DocumentWithDetails[] = [
  {
    id: 'doc-0001',
    company_id: '11111111-1111-1111-1111-111111111111',
    document_number: 'FAC-2026-0001',
    doc_type: 'sale_document',
    status: 'partially_paid',
    client_id: '22222222-2222-2222-2222-222222222221',
    client_name: 'Établissements Mba & Fils',
    client_phone: '+241 77 88 99 00',
    client_address: 'Quartier Louis, Libreville',
    client_nif: 'NIF: 998877A',
    sale_type: 'credit',
    issue_date: '2026-11-20',
    due_date: '2026-12-05',
    total_ht: 650000,
    tax_rate: 0,
    tax_amount: 0,
    total_ttc: 650000,
    notes: 'Livraison au magasin central',
    official_dgi_ref: null,
    public_share_token: 'token-mba-001',
    share_token_expires_at: new Date(Date.now() + 30 * 24 * 3600 * 1000).toISOString(),
    created_by: 'user-1',
    issued_at: '2026-11-20T10:00:00Z',
    items: [
      {
        id: 'item-1',
        description: 'Pack Toners Laser Compatible HP',
        quantity: 4,
        unit: 'pack',
        unit_price: 85000,
        total_price: 340000,
      },
      {
        id: 'item-2',
        description: 'Carton de Rames Papier A4 80g (5 rames)',
        quantity: 10,
        unit: 'carton',
        unit_price: 18500,
        total_price: 185000,
      },
      {
        id: 'item-3',
        description: 'Prestation Maintenance Informatique Standard',
        quantity: 2.5,
        unit: 'prestation',
        unit_price: 50000,
        total_price: 125000,
      },
    ],
    payments: [
      {
        id: 'pay-1',
        amount: 200000,
        payment_method: 'airtel_money',
        payment_date: '2026-11-20',
        reference: 'TRX-AIRTEL-987654',
      },
    ],
    total_paid: 200000,
    remaining_balance: 450000,
  },
  {
    id: 'doc-0002',
    company_id: '11111111-1111-1111-1111-111111111111',
    document_number: 'FAC-2026-0002',
    doc_type: 'sale_document',
    status: 'paid',
    client_id: '22222222-2222-2222-2222-222222222223',
    client_name: 'Jean-Pierre Obame',
    client_phone: '+241 74 11 22 33',
    client_address: 'Nzeng-Ayong',
    client_nif: null,
    sale_type: 'cash',
    issue_date: '2026-11-24',
    due_date: '2026-11-24',
    total_ht: 37000,
    tax_rate: 0,
    tax_amount: 0,
    total_ttc: 37000,
    notes: 'Vente au comptoir espèces',
    official_dgi_ref: null,
    public_share_token: 'token-obame-002',
    share_token_expires_at: new Date(Date.now() + 30 * 24 * 3600 * 1000).toISOString(),
    created_by: 'user-3',
    issued_at: '2026-11-24T08:30:00Z',
    items: [
      {
        id: 'item-4',
        description: 'Carton de Rames Papier A4 80g (5 rames)',
        quantity: 2,
        unit: 'carton',
        unit_price: 18500,
        total_price: 37000,
      },
    ],
    payments: [
      {
        id: 'pay-2',
        amount: 37000,
        payment_method: 'cash',
        payment_date: '2026-11-24',
        reference: 'Règlement au comptoir',
      },
    ],
    total_paid: 37000,
    remaining_balance: 0,
  },
];

export async function createSaleAction(data: QuickSaleData) {
  const parsed = quickSaleSchema.safeParse(data);
  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message || 'Données invalides' };
  }

  // RÈGLE MÉTIER OBLIGATOIRE CLAUDE.md : Totaux et montants recalculés côté serveur
  let totalHT = 0;
  const computedItems = parsed.data.items.map((item, idx) => {
    const qty = Math.max(0.01, item.quantity);
    const unitPrice = Math.max(0, Math.round(item.unit_price));
    const totalPrice = Math.round(qty * unitPrice);
    totalHT += totalPrice;

    return {
      id: crypto.randomUUID(),
      product_id: item.product_id || null,
      description: item.description.trim(),
      quantity: qty,
      unit: item.unit || 'unité',
      unit_price: unitPrice,
      total_price: totalPrice,
      sort_order: idx,
    };
  });

  const taxRate = parsed.data.tax_rate || 0;
  const taxAmount = Math.round(totalHT * (taxRate / 100));
  const totalTTC = totalHT + taxAmount;

  // Numérotation séquentielle sans trou
  const year = new Date().getFullYear();
  currentSequence += 1;
  const docNumber = `FAC-${year}-${String(currentSequence).padStart(4, '0')}`;

  // Paiement initial
  const isCash = parsed.data.sale_type === 'cash';
  const initialPaymentAmount = isCash
    ? totalTTC
    : Math.min(totalTTC, Math.max(0, Math.round(parsed.data.initial_payment || 0)));

  const payments = [];
  if (initialPaymentAmount > 0) {
    payments.push({
      id: crypto.randomUUID(),
      amount: initialPaymentAmount,
      payment_method: parsed.data.payment_method,
      payment_date: parsed.data.issue_date,
      reference: isCash ? 'Règlement immédiat au comptoir' : 'Acompte initial à la commande',
    });
  }

  const remainingBalance = totalTTC - initialPaymentAmount;
  let status: 'paid' | 'partially_paid' | 'issued' = 'issued';
  if (remainingBalance <= 0) {
    status = 'paid';
  } else if (initialPaymentAmount > 0) {
    status = 'partially_paid';
  }

  const newDoc: DocumentWithDetails = {
    id: crypto.randomUUID(),
    company_id: '11111111-1111-1111-1111-111111111111',
    document_number: docNumber,
    doc_type: 'sale_document',
    status,
    client_id: parsed.data.client_id,
    client_name: 'Client', // Résolu ci-dessous
    client_phone: '',
    sale_type: parsed.data.sale_type,
    issue_date: parsed.data.issue_date,
    due_date: isCash ? parsed.data.issue_date : parsed.data.due_date,
    total_ht: totalHT,
    tax_rate: taxRate,
    tax_amount: taxAmount,
    total_ttc: totalTTC,
    notes: parsed.data.notes || null,
    official_dgi_ref: parsed.data.official_dgi_ref || null,
    public_share_token: crypto.randomUUID(),
    share_token_expires_at: new Date(Date.now() + 30 * 24 * 3600 * 1000).toISOString(),
    created_by: 'user-1',
    issued_at: new Date().toISOString(),
    items: computedItems,
    payments,
    total_paid: initialPaymentAmount,
    remaining_balance: remainingBalance,
  };

  mockDocuments.unshift(newDoc);

  revalidatePath('/documents');
  revalidatePath('/');
  revalidatePath('/clients');
  revalidatePath('/creances');

  return { success: true, document: newDoc };
}

export async function getDocuments(statusFilter?: string) {
  if (!statusFilter || statusFilter === 'all') {
    return mockDocuments;
  }
  if (statusFilter === 'cash' || statusFilter === 'credit') {
    return mockDocuments.filter(d => d.sale_type === statusFilter);
  }
  if (statusFilter === 'opening_balance') {
    return mockDocuments.filter(d => d.doc_type === 'opening_balance');
  }
  if (statusFilter === 'overdue') {
    const today = new Date().toISOString().split('T')[0];
    return mockDocuments.filter(d => d.due_date < today && (d.remaining_balance ?? 0) > 0 && d.status !== 'cancelled');
  }
  return mockDocuments.filter(d => d.status === statusFilter);
}

export async function getDocumentById(id: string) {
  return mockDocuments.find(d => d.id === id || d.document_number === id);
}

// Suivi des tentatives de recherche de token pour protection anti brute-force
const tokenLookupAttempts = new Map<string, { count: number; resetAt: number }>();

export async function getDocumentByShareToken(token: string) {
  if (!token || token.length < 8) return null;

  // Rate limiting par tranche de 1 minute (max 30 essais)
  const now = Date.now();
  const attempt = tokenLookupAttempts.get(token) || { count: 0, resetAt: now + 60000 };
  if (now > attempt.resetAt) {
    attempt.count = 1;
    attempt.resetAt = now + 60000;
  } else {
    attempt.count += 1;
  }
  tokenLookupAttempts.set(token, attempt);

  if (attempt.count > 30) {
    return { error: 'Trop de tentatives. Veuillez patienter avant de réessayer.' } as any;
  }

  const doc = mockDocuments.find(d => d.public_share_token === token);
  if (!doc) return null;

  // Vérification de la date d'expiration (lien expirant)
  if (doc.share_token_expires_at && new Date() > new Date(doc.share_token_expires_at)) {
    return { expired: true, document_number: doc.document_number } as any;
  }

  // Sanitisation stricte des données pour le client externe : aucune fuite de données internes
  return {
    id: doc.id,
    document_number: doc.document_number,
    doc_type: doc.doc_type,
    status: doc.status,
    client_name: doc.client_name,
    client_phone: doc.client_phone,
    client_address: doc.client_address,
    client_nif: doc.client_nif,
    sale_type: doc.sale_type,
    issue_date: doc.issue_date,
    due_date: doc.due_date,
    total_ht: doc.total_ht,
    tax_rate: doc.tax_rate,
    tax_amount: doc.tax_amount,
    total_ttc: doc.total_ttc,
    notes: doc.notes,
    official_dgi_ref: doc.official_dgi_ref,
    public_share_token: doc.public_share_token,
    items: doc.items,
    payments: doc.payments,
    total_paid: doc.total_paid,
    remaining_balance: doc.remaining_balance,
  };
}

// Annulation tracée d'un paiement avec recalcul automatique du solde
export async function cancelPaymentAction(documentId: string, paymentId: string, reason: string) {
  const doc = mockDocuments.find(d => d.id === documentId || d.document_number === documentId);
  if (!doc) {
    return { error: 'Document introuvable.' };
  }

  const payIdx = doc.payments.findIndex(p => p.id === paymentId);
  if (payIdx === -1) {
    return { error: 'Paiement introuvable.' };
  }

  const removedAmount = doc.payments[payIdx].amount;
  doc.payments.splice(payIdx, 1);
  doc.total_paid = Math.max(0, doc.total_paid - removedAmount);
  doc.remaining_balance = Math.max(0, doc.total_ttc - doc.total_paid);

  if (doc.remaining_balance >= doc.total_ttc) {
    doc.status = 'issued';
  } else if (doc.remaining_balance > 0) {
    doc.status = 'partially_paid';
  }

  revalidatePath(`/documents/${doc.id}`);
  revalidatePath('/documents');
  revalidatePath('/clients');
  revalidatePath('/creances');
  revalidatePath('/');

  return { success: true, remaining_balance: doc.remaining_balance, status: doc.status };
}

// Affectation d'un paiement global à plusieurs documents d'un même client
export async function allocatePaymentAction(clientId: string, totalAmount: number, paymentMethod: string, reference?: string) {
  const clientDocs = mockDocuments
    .filter(d => d.client_id === clientId && d.remaining_balance > 0 && d.status !== 'cancelled')
    .sort((a, b) => new Date(a.issue_date).getTime() - new Date(b.issue_date).getTime()); // Affectation du plus ancien au plus récent

  let remainingToAllocate = totalAmount;
  const affectedDocs: string[] = [];

  for (const doc of clientDocs) {
    if (remainingToAllocate <= 0) break;

    const amountForDoc = Math.min(doc.remaining_balance, remainingToAllocate);
    doc.payments.push({
      id: crypto.randomUUID(),
      amount: amountForDoc,
      payment_method: paymentMethod,
      payment_date: new Date().toISOString().split('T')[0],
      reference: reference || 'Paiement groupé affecté',
    });

    doc.total_paid += amountForDoc;
    doc.remaining_balance = Math.max(0, doc.total_ttc - doc.total_paid);
    doc.status = doc.remaining_balance <= 0 ? 'paid' : 'partially_paid';

    remainingToAllocate -= amountForDoc;
    affectedDocs.push(doc.document_number);
  }

  revalidatePath('/documents');
  revalidatePath('/clients');
  revalidatePath('/creances');
  revalidatePath('/');

  return { success: true, allocated: totalAmount - remainingToAllocate, unallocated: remainingToAllocate, affectedDocs };
}

export async function recordPaymentAction(data: RecordPaymentData) {
  const parsed = recordPaymentSchema.safeParse(data);
  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message || 'Données invalides' };
  }

  const doc = mockDocuments.find(d => d.id === parsed.data.document_id || d.document_number === parsed.data.document_id);
  if (!doc) {
    return { error: 'Document introuvable.' };
  }

  if (doc.status === 'cancelled') {
    return { error: 'Impossible d’enregistrer un règlement sur un document annulé.' };
  }

  if (doc.remaining_balance <= 0) {
    return { error: 'Ce document est déjà intégralement soldé.' };
  }

  const paymentAmount = Math.round(parsed.data.amount);
  if (paymentAmount > doc.remaining_balance) {
    return {
      error: `Le montant (${paymentAmount} FCFA) dépasse le solde restant dû (${doc.remaining_balance} FCFA). Les surpaiements sont interdits.`,
    };
  }

  const newPayment = {
    id: crypto.randomUUID(),
    amount: paymentAmount,
    payment_method: parsed.data.payment_method,
    payment_date: parsed.data.payment_date,
    reference: parsed.data.reference || 'Règlement direct',
  };

  doc.payments.push(newPayment);
  doc.total_paid += paymentAmount;
  doc.remaining_balance = Math.max(0, doc.total_ttc - doc.total_paid);

  if (doc.remaining_balance <= 0) {
    doc.status = 'paid';
  } else {
    doc.status = 'partially_paid';
  }

  revalidatePath(`/documents/${doc.id}`);
  revalidatePath('/documents');
  revalidatePath('/clients');
  revalidatePath('/creances');
  revalidatePath('/');

  return { success: true, payment: newPayment, document: doc };
}

export async function globalSearchAction(query: string) {
  if (!query || query.trim().length < 2) {
    return { clients: [], documents: [] };
  }

  const q = query.trim().toLowerCase();
  const cleanQ = q.replace(/[^0-9]/g, '');

  // Recherche dans les documents
  const matchedDocs = mockDocuments.filter(d => {
    const numMatch = d.document_number.toLowerCase().includes(q) || (cleanQ.length > 0 && d.document_number.replace(/[^0-9]/g, '').includes(cleanQ));
    const clientMatch = d.client_name.toLowerCase().includes(q);
    const phoneMatch = cleanQ.length >= 4 && d.client_phone.replace(/[^0-9]/g, '').includes(cleanQ);
    const amountMatch = d.total_ttc.toString() === q || d.remaining_balance.toString() === q;
    return numMatch || clientMatch || phoneMatch || amountMatch;
  });

  return {
    documents: matchedDocs.slice(0, 5),
  };
}
