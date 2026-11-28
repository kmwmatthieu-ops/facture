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
    <div className="fixed inset-0 z-50 flex items-start justify-center pt-16 sm:pt-24 p-4 bg-black/60 backdrop-blur-sm animate-fadeIn">
      <div className="w-full max-w-2xl rounded-2xl bg-[#FCFAF7] dark:bg-[#181D24] shadow-2xl border border-stone-200/80 dark:border-slate-800 overflow-hidden flex flex-col max-h-[80vh] animate-scaleUp transition-colors">
        {/* Barre de saisie */}
        <div className="flex items-center px-4 border-b border-stone-200/80 dark:border-slate-800 h-14 bg-white/70 dark:bg-[#12151B]">
          <Search className="h-5 w-5 text-stone-400 dark:text-slate-500 shrink-0 mr-3" />
          <input
            value={query}
            onChange={e => setQuery(e.target.value)}
            placeholder="Tapez un nom, téléphone, N° de document (ex: 0001)..."
            className="w-full bg-transparent text-sm sm:text-base font-medium text-stone-900 dark:text-slate-100 placeholder:text-stone-400 dark:placeholder:text-slate-500 focus:outline-none"
            autoFocus
          />
          {query && (
            <button
              onClick={() => setQuery('')}
              className="p-1 rounded-md text-stone-400 hover:text-stone-700 dark:text-slate-500 dark:hover:text-slate-300"
            >
              <X className="h-4 w-4" />
            </button>
          )}
          <kbd className="hidden sm:inline-block ml-2 rounded bg-stone-100 dark:bg-slate-800 px-2 py-0.5 text-[10px] font-bold text-stone-500 dark:text-slate-400 border border-stone-200 dark:border-slate-700">
            Échap
          </kbd>
        </div>

        {/* Résultats */}
        <div className="overflow-y-auto p-4 space-y-4">
          {query.trim().length >= 2 && !hasResults && !isPending && (
            <div className="text-center py-8 text-xs text-stone-500 dark:text-slate-400">
              Aucun résultat pour "{query}". Essayez un nom ou les chiffres du numéro de facture.
            </div>
          )}

          {/* Section Clients */}
          {clients.length > 0 && (
            <div>
              <span className="text-[10px] font-bold text-stone-400 dark:text-slate-500 uppercase tracking-wider block mb-2 px-2">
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
                      className="w-full flex items-center justify-between p-2.5 rounded-xl hover:bg-stone-100/70 dark:hover:bg-slate-800/60 text-left transition-colors group"
                    >
                      <div className="flex items-center gap-3">
                        <div className="h-8 w-8 rounded-lg bg-blue-100 dark:bg-blue-950 text-blue-700 dark:text-blue-300 font-bold flex items-center justify-center shrink-0">
                          <User className="h-4 w-4" />
                        </div>
                        <div>
                          <p className="text-xs font-bold text-stone-900 dark:text-slate-100 group-hover:text-blue-700 dark:group-hover:text-blue-400">
                            {c.name || c.client_name}
                          </p>
                          <p className="text-[11px] text-stone-500 dark:text-slate-400">{c.phone || c.client_phone}</p>
                        </div>
                      </div>

                      <div className="text-right">
                        <span className={`text-xs font-black font-mono block ${hasDebt ? 'text-red-600 dark:text-red-400' : 'text-emerald-700 dark:text-emerald-400'}`}>
                          Solde : {formatFCFA(due)}
                        </span>
                        <span className="text-[10px] text-stone-400 dark:text-slate-500 group-hover:text-blue-600 dark:group-hover:text-blue-400 flex items-center gap-0.5 justify-end">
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
              <span className="text-[10px] font-bold text-stone-400 dark:text-slate-500 uppercase tracking-wider block mb-2 px-2">
                Documents récents ({documents.length})
              </span>
              <div className="space-y-1">
                {documents.slice(0, 5).map((d: any) => {
                  const isSettled = (d.remaining_balance ?? 0) <= 0;

                  return (
                    <button
                      key={d.id}
                      onClick={() => navigateTo(`/documents/${d.id}`)}
                      className="w-full flex items-center justify-between p-2.5 rounded-xl hover:bg-stone-100/70 dark:hover:bg-slate-800/60 text-left transition-colors group"
                    >
                      <div className="flex items-center gap-3">
                        <div className="h-8 w-8 rounded-lg bg-emerald-100 dark:bg-emerald-950 text-emerald-700 dark:text-emerald-300 font-bold flex items-center justify-center shrink-0">
                          <FileText className="h-4 w-4" />
                        </div>
                        <div>
                          <p className="text-xs font-bold text-stone-900 dark:text-slate-100 group-hover:text-blue-700 dark:group-hover:text-blue-400">
                            {d.document_number} — {d.client_name}
                          </p>
                          <p className="text-[11px] text-stone-500 dark:text-slate-400">
                            Total : {formatFCFA(d.total_ttc)} • {d.issue_date}
                          </p>
                        </div>
                      </div>

                      <div className="text-right">
                        <span className={`text-xs font-mono font-bold block ${isSettled ? 'text-emerald-700 dark:text-emerald-400' : 'text-red-600 dark:text-red-400'}`}>
                          {isSettled ? 'RÉGLÉ' : `Reste: ${formatFCFA(d.remaining_balance)}`}
                        </span>
                        <span className="text-[10px] text-stone-400 dark:text-slate-500 group-hover:text-blue-600 dark:group-hover:text-blue-400 flex items-center gap-0.5 justify-end">
                          Consulter <ArrowUpRight className="h-3 w-3" />
                        </span>
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
