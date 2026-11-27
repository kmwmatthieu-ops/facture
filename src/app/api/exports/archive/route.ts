import { NextResponse } from 'next/server';
import { createClient } from '@/lib/supabase/server';

export async function GET() {
  try {
    const supabase = await createClient();
    const { data: { user } } = await supabase.auth.getUser();

    let companyId = '11111111-1111-1111-1111-111111111111';
    let role = 'owner';

    if (user) {
      const { data: profile } = await supabase
        .from('profiles')
        .select('company_id, role')
        .eq('id', user.id)
        .single();

      if (profile) {
        companyId = profile.company_id;
        role = profile.role;
      }
    }

    if (role === 'salesperson') {
      return NextResponse.json({ error: 'Accès refusé' }, { status: 403 });
    }

    // Récupération de l'intégralité des données de l'entreprise
    const [
      { data: company },
      { data: clients },
      { data: documents },
      { data: payments },
    ] = await Promise.all([
      supabase.from('companies').select('*').eq('id', companyId).single(),
      supabase.from('clients').select('*').eq('company_id', companyId),
      supabase.from('documents').select('*, document_items(*)').eq('company_id', companyId),
      supabase.from('payments').select('*').eq('company_id', companyId),
    ]);

    const archive = {
      export_date: new Date().toISOString(),
      metadata: {
        application: 'Invoice Manager',
        legal_notice: 'Archive complète des données d’entreprise. Conservation légale recommandée : 10 ans (OHADA / CGI Gabon).',
      },
      company: company || { name: 'Entreprise Pilote', id: companyId },
      clients: clients || [],
      documents: documents || [],
      payments: payments || [],
    };

    const jsonString = JSON.stringify(archive, null, 2);
    const fileName = `archive_complete_facture_${new Date().toISOString().split('T')[0]}.json`;

    return new NextResponse(jsonString, {
      status: 200,
      headers: {
        'Content-Type': 'application/json; charset=utf-8',
        'Content-Disposition': `attachment; filename="${fileName}"`,
      },
    });
  } catch (err: any) {
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}
