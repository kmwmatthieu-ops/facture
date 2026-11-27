import React from 'react';
import { notFound } from 'next/navigation';
import { getDocumentByShareToken } from '@/app/(dashboard)/documents/actions';
import { getCompanySettings } from '@/app/(dashboard)/parametres/actions';
import { DocumentView } from '@/components/documents/document-view';

export default async function PublicDocumentSharePage({
  params,
}: {
  params: Promise<{ token: string }>;
}) {
  const { token } = await params;
  const document = await getDocumentByShareToken(token);
  const company = await getCompanySettings();

  if (!document) {
    notFound();
  }

  if ((document as any).expired) {
    return (
      <div className="min-h-screen flex items-center justify-center p-4 bg-slate-100">
        <div className="w-full max-w-md rounded-2xl bg-white p-6 sm:p-8 shadow-lg border border-slate-200 text-center space-y-3">
          <div className="h-12 w-12 rounded-full bg-amber-100 text-amber-700 flex items-center justify-center mx-auto text-xl font-bold">
            !
          </div>
          <h1 className="text-lg font-black text-slate-900">Lien de consultation expiré</h1>
          <p className="text-xs text-slate-500 leading-relaxed">
            Par mesure de sécurité et de protection de vos données, ce lien temporaire a expiré (validité de 30 jours dépassée).
          </p>
          <p className="text-xs text-slate-700 font-semibold pt-2">
            Veuillez contacter {company.name} au {company.phone} pour recevoir un nouveau lien actualisé.
          </p>
        </div>
      </div>
    );
  }

  if ((document as any).error) {
    return (
      <div className="min-h-screen flex items-center justify-center p-4 bg-slate-100">
        <div className="w-full max-w-md rounded-2xl bg-white p-6 shadow-lg border border-slate-200 text-center space-y-3">
          <p className="text-xs font-semibold text-red-600">{(document as any).error}</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-100 py-6 px-3 sm:px-6">
      <div className="max-w-4xl mx-auto space-y-4">
        {/* En-tête simple pour le client externe */}
        <div className="text-center pb-2">
          <p className="text-xs font-semibold text-slate-500">
            Document de gestion commerciale partagé par <strong>{company.name}</strong>
          </p>
        </div>

        <DocumentView document={document} company={company} isPublic={true} />
      </div>
    </div>
  );
}
