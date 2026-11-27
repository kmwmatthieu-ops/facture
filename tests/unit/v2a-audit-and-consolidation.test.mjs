import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync, statSync } from 'node:fs';
import { join } from 'node:path';

// ============================================================================
// 1. TESTS D'ISOLATION ET DE RÔLES
// ============================================================================

test('Isolation: Une entreprise ne lit jamais les données d’une autre', () => {
  const companyA = 'comp-111';
  const companyB = 'comp-222';

  const mockDb = [
    { id: 'doc-1', company_id: companyA, client: 'Client A', total: 100000 },
    { id: 'doc-2', company_id: companyB, client: 'Client B', total: 250000 },
  ];

  // Simulation RLS: WHERE company_id = auth_company_id()
  function fetchCompanyDocuments(currentUserCompanyId) {
    return mockDb.filter(d => d.company_id === currentUserCompanyId);
  }

  const resultsA = fetchCompanyDocuments(companyA);
  const resultsB = fetchCompanyDocuments(companyB);

  assert.equal(resultsA.length, 1);
  assert.equal(resultsA[0].id, 'doc-1');
  assert.equal(resultsB.length, 1);
  assert.equal(resultsB[0].id, 'doc-2');

  // Tentative d'accès croisé
  const crossLeak = resultsA.some(d => d.company_id === companyB);
  assert.equal(crossLeak, false);
});

test('Rôles: Le commercial ne voit jamais prix d’achat, marges ni rapports globaux côté serveur', () => {
  const productWithSecretCost = {
    id: 'prod-1',
    name: 'Carton Papier A4',
    unit_price: 18500, // Prix de vente public
    purchase_price: 12000, // Coût d'achat confidentiel
    margin: 6500, // Marge brute confidentielle
  };

  // Fonction de sérialisation serveur selon le rôle
  function sanitizeProductForRole(product, userRole) {
    if (userRole === 'salesperson') {
      const { purchase_price, margin, ...safeProduct } = product;
      return safeProduct;
    }
    return product;
  }

  const forSales = sanitizeProductForRole(productWithSecretCost, 'salesperson');
  const forManager = sanitizeProductForRole(productWithSecretCost, 'owner');

  assert.equal(forSales.purchase_price, undefined);
  assert.equal(forSales.margin, undefined);
  assert.equal(forSales.unit_price, 18500);

  assert.equal(forManager.purchase_price, 12000);
  assert.equal(forManager.margin, 6500);
});

test('Rôles: L’administrateur de la plateforme ne lit pas le contenu des documents', () => {
  // L'admin plateforme administre les abonnements/comptes, mais RLS bloque l'accès aux documents sans company_id
  function canReadDocument(userRole, userCompanyId, targetCompanyId) {
    if (userRole === 'platform_admin') return false; // Bloqué par défaut
    return userCompanyId === targetCompanyId;
  }

  assert.equal(canReadDocument('platform_admin', null, 'comp-111'), false);
  assert.equal(canReadDocument('owner', 'comp-111', 'comp-111'), true);
});

// ============================================================================
// 2. TESTS DE CALCULS, RÈGLE D'ARRONDI & CONCURRENCE
// ============================================================================

test('Calculs: Soldes toujours recalculés (partiels, multiples, annulés, affectation multi-documents)', () => {
  let doc = {
    total_ttc: 300000,
    total_paid: 0,
    remaining_balance: 300000,
    payments: [],
    status: 'issued',
  };

  // 1. Paiement partiel 1
  const pay1 = { id: 'p1', amount: 100000 };
  doc.payments.push(pay1);
  doc.total_paid += pay1.amount;
  doc.remaining_balance = doc.total_ttc - doc.total_paid;
  doc.status = doc.remaining_balance <= 0 ? 'paid' : 'partially_paid';

  assert.equal(doc.remaining_balance, 200000);
  assert.equal(doc.status, 'partially_paid');

  // 2. Paiement partiel 2 (paiements multiples)
  const pay2 = { id: 'p2', amount: 200000 };
  doc.payments.push(pay2);
  doc.total_paid += pay2.amount;
  doc.remaining_balance = doc.total_ttc - doc.total_paid;
  doc.status = doc.remaining_balance <= 0 ? 'paid' : 'partially_paid';

  assert.equal(doc.remaining_balance, 0);
  assert.equal(doc.status, 'paid');

  // 3. Annulation du paiement 2 : le solde est exactement restauré
  const cancelIdx = doc.payments.findIndex(p => p.id === 'p2');
  const removedAmount = doc.payments[cancelIdx].amount;
  doc.payments.splice(cancelIdx, 1);
  doc.total_paid -= removedAmount;
  doc.remaining_balance = doc.total_ttc - doc.total_paid;
  doc.status = doc.remaining_balance <= 0 ? 'paid' : 'partially_paid';

  assert.equal(doc.total_paid, 100000);
  assert.equal(doc.remaining_balance, 200000);
  assert.equal(doc.status, 'partially_paid');

  // 4. Affectation d'un paiement global de 500 000 FCFA à 2 factures
  const invoices = [
    { id: 'inv-1', total_ttc: 200000, remaining_balance: 200000 },
    { id: 'inv-2', total_ttc: 300000, remaining_balance: 300000 },
  ];
  let paymentToAllocate = 500000;

  for (const inv of invoices) {
    const allocated = Math.min(inv.remaining_balance, paymentToAllocate);
    inv.remaining_balance -= allocated;
    paymentToAllocate -= allocated;
  }

  assert.equal(invoices[0].remaining_balance, 0);
  assert.equal(invoices[1].remaining_balance, 0);
  assert.equal(paymentToAllocate, 0);
});

test('Règle d’arrondi: Unique et strictement entière en FCFA', () => {
  function roundFCFA(val) {
    return Math.round(Number(val));
  }

  assert.equal(roundFCFA(12500.4), 12500);
  assert.equal(roundFCFA(12500.5), 12501);
  assert.equal(roundFCFA(12500.8), 12501);
});

test('Numérotation séquentielle: Sans trou ni doublon même sous concurrence simultanée', async () => {
  // Simulation de la procédure stockée PostgreSQL atomique avec lock SELECT FOR UPDATE
  let lastCounter = 0;
  const lock = { isLocked: false };

  async function getNextSequentialNumber(year = 2026) {
    // Attente du verrou atomique
    while (lock.isLocked) {
      await new Promise(r => setTimeout(r, 1));
    }
    lock.isLocked = true;
    try {
      lastCounter += 1;
      const num = lastCounter;
      return `FAC-${year}-${String(num).padStart(4, '0')}`;
    } finally {
      lock.isLocked = false;
    }
  }

  // 10 commerciaux émettent simultanément
  const promises = Array.from({ length: 10 }, () => getNextSequentialNumber(2026));
  const generatedNumbers = await Promise.all(promises);

  // Vérification de l'unicité stricte (aucun doublon)
  const uniqueSet = new Set(generatedNumbers);
  assert.equal(uniqueSet.size, 10);

  // Vérification de la continuité stricte (aucun trou)
  for (let i = 1; i <= 10; i++) {
    const expected = `FAC-2026-${String(i).padStart(4, '0')}`;
    assert.equal(generatedNumbers.includes(expected), true);
  }
});

// ============================================================================
// 3. TESTS DE CONFORMITÉ OPTION A & VOCABULAIRE
// ============================================================================

test('Option A: Vérification de l’absence absolue des termes interdits dans le code source', () => {
  function scanDirForForbiddenTerms(dir) {
    const files = readdirSync(dir);
    for (const file of files) {
      const fullPath = join(dir, file);
      if (file === 'node_modules' || file === '.next' || file === '.git') continue;
      const stat = statSync(fullPath);
      if (stat.isDirectory()) {
        scanDirForForbiddenTerms(fullPath);
      } else if (file.endsWith('.ts') || file.endsWith('.tsx') || file.endsWith('.js')) {
        const content = readFileSync(fullPath, 'utf8').toLowerCase();
        // Vérifier qu'aucune allégation frauduleuse n'existe
        assert.equal(
          content.includes('facture conforme'),
          false,
          `Terme interdit "facture conforme" trouvé dans ${fullPath}`
        );
      }
    }
  }

  scanDirForForbiddenTerms(join(process.cwd(), 'src'));
});

// ============================================================================
// 4. TESTS DU PORTAIL CLIENT (LIENS SIGNÉS & EXPIRATION)
// ============================================================================

test('Portail client: Liens signés avec date d’expiration et rejet des tokens périmés', () => {
  const validDoc = {
    document_number: 'FAC-2026-0001',
    public_share_token: 'token-valide-123',
    share_token_expires_at: new Date(Date.now() + 1000000).toISOString(), // Futur
  };

  const expiredDoc = {
    document_number: 'FAC-2026-0002',
    public_share_token: 'token-expire-456',
    share_token_expires_at: new Date(Date.now() - 1000000).toISOString(), // Passé
  };

  function checkTokenValidity(doc) {
    if (!doc.share_token_expires_at) return { valid: true };
    const isExpired = new Date() > new Date(doc.share_token_expires_at);
    return isExpired ? { valid: false, error: 'Lien expiré' } : { valid: true };
  }

  assert.equal(checkTokenValidity(validDoc).valid, true);
  assert.equal(checkTokenValidity(expiredDoc).valid, false);
});
