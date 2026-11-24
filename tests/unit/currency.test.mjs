import test from 'node:test';
import assert from 'node:assert/strict';

// Test currency formatter
function formatFCFA(amount) {
  const num = typeof amount === 'string' ? parseInt(amount, 10) : (amount ?? 0);
  if (isNaN(num)) return '0 FCFA';
  const formatted = Math.round(num)
    .toString()
    .replace(/\B(?=(\d{3})+(?!\d))/g, ' ');
  return `${formatted} FCFA`;
}

test('formatFCFA formats whole FCFA numbers with thousands separator', () => {
  assert.equal(formatFCFA(0), '0 FCFA');
  assert.equal(formatFCFA(1500), '1 500 FCFA');
  assert.equal(formatFCFA(150000), '150 000 FCFA');
  assert.equal(formatFCFA(12500000), '12 500 000 FCFA');
});

test('formatFCFA rounds any decimal to integer FCFA', () => {
  assert.equal(formatFCFA(1500.8), '1 501 FCFA');
  assert.equal(formatFCFA(1500.2), '1 500 FCFA');
});

test('formatFCFA handles null, undefined, and invalid inputs gracefully', () => {
  assert.equal(formatFCFA(null), '0 FCFA');
  assert.equal(formatFCFA(undefined), '0 FCFA');
  assert.equal(formatFCFA('invalid'), '0 FCFA');
});
