'use client';

import React, { useState } from 'react';
import { Card, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { 
  FileText, 
  Receipt, 
  Building, 
  Scan, 
  Upload, 
  CheckCircle2, 
  Sliders, 
  Eye, 
  AlertCircle 
} from 'lucide-react';
import { saveInvoiceTemplateSettingsAction } from '@/app/(dashboard)/parametres/actions';

interface InvoiceTemplateSettingsProps {
  initialSettings: {
    default_template?: 'modern_clean' | 'compact_receipt' | 'corporate_pro' | 'scanned_physical';
    scanned_paper_url?: string | null;
    paper_top_margin?: number;
    print_with_bg?: boolean;
  };
}

export function InvoiceTemplateSettings({ initialSettings }: InvoiceTemplateSettingsProps) {
  const [selectedTemplate, setSelectedTemplate] = useState<
    'modern_clean' | 'compact_receipt' | 'corporate_pro' | 'scanned_physical'
  >(initialSettings.default_template || 'modern_clean');

  const [scannedUrl, setScannedUrl] = useState<string | null>(initialSettings.scanned_paper_url || null);
  const [topMargin, setTopMargin] = useState<number>(initialSettings.paper_top_margin ?? 120);
  const [printWithBg, setPrintWithBg] = useState<boolean>(initialSettings.print_with_bg ?? true);
  const [isSaving, setIsSaving] = useState(false);
  const [statusMessage, setStatusMessage] = useState<string | null>(null);

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (!file.type.startsWith('image/')) {
      alert('Veuillez sélectionner un fichier image valide (PNG, JPG, WebP).');
      return;
    }

    const reader = new FileReader();
    reader.onload = (event) => {
      const dataUrl = event.target?.result as string;
      setScannedUrl(dataUrl);
      setSelectedTemplate('scanned_physical');
    };
    reader.readAsDataURL(file);
  };

  const handleSave = async () => {
    setIsSaving(true);
    setStatusMessage(null);
    try {
      const res = await saveInvoiceTemplateSettingsAction({
        default_template: selectedTemplate,
        scanned_paper_url: scannedUrl,
        paper_top_margin: topMargin,
        print_with_bg: printWithBg,
      });
      if (res.success) {
        setStatusMessage(res.message);
        setTimeout(() => setStatusMessage(null), 4000);
      }
    } catch {
      setStatusMessage("Une erreur est survenue lors de l'enregistrement.");
    } finally {
      setIsSaving(false);
    }
  };

  const templates = [
    {
      id: 'modern_clean',
      name: 'Moderne Gabon',
      badge: 'Par défaut',
      desc: 'Mise en page sobre et aérée, en-tête structuré, coordonnées Mobile Money en évidence.',
      icon: FileText,
      accent: 'border-blue-700 bg-blue-50/50 dark:bg-blue-950/20',
    },
    {
      id: 'compact_receipt',
      name: 'Ticket / Bordereau A5',
      badge: 'Reçu express',
      desc: 'Format compact optimisé pour reçu de caisse, quincailleries, demi-page ou imprimante thermique.',
      icon: Receipt,
      accent: 'border-emerald-700 bg-emerald-50/50 dark:bg-emerald-950/20',
    },
    {
      id: 'corporate_pro',
      name: 'Corporate B2B',
      badge: 'Entreprise',
      desc: 'Style formel grand format, bandeau supérieur ardoise, encarts NIF & RCCM, zone de signature.',
      icon: Building,
      accent: 'border-stone-800 bg-stone-50/50 dark:bg-slate-800/40',
    },
    {
      id: 'scanned_physical',
      name: 'Papier Scanné Pré-imprimé',
      badge: 'Carnet / Papier existant',
      desc: 'Vos factures physiques scannées servent de gabarit. L’outil remplit les cases et totaux au millimètre.',
      icon: Scan,
      accent: 'border-amber-600 bg-amber-50/50 dark:bg-amber-950/20',
    },
  ];

  return (
    <Card className="border-stone-200/80 bg-[#FCFAF7] dark:border-slate-800 dark:bg-[#181D24]">
      <CardHeader className="border-b border-stone-100 dark:border-slate-800 pb-3 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <Scan className="h-4 w-4 text-amber-700 dark:text-amber-400" />
          <CardTitle className="text-sm font-bold text-stone-900 dark:text-slate-100">
            Modèles de facture & Impression physique
          </CardTitle>
        </div>
        <Badge variant="info" className="text-[10px]">
          Génération & Impression
        </Badge>
      </CardHeader>

      <div className="p-4 sm:p-6 space-y-6">
        <div>
          <label className="text-xs font-bold text-stone-800 dark:text-slate-200 block mb-2">
            Sélectionnez le modèle de document actif :
          </label>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
            {templates.map((tpl) => {
              const Icon = tpl.icon;
              const isSelected = selectedTemplate === tpl.id;
              return (
                <div
                  key={tpl.id}
                  onClick={() => setSelectedTemplate(tpl.id as any)}
                  className={`cursor-pointer rounded-xl border-2 p-3.5 transition-all text-left relative flex flex-col justify-between ${
                    isSelected
                      ? `${tpl.accent} shadow-sm ring-1 ring-amber-600/20`
                      : 'border-stone-200/80 bg-white/60 dark:border-slate-800 dark:bg-slate-900/40 hover:border-stone-300'
                  }`}
                >
                  <div>
                    <div className="flex items-center justify-between mb-2">
                      <div className={`p-2 rounded-lg ${isSelected ? 'bg-amber-600 text-white' : 'bg-stone-100 dark:bg-slate-800 text-stone-600 dark:text-slate-400'}`}>
                        <Icon className="h-4 w-4" />
                      </div>
                      {isSelected ? (
                        <CheckCircle2 className="h-4 w-4 text-amber-700 dark:text-amber-400" />
                      ) : (
                        <span className="text-[10px] text-stone-400 dark:text-slate-500 font-medium">
                          {tpl.badge}
                        </span>
                      )}
                    </div>
                    <h3 className="text-xs font-bold text-stone-900 dark:text-slate-100">
                      {tpl.name}
                    </h3>
                    <p className="text-[11px] text-stone-500 dark:text-slate-400 mt-1 leading-snug">
                      {tpl.desc}
                    </p>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Section Scan physique / Papier en-tête pré-imprimé */}
        <div className="rounded-xl border border-stone-200/80 bg-stone-50/60 dark:border-slate-800 dark:bg-slate-900/50 p-4 space-y-4">
          <div className="flex items-start justify-between gap-3">
            <div>
              <h4 className="text-xs font-bold text-stone-900 dark:text-slate-100 flex items-center gap-1.5">
                <Upload className="h-4 w-4 text-amber-700 dark:text-amber-400" />
                Téléverser votre facture physique scannée / Papier à en-tête
              </h4>
              <p className="text-[11px] text-stone-500 dark:text-slate-400 mt-0.5">
                Si vous possédez déjà un carnet de factures physiques ou du papier à en-tête imprimé, scannez-le en photo/PDF.
                L'outil utilisera ce modèle comme gabarit pour caler les lignes d'articles et totaux exactement dans les bonnes cases.
              </p>
            </div>
            {scannedUrl && (
              <Badge variant="success" className="text-[10px] shrink-0">
                Scan configuré
              </Badge>
            )}
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 items-center">
            {/* Zone d'upload */}
            <div className="space-y-3">
              <label className="flex flex-col items-center justify-center border-2 border-dashed border-stone-300 dark:border-slate-700 rounded-xl p-5 hover:bg-stone-100/50 dark:hover:bg-slate-800/50 cursor-pointer transition-colors text-center">
                <Scan className="h-6 w-6 text-amber-700 dark:text-amber-400 mb-1.5" />
                <span className="text-xs font-bold text-stone-800 dark:text-slate-200">
                  {scannedUrl ? 'Remplacer le scan existant' : 'Choisir une photo du scan de facture'}
                </span>
                <span className="text-[10px] text-stone-400 dark:text-slate-500 mt-0.5">
                  Formats acceptés : PNG, JPG, JPEG, WebP (jusqu'à 10 Mo)
                </span>
                <input
                  type="file"
                  accept="image/png,image/jpeg,image/webp"
                  onChange={handleImageUpload}
                  className="hidden"
                />
              </label>

              {scannedUrl && (
                <div className="flex items-center justify-between text-xs pt-1">
                  <span className="text-emerald-700 dark:text-emerald-400 font-semibold flex items-center gap-1">
                    <CheckCircle2 className="h-3.5 w-3.5" /> Modèle chargé
                  </span>
                  <button
                    type="button"
                    onClick={() => {
                      setScannedUrl(null);
                      if (selectedTemplate === 'scanned_physical') {
                        setSelectedTemplate('modern_clean');
                      }
                    }}
                    className="text-red-600 hover:text-red-700 text-[11px] underline font-medium"
                  >
                    Supprimer ce scan
                  </button>
                </div>
              )}
            </div>

            {/* Réglages de calibrage */}
            <div className="space-y-3 text-xs bg-white/70 dark:bg-slate-900/80 p-3.5 rounded-xl border border-stone-200/80 dark:border-slate-800">
              <div className="flex items-center justify-between font-bold text-stone-800 dark:text-slate-200">
                <span className="flex items-center gap-1">
                  <Sliders className="h-3.5 w-3.5 text-stone-500" /> Marge haute d'en-tête :
                </span>
                <span className="font-mono text-amber-800 dark:text-amber-300">{topMargin} px</span>
              </div>
              <input
                type="range"
                min="40"
                max="260"
                step="5"
                value={topMargin}
                onChange={(e) => setTopMargin(parseInt(e.target.value, 10))}
                className="w-full accent-amber-600 cursor-pointer"
              />
              <p className="text-[10px] text-stone-500 dark:text-slate-400">
                Ajuste l'espacement pour que les lignes d'articles commencent pile en-dessous du logo déjà imprimé sur votre papier.
              </p>

              <div className="pt-2 border-t border-stone-100 dark:border-slate-800 space-y-2">
                <label className="flex items-center gap-2 cursor-pointer text-stone-700 dark:text-slate-300 text-[11px]">
                  <input
                    type="checkbox"
                    checked={printWithBg}
                    onChange={(e) => setPrintWithBg(e.target.checked)}
                    className="rounded text-amber-600 focus:ring-amber-500"
                  />
                  <span>
                    Imprimer avec le fond scanné <em>(si vous imprimez sur feuille blanche ordinaire)</em>
                  </span>
                </label>
                <p className="text-[10px] text-stone-400 dark:text-slate-500 pl-5">
                  Si décoché : seule l'écriture (lignes, montants, totaux) est imprimée, parfait si vous insérez votre carnet physique dans l'imprimante !
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* Bouton de confirmation */}
        <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
          {statusMessage && (
            <p className="text-xs font-semibold text-emerald-700 dark:text-emerald-400 flex items-center gap-1.5">
              <CheckCircle2 className="h-4 w-4" /> {statusMessage}
            </p>
          )}
          <div className="ml-auto">
            <Button
              type="button"
              onClick={handleSave}
              disabled={isSaving}
              className="bg-amber-700 hover:bg-amber-800 text-white font-bold text-xs px-5 shadow-sm"
            >
              {isSaving ? 'Enregistrement...' : 'Enregistrer le modèle de facture'}
            </Button>
          </div>
        </div>
      </div>
    </Card>
  );
}
