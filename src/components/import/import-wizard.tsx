'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { 
  UploadCloud, 
  FileSpreadsheet, 
  Download, 
  CheckCircle2, 
  AlertTriangle, 
  XCircle, 
  ArrowRight, 
  RotateCcw, 
  Trash2,
  HelpCircle,
  FileText
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { formatFCFA } from '@/lib/utils/currency';
import { 
  validateImportRowsAction, 
  confirmImportAction, 
  revertImportBatchAction,
  RawImportRow, 
  ValidatedRowResult, 
  ValidationSummary, 
  ImportBatchRecord 
} from '@/app/(dashboard)/import/actions';

interface ImportWizardProps {
  initialBatches: ImportBatchRecord[];
  userRole?: string;
}

export function ImportWizard({ initialBatches, userRole = 'owner' }: ImportWizardProps) {
  const [step, setStep] = useState<1 | 2 | 3 | 4>(1);
  const [fileName, setFileName] = useState<string>('');
  const [rawText, setRawText] = useState<string>('');
  const [headers, setHeaders] = useState<string[]>([]);
  const [parsedRows, setParsedRows] = useState<string[][]>([]);
  
  // Mapping colonnes
  const [columnMap, setColumnMap] = useState<{
    nameCol: number;
    phoneCol: number;
    balanceCol: number;
    dueCol: number;
    addressCol: number;
    emailCol: number;
    notesCol: number;
  }>({
    nameCol: 0,
    phoneCol: 1,
    balanceCol: 2,
    dueCol: 3,
    addressCol: 4,
    emailCol: 5,
    notesCol: 6,
  });

  // Validation
  const [isValidating, setIsValidating] = useState(false);
  const [validationSummary, setValidationSummary] = useState<ValidationSummary | null>(null);
  const [validationResults, setValidationResults] = useState<ValidatedRowResult[]>([]);

  // Confirmation
  const [isImporting, setIsImporting] = useState(false);
  const [importSuccessMessage, setImportSuccessMessage] = useState<string | null>(null);
  const [batches, setBatches] = useState<ImportBatchRecord[]>(initialBatches);
  const [revertingBatchId, setRevertingBatchId] = useState<string | null>(null);
  const [actionError, setActionError] = useState<string | null>(null);

  // Téléchargement du modèle CSV type Google Sheets
  const downloadTemplate = () => {
    const csvContent = 
`Nom Client;Téléphone;Solde FCFA;Date Échéance;Adresse;Email;Notes
"Quincaillerie Moderne";"077889900";150000;"2026-12-15";"Marché Mont-Bouët";"contact@quincaillerie.ga";"Reprise solde facture antérieure"
"Établissements Mba & Fils";"066554433";320000;"2026-12-20";"Quartier Louis";"mba.fils@gmail.com";"Reprise solde initial Google Sheets"
"Société Gabonaise de Services";"074112233";45000;"2026-12-10";"Centre-ville";"";"Prestation non soldée"`;

    const blob = new Blob(["\uFEFF" + csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.setAttribute('download', 'modele_reprise_soldes_clients.csv');
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  // Traitement du fichier téléversé
  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    setActionError(null);
    const file = e.target.files?.[0];
    if (!file) return;

    setFileName(file.name);
    const reader = new FileReader();
    reader.onload = (event) => {
      const content = event.target?.result as string;
      if (!content) return;
      setRawText(content);
      parseFileContent(content);
    };
    reader.readAsText(file, 'utf-8');
  };

  // Découpage CSV/TSV
  const parseFileContent = (content: string) => {
    const lines = content.split(/\r?\n/).filter(line => line.trim().length > 0);
    if (lines.length < 2) {
      setActionError("Le fichier est vide ou ne comporte pas de données après l'en-tête.");
      return;
    }

    // Détection du délimiteur (point-virgule, virgule ou tabulation)
    const firstLine = lines[0];
    let delimiter = ';';
    if (firstLine.includes('\t')) delimiter = '\t';
    else if (firstLine.includes(';') && !firstLine.includes(',')) delimiter = ';';
    else if (firstLine.includes(',') && !firstLine.includes(';')) delimiter = ',';

    const cleanCell = (c: string) => c.replace(/^["']|["']$/g, '').trim();

    const headerCols = firstLine.split(delimiter).map(cleanCell);
    setHeaders(headerCols);

    const rows = lines.slice(1).map(l => l.split(delimiter).map(cleanCell));
    setParsedRows(rows);

    // Auto-détection des colonnes courantes
    const findIndex = (keywords: string[]) => {
      return headerCols.findIndex(h => keywords.some(k => h.toLowerCase().includes(k)));
    };

    setColumnMap({
      nameCol: Math.max(0, findIndex(['nom', 'client', 'société', 'raison'])),
      phoneCol: Math.max(0, findIndex(['tél', 'phone', 'contact', 'mobile', 'numéro'])),
      balanceCol: Math.max(0, findIndex(['solde', 'montant', 'dû', 'créance', 'ttc'])),
      dueCol: findIndex(['échéance', 'date', 'echeance']),
      addressCol: findIndex(['adresse', 'ville', 'quartier', 'lieu']),
      emailCol: findIndex(['mail', 'courriel']),
      notesCol: findIndex(['note', 'commentaire', 'remarque', 'motif']),
    });

    setStep(2);
  };

  // Étape 2 vers Étape 3 : Lancer la validation ligne par ligne
  const handleValidateMapping = async () => {
    setIsValidating(true);
    setActionError(null);

    const formattedRows: RawImportRow[] = parsedRows.map(cols => ({
      name: cols[columnMap.nameCol] || '',
      phone: cols[columnMap.phoneCol] || '',
      opening_balance: cols[columnMap.balanceCol] || '0',
      due_date: columnMap.dueCol >= 0 ? cols[columnMap.dueCol] : undefined,
      address: columnMap.addressCol >= 0 ? cols[columnMap.addressCol] : undefined,
      email: columnMap.emailCol >= 0 ? cols[columnMap.emailCol] : undefined,
      notes: columnMap.notesCol >= 0 ? cols[columnMap.notesCol] : undefined,
    }));

    try {
      const res = await validateImportRowsAction(formattedRows, undefined, userRole);
      setValidationSummary(res.summary);
      setValidationResults(res.results);
      setStep(3);
    } catch (err: any) {
      setActionError(err.message || 'Erreur lors de la validation des données.');
    } finally {
      setIsValidating(false);
    }
  };

  // Étape 4 : Confirmer l'enregistrement réel
  const handleConfirmImport = async () => {
    if (!validationSummary || validationResults.length === 0) return;
    setIsImporting(true);
    setActionError(null);

    const validRowsToSave = validationResults
      .filter(r => r.isValid)
      .map(r => ({
        ...r.data,
        existingClientId: r.existingClientId,
      }));

    try {
      const res = await confirmImportAction(fileName, validRowsToSave, userRole);
      if (res.success) {
        setImportSuccessMessage(
          `Importation réussie ! ${res.clientsCreated} clients et ${res.balancesImported} créances de reprise de solde créés pour un montant total de ${formatFCFA(res.totalAmount)}.`
        );
        setStep(4);
        // Rafraîchir les lots
        setBatches(prev => [
          {
            id: res.batchId,
            company_id: 'current',
            file_name: fileName,
            clients_created_count: res.clientsCreated,
            balances_imported_count: res.balancesImported,
            total_amount: res.totalAmount,
            status: 'completed',
            created_at: new Date().toISOString(),
            can_revert: true,
          },
          ...prev,
        ]);
      } else {
        setActionError(res.error || "Une erreur est survenue lors de l'enregistrement.");
      }
    } catch (err: any) {
      setActionError(err.message || "Erreur lors de l'enregistrement de l'import.");
    } finally {
      setIsImporting(false);
    }
  };

  // Annuler un lot d'import
  const handleRevertBatch = async (batchId: string) => {
    if (!confirm('Êtes-vous sûr de vouloir annuler complètement cet import ? Les créances associées et les clients sans mouvement seront supprimés.')) {
      return;
    }

    setRevertingBatchId(batchId);
    setActionError(null);

    try {
      const res = await revertImportBatchAction(batchId, undefined, userRole);
      if (res.success) {
        alert(res.message);
        setBatches(prev => prev.map(b => b.id === batchId ? { ...b, status: 'reverted', can_revert: false } : b));
      } else {
        alert(res.error);
      }
    } catch (err: any) {
      alert(err.message || "Erreur lors de l'annulation du lot.");
    } finally {
      setRevertingBatchId(null);
    }
  };

  // Réinitialiser le wizard
  const handleReset = () => {
    setStep(1);
    setFileName('');
    setRawText('');
    setHeaders([]);
    setParsedRows([]);
    setValidationSummary(null);
    setValidationResults([]);
    setImportSuccessMessage(null);
    setActionError(null);
  };

  return (
    <div className="space-y-8">
      {/* Messages d'erreur globaux */}
      {actionError && (
        <div className="rounded-xl border border-red-200 bg-red-50 p-4 text-xs text-red-800 flex items-start gap-3">
          <AlertTriangle className="h-5 w-5 text-red-600 shrink-0" />
          <div>
            <p className="font-bold">Attention</p>
            <p>{actionError}</p>
          </div>
        </div>
      )}

      {/* Étapes Wizard */}
      <div className="flex items-center justify-between border-b border-slate-200 pb-4">
        {[
          { num: 1, label: '1. Fichier' },
          { num: 2, label: '2. Mappage colonnes' },
          { num: 3, label: '3. Aperçu & Erreurs' },
          { num: 4, label: '4. Confirmation' },
        ].map((s) => (
          <div key={s.num} className="flex items-center gap-2">
            <span
              className={`flex h-7 w-7 items-center justify-center rounded-full text-xs font-bold ${
                step === s.num
                  ? 'bg-blue-700 text-white shadow-sm'
                  : step > s.num
                  ? 'bg-emerald-600 text-white'
                  : 'bg-slate-100 text-slate-500'
              }`}
            >
              {step > s.num ? '✓' : s.num}
            </span>
            <span className={`text-xs font-semibold hidden sm:inline ${step === s.num ? 'text-slate-900 font-bold' : 'text-slate-500'}`}>
              {s.label}
            </span>
          </div>
        ))}
      </div>

      {/* ÉTAPE 1 : CHOIX DU FICHIER */}
      {step === 1 && (
        <Card className="p-6 space-y-6 border-stone-200/80 bg-[#FCFAF7] dark:border-slate-800 dark:bg-[#181D24]">
          <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
            <div>
              <h2 className="text-base font-black text-stone-900 dark:text-slate-100 tracking-tight">
                Importer vos clients & créances en cours (Excel / Google Sheets)
              </h2>
              <p className="text-xs text-stone-500 dark:text-slate-400 mt-1">
                Importez votre fichier existant pour créer vos clients et leurs soldes d'ouverture sans ressaisie.
              </p>
            </div>
            <div className="flex items-center gap-2 shrink-0">
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={downloadTemplate}
                className="gap-2 text-xs border-stone-300 text-stone-800 hover:bg-stone-100 dark:border-slate-700 dark:text-slate-200 dark:hover:bg-slate-800"
              >
                <Download className="h-4 w-4 text-emerald-700 dark:text-emerald-400" />
                Télécharger modèle (Excel / CSV)
              </Button>
            </div>
          </div>

          {/* Explication pédagogique CSV vs Excel */}
          <div className="rounded-xl border border-blue-200 bg-blue-50/70 dark:border-blue-900/40 dark:bg-blue-950/20 p-3 text-xs text-blue-900 dark:text-blue-300 space-y-1">
            <p className="font-bold flex items-center gap-1.5">
              <HelpCircle className="h-3.5 w-3.5 text-blue-700 dark:text-blue-400" />
              Pourquoi ce modèle au format CSV compatible Excel ?
            </p>
            <p className="text-[11px] leading-relaxed text-blue-800 dark:text-blue-200">
              Le format CSV encodé en UTF-8 avec séparateur point-virgule (<strong>;</strong>) s'ouvre directement avec <strong>Microsoft Excel</strong>, <strong>Google Sheets</strong> et LibreOffice. C'est le standard mondial le plus fiable pour garantir que vos numéros de téléphone (ex. <em>077889900</em>) et montants en FCFA ne soient jamais tronqués par les formules Excel.
            </p>
          </div>

          <div className="rounded-2xl border-2 border-dashed border-stone-300 dark:border-slate-700 p-8 text-center bg-stone-50/60 dark:bg-slate-900/40 hover:bg-amber-50/30 hover:border-amber-400 transition-colors">
            <input
              type="file"
              id="file-upload"
              accept=".csv,.txt,.tsv"
              onChange={handleFileUpload}
              className="hidden"
            />
            <label htmlFor="file-upload" className="cursor-pointer flex flex-col items-center justify-center">
              <div className="h-14 w-14 rounded-2xl bg-amber-100 text-amber-800 dark:bg-amber-950/60 dark:text-amber-300 flex items-center justify-center mb-3 shadow-inner">
                <UploadCloud className="h-8 w-8" />
              </div>
              <p className="text-sm font-bold text-stone-900 dark:text-slate-100">
                Cliquez pour choisir votre fichier Excel/CSV ou glissez-le ici
              </p>
              <p className="text-xs text-stone-500 dark:text-slate-400 mt-1">
                Fichiers acceptés : export Google Sheets (CSV), Excel (.csv). Séparateur point-virgule ou virgule.
              </p>
            </label>
          </div>

          <div className="rounded-xl border border-amber-200 bg-amber-50 p-3.5 text-xs text-amber-900 flex items-start gap-2.5">
            <HelpCircle className="h-4 w-4 text-amber-700 shrink-0 mt-0.5" />
            <div className="space-y-1">
              <p className="font-bold text-amber-950">Règle de sécurité stricte :</p>
              <p>
                Rien n'est enregistré dans votre base de données avant votre confirmation finale à l'étape 4. Vous pourrez vérifier chaque ligne, corriger les erreurs et valider les totaux.
              </p>
            </div>
          </div>
        </Card>
      )}

      {/* ÉTAPE 2 : MAPPAGE DES COLONNES */}
      {step === 2 && (
        <Card className="p-6 space-y-6">
          <div>
            <div className="flex items-center justify-between">
              <h2 className="text-base font-black text-slate-900 tracking-tight">
                2. Associer les colonnes de votre fichier ({fileName})
              </h2>
              <Badge variant="default" className="text-xs">
                {parsedRows.length} lignes détectées
              </Badge>
            </div>
            <p className="text-xs text-slate-500 mt-1">
              Vérifiez la correspondance entre les colonnes de votre fichier et les données d'Invoice Manager.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">
                Nom du client * (Obligatoire)
              </label>
              <select
                value={columnMap.nameCol}
                onChange={(e) => setColumnMap({ ...columnMap, nameCol: Number(e.target.value) })}
                className="w-full text-xs rounded-lg border border-slate-300 p-2.5 bg-white font-medium"
              >
                {headers.map((h, i) => (
                  <option key={i} value={i}>{h} (Col {i + 1})</option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">
                Numéro de téléphone * (Obligatoire)
              </label>
              <select
                value={columnMap.phoneCol}
                onChange={(e) => setColumnMap({ ...columnMap, phoneCol: Number(e.target.value) })}
                className="w-full text-xs rounded-lg border border-slate-300 p-2.5 bg-white font-medium"
              >
                {headers.map((h, i) => (
                  <option key={i} value={i}>{h} (Col {i + 1})</option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">
                Solde / Créance d'ouverture en FCFA * (Entier)
              </label>
              <select
                value={columnMap.balanceCol}
                onChange={(e) => setColumnMap({ ...columnMap, balanceCol: Number(e.target.value) })}
                className="w-full text-xs rounded-lg border border-slate-300 p-2.5 bg-white font-medium"
              >
                {headers.map((h, i) => (
                  <option key={i} value={i}>{h} (Col {i + 1})</option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">
                Date d'échéance (Optionnel)
              </label>
              <select
                value={columnMap.dueCol}
                onChange={(e) => setColumnMap({ ...columnMap, dueCol: Number(e.target.value) })}
                className="w-full text-xs rounded-lg border border-slate-300 p-2.5 bg-white font-medium"
              >
                <option value={-1}>-- Aucune (défaut : +30 jours) --</option>
                {headers.map((h, i) => (
                  <option key={i} value={i}>{h} (Col {i + 1})</option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">
                Adresse / Quartier (Optionnel)
              </label>
              <select
                value={columnMap.addressCol}
                onChange={(e) => setColumnMap({ ...columnMap, addressCol: Number(e.target.value) })}
                className="w-full text-xs rounded-lg border border-slate-300 p-2.5 bg-white font-medium"
              >
                <option value={-1}>-- Aucune --</option>
                {headers.map((h, i) => (
                  <option key={i} value={i}>{h} (Col {i + 1})</option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">
                Notes / Motif de la créance (Optionnel)
              </label>
              <select
                value={columnMap.notesCol}
                onChange={(e) => setColumnMap({ ...columnMap, notesCol: Number(e.target.value) })}
                className="w-full text-xs rounded-lg border border-slate-300 p-2.5 bg-white font-medium"
              >
                <option value={-1}>-- Aucune (défaut : « Reprise de solde initial ») --</option>
                {headers.map((h, i) => (
                  <option key={i} value={i}>{h} (Col {i + 1})</option>
                ))}
              </select>
            </div>
          </div>

          <div className="flex justify-between items-center pt-4 border-t border-slate-200">
            <Button variant="ghost" size="sm" onClick={() => setStep(1)}>
              ← Choisir un autre fichier
            </Button>
            <Button
              onClick={handleValidateMapping}
              disabled={isValidating}
              className="gap-2 bg-blue-700 hover:bg-blue-800 text-white font-bold"
            >
              {isValidating ? 'Vérification en cours...' : 'Analyser et afficher l\'aperçu →'}
            </Button>
          </div>
        </Card>
      )}

      {/* ÉTAPE 3 : APERÇU ET ERREURS LIGNE PAR LIGNE */}
      {step === 3 && validationSummary && (
        <div className="space-y-6">
          {/* Synthèse financière & erreurs */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            <Card className="p-4 bg-slate-50 border-slate-200">
              <span className="text-[11px] font-bold text-slate-500 uppercase tracking-wider block">Total lignes</span>
              <span className="text-xl font-black text-slate-900">{validationSummary.totalRows}</span>
            </Card>

            <Card className="p-4 bg-emerald-50/70 border-emerald-200">
              <span className="text-[11px] font-bold text-emerald-800 uppercase tracking-wider block">Lignes prêtes</span>
              <span className="text-xl font-black text-emerald-900">{validationSummary.validRowsCount}</span>
            </Card>

            <Card className="p-4 bg-red-50/70 border-red-200">
              <span className="text-[11px] font-bold text-red-800 uppercase tracking-wider block">Erreurs bloquantes</span>
              <span className="text-xl font-black text-red-900">{validationSummary.errorRowsCount}</span>
            </Card>

            <Card className="p-4 bg-blue-50/70 border-blue-200">
              <span className="text-[11px] font-bold text-blue-800 uppercase tracking-wider block">Total créances</span>
              <span className="text-xl font-black text-blue-950">{formatFCFA(validationSummary.totalOpeningBalanceFCFA)}</span>
            </Card>
          </div>

          {/* Tableau détaillé ligne par ligne */}
          <Card className="overflow-hidden">
            <div className="p-4 bg-slate-100 border-b border-slate-200 flex justify-between items-center">
              <div>
                <h3 className="text-xs font-bold text-slate-900 uppercase tracking-wider">
                  Contrôle ligne par ligne avant enregistrement
                </h3>
                <p className="text-[11px] text-slate-500">
                  Les lignes avec erreurs ne seront pas importées. Les doublons reconnus rattacheront la créance au client existant.
                </p>
              </div>
            </div>

            <div className="overflow-x-auto max-h-96">
              <table className="w-full text-left text-xs border-collapse">
                <thead className="bg-slate-50 text-slate-600 font-bold sticky top-0 border-b border-slate-200">
                  <tr>
                    <th className="p-3 w-12">Ligne</th>
                    <th className="p-3">Client</th>
                    <th className="p-3">Téléphone</th>
                    <th className="p-3 text-right">Solde d'ouverture</th>
                    <th className="p-3">Statut & Détection</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {validationResults.map((r) => (
                    <tr key={r.rowIndex} className={r.isValid ? 'hover:bg-slate-50' : 'bg-red-50/30'}>
                      <td className="p-3 font-mono text-slate-400 text-center">{r.rowIndex}</td>
                      <td className="p-3 font-semibold text-slate-900">
                        {r.data.name || <span className="text-red-500 italic">Nom manquant</span>}
                      </td>
                      <td className="p-3 font-mono text-slate-700">{r.data.phone}</td>
                      <td className="p-3 text-right font-black text-blue-900">
                        {formatFCFA(r.data.opening_balance)}
                      </td>
                      <td className="p-3">
                        {r.isValid ? (
                          <div className="flex flex-wrap gap-1.5 items-center">
                            <Badge variant="success" className="gap-1 text-[10px]">
                              <CheckCircle2 className="h-3 w-3" /> Valide
                            </Badge>
                            {r.isDuplicate && (
                              <Badge variant="warning" className="gap-1 text-[10px]">
                                Client existant ({r.duplicateReason === 'phone' ? 'téléphone' : 'nom'})
                              </Badge>
                            )}
                          </div>
                        ) : (
                          <div className="space-y-1">
                            {r.errors.map((err, errIdx) => (
                              <div key={errIdx} className="flex items-center gap-1 text-[11px] font-semibold text-red-700">
                                <XCircle className="h-3.5 w-3.5 text-red-600 shrink-0" />
                                {err}
                              </div>
                            ))}
                          </div>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <div className="p-4 bg-slate-50 border-t border-slate-200 flex flex-col sm:flex-row justify-between items-center gap-3">
              <Button variant="ghost" size="sm" onClick={() => setStep(2)}>
                ← Modifier le mappage des colonnes
              </Button>

              <div className="flex items-center gap-2">
                <Button variant="outline" size="sm" onClick={handleReset}>
                  Annuler
                </Button>
                <Button
                  onClick={handleConfirmImport}
                  disabled={isImporting || validationSummary.validRowsCount === 0}
                  className="bg-emerald-700 hover:bg-emerald-800 text-white font-bold gap-2"
                >
                  {isImporting ? 'Enregistrement...' : `Confirmer et importer ${validationSummary.validRowsCount} lignes →`}
                </Button>
              </div>
            </div>
          </Card>
        </div>
      )}

      {/* ÉTAPE 4 : CONFIRMATION ET SUCCÈS */}
      {step === 4 && importSuccessMessage && (
        <Card className="p-8 text-center space-y-4 bg-emerald-50/50 border-emerald-200">
          <div className="h-16 w-16 rounded-full bg-emerald-100 text-emerald-700 flex items-center justify-center mx-auto shadow-inner">
            <CheckCircle2 className="h-10 w-10" />
          </div>
          <h2 className="text-xl font-black text-slate-900 tracking-tight">
            Importation validée avec succès !
          </h2>
          <p className="text-xs text-slate-600 max-w-md mx-auto">
            {importSuccessMessage}
          </p>
          <div className="rounded-xl border border-slate-200 bg-white p-3 text-[11px] text-slate-600 max-w-sm mx-auto">
            Chaque créance est enregistrée sous la mention officielle <strong>« Reprise de solde »</strong> et est directement visible sur la fiche du client et dans la liste des créances.
          </div>
          <div className="pt-2 flex justify-center gap-3">
            <Button onClick={handleReset} variant="outline" size="sm">
              Importer un autre fichier
            </Button>
            <Link href="/creances">
              <Button size="sm" className="bg-blue-700 hover:bg-blue-800 text-white font-bold">
                Voir le suivi des créances
              </Button>
            </Link>
          </div>
        </Card>
      )}

      {/* HISTORIQUE DES IMPORTS & ANNULATION EN 1 CLIC */}
      <div className="pt-8 border-t border-slate-200 space-y-4">
        <div className="flex justify-between items-center">
          <div>
            <h3 className="text-sm font-black text-slate-900 uppercase tracking-tight">
              Historique des lots d'importation
            </h3>
            <p className="text-xs text-slate-500">
              Vous pouvez annuler un lot complet en un clic tant qu'aucun paiement n'a été enregistré sur ses créances.
            </p>
          </div>
        </div>

        {batches.length === 0 ? (
          <div className="p-6 text-center text-xs text-slate-400 border border-dashed border-slate-200 rounded-xl">
            Aucun lot d'importation enregistré pour le moment.
          </div>
        ) : (
          <div className="space-y-3">
            {batches.map((b) => (
              <Card key={b.id} className="p-4 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
                <div className="space-y-1">
                  <div className="flex items-center gap-2">
                    <span className="font-bold text-xs text-slate-900">{b.file_name}</span>
                    <Badge variant={b.status === 'completed' ? 'success' : 'danger'} className="text-[10px]">
                      {b.status === 'completed' ? 'Actif' : 'Annulé'}
                    </Badge>
                  </div>
                  <p className="text-[11px] text-slate-500">
                    Importé le {new Date(b.created_at).toLocaleDateString('fr-FR')} • {b.clients_created_count} clients créés • {b.balances_imported_count} reprises de solde • Total : <strong>{formatFCFA(b.total_amount)}</strong>
                  </p>
                </div>

                {b.status === 'completed' && (
                  <Button
                    variant="outline"
                    size="sm"
                    disabled={revertingBatchId === b.id}
                    onClick={() => handleRevertBatch(b.id)}
                    className="text-xs text-red-700 border-red-200 hover:bg-red-50 hover:border-red-300 gap-1.5 shrink-0"
                  >
                    <RotateCcw className="h-3.5 w-3.5" />
                    {revertingBatchId === b.id ? 'Annulation...' : 'Annuler cet import (1-clic)'}
                  </Button>
                )}
              </Card>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
