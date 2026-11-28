'use client';

import React, { useState } from 'react';
import { 
  User, 
  Lock, 
  Mail, 
  ShieldCheck, 
  CheckCircle2, 
  AlertCircle, 
  KeyRound, 
  Building2 
} from 'lucide-react';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { updatePasswordAction, updateEmailAction, updateProfileAction } from '@/app/(dashboard)/mon-compte/actions';

interface AccountFormProps {
  initialUser: {
    id: string;
    email: string;
    fullName: string;
    phone: string;
    role: string;
    companyName: string;
  };
}

export function AccountForm({ initialUser }: AccountFormProps) {
  // Profil
  const [fullName, setFullName] = useState(initialUser.fullName);
  const [phone, setPhone] = useState(initialUser.phone);
  const [profileLoading, setProfileLoading] = useState(false);
  const [profileFeedback, setProfileFeedback] = useState<{ success: boolean; message: string } | null>(null);

  // Mot de passe
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [passwordLoading, setPasswordLoading] = useState(false);
  const [passwordFeedback, setPasswordFeedback] = useState<{ success: boolean; message: string } | null>(null);

  // Email
  const [newEmail, setNewEmail] = useState('');
  const [emailLoading, setEmailLoading] = useState(false);
  const [emailFeedback, setEmailFeedback] = useState<{ success: boolean; message: string } | null>(null);

  const roleLabels: Record<string, string> = {
    owner: 'Propriétaire / Gérant',
    accountant: 'Comptable',
    salesperson: 'Commercial',
  };

  const handleProfileSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setProfileLoading(true);
    setProfileFeedback(null);

    const formData = new FormData();
    formData.append('fullName', fullName);
    formData.append('phone', phone);

    const res = await updateProfileAction(formData);
    setProfileFeedback({
      success: res.success,
      message: res.success ? res.message : (res.error || 'Erreur lors de la mise à jour.'),
    });
    setProfileLoading(false);
  };

  const handlePasswordSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setPasswordLoading(true);
    setPasswordFeedback(null);

    const formData = new FormData();
    formData.append('newPassword', newPassword);
    formData.append('confirmPassword', confirmPassword);

    const res = await updatePasswordAction(formData);
    setPasswordFeedback({
      success: res.success,
      message: res.success ? res.message : (res.error || 'Erreur lors de la modification.'),
    });
    if (res.success) {
      setNewPassword('');
      setConfirmPassword('');
    }
    setPasswordLoading(false);
  };

  const handleEmailSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setEmailLoading(true);
    setEmailFeedback(null);

    const formData = new FormData();
    formData.append('newEmail', newEmail);

    const res = await updateEmailAction(formData);
    setEmailFeedback({
      success: res.success,
      message: res.success ? res.message : (res.error || 'Erreur lors de la modification.'),
    });
    if (res.success) {
      setNewEmail('');
    }
    setEmailLoading(false);
  };

  return (
    <div className="space-y-6">
      {/* 1. CARTOUCHE D'IDENTITÉ ET RÔLE */}
      <Card className="p-6">
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
          <div className="flex items-center gap-4">
            <div className="h-14 w-14 rounded-2xl bg-blue-700 text-white font-black flex items-center justify-center text-xl shadow-sm">
              {fullName.charAt(0).toUpperCase() || 'U'}
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h2 className="text-base font-black text-stone-900 dark:text-slate-100 tracking-tight">{fullName}</h2>
                <Badge variant="info" className="text-[11px] font-bold">
                  {roleLabels[initialUser.role] || initialUser.role}
                </Badge>
              </div>
              <p className="text-xs text-stone-500 dark:text-slate-400 mt-0.5">{initialUser.email}</p>
              <div className="flex items-center gap-1.5 text-xs text-stone-600 dark:text-slate-300 font-medium mt-1">
                <Building2 className="h-3.5 w-3.5 text-stone-400 dark:text-slate-500" />
                <span>Entreprise : <strong>{initialUser.companyName}</strong></span>
              </div>
            </div>
          </div>
        </div>
      </Card>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* 2. CHANGER SON MOT DE PASSE */}
        <Card className="p-6 space-y-4">
          <div className="flex items-center gap-2 border-b border-stone-200/80 dark:border-slate-800 pb-3">
            <KeyRound className="h-5 w-5 text-blue-700 dark:text-blue-400" />
            <div>
              <h3 className="text-sm font-bold text-stone-900 dark:text-slate-100">Changer de mot de passe</h3>
              <p className="text-[11px] text-stone-500 dark:text-slate-400">Choisissez un mot de passe d'au moins 6 caractères.</p>
            </div>
          </div>

          {passwordFeedback && (
            <div className={`p-3 rounded-lg text-xs flex items-start gap-2 ${
              passwordFeedback.success ? 'bg-emerald-50 dark:bg-emerald-950/40 text-emerald-800 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-800/60' : 'bg-red-50 dark:bg-red-950/40 text-red-800 dark:text-red-300 border border-red-200 dark:border-red-800/60'
            }`}>
              {passwordFeedback.success ? <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-600 dark:text-emerald-400" /> : <AlertCircle className="h-4 w-4 shrink-0 text-red-600 dark:text-red-400" />}
              <span>{passwordFeedback.message}</span>
            </div>
          )}

          <form onSubmit={handlePasswordSubmit} className="space-y-3">
            <div>
              <label className="block text-xs font-semibold text-stone-700 dark:text-slate-300 mb-1">
                Nouveau mot de passe *
              </label>
              <input
                type="password"
                required
                minLength={6}
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
                placeholder="••••••••"
                className="w-full text-xs rounded-lg border border-stone-300 dark:border-slate-700 p-2.5 bg-white dark:bg-[#12151B] text-stone-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-blue-600"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-stone-700 dark:text-slate-300 mb-1">
                Confirmer le nouveau mot de passe *
              </label>
              <input
                type="password"
                required
                minLength={6}
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                placeholder="••••••••"
                className="w-full text-xs rounded-lg border border-stone-300 dark:border-slate-700 p-2.5 bg-white dark:bg-[#12151B] text-stone-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-blue-600"
              />
            </div>

            <Button
              type="submit"
              disabled={passwordLoading || !newPassword || !confirmPassword}
              className="w-full text-xs bg-stone-900 dark:bg-slate-700 hover:bg-stone-800 text-white font-bold"
            >
              {passwordLoading ? 'Mise à jour...' : 'Modifier mon mot de passe'}
            </Button>
          </form>
        </Card>

        {/* 3. CHANGER SON ADRESSE E-MAIL */}
        <Card className="p-6 space-y-4">
          <div className="flex items-center gap-2 border-b border-stone-200/80 dark:border-slate-800 pb-3">
            <Mail className="h-5 w-5 text-blue-700 dark:text-blue-400" />
            <div>
              <h3 className="text-sm font-bold text-stone-900 dark:text-slate-100">Changer d'adresse e-mail</h3>
              <p className="text-[11px] text-stone-500 dark:text-slate-400">Un lien de confirmation vous sera envoyé.</p>
            </div>
          </div>

          {emailFeedback && (
            <div className={`p-3 rounded-lg text-xs flex items-start gap-2 ${
              emailFeedback.success ? 'bg-emerald-50 dark:bg-emerald-950/40 text-emerald-800 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-800/60' : 'bg-red-50 dark:bg-red-950/40 text-red-800 dark:text-red-300 border border-red-200 dark:border-red-800/60'
            }`}>
              {emailFeedback.success ? <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-600 dark:text-emerald-400" /> : <AlertCircle className="h-4 w-4 shrink-0 text-red-600 dark:text-red-400" />}
              <span>{emailFeedback.message}</span>
            </div>
          )}

          <form onSubmit={handleEmailSubmit} className="space-y-3">
            <div>
              <label className="block text-xs font-semibold text-stone-700 dark:text-slate-300 mb-1">
                Adresse e-mail actuelle
              </label>
              <input
                type="text"
                disabled
                value={initialUser.email}
                className="w-full text-xs rounded-lg border border-stone-200/80 dark:border-slate-800 p-2.5 bg-stone-100 dark:bg-slate-900 text-stone-500 dark:text-slate-400 font-mono"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-stone-700 dark:text-slate-300 mb-1">
                Nouvelle adresse e-mail *
              </label>
              <input
                type="email"
                required
                value={newEmail}
                onChange={(e) => setNewEmail(e.target.value)}
                placeholder="nouveau.mail@domaine.ga"
                className="w-full text-xs rounded-lg border border-stone-300 dark:border-slate-700 p-2.5 bg-white dark:bg-[#12151B] text-stone-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-blue-600"
              />
            </div>

            <p className="text-[11px] text-stone-500 dark:text-slate-400 leading-tight">
              Pour des raisons de sécurité, le changement d'adresse n'est effectif qu'après confirmation via le lien reçu par e-mail.
            </p>

            <Button
              type="submit"
              disabled={emailLoading || !newEmail}
              className="w-full text-xs bg-blue-700 hover:bg-blue-800 text-white font-bold"
            >
              {emailLoading ? 'Envoi du lien...' : 'Envoyer le lien de confirmation'}
            </Button>
          </form>
        </Card>
      </div>

      {/* 4. INFORMATIONS DE PROFIL */}
      <Card className="p-6 space-y-4">
        <div className="flex items-center gap-2 border-b border-stone-200/80 dark:border-slate-800 pb-3">
          <User className="h-5 w-5 text-blue-700 dark:text-blue-400" />
          <div>
            <h3 className="text-sm font-bold text-stone-900 dark:text-slate-100">Informations personnelles</h3>
            <p className="text-[11px] text-stone-500 dark:text-slate-400">Nom affiché sur les documents et journal d'activité.</p>
          </div>
        </div>

        {profileFeedback && (
          <div className={`p-3 rounded-lg text-xs flex items-start gap-2 ${
            profileFeedback.success ? 'bg-emerald-50 dark:bg-emerald-950/40 text-emerald-800 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-800/60' : 'bg-red-50 dark:bg-red-950/40 text-red-800 dark:text-red-300 border border-red-200 dark:border-red-800/60'
          }`}>
            {profileFeedback.success ? <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-600 dark:text-emerald-400" /> : <AlertCircle className="h-4 w-4 shrink-0 text-red-600 dark:text-red-400" />}
            <span>{profileFeedback.message}</span>
          </div>
        )}

        <form onSubmit={handleProfileSubmit} className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-semibold text-stone-700 dark:text-slate-300 mb-1">
              Nom complet *
            </label>
            <input
              type="text"
              required
              value={fullName}
              onChange={(e) => setFullName(e.target.value)}
              className="w-full text-xs rounded-lg border border-stone-300 dark:border-slate-700 p-2.5 bg-white dark:bg-[#12151B] text-stone-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-blue-600"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-stone-700 dark:text-slate-300 mb-1">
              Téléphone de contact
            </label>
            <input
              type="text"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              placeholder="+241 77 00 00 00"
              className="w-full text-xs rounded-lg border border-stone-300 dark:border-slate-700 p-2.5 bg-white dark:bg-[#12151B] text-stone-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-blue-600"
            />
          </div>

          <div className="sm:col-span-2 flex justify-end">
            <Button
              type="submit"
              disabled={profileLoading}
              size="sm"
              className="text-xs bg-stone-900 dark:bg-slate-700 hover:bg-stone-800 text-white font-bold"
            >
              {profileLoading ? 'Enregistrement...' : 'Enregistrer mon profil'}
            </Button>
          </div>
        </form>
      </Card>
    </div>
  );
}
