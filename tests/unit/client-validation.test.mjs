import test from 'node:test';
import assert from 'node:assert/strict';
import { z } from 'zod';

const clientSchema = z.object({
  name: z.string().min(2, 'Le nom du client est obligatoire'),
  phone: z.string().min(6, 'Le numéro de téléphone est obligatoire'),
  email: z.string().email('Adresse email invalide').optional().or(z.literal('')),
  address: z.string().optional().or(z.literal('')),
  nif_rccm: z.string().optional().or(z.literal('')),
  notes: z.string().optional().or(z.literal('')),
});

test('clientSchema succeeds with minimal required fields (Name + Phone in < 10s)', () => {
  const result = clientSchema.safeParse({
    name: 'Établissements Mba',
    phone: '+241 77 12 34 56',
  });
  assert.equal(result.success, true);
});

test('clientSchema fails if name is missing or too short', () => {
  const result = clientSchema.safeParse({
    name: 'A',
    phone: '+241 77 12 34 56',
  });
  assert.equal(result.success, false);
});

test('clientSchema fails if phone is missing or too short', () => {
  const result = clientSchema.safeParse({
    name: 'Établissements Mba',
    phone: '123',
  });
  assert.equal(result.success, false);
});

test('Duplicate client detection identifies match by last 8 digits of phone', () => {
  const existingClients = [
    { id: '1', name: 'Mba & Fils', phone: '+241 77 88 99 00' },
  ];

  function isDuplicatePhone(inputPhone) {
    const cleanInput = inputPhone.replace(/[^0-9]/g, '');
    return existingClients.some(c => {
      const cleanExisting = c.phone.replace(/[^0-9]/g, '');
      return cleanExisting.endsWith(cleanInput.slice(-8));
    });
  }

  assert.equal(isDuplicatePhone('077889900'), true);
  assert.equal(isDuplicatePhone('+241 77 88 99 00'), true);
  assert.equal(isDuplicatePhone('+241 66 11 22 33'), false);
});
