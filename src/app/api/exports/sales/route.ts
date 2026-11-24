import { NextResponse } from 'next/server';
import { getDocuments } from '@/app/(dashboard)/documents/actions';
import { getCompanySettings } from '@/app/(dashboard)/parametres/actions';

export async function GET() {
  const documents = await getDocuments();
  const company = await getCompanySettings();

  // En-têtes CSV normés pour la comptabilité (séparateur point-virgule pour Excel français)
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

  const rows = documents.map(d => {
    return [
      `"${d.issue_date}"`,
      `"${d.document_number}"`,
      `"${d.sale_type === 'cash' ? 'Comptant' : 'Crédit'}"`,
      `"${d.client_name.replace(/"/g, '""')}"`,
      `"${d.client_phone || ''}"`,
      d.total_ht,
      d.tax_amount,
      d.total_ttc,
      d.total_paid,
      d.remaining_balance,
      `"${d.status}"`,
      `"${d.due_date}"`,
      `"Document de gestion (Option A - Non certifié DGI)"`,
    ].join(';');
  });

  // UTF-8 BOM pour ouverture correcte des caractères accentués sous Excel
  const bom = '\uFEFF';
  const csvContent = bom + [headers.join(';'), ...rows].join('\r\n');

  const today = new Date().toISOString().split('T')[0];
  const filename = `journal_ventes_${company.name.replace(/[^a-zA-Z0-9]/g, '_')}_${today}.csv`;

  return new NextResponse(csvContent, {
    status: 200,
    headers: {
      'Content-Type': 'text/csv; charset=utf-8',
      'Content-Disposition': `attachment; filename="${filename}"`,
    },
  });
}
