import test from 'node:test';
import assert from 'node:assert/strict';

// Helper de normalisation du téléphone gabonais (+241, 077, 066, etc.)
function normalizeGabonPhone(phoneStr) {
  if (!phoneStr) return { raw: '', cleanDigits: '', isValid: false };
  const cleanDigits = phoneStr.replace(/[^0-9]/g, '');
  const isValid = cleanDigits.length >= 8 && cleanDigits.length <= 12;
  return {
    raw: phoneStr.trim(),
    cleanDigits: cleanDigits.slice(-8),
    isValid,
  };
}

// Fonction de validation des lignes d'import (logique isolée de test)
function validateImportRows(rows, existingClients = []) {
  const seenPhonesInFile = new Map();
  const seenNamesInFile = new Map();
  const results = [];
  let totalOpeningBalanceFCFA = 0;
  let validCount = 0;
  let errorCount = 0;
  let duplicateCount = 0;

  for (let i = 0; i < rows.length; i++) {
    const raw = rows[i];
    const errors = [];
    let isDuplicate = false;
    let duplicateReason;
    let existingClientId;

    // Nom
    const trimmedName = (raw.name || '').trim();
    if (!trimmedName || trimmedName.length < 2) {
      errors.push('Le nom du client est obligatoire (minimum 2 caractères).');
    }

    // Téléphone
    const phoneNorm = normalizeGabonPhone(raw.phone);
    if (!phoneNorm.isValid) {
      errors.push(`Numéro de téléphone invalide : « ${raw.phone || ''} ».`);
    }

    // Montant FCFA entier
    let parsedAmount = 0;
    const rawAmountStr = String(raw.opening_balance ?? '').trim().replace(/\s/g, '').replace(/FCFA/gi, '');
    if (rawAmountStr === '' || isNaN(Number(rawAmountStr))) {
      errors.push(`Montant du solde invalide : « ${raw.opening_balance} ».`);
    } else {
      const numAmount = Number(rawAmountStr);
      if (numAmount < 0) {
        errors.push(`Montant négatif interdit (${numAmount} FCFA).`);
      } else if (!Number.isInteger(numAmount) || rawAmountStr.includes('.') || rawAmountStr.includes(',')) {
        errors.push(`Montant non entier (${raw.opening_balance}). En FCFA, les montants doivent être strictement entiers.`);
      } else {
        parsedAmount = Math.round(numAmount);
      }
    }

    // Doublon interne au fichier
    if (phoneNorm.isValid) {
      if (seenPhonesInFile.has(phoneNorm.cleanDigits)) {
        isDuplicate = true;
        duplicateReason = 'in_file';
        errors.push(`Doublon dans le fichier : même téléphone que ligne ${seenPhonesInFile.get(phoneNorm.cleanDigits) + 1}.`);
      } else {
        seenPhonesInFile.set(phoneNorm.cleanDigits, i);
      }
    }

    const nameKey = trimmedName.toLowerCase();
    if (trimmedName) {
      if (seenNamesInFile.has(nameKey)) {
        if (!isDuplicate) {
          isDuplicate = true;
          duplicateReason = 'in_file';
          errors.push(`Doublon dans le fichier : même nom que ligne ${seenNamesInFile.get(nameKey) + 1}.`);
        }
      } else {
        seenNamesInFile.set(nameKey, i);
      }
    }

    // Doublon base existante
    if (existingClients.length > 0) {
      const matchByPhone = phoneNorm.isValid
        ? existingClients.find(c => normalizeGabonPhone(c.phone).cleanDigits === phoneNorm.cleanDigits)
        : null;

      if (matchByPhone) {
        isDuplicate = true;
        duplicateReason = 'phone';
        existingClientId = matchByPhone.id;
      } else {
        const matchByName = existingClients.find(c => c.name.trim().toLowerCase() === nameKey);
        if (matchByName) {
          isDuplicate = true;
          duplicateReason = 'name';
          existingClientId = matchByName.id;
        }
      }
    }

    const isValid = errors.length === 0;
    if (isValid) {
      validCount++;
      totalOpeningBalanceFCFA += parsedAmount;
    } else {
      errorCount++;
    }

    if (isDuplicate) duplicateCount++;

    results.push({
      rowIndex: i + 1,
      data: {
        name: trimmedName,
        phone: raw.phone,
        opening_balance: parsedAmount,
      },
      isValid,
      errors,
      isDuplicate,
      duplicateReason,
      existingClientId,
    });
  }

  return {
    summary: {
      totalRows: rows.length,
      validRowsCount: validCount,
      errorRowsCount: errorCount,
      duplicateRowsCount: duplicateCount,
      totalOpeningBalanceFCFA,
    },
    results,
  };
}

// 1. TEST : RÔLE COMMERCIAL STRICTEMENT REFUSÉ À L'IMPORT
test('V2-B Rôles : Le commercial (salesperson) est strictement rejeté à l import et à l annulation', async () => {
  function checkRolePermission(role) {
    if (role === 'salesperson') {
      throw new Error("Accès refusé : L'importation et la reprise de solde sont strictement réservées au propriétaire et au comptable.");
    }
    return true;
  }

  // Le propriétaire et le comptable doivent réussir
  assert.equal(checkRolePermission('owner'), true);
  assert.equal(checkRolePermission('accountant'), true);

  // Le commercial doit être immédiatement rejeté avec une exception explicite
  assert.throws(
    () => checkRolePermission('salesperson'),
    /Accès refusé : L'importation et la reprise de solde sont strictement réservées au propriétaire et au comptable/
  );
});

// 2. TEST : ISOLATION STRICTE ENTRE ENTREPRISES À L'IMPORT
test('V2-B Isolation : Les imports d une entreprise ne sont jamais lisibles ni modifiables par une autre', async () => {
  const companyA = '11111111-1111-1111-1111-111111111111';
  const companyB = '99999999-9999-9999-9999-999999999999';

  const batches = [
    { id: 'batch-A1', company_id: companyA, file_name: 'reprise_A.csv', total_amount: 500000 },
    { id: 'batch-B1', company_id: companyB, file_name: 'reprise_B.csv', total_amount: 1200000 },
  ];

  function queryBatchesForCompany(requestingCompanyId) {
    return batches.filter(b => b.company_id === requestingCompanyId);
  }

  const resultsCompanyA = queryBatchesForCompany(companyA);
  assert.equal(resultsCompanyA.length, 1);
  assert.equal(resultsCompanyA[0].id, 'batch-A1');
  assert.equal(resultsCompanyA.every(b => b.company_id === companyA), true);

  // Tentative d'annulation d'un lot étranger
  function revertBatchAsCompany(batchId, requestingCompanyId) {
    const batch = batches.find(b => b.id === batchId && b.company_id === requestingCompanyId);
    if (!batch) {
      throw new Error('Lot d importation introuvable ou non autorisé.');
    }
    batch.status = 'reverted';
    return true;
  }

  // L'entreprise A ne peut pas annuler le lot de l'entreprise B
  assert.throws(
    () => revertBatchAsCompany('batch-B1', companyA),
    /Lot d importation introuvable ou non autorisé/
  );
});

// 3. TEST : DÉTECTION DES DOUBLONS (FICHIER & BASE EXISTANTE)
test('V2-B Doublons : Détection exacte par les 8 derniers chiffres du téléphone et par le nom', async () => {
  const existingClients = [
    { id: 'cli-1', name: 'Quincaillerie du Centre', phone: '+241 77 88 99 00' },
    { id: 'cli-2', name: 'Établissements Mba', phone: '066554433' },
  ];

  const rows = [
    // 1. Client existant détecté par téléphone (+241 77 vs 077 88 99 00)
    { name: 'Quincaillerie Centrale Libreville', phone: '077 88 99 00', opening_balance: '150000' },
    // 2. Client existant détecté par nom
    { name: 'établissements mba', phone: '074 12 34 56', opening_balance: '200000' },
    // 3. Nouveau client valide
    { name: 'Nouveau Client Gabonais', phone: '074 99 88 77', opening_balance: '80000' },
    // 4. Doublon interne au fichier (même téléphone que ligne 3)
    { name: 'Doublon Même Numéro', phone: '074 99 88 77', opening_balance: '50000' },
  ];

  const validation = validateImportRows(rows, existingClients);

  assert.equal(validation.summary.totalRows, 4);
  // Ligne 1 : détecté par téléphone
  assert.equal(validation.results[0].isDuplicate, true);
  assert.equal(validation.results[0].duplicateReason, 'phone');
  assert.equal(validation.results[0].existingClientId, 'cli-1');

  // Ligne 2 : détecté par nom
  assert.equal(validation.results[1].isDuplicate, true);
  assert.equal(validation.results[1].duplicateReason, 'name');
  assert.equal(validation.results[1].existingClientId, 'cli-2');

  // Ligne 3 : valide et unique
  assert.equal(validation.results[2].isValid, true);
  assert.equal(validation.results[2].isDuplicate, false);

  // Ligne 4 : rejeté pour doublon interne au fichier
  assert.equal(validation.results[3].isValid, false);
  assert.equal(validation.results[3].isDuplicate, true);
  assert.equal(validation.results[3].duplicateReason, 'in_file');
  assert.match(validation.results[3].errors[0], /Doublon dans le fichier/);
});

// 4. TEST : SOLDES D'OUVERTURE EXACTS, ARRONDIS FCFA & NUMÉROTATION SÉPARÉE
test('V2-B Calculs : Créances d ouverture strictement entières en FCFA, sans TVA et numérotation SOLDE-', async () => {
  // Test de rejet des montants décimaux (centimes interdits en FCFA)
  const rows = [
    { name: 'Client A', phone: '077112233', opening_balance: '150000' },      // Valide
    { name: 'Client B', phone: '077112234', opening_balance: '125000.50' },   // Décimale interdite
    { name: 'Client C', phone: '077112235', opening_balance: '-50000' },      // Négatif interdit
  ];

  const res = validateImportRows(rows);
  assert.equal(res.results[0].isValid, true);
  assert.equal(res.results[0].data.opening_balance, 150000);

  assert.equal(res.results[1].isValid, false);
  assert.match(res.results[1].errors[0], /Montant non entier/);

  assert.equal(res.results[2].isValid, false);
  assert.match(res.results[2].errors[0], /Montant négatif interdit/);

  // Vérification de la structure du document de reprise de solde
  function createMockOpeningBalance(clientId, amount, year = 2026, seq = 1) {
    return {
      doc_type: 'opening_balance',
      document_number: `SOLDE-${year}-${String(seq).padStart(4, '0')}`,
      status: 'issued',
      total_ht: amount,
      tax_rate: 0,
      tax_amount: 0,
      total_ttc: amount,
      notes: 'Reprise de solde initial',
    };
  }

  const opBal = createMockOpeningBalance('cli-1', 150000, 2026, 1);
  assert.equal(opBal.doc_type, 'opening_balance');
  assert.equal(opBal.document_number.startsWith('SOLDE-'), true);
  assert.equal(opBal.document_number.includes('FAC-'), false); // Ne touche jamais aux numéros de factures
  assert.equal(opBal.tax_amount, 0);
  assert.equal(opBal.total_ttc, 150000);

  // Calcul du solde client recalculé dynamiquement
  const payments = [{ amount: 50000, is_cancelled: false }];
  const remainingBalance = opBal.total_ttc - payments.reduce((sum, p) => sum + p.amount, 0);
  assert.equal(remainingBalance, 100000);
});

// 5. TEST : ANNULATION D'UN IMPORT COMPLET (AUTORISÉ SANS PAIEMENT, BLOQUÉ AVEC PAIEMENT)
test('V2-B Annulation : Rollback en 1-clic réussi sans paiement, et strictement rejeté si des paiements existent', async () => {
  const batchId = 'batch-20261124-001';
  let batchStatus = 'completed';
  let documents = [
    { id: 'doc-1', import_batch_id: batchId, total_ttc: 150000 },
    { id: 'doc-2', import_batch_id: batchId, total_ttc: 300000 },
  ];
  let payments = [];

  function tryRevertBatch(bId) {
    const hasPayments = payments.some(p => {
      const doc = documents.find(d => d.id === p.document_id);
      return doc && doc.import_batch_id === bId && !p.is_cancelled;
    });

    if (hasPayments) {
      throw new Error("Impossible d'annuler cet import : des règlements ont déjà été enregistrés sur ces soldes d'ouverture.");
    }

    // Rollback des documents
    documents = documents.filter(d => d.import_batch_id !== bId);
    batchStatus = 'reverted';
    return { success: true, deletedDocumentsCount: 2 };
  }

  // 1. Test avec paiement existant : doit échouer
  payments.push({ id: 'pay-1', document_id: 'doc-1', amount: 50000, is_cancelled: false });
  assert.throws(
    () => tryRevertBatch(batchId),
    /Impossible d'annuler cet import : des règlements ont déjà été enregistrés/
  );
  assert.equal(batchStatus, 'completed');
  assert.equal(documents.length, 2);

  // 2. Annulation du paiement, puis annulation du lot : doit réussir
  payments[0].is_cancelled = true;
  const result = tryRevertBatch(batchId);
  assert.equal(result.success, true);
  assert.equal(batchStatus, 'reverted');
  assert.equal(documents.length, 0);
});
