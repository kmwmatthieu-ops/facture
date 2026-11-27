/**
 * Règle d'arrondi unique en FCFA : entier strict sans centimes
 */
export function roundFCFA(amount: number): number {
  return Math.round(amount);
}

/**
 * Formatage des montants en Franc CFA (FCFA)
 * Montants entiers sans centimes
 */
export function formatFCFA(amount: number | string | null | undefined): string {
  const num = typeof amount === 'string' ? parseInt(amount, 10) : (amount ?? 0);
  if (isNaN(num)) return '0 FCFA';
  
  // Espace fin comme séparateur de milliers
  const formatted = Math.round(num)
    .toString()
    .replace(/\B(?=(\d{3})+(?!\d))/g, ' ');
    
  return `${formatted} FCFA`;
}
