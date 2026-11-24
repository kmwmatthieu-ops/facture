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
