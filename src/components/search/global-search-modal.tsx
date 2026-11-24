'use client';

import React, { useState, useEffect, useTransition } from 'react';
import { useRouter } from 'next/navigation';
import { Search, X, FileText, User, ChevronRight, AlertCircle, ArrowUpRight } from 'lucide-react';
import { formatFCFA } from '@/lib/utils/currency';
import { globalSearchAction } from '@/app/(dashboard)/documents/actions';
import { getClients } from '@/app/(dashboard)/clients/actions';

interface GlobalSearchModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export function GlobalSearchModal({ isOpen, onClose }: GlobalSearchModalProps) {
  const router = useRouter();
  const [query, setQuery] = useState('');
  const [isPending, startTransition] = useTransition();
  const [clients, setClients] = useState<any[]>([]);
  const [documents, setDocuments] = useState<any[]>([]);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key === 'k') {
        e.preventDefault();
        if (isOpen) onClose();
        else {
          // Open handled by parent or custom event
        }
      }
      if (e.key === 'Escape' && isOpen) {
        onClose();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  useEffect(() => {
    if (!query.trim() || query.length < 2) {
      setClients([]);
      setDocuments([]);
      return;
    }

    const timer = setTimeout(() => {
      startTransition(async () => {
        const [docsRes, clientsRes] = await Promise.all([
          globalSearchAction(query),
          getClients(query),
        ]);
        setDocuments(docsRes.documents || []);
        setClients(clientsRes || []);
      });
    }, 150); // Recherche instantanée réactive

    return () => clearTimeout(timer);
  }, [query]);

  if (!isOpen) return null;

  const navigateTo = (url: string) => {
    onClose();
    router.push(url);
  };

  const hasResults = clients.length > 0 || documents.length > 0;

  return (
    <div className="fixed inset-0 z-50 flex items-start justify-center pt-16 sm:pt-24 p-4 bg-slate-900/60 backdrop-blur-sm animate-fadeIn">
      <div className="w-full max-w-2xl rounded-2xl bg-white shadow-2xl border border-slate-200 overflow-hidden flex flex-col max-h-[80vh] animate-scaleUp">
        {/* Barre de saisie */}
        <div className="flex items-center px-4 border-b border-slate-200 h-14 bg-white">
          <Search className="h-5 w-5 text-slate-400 shrink-0 mr-3" />
          <input
            value={query}
            onChange={e => setQuery(e.target.value)}
            placeholder="Tapez un nom, téléphone, N° de document (ex: 0001)..."
            className="w-full bg-transparent text-sm sm:text-base font-medium text-slate-900 placeholder:text-slate-400 focus:outline-none"
            autoFocus
          />
          {query && (
            <button
              onClick={() => setQuery('')}
              className="p-1 rounded-md text-slate-400 hover:text-slate-700"
            >
              <X className="h-4 w-4" />
            </button>
          )}
          <kbd className="hidden sm:inline-block ml-2 rounded bg-slate-100 px-2 py-0.5 text-[10px] font-bold text-slate-500 border border-slate-200">
            Échap
          </kbd>
        </div>

        {/* Résultats */}
        <div className="overflow-y-auto p-4 space-y-4">
          {query.trim().length >= 2 && !hasResults && !isPending && (
            <div className="text-center py-8 text-xs text-slate-500">
              Aucun résultat pour "{query}". Essayez un nom ou les chiffres du numéro de facture.
            </div>
          )}

          {/* Section Clients */}
          {clients.length > 0 && (
            <div>
              <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block mb-2 px-2">
                Clients & Soldes ({clients.length})
              </span>
              <div className="space-y-1">
                {clients.slice(0, 4).map((c: any) => {
                  const due = c.total_due ?? 0;
                  const hasDebt = due > 0;

                  return (
                    <button
                      key={c.id || c.client_id}
                      onClick={() => navigateTo(`/clients/${c.id || c.client_id}`)}
                      className="w-full flex items-center justify-between p-2.5 rounded-xl hover:bg-slate-50 text-left transition-colors group"
                    >
                      <div className="flex items-center gap-3">
                        <div className="h-8 w-8 rounded-lg bg-blue-100 text-blue-700 font-bold flex items-center justify-center shrink-0">
                          <User className="h-4 w-4" />
                        </div>
                        <div>
                          <p className="text-xs font-bold text-slate-900 group-hover:text-blue-700">
                            {c.name || c.client_name}
                          </p>
                          <p className="text-[11px] text-slate-500">{c.phone || c.client_phone}</p>
                        </div>
                      </div>

                      <div className="text-right">
                        <span className={`text-xs font-black font-mono block ${hasDebt ? 'text-red-600' : 'text-emerald-700'}`}>
                          Solde : {formatFCFA(due)}
                        </span>
                        <span className="text-[10px] text-slate-400 group-hover:text-blue-600 flex items-center gap-0.5 justify-end">
                          Fiche client <ChevronRight className="h-3 w-3" />
                        </span>
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {/* Section Documents */}
          {documents.length > 0 && (
            <div>
              <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block mb-2 px-2">
                Documents de facturation ({documents.length})
              </span>
              <div className="space-y-1">
                {documents.map((d: any) => (
                  <button
                    key={d.id}
                    onClick={() => navigateTo(`/documents/${d.id}`)}
                    className="w-full flex items-center justify-between p-2.5 rounded-xl hover:bg-slate-50 text-left transition-colors group"
                  >
                    <div className="flex items-center gap-3">
                      <div className="h-8 w-8 rounded-lg bg-slate-100 text-slate-700 font-mono font-bold flex items-center justify-center shrink-0">
                        <FileText className="h-4 w-4" />
                      </div>
                      <div>
                        <div className="flex items-center gap-2">
                          <span className="text-xs font-black font-mono text-blue-900 group-hover:text-blue-700">
                            {d.document_number}
                          </span>
                          <span className="text-[10px] font-medium text-slate-400">
                            {d.client_name}
                          </span>
                        </div>
                        <p className="text-[11px] text-slate-500">
                          Total : {formatFCFA(d.total_ttc)}
                        </p>
                      </div>
                    </div>

                    <div className="text-right">
                      <span className="text-xs font-bold text-slate-900 font-mono block">
                        {d.remaining_balance > 0 ? (
                          <span className="text-red-600">Dû : {formatFCFA(d.remaining_balance)}</span>
                        ) : (
                          <span className="text-emerald-700">Soldé</span>
                        )}
                      </span>
                      <span className="text-[10px] text-slate-400 group-hover:text-blue-600 flex items-center gap-0.5 justify-end">
                        Voir document <ChevronRight className="h-3 w-3" />
                      </span>
                    </div>
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Pied du modal */}
        <div className="bg-slate-50 px-4 py-2.5 border-t border-slate-200 flex justify-between items-center text-[11px] text-slate-500">
          <span>Recherche instantanée &lt; 5s dans tous vos clients et documents</span>
          <button
            onClick={onClose}
            className="font-bold text-slate-700 hover:text-slate-900"
          >
            Fermer
          </button>
        </div>
      </div>
    </div>
  );
}
