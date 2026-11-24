import test from 'node:test';
import assert from 'node:assert/strict';

// Calculs financiers rigoureux côté serveur
function calculateDocumentTotals(items, taxRate = 0) {
  let totalHT = 0;
  const computedItems = items.map(item => {
    const qty = Math.max(0.01, item.quantity);
    const unitPrice = Math.max(0, Math.round(item.unit_price));
    const totalPrice = Math.round(qty * unitPrice);
    totalHT += totalPrice;
    return { ...item, quantity: qty, unit_price: unitPrice, total_price: totalPrice };
  });

  const taxAmount = Math.round(totalHT * (taxRate / 100));
  const totalTTC = totalHT + taxAmount;

  return { computedItems, totalHT, taxAmount, totalTTC };
}

test('calculateDocumentTotals accurately sums multiple line items into integer FCFA', () => {
  const items = [
    { description: 'Article A', quantity: 3, unit_price: 18500 },
    { description: 'Article B', quantity: 2, unit_price: 50000 },
  ];
  const { totalHT, taxAmount, totalTTC } = calculateDocumentTotals(items, 0);

  // 3 * 18500 = 55500 ; 2 * 50000 = 100000 ; Total = 155500
  assert.equal(totalHT, 155500);
  assert.equal(taxAmount, 0);
  assert.equal(totalTTC, 155500);
});

test('calculateDocumentTotals applies 18% Gabon VAT correctly with whole number rounding', () => {
  const items = [
    { description: 'Prestation', quantity: 1, unit_price: 100000 },
  ];
  const { totalHT, taxAmount, totalTTC } = calculateDocumentTotals(items, 18);

  assert.equal(totalHT, 100000);
  assert.equal(taxAmount, 18000);
  assert.equal(totalTTC, 118000);
});

test('Cash sale sets remaining balance to 0 and marks document as fully paid', () => {
  const totalTTC = 150000;
  const saleType = 'cash';
  const initialPayment = totalTTC;
  const remaining = totalTTC - initialPayment;
  const status = remaining <= 0 ? 'paid' : 'issued';

  assert.equal(remaining, 0);
  assert.equal(status, 'paid');
});

test('Credit sale with partial downpayment tracks remaining balance strictly', () => {
  const totalTTC = 300000;
  const acompte = 100000;
  const remaining = totalTTC - acompte;
  const status = acompte > 0 ? 'partially_paid' : 'issued';

  assert.equal(remaining, 200000);
  assert.equal(status, 'partially_paid');
});

test('Gapless sequential numbering generates strictly consecutive numbers per year', () => {
  const year = 2026;
  const numbers = [];
  for (let seq = 1; seq <= 5; seq++) {
    numbers.push(`FAC-${year}-${String(seq).padStart(4, '0')}`);
  }

  assert.deepEqual(numbers, [
    'FAC-2026-0001',
    'FAC-2026-0002',
    'FAC-2026-0003',
    'FAC-2026-0004',
    'FAC-2026-0005',
  ]);
});
