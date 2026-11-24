import React from 'react';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { getDocumentById } from '../actions';
import { getCompanySettings } from '@/app/(dashboard)/parametres/actions';
import { DocumentView } from '@/components/documents/document-view';
import { ArrowLeft, PlusCircle } from 'lucide-react';
import { Button } from '@/components/ui/button';

export default async function DocumentDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const document = await getDocumentById(id);
  const company = await getCompanySettings();

  if (!document) {
    notFound();
  }

  return (
    <div className="max-w-4xl mx-auto space-y-4">
      <div className="flex items-center justify-between print:hidden">
        <Link
          href="/documents"
          className="flex items-center gap-1.5 text-xs font-semibold text-slate-600 hover:text-slate-900"
        >
          <ArrowLeft className="h-4 w-4" />
          Retour aux documents
        </Link>

        <Link href="/documents/new">
          <Button size="sm" className="bg-emerald-700 hover:bg-emerald-800 text-white gap-1.5 font-bold shadow-sm">
            <PlusCircle className="h-4 w-4" />
            Nouvelle vente (&lt; 1 min)
          </Button>
        </Link>
      </div>

      <DocumentView document={document} company={company} />
    </div>
  );
}
