import React from 'react';

export default function DashboardLoading() {
  return (
    <div className="space-y-6 animate-pulse">
      {/* Squelette Bannière */}
      <div className="h-32 rounded-2xl bg-slate-200/80 w-full" />

      {/* Squelette Cartes KPI */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="h-28 rounded-xl bg-slate-200/70" />
        <div className="h-28 rounded-xl bg-slate-200/70" />
        <div className="h-28 rounded-xl bg-slate-200/70" />
      </div>

      {/* Squelette Tableau / Cartes */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="h-64 rounded-xl bg-slate-200/60" />
        <div className="h-64 rounded-xl bg-slate-200/60" />
      </div>
    </div>
  );
}
