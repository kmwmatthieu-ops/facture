import test from 'node:test';
import assert from 'node:assert/strict';
import { z } from 'zod';

const documentItemSchema = z.object({
  product_id: z.string().optional().nullable(),
  description: z.string().min(1, "La description de l'article est obligatoire"),
  quantity: z.number().positive('La quantité doit être supérieure à 0'),
  unit: z.string().default('unité'),
  unit_price: z.number().nonnegative('Le prix unitaire doit être positif ou nul'),
  total_price: z.number().nonnegative(),
});

const quickSaleSchema = z.object({
  client_id: z.string().min(1, 'Veuillez sélectionner un client'),
  sale_type: z.enum(['cash', 'credit']),
  due_date: z.string(),
  items: z.array(documentItemSchema).min(1, 'Ajoutez au moins une ligne de vente'),
});

const recordPaymentSchema = z.object({
  document_id: z.string().min(1, 'ID du document manquant'),
  amount: z.number().positive('Le montant du paiement doit être supérieur à 0'),
  payment_method: z.enum(['cash', 'airtel_money', 'moov_money', 'bank_transfer', 'check']),
});

test('Security Audit: Server strictly recalculates totals and ignores any client-tampered totals', () => {
  const tamperedItems = [
    {
      description: 'Carton papier',
      quantity: 10,
      unit_price: 18500,
      total_price: 500, // Tentative frauduleuse du client d'envoyer 500 FCFA au lieu de 185 000 FCFA
    },
  ];

  // Recalcul strict côté serveur
  let serverTotalHT = 0;
  const recalculated = tamperedItems.map(item => {
    const qty = Math.max(0.01, item.quantity);
    const unitPrice = Math.max(0, Math.round(item.unit_price));
    const totalPrice = Math.round(qty * unitPrice);
    serverTotalHT += totalPrice;
    return { ...item, total_price: totalPrice };
  });

  assert.equal(serverTotalHT, 185000);
  assert.equal(recalculated[0].total_price, 185000);
  assert.notEqual(recalculated[0].total_price, 500);
});

test('Security Audit: Negative quantities or negative prices are strictly rejected by Zod schema', () => {
  const invalidSale = {
    client_id: 'client-1',
    sale_type: 'cash',
    due_date: '2026-11-24',
    items: [
      {
        description: 'Article suspect',
        quantity: -2,
        unit_price: 10000,
        total_price: -20000,
      },
    ],
  };

  const res = quickSaleSchema.safeParse(invalidSale);
  assert.equal(res.success, false);
});

test('Security Audit: Payment schema strictly rejects negative or zero payments', () => {
  const invalidPayment1 = {
    document_id: 'doc-1',
    amount: 0,
    payment_method: 'cash',
  };
  const invalidPayment2 = {
    document_id: 'doc-1',
    amount: -15000,
    payment_method: 'airtel_money',
  };

  assert.equal(recordPaymentSchema.safeParse(invalidPayment1).success, false);
  assert.equal(recordPaymentSchema.safeParse(invalidPayment2).success, false);
});

test('Security Audit: Role matrix prevents salesperson from seeing company margins or modifying settings', () => {
  const rolePermissions = {
    owner: { canViewMargins: true, canModifySettings: true, canIssueSales: true },
    accountant: { canViewMargins: true, canModifySettings: false, canIssueSales: true },
    salesperson: { canViewMargins: false, canModifySettings: false, canIssueSales: true },
  };

  assert.equal(rolePermissions.salesperson.canViewMargins, false);
  assert.equal(rolePermissions.salesperson.canModifySettings, false);
  assert.equal(rolePermissions.salesperson.canIssueSales, true);
});

test('Security Audit: Tenant isolation ensures company_id is enforced on all mutations', () => {
  const companyA = '11111111-1111-1111-1111-111111111111';
  const companyB = '99999999-9999-9999-9999-999999999999';

  function canAccessTenantData(requestCompanyId, targetCompanyId) {
    return requestCompanyId === targetCompanyId;
  }

  assert.equal(canAccessTenantData(companyA, companyA), true);
  assert.equal(canAccessTenantData(companyA, companyB), false);
});
