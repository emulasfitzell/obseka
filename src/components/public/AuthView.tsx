import React, { useState } from 'react';
import { KeyRound, ShieldCheck, UserCheck } from 'lucide-react';
import { usePlatform } from '../../context/PlatformContext';
import { getDemoActors } from '../../domain/seed';
import { SystemRole } from '../../domain/types';

export const AuthView: React.FC<{ onAuthenticated: () => void }> = ({ onAuthenticated }) => {
  const { actor, setActorById, notifyToast, locale } = usePlatform();
  const fr = locale === 'fr';
  const actors = getDemoActors(locale);
  const [mode, setMode] = useState<'LOGIN' | 'OTP' | 'RESET'>('LOGIN');
  const [email, setEmail] = useState('efua.mensah@example.demo');
  const [otpCode, setOtpCode] = useState('482910');

  const handleSimulatedLogin = (e: React.FormEvent) => {
    e.preventDefault();
    const match =
      actors.find((a) => a.email.toLowerCase() === email.trim().toLowerCase()) ||
      actors.find((a) => a.role === SystemRole.CLIENT)!;
    setActorById(match.id);
    notifyToast(
      fr ? `Session ouverte en tant que ${match.name}` : `Authenticated session opened as ${match.name}`,
      'success'
    );
    onAuthenticated();
  };

  return (
    <div className="max-w-4xl mx-auto grid grid-cols-1 lg:grid-cols-12 gap-6 pb-16">
      {/* Left: Auth Form */}
      <div className="lg:col-span-5 rounded-2xl border border-[#E5E0D8] bg-white p-6 space-y-5">
        <div className="space-y-1">
          <div className="flex items-center gap-2 text-xs text-stone-500">
            <KeyRound className="w-3.5 h-3.5" aria-hidden="true" />
            <span>{fr ? 'Accès cloisonné par rôle' : 'Role-Based Session Access'}</span>
          </div>
          <h1 className="font-display text-3xl font-semibold text-stone-900">
            {mode === 'LOGIN'
              ? fr ? 'Connexion' : 'Sign In'
              : mode === 'OTP'
              ? fr ? 'Vérification OTP' : 'OTP Verification'
              : fr ? 'Réinitialisation' : 'Reset Password'}
          </h1>
          <p className="text-xs text-stone-600">
            {fr
              ? 'Authentification de démonstration. En production, les jetons et droits d’accès aux ressources sont vérifiés côté serveur.'
              : 'Prototype demonstration authentication. In production, tokens and resource ownership are enforced server-side.'}
          </p>
        </div>

        {mode === 'LOGIN' && (
          <form onSubmit={handleSimulatedLogin} className="space-y-4">
            <label className="block space-y-1">
              <span className="text-xs font-medium text-stone-700">{fr ? 'Adresse e-mail' : 'Email'}</span>
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
                className="w-full rounded-lg border border-stone-300 px-3 py-2 text-sm min-h-[42px]"
              />
            </label>
            <label className="block space-y-1">
              <span className="text-xs font-medium text-stone-700">{fr ? 'Mot de passe' : 'Password'}</span>
              <input
                type="password"
                defaultValue="demo-password"
                required
                className="w-full rounded-lg border border-stone-300 px-3 py-2 text-sm min-h-[42px]"
              />
            </label>
            <button
              type="submit"
              className="w-full rounded-lg bg-stone-900 py-2.5 text-xs font-medium text-white hover:bg-stone-800 min-h-[44px]"
            >
              {fr ? 'Ouvrir la session' : 'Open Session'}
            </button>
            <div className="flex items-center justify-between text-xs text-stone-600 pt-1">
              <button type="button" onClick={() => setMode('OTP')} className="underline hover:text-stone-900">
                {fr ? 'Valider par code OTP' : 'Verify with OTP'}
              </button>
              <button type="button" onClick={() => setMode('RESET')} className="underline hover:text-stone-900">
                {fr ? 'Mot de passe oublié' : 'Forgot password'}
              </button>
            </div>
          </form>
        )}

        {mode === 'OTP' && (
          <div className="space-y-4">
            <p className="text-xs text-stone-600">
              {fr ? 'Code OTP simulé envoyé à' : 'Simulated OTP sent to'} <span className="font-mono">{email}</span>.
            </p>
            <label className="block space-y-1">
              <span className="text-xs font-medium text-stone-700">
                {fr ? 'Code de vérification à 6 chiffres' : '6-Digit Verification Code'}
              </span>
              <input
                type="text"
                value={otpCode}
                onChange={(e) => setOtpCode(e.target.value)}
                className="w-full rounded-lg border border-stone-300 px-3 py-2 font-mono text-sm min-h-[42px]"
              />
            </label>
            <button
              type="button"
              onClick={() => {
                setActorById('actor-client-mensah');
                onAuthenticated();
              }}
              className="w-full rounded-lg bg-stone-900 py-2.5 text-xs font-medium text-white min-h-[44px]"
            >
              {fr ? 'Confirmer le code et accéder' : 'Confirm OTP & Enter Workspace'}
            </button>
            <button type="button" onClick={() => setMode('LOGIN')} className="text-xs underline text-stone-600">
              {fr ? 'Retour à la connexion' : 'Back to Login'}
            </button>
          </div>
        )}

        {mode === 'RESET' && (
          <div className="space-y-4">
            <p className="text-xs text-stone-600">
              {fr
                ? 'La récupération déclenche un lien de vérification simulé (aucun e-mail réel envoyé dans le prototype).'
                : 'Password recovery triggers a simulated verification link (no real email dispatched in prototype).'}
            </p>
            <button
              type="button"
              onClick={() => {
                notifyToast(
                  fr ? 'Lien de réinitialisation simulé préparé.' : 'Simulated reset instructions prepared.',
                  'info'
                );
                setMode('LOGIN');
              }}
              className="w-full rounded-lg bg-stone-900 py-2.5 text-xs font-medium text-white min-h-[44px]"
            >
              {fr ? 'Envoyer le lien simulé' : 'Send Simulated Reset Link'}
            </button>
          </div>
        )}
      </div>

      {/* Right: Instant Multi-Role Context Switcher for Demonstration */}
      <div className="lg:col-span-7 rounded-2xl border border-[#E5E0D8] bg-white p-6 space-y-4">
        <div className="flex items-start gap-2.5">
          <ShieldCheck className="w-5 h-5 text-emerald-700 shrink-0 mt-0.5" aria-hidden="true" />
          <div>
            <h2 className="text-base font-semibold text-stone-900">
              {fr ? 'Sélecteur multi-rôles de démonstration' : 'Multi-Role Demonstration Switcher'}
            </h2>
            <p className="text-xs text-stone-600 mt-0.5">
              {fr
                ? 'Sélectionnez un profil pour vérifier le cloisonnement RBAC : les Clients ne voient que leurs propres dossiers sans coûts partenaires ; les Partenaires ne voient que leurs missions assignées sans marges ni dossiers familiaux.'
                : 'Select any persona below to test strict RBAC isolation: Clients only see their own files without partner costs; Partners only see assigned missions without agency margins or family files.'}
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
          {actors.filter((a) => a.role !== SystemRole.PUBLIC).map((item) => {
            const active = actor.id === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => {
                  setActorById(item.id);
                  onAuthenticated();
                }}
                className={`text-left rounded-xl border p-3 transition-colors flex items-start justify-between gap-2 min-h-[56px] ${
                  active
                    ? 'border-stone-900 bg-stone-900 text-white'
                    : 'border-[#E5E0D8] bg-[#F9F8F6] text-stone-900 hover:border-stone-500'
                }`}
              >
                <div className="min-w-0">
                  <p className="text-xs font-semibold truncate">{item.label}</p>
                  <p className={`text-[11px] truncate ${active ? 'text-stone-300' : 'text-stone-500'}`}>
                    {item.email || item.role}
                  </p>
                </div>
                <UserCheck className="w-4 h-4 shrink-0 mt-0.5" aria-hidden="true" />
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
};
