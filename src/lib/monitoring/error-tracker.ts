/**
 * ============================================================================
 * SURVEILLANCE DES ERREURS EN PRODUCTION — ZERO PII & ZERO FINANCIALS
 * Invoice Manager - Gabon (FCFA)
 * ============================================================================
 * Filtre impératif : aucune adresse e-mail, aucun numéro de téléphone,
 * aucun nom de client et aucun montant financier n'est transmis au service
 * de monitoring (Sentry ou console de télémétrie).
 */

const EMAIL_REGEX = /[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}/g;
const PHONE_REGEX = /(?:\+241|00241|0)?[-\s.]*[0-9]{2}(?:[-\s.]*[0-9]{2}){3}/g;
const CURRENCY_REGEX = /\b\d{1,3}(?:[\s.,]\d{3})*\s*(?:FCFA|XAF|CFA|francs?)\b/gi;

const FINANCIAL_KEYS = ['amount', 'total', 'total_ht', 'total_ttc', 'remaining_balance', 'balance', 'price', 'unit_price', 'solde', 'acompte'];
const SENSITIVE_KEYS = ['password', 'secret', 'token', 'access_token', 'authorization', 'api_key', 'apikey', 'cookie'];
const PII_KEYS = ['client_name', 'clientname', 'customer_name', 'full_name', 'fullname', 'name', 'phone', 'email', 'adresse', 'address'];

/**
 * Expurgation stricte des chaînes de caractères
 */
export function scrubText(text: string): string {
  if (!text || typeof text !== 'string') return '';
  return text
    .replace(EMAIL_REGEX, '[EMAIL_REDACTED]')
    .replace(PHONE_REGEX, '[PHONE_REDACTED]')
    .replace(CURRENCY_REGEX, '[AMOUNT_REDACTED]');
}

/**
 * Expurgation récursive des objets et dictionnaires de contexte
 */
export function scrubObject<T>(data: T): T {
  if (!data || typeof data !== 'object') {
    if (typeof data === 'string') {
      return scrubText(data) as unknown as T;
    }
    return data;
  }

  if (Array.isArray(data)) {
    return data.map(item => scrubObject(item)) as unknown as T;
  }

  const cleaned: Record<string, any> = {};

  for (const [key, value] of Object.entries(data)) {
    const lowerKey = key.toLowerCase();

    // 1. Secrets et mots de passe
    if (SENSITIVE_KEYS.some(k => lowerKey.includes(k))) {
      cleaned[key] = '[SECRET_REDACTED]';
      continue;
    }

    // 2. Montants financiers
    if (FINANCIAL_KEYS.some(k => lowerKey === k || lowerKey.endsWith(`_${k}`))) {
      cleaned[key] = '[AMOUNT_REDACTED]';
      continue;
    }

    // 3. Données personnelles nominatives
    if (PII_KEYS.some(k => lowerKey === k || lowerKey.endsWith(`_${k}`))) {
      cleaned[key] = '[PII_REDACTED]';
      continue;
    }

    // 4. Chaîne libre : filtrage regex
    if (typeof value === 'string') {
      cleaned[key] = scrubText(value);
    } else if (typeof value === 'object' && value !== null) {
      cleaned[key] = scrubObject(value);
    } else {
      cleaned[key] = value;
    }
  }

  return cleaned as T;
}

export interface SanitizedErrorReport {
  message: string;
  name: string;
  stack?: string;
  context?: Record<string, any>;
  timestamp: string;
  environment: string;
}

/**
 * Capture et envoi sécurisé d'une erreur
 */
export function captureSanitizedError(error: unknown, context?: Record<string, any>): SanitizedErrorReport {
  const err = error instanceof Error ? error : new Error(String(error));

  const sanitizedReport: SanitizedErrorReport = {
    name: err.name || 'Error',
    message: scrubText(err.message || 'Unknown error'),
    stack: err.stack ? scrubText(err.stack) : undefined,
    context: context ? scrubObject(context) : undefined,
    timestamp: new Date().toISOString(),
    environment: process.env.NODE_ENV || 'production',
  };

  // Si Sentry DSN est configuré dans l'environnement, on transmet le rapport propre
  const sentryDsn = process.env.NEXT_PUBLIC_SENTRY_DSN || process.env.SENTRY_DSN;
  if (sentryDsn) {
    try {
      // Transmission anonymisée vers l'API Sentry
      if (typeof window !== 'undefined' && (window as any).Sentry) {
        (window as any).Sentry.captureEvent({
          message: sanitizedReport.message,
          level: 'error',
          extra: sanitizedReport.context,
          tags: { sanitized: 'true', app: 'invoice-manager' },
        });
      }
    } catch {
      // Silencieux pour ne pas impacter l'utilisateur
    }
  }

  return sanitizedReport;
}
