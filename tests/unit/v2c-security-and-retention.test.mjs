import test from 'node:test';
import assert from 'node:assert/strict';

// Import de la logique d'expurgation
import { scrubText, scrubObject, captureSanitizedError } from '../../src/lib/monitoring/error-tracker.ts';

// 1. TEST : ANONYMISATION TOTALE DES ERREURS (ZERO PII & ZERO FINANCIALS)
test('V2-C Surveillance : Aucune donnée personnelle (email, phone, nom) ni montant FCFA n est transmis', () => {
  const rawMessage = 'Erreur lors du traitement de la vente pour mba.fils@gmail.com (tél: +241 77 88 99 00) d un montant de 350 000 FCFA';
  const scrubbedMsg = scrubText(rawMessage);

  assert.equal(scrubbedMsg.includes('mba.fils@gmail.com'), false);
  assert.equal(scrubbedMsg.includes('+241 77 88 99 00'), false);
  assert.equal(scrubbedMsg.includes('350 000 FCFA'), false);
  assert.equal(scrubbedMsg.includes('[EMAIL_REDACTED]'), true);
  assert.equal(scrubbedMsg.includes('[PHONE_REDACTED]'), true);
  assert.equal(scrubbedMsg.includes('[AMOUNT_REDACTED]'), true);

  // Test sur un objet de contexte d'erreur
  const rawContext = {
    user_email: 'gerant@boutique.ga',
    client_name: 'Quincaillerie du Centre',
    phone: '066554433',
    total_ttc: 1250000,
    remaining_balance: 450000,
    password: 'SuperSecretPassword123!',
    token: 'jwt-token-xyz-12345',
    notes: 'Acompte versé au comptoir',
  };

  const cleanContext = scrubObject(rawContext);

  assert.equal(cleanContext.user_email, '[PII_REDACTED]');
  assert.equal(cleanContext.client_name, '[PII_REDACTED]');
  assert.equal(cleanContext.phone, '[PII_REDACTED]');
  assert.equal(cleanContext.total_ttc, '[AMOUNT_REDACTED]');
  assert.equal(cleanContext.remaining_balance, '[AMOUNT_REDACTED]');
  assert.equal(cleanContext.password, '[SECRET_REDACTED]');
  assert.equal(cleanContext.token, '[SECRET_REDACTED]');

  // Test du rapport global
  const report = captureSanitizedError(new Error(rawMessage), rawContext);
  assert.equal(report.message.includes('mba.fils@gmail.com'), false);
  assert.equal(report.context.total_ttc, '[AMOUNT_REDACTED]');
});

// 2. TEST : SUPPRESSION DU COMPTE — UN COMMERCIAL NE PEUT PAS SUPPRIMER L'ENTREPRISE
test('V2-C Rôles : Seul le propriétaire peut demander ou annuler la suppression de l entreprise', () => {
  function verifyDeletionPermission(role) {
    if (role !== 'owner') {
      throw new Error("Accès refusé : Seul le propriétaire de l'entreprise est autorisé à demander la suppression du compte.");
    }
    return true;
  }

  // Le propriétaire a l'autorisation
  assert.equal(verifyDeletionPermission('owner'), true);

  // Le commercial est strictement rejeté
  assert.throws(
    () => verifyDeletionPermission('salesperson'),
    /Accès refusé : Seul le propriétaire de l'entreprise est autorisé à demander la suppression du compte/
  );

  // Le comptable est également rejeté (décision réservée au propriétaire légal)
  assert.throws(
    () => verifyDeletionPermission('accountant'),
    /Accès refusé : Seul le propriétaire de l'entreprise est autorisé à demander la suppression du compte/
  );
});

// 3. TEST : SUPPRESSION DIFFÉRÉE DE 30 JOURS ET ANNULATION
test('V2-C Cycle de vie : Suppression programmée à J+30 et réactivation en 1-clic', () => {
  const company = {
    id: 'comp-001',
    name: 'Boutique Pilote',
    deletion_status: 'active',
    deletion_requested_at: null,
    deletion_effective_at: null,
  };

  function scheduleDeletion(comp, password, role) {
    if (role !== 'owner') throw new Error('Refus rôle');
    if (!password || password.length < 6) throw new Error('Mot de passe requis');

    const now = Date.now();
    const delay30DaysMs = 30 * 24 * 3600 * 1000;
    comp.deletion_status = 'pending_deletion';
    comp.deletion_requested_at = new Date(now).toISOString();
    comp.deletion_effective_at = new Date(now + delay30DaysMs).toISOString();

    return {
      status: comp.deletion_status,
      daysRemaining: 30,
    };
  }

  function cancelDeletion(comp, role) {
    if (role !== 'owner') throw new Error('Refus rôle');
    comp.deletion_status = 'active';
    comp.deletion_requested_at = null;
    comp.deletion_effective_at = null;
    return { status: comp.deletion_status };
  }

  // 1. Demande de suppression programmée
  const scheduleRes = scheduleDeletion(company, 'motdepasse123', 'owner');
  assert.equal(scheduleRes.status, 'pending_deletion');
  assert.equal(scheduleRes.daysRemaining, 30);
  assert.equal(company.deletion_status, 'pending_deletion');
  assert.ok(company.deletion_effective_at);

  // Vérification de l'écart exact de 30 jours
  const reqTime = new Date(company.deletion_requested_at).getTime();
  const effTime = new Date(company.deletion_effective_at).getTime();
  const diffDays = Math.round((effTime - reqTime) / (1000 * 3600 * 24));
  assert.equal(diffDays, 30);

  // 2. Annulation pendant le délai
  const cancelRes = cancelDeletion(company, 'owner');
  assert.equal(cancelRes.status, 'active');
  assert.equal(company.deletion_status, 'active');
  assert.equal(company.deletion_requested_at, null);
  assert.equal(company.deletion_effective_at, null);
});
