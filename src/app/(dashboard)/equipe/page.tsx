import React from 'react';
import { Card, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { getTeamMembers, inviteTeamMember } from './actions';
import { UserCheck, Shield, Briefcase, Calculator } from 'lucide-react';

export default async function EquipePage() {
  const members = await getTeamMembers();

  const roleLabels: Record<string, { label: string; variant: any; icon: any; desc: string }> = {
    owner: {
      label: 'Propriétaire / Gérant',
      variant: 'default',
      icon: Shield,
      desc: 'Accès complet (paramètres, marges, utilisateurs, rapports)',
    },
    accountant: {
      label: 'Comptable',
      variant: 'info',
      icon: Calculator,
      desc: 'Clients, documents, encaissements, validation et exports comptables',
    },
    salesperson: {
      label: 'Commercial',
      variant: 'success',
      icon: Briefcase,
      desc: 'Émet des ventes, consulte les soldes de ses clients, sans accès aux marges',
    },
  };

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <div>
        <h1 className="text-xl sm:text-2xl font-black text-stone-900 dark:text-slate-100 tracking-tight">
          Équipe & Rôles
        </h1>
        <p className="text-xs text-stone-500 dark:text-slate-400 mt-0.5">
          Contrôle strict des accès : les commerciaux ne voient ni les marges ni les paramètres sensibles.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Liste des collaborateurs */}
        <div className="lg:col-span-2 space-y-3">
          <Card>
            <CardHeader className="border-b border-stone-100 dark:border-slate-800 pb-3">
              <CardTitle className="text-sm font-bold text-stone-800 dark:text-slate-200">
                Collaborateurs actifs ({members.length})
              </CardTitle>
            </CardHeader>

            <div className="divide-y divide-stone-100 dark:divide-slate-800">
              {members.map((member: any) => {
                const roleConfig = roleLabels[member.role] || roleLabels.salesperson;
                const Icon = roleConfig.icon;

                return (
                  <div key={member.id} className="py-3.5 flex items-start justify-between gap-3">
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="font-bold text-sm text-stone-900 dark:text-slate-100">{member.full_name}</span>
                        <Badge variant={roleConfig.variant}>{roleConfig.label}</Badge>
                      </div>
                      <p className="text-xs text-stone-500 dark:text-slate-400 mt-0.5">{member.email}</p>
                      <p className="text-[11px] text-stone-400 dark:text-slate-500 mt-1 italic">{roleConfig.desc}</p>
                    </div>
                  </div>
                );
              })}
            </div>
          </Card>
        </div>

        {/* Formulaire d'ajout collaborateur */}
        <div>
          <Card className="shadow-sm">
            <CardHeader className="border-b border-stone-100 dark:border-slate-800 pb-3">
              <CardTitle className="text-sm font-bold text-stone-800 dark:text-slate-200 flex items-center gap-2">
                <UserCheck className="h-4 w-4 text-blue-700 dark:text-blue-400" />
                Ajouter un collaborateur
              </CardTitle>
            </CardHeader>

            <form action={inviteTeamMember} className="space-y-3 pt-2">
              <Input
                label="Nom complet *"
                name="fullName"
                placeholder="ex. Paul Nguema"
                required
              />

              <Input
                label="Email professionnel *"
                type="email"
                name="email"
                placeholder="ex. p.nguema@entreprise.ga"
                required
              />

              <Input
                label="Téléphone (WhatsApp)"
                name="phone"
                placeholder="ex. +241 77 00 11 22"
              />

              <div className="space-y-1.5">
                <label className="block text-xs font-semibold text-stone-700 dark:text-slate-300">
                  Rôle attribué *
                </label>
                <select
                  name="role"
                  className="w-full h-11 rounded-lg border border-stone-300 dark:border-slate-700 bg-white dark:bg-[#12151B] px-3 text-xs text-stone-900 dark:text-slate-100 focus:border-blue-600 focus:outline-none focus:ring-2 focus:ring-blue-100 dark:focus:ring-blue-900/40"
                  required
                  defaultValue="salesperson"
                >
                  <option value="salesperson">Commercial (Saisie ventes & soldes)</option>
                  <option value="accountant">Comptable (Contrôle & exports)</option>
                  <option value="owner">Gérant / Propriétaire (Accès total)</option>
                </select>
              </div>

              <Button type="submit" className="w-full bg-blue-700 hover:bg-blue-800 text-white font-bold mt-2">
                Enregistrer le collaborateur
              </Button>
            </form>
          </Card>
        </div>
      </div>
    </div>
  );
}
