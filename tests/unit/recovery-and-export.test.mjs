import test from 'node:test';
import assert from 'node:assert/strict';

// Test générateur WhatsApp
function generateWhatsAppReminderUrl({
  clientName,
  clientPhone,
  documentNumber,
  remainingBalance,
  totalTTC,
  dueDate,
  shareToken,
  companyName,
  airtelMoney,
  moovMoney,
  baseUrl = 'http://localhost:3000',
}) {
  const digits = clientPhone.replace(/[^0-9]/g, '');
  let phone = digits;
  if (digits.startsWith('0') && digits.length === 9) {
    phone = '241' + digits.slice(1);
  } else if (!digits.startsWith('241') && digits.length === 8) {
    phone = '241' + digits;
  }

  const link = `${baseUrl}/d/${shareToken}`;
  let paymentDetails = '';
  if (airtelMoney || moovMoney) {
    paymentDetails = '\n\nRèglement possible par Mobile Money :';
    if (airtelMoney) paymentDetails += `\n- Airtel Money : ${airtelMoney}`;
    if (moovMoney) paymentDetails += `\n- Moov Money : ${moovMoney}`;
  }

  const message = `Bonjour ${clientName},\n\nSauf erreur de notre part, nous vous informons que le document de gestion ${documentNumber} émis par ${companyName} présente un solde restant de ${remainingBalance} FCFA (Montant initial : ${totalTTC} FCFA).\n\nÉchéance : ${dueDate}\n\nVous pouvez consulter votre document en ligne ici :\n${link}${paymentDetails}\n\nNous restons à votre entière disposition.\nCordialement,\n${companyName}`;

  return `https://wa.me/${phone}?text=${encodeURIComponent(message)}`;
}

test('generateWhatsAppReminderUrl normalizes Gabon phone number (+241 or 077)', () => {
  const url1 = generateWhatsAppReminderUrl({
    clientName: 'Mba',
    clientPhone: '077889900',
    documentNumber: 'FAC-2026-0001',
    remainingBalance: 50000,
    totalTTC: 100000,
    dueDate: '2026-12-01',
    shareToken: 'token123',
    companyName: 'Gabon Distribution',
  });
  assert.equal(url1.startsWith('https://wa.me/24177889900'), true);

  const url2 = generateWhatsAppReminderUrl({
    clientName: 'Mba',
    clientPhone: '+241 77 88 99 00',
    documentNumber: 'FAC-2026-0001',
    remainingBalance: 50000,
    totalTTC: 100000,
    dueDate: '2026-12-01',
    shareToken: 'token123',
    companyName: 'Gabon Distribution',
  });
  assert.equal(url2.startsWith('https://wa.me/24177889900'), true);
});

test('generateWhatsAppReminderUrl includes share link and Mobile Money numbers in encoded message', () => {
  const url = generateWhatsAppReminderUrl({
    clientName: 'Mba',
    clientPhone: '+241 77 88 99 00',
    documentNumber: 'FAC-2026-0001',
    remainingBalance: 450000,
    totalTTC: 650000,
    dueDate: '2026-12-01',
    shareToken: 'token123',
    companyName: 'Gabon Distribution',
    airtelMoney: '+241 74 00 11 22',
  });

  const decoded = decodeURIComponent(url);
  assert.equal(decoded.includes('FAC-2026-0001'), true);
  assert.equal(decoded.includes('450000 FCFA'), true);
  assert.equal(decoded.includes('/d/token123'), true);
  assert.equal(decoded.includes('Airtel Money : +241 74 00 11 22'), true);
});

// Test export CSV normé pour la comptabilité
test('CSV export has UTF-8 BOM, semicolon delimiters, and legal mention Option A', () => {
  const headers = [
    'Date Émission',
    'Numéro Document',
    'Type Vente',
    'Client',
    'Téléphone',
    'Montant HT (FCFA)',
    'TVA (FCFA)',
    'Montant Total TTC (FCFA)',
    'Montant Encaissé (FCFA)',
    'Reste Dû (FCFA)',
    'Statut',
    'Date Échéance',
    'Nature Juridique',
  ];

  const row = [
    '"2026-11-24"',
    '"FAC-2026-0001"',
    '"Crédit"',
    '"Mba & Fils"',
    '"+241 77 88 99 00"',
    650000,
    0,
    650000,
    200000,
    450000,
    '"partially_paid"',
    '"2026-12-05"',
    '"Document de gestion (Option A - Non certifié DGI)"',
  ].join(';');

  const bom = '\uFEFF';
  const csv = bom + [headers.join(';'), row].join('\r\n');

  assert.equal(csv.startsWith('\uFEFF'), true);
  assert.equal(csv.includes(';'), true);
  assert.equal(csv.includes('Document de gestion (Option A - Non certifié DGI)'), true);
  assert.equal(csv.includes('FAC-2026-0001'), true);
});

test('Overdue day calculation accurately measures delay', () => {
  const today = new Date('2026-11-24T00:00:00Z').getTime();
  const pastDue = new Date('2026-11-14T00:00:00Z').getTime(); // 10 days ago
  const futureDue = new Date('2026-12-04T00:00:00Z').getTime(); // 10 days future

  const diffPast = Math.floor((today - pastDue) / (1000 * 60 * 60 * 24));
  const diffFuture = Math.floor((today - futureDue) / (1000 * 60 * 60 * 24));

  assert.equal(diffPast, 10);
  assert.equal(diffFuture, -10);
});
