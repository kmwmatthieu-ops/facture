/**
 * Normalise un numéro de téléphone gabonais (+241, 077, 066, etc.)
 * et extrait les 8 derniers chiffres numériques significatifs.
 */
export function normalizeGabonPhone(phoneStr: string): { raw: string; cleanDigits: string; isValid: boolean } {
  if (!phoneStr) return { raw: '', cleanDigits: '', isValid: false };
  const cleanDigits = phoneStr.replace(/[^0-9]/g, '');
  // Au Gabon : 8 chiffres (ex: 77889900 ou 077889900 = 9 chiffres avec le 0 préfixe)
  // Ou format international : 24177889900 (11 chiffres)
  const isValid = cleanDigits.length >= 8 && cleanDigits.length <= 12;
  return {
    raw: phoneStr.trim(),
    cleanDigits: cleanDigits.slice(-8),
    isValid,
  };
}
