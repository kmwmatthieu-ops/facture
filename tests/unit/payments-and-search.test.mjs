import test from 'node:test';
import assert from 'node:assert/strict';

// Logique de validation d'un encaissement et recalcul de solde
function applyPayment(document, paymentAmount) {
  if (paymentAmount <= 0) {
    throw new Error('Le montant du paiement doit être supérieur à 0');
  }
  if (paymentAmount > document.remaining_balance) {
    throw new Error(
      `Le montant (${paymentAmount}) dépasse le solde restant dû (${document.remaining_balance}). Les surpaiements sont interdits.`
    );
  }

  const updatedTotalPaid = document.total_paid + paymentAmount;
  const updatedRemaining = Math.max(0, document.total_ttc - updatedTotalPaid);
  const updatedStatus = updatedRemaining <= 0 ? 'paid' : 'partially_paid';

  return {
    ...document,
    total_paid: updatedTotalPaid,
    remaining_balance: updatedRemaining,
    status: updatedStatus,
  };
}

test('applyPayment rejects amounts <= 0', () => {
  const doc = { total_ttc: 100000, total_paid: 0, remaining_balance: 100000, status: 'issued' };
  assert.throws(() => applyPayment(doc, 0), /supérieur à 0/);
  assert.throws(() => applyPayment(doc, -5000), /supérieur à 0/);
});

test('applyPayment strictly rejects overpayment exceeding remaining balance', () => {
  const doc = { total_ttc: 100000, total_paid: 40000, remaining_balance: 60000, status: 'partially_paid' };
  assert.throws(() => applyPayment(doc, 70000), /dépasse le solde restant dû/);
});

test('applyPayment partial payment recalculates remaining balance and keeps partially_paid status', () => {
  const doc = { total_ttc: 100000, total_paid: 0, remaining_balance: 100000, status: 'issued' };
  const updated = applyPayment(doc, 35000);

  assert.equal(updated.total_paid, 35000);
  assert.equal(updated.remaining_balance, 65000);
  assert.equal(updated.status, 'partially_paid');
});

test('applyPayment final payment reduces remaining balance to 0 and transitions status to paid', () => {
  const doc = { total_ttc: 100000, total_paid: 60000, remaining_balance: 40000, status: 'partially_paid' };
  const updated = applyPayment(doc, 40000);

  assert.equal(updated.total_paid, 100000);
  assert.equal(updated.remaining_balance, 0);
  assert.equal(updated.status, 'paid');
});

// Logique de recherche globale instantanée tolérante aux fautes
function searchDocuments(query, docs) {
  const q = query.trim().toLowerCase();
  const cleanQ = q.replace(/[^0-9]/g, '');

  return docs.filter(d => {
    const numMatch = d.document_number.toLowerCase().includes(q) || (cleanQ.length > 0 && d.document_number.replace(/[^0-9]/g, '').includes(cleanQ));
    const clientMatch = d.client_name.toLowerCase().includes(q);
    const phoneMatch = cleanQ.length >= 4 && d.client_phone.replace(/[^0-9]/g, '').includes(cleanQ);
    return numMatch || clientMatch || phoneMatch;
  });
}

test('searchDocuments finds document by partial number (0001 or 1)', () => {
  const docs = [
    { document_number: 'FAC-2026-0001', client_name: 'Mba & Fils', client_phone: '+241 77 88 99 00' },
    { document_number: 'FAC-2026-0002', client_name: 'Jean-Pierre Obame', client_phone: '+241 74 11 22 33' },
  ];

  const res1 = searchDocuments('0001', docs);
  assert.equal(res1.length, 1);
  assert.equal(res1[0].document_number, 'FAC-2026-0001');

  const res2 = searchDocuments('mba', docs);
  assert.equal(res2.length, 1);
  assert.equal(res2[0].client_name, 'Mba & Fils');

  const res3 = searchDocuments('112233', docs);
  assert.equal(res3.length, 1);
  assert.equal(res3[0].document_number, 'FAC-2026-0002');
});
