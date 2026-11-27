import test from 'node:test';
import assert from 'node:assert/strict';

// Helper de filtrage 1-clic
function filterDocuments(docs, filter) {
  if (!filter || filter === 'all') return docs;
  if (filter === 'cash' || filter === 'credit') {
    return docs.filter(d => d.sale_type === filter);
  }
  if (filter === 'opening_balance') {
    return docs.filter(d => d.doc_type === 'opening_balance');
  }
  if (filter === 'overdue') {
    const today = '2026-11-24';
    return docs.filter(d => d.due_date < today && (d.remaining_balance ?? 0) > 0 && d.status !== 'cancelled');
  }
  return docs.filter(d => d.status === filter);
}

// Helper de calcul des données d'activité de la semaine
function computeWeeklyActivity(docs, payments) {
  const totalInvoiced = docs
    .filter(d => d.status !== 'cancelled')
    .reduce((sum, d) => sum + (d.total_ttc || 0), 0);

  const totalCollected = payments
    .filter(p => !p.is_cancelled)
    .reduce((sum, p) => sum + (p.amount || 0), 0);

  const collectionRate = totalInvoiced > 0 
    ? Math.min(100, Math.round((totalCollected / totalInvoiced) * 100))
    : 100;

  return { totalInvoiced, totalCollected, collectionRate };
}

// 1. TEST : FILTRES RAPIDES 1-CLIC (COMPTANT / CRÉDIT / EN RETARD / REPRISE DE SOLDE)
test('Filtres 1-clic : Sélection précise selon le type de vente et l état d échéance', () => {
  const docs = [
    { id: '1', document_number: 'FAC-2026-0001', sale_type: 'cash', status: 'paid', due_date: '2026-11-20', remaining_balance: 0 },
    { id: '2', document_number: 'FAC-2026-0002', sale_type: 'credit', status: 'partially_paid', due_date: '2026-11-15', remaining_balance: 150000 }, // Overdue
    { id: '3', document_number: 'FAC-2026-0003', sale_type: 'credit', status: 'issued', due_date: '2026-12-10', remaining_balance: 300000 },
    { id: '4', document_number: 'SOLDE-2026-0001', doc_type: 'opening_balance', sale_type: 'credit', status: 'issued', due_date: '2026-12-01', remaining_balance: 450000 },
    { id: '5', document_number: 'FAC-2026-0004', sale_type: 'credit', status: 'cancelled', due_date: '2026-11-10', remaining_balance: 0 },
  ];

  // Filtre Tous
  assert.equal(filterDocuments(docs, 'all').length, 5);

  // Filtre Comptant
  const cashDocs = filterDocuments(docs, 'cash');
  assert.equal(cashDocs.length, 1);
  assert.equal(cashDocs[0].id, '1');

  // Filtre Crédit
  const creditDocs = filterDocuments(docs, 'credit');
  assert.equal(creditDocs.length, 4);

  // Filtre En Retard (due_date < today et non soldé et non annulé)
  const overdueDocs = filterDocuments(docs, 'overdue');
  assert.equal(overdueDocs.length, 1);
  assert.equal(overdueDocs[0].id, '2');

  // Filtre Reprise de solde
  const openingDocs = filterDocuments(docs, 'opening_balance');
  assert.equal(openingDocs.length, 1);
  assert.equal(openingDocs[0].document_number, 'SOLDE-2026-0001');
});

// 2. TEST : CALCUL D'ACTIVITÉ VISUELLE ET TAUX D'ENCAISSEMENT
test('Graphique d activité : Calcul exact des ventes, encaissements et ratio sans décimales', () => {
  const docs = [
    { total_ttc: 500000, status: 'issued' },
    { total_ttc: 300000, status: 'paid' },
    { total_ttc: 200000, status: 'cancelled' }, // Exclu
  ];

  const payments = [
    { amount: 300000, is_cancelled: false },
    { amount: 100000, is_cancelled: false },
    { amount: 50000, is_cancelled: true }, // Exclu
  ];

  const activity = computeWeeklyActivity(docs, payments);

  assert.equal(activity.totalInvoiced, 800000); // 500k + 300k
  assert.equal(activity.totalCollected, 400000); // 300k + 100k
  assert.equal(activity.collectionRate, 50); // 400k / 800k = 50%
});
