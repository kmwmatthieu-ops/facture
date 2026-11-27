'use client';

import React, { useState } from 'react';
import { Card, CardHeader, CardTitle } from '@/components/ui/card';
import { formatFCFA } from '@/lib/utils/currency';
import { TrendingUp, Calendar, CheckCircle2 } from 'lucide-react';

interface DayData {
  dayLabel: string;
  dateStr: string;
  invoiced: number;
  collected: number;
}

interface SalesActivityChartProps {
  documents: Array<{
    issue_date: string;
    total_ttc: number;
    status: string;
  }>;
  payments?: Array<{
    payment_date: string;
    amount: number;
    is_cancelled?: boolean;
  }>;
}

export function SalesActivityChart({ documents, payments = [] }: SalesActivityChartProps) {
  const [hoveredIndex, setHoveredIndex] = useState<number | null>(null);

  // Construction des 7 derniers jours
  const days: DayData[] = [];
  const dayNames = ['Dim', 'Lun', 'Mar', 'Mer', 'Jeu', 'Ven', 'Sam'];

  for (let i = 6; i >= 0; i--) {
    const d = new Date();
    d.setDate(d.getDate() - i);
    const dateStr = d.toISOString().split('T')[0];
    const dayName = dayNames[d.getDay()];

    // Calcul du facturé pour ce jour
    const dayInvoiced = documents
      .filter(doc => doc.issue_date === dateStr && doc.status !== 'cancelled')
      .reduce((sum, doc) => sum + (doc.total_ttc || 0), 0);

    // Calcul de l'encaissé pour ce jour
    const dayCollected = payments
      .filter(p => p.payment_date === dateStr && !p.is_cancelled)
      .reduce((sum, p) => sum + (p.amount || 0), 0);

    days.push({
      dayLabel: i === 0 ? "Aujourd'hui" : dayName,
      dateStr,
      invoiced: dayInvoiced,
      collected: dayCollected,
    });
  }

  const totalPeriodInvoiced = days.reduce((sum, d) => sum + d.invoiced, 0);
  const totalPeriodCollected = days.reduce((sum, d) => sum + d.collected, 0);
  const collectionRate = totalPeriodInvoiced > 0 
    ? Math.min(100, Math.round((totalPeriodCollected / totalPeriodInvoiced) * 100))
    : 100;

  // Hauteur maximale pour l'échelle SVG
  const maxAmount = Math.max(
    ...days.map(d => Math.max(d.invoiced, d.collected)),
    100000 // Minimum 100k pour l'échelle
  );

  return (
    <Card className="p-5 space-y-4">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3 border-b border-slate-100 pb-3">
        <div className="space-y-0.5">
          <div className="flex items-center gap-2">
            <TrendingUp className="h-4 w-4 text-blue-700" />
            <h3 className="text-sm font-black text-slate-900 tracking-tight">
              Activité de la semaine (Ventes vs Encaissements)
            </h3>
          </div>
          <p className="text-[11px] text-slate-500">
            Comparatif quotidien des montants émis et des règlements perçus (7 derniers jours).
          </p>
        </div>

        {/* Légende */}
        <div className="flex items-center gap-4 text-xs font-semibold">
          <div className="flex items-center gap-1.5">
            <span className="h-3 w-3 rounded-sm bg-blue-600 inline-block" />
            <span className="text-slate-600">Ventes</span>
          </div>
          <div className="flex items-center gap-1.5">
            <span className="h-3 w-3 rounded-sm bg-emerald-600 inline-block" />
            <span className="text-slate-600">Encaissé</span>
          </div>
        </div>
      </div>

      {/* KPI Rapides de la période */}
      <div className="grid grid-cols-3 gap-2 py-1">
        <div className="bg-slate-50 p-2.5 rounded-xl border border-slate-100">
          <span className="text-[10px] font-bold text-slate-500 uppercase block">Ventes 7j</span>
          <span className="text-xs sm:text-sm font-black text-blue-900">{formatFCFA(totalPeriodInvoiced)}</span>
        </div>
        <div className="bg-emerald-50/60 p-2.5 rounded-xl border border-emerald-100">
          <span className="text-[10px] font-bold text-emerald-800 uppercase block">Encaissé 7j</span>
          <span className="text-xs sm:text-sm font-black text-emerald-900">{formatFCFA(totalPeriodCollected)}</span>
        </div>
        <div className="bg-blue-50/60 p-2.5 rounded-xl border border-blue-100">
          <span className="text-[10px] font-bold text-blue-800 uppercase block">Taux d'encaissement</span>
          <span className="text-xs sm:text-sm font-black text-blue-950">{collectionRate} %</span>
        </div>
      </div>

      {/* GRAPHIQUE EN BÂTONS SVG ULTRA-LÉGER */}
      <div className="pt-2">
        <div className="h-44 w-full flex items-end justify-between gap-1.5 sm:gap-3 px-1 pt-6 pb-2">
          {days.map((d, index) => {
            const invoicedHeight = maxAmount > 0 ? Math.max(4, Math.round((d.invoiced / maxAmount) * 120)) : 4;
            const collectedHeight = maxAmount > 0 ? Math.max(4, Math.round((d.collected / maxAmount) * 120)) : 4;
            const isHovered = hoveredIndex === index;

            return (
              <div
                key={index}
                className="flex-1 flex flex-col items-center justify-end h-full group relative cursor-pointer"
                onMouseEnter={() => setHoveredIndex(index)}
                onMouseLeave={() => setHoveredIndex(null)}
              >
                {/* Bulle info-bulle au survol / tap */}
                {isHovered && (
                  <div className="absolute -top-12 z-20 bg-slate-900 text-white text-[10px] py-1 px-2 rounded-lg shadow-xl whitespace-nowrap pointer-events-none">
                    <p className="font-bold">{d.dateStr}</p>
                    <p className="text-blue-300">Ventes : {formatFCFA(d.invoiced)}</p>
                    <p className="text-emerald-300">Encaissé : {formatFCFA(d.collected)}</p>
                  </div>
                )}

                {/* Paire de bâtons (Bleu et Émeraude) */}
                <div className="w-full flex items-end justify-center gap-1 sm:gap-1.5 h-[120px]">
                  {/* Bâton Ventes */}
                  <div
                    style={{ height: `${invoicedHeight}px` }}
                    className={`w-2.5 sm:w-4 rounded-t transition-all ${
                      d.invoiced > 0
                        ? 'bg-blue-600 group-hover:bg-blue-500 shadow-sm'
                        : 'bg-slate-200'
                    }`}
                  />
                  {/* Bâton Encaissé */}
                  <div
                    style={{ height: `${collectedHeight}px` }}
                    className={`w-2.5 sm:w-4 rounded-t transition-all ${
                      d.collected > 0
                        ? 'bg-emerald-600 group-hover:bg-emerald-500 shadow-sm'
                        : 'bg-slate-200'
                    }`}
                  />
                </div>

                {/* Libellé du jour */}
                <span className="text-[10px] sm:text-xs font-semibold text-slate-500 mt-2 truncate max-w-full text-center">
                  {d.dayLabel}
                </span>
              </div>
            );
          })}
        </div>
      </div>
    </Card>
  );
}
