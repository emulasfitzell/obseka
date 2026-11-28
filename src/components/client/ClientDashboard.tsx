import React from 'react';
import { Bell, CheckCircle2, FileText, Star, ArrowRight } from 'lucide-react';
import { usePlatform } from '../../context/PlatformContext';
import { computeFileProgress, formatXOF } from '../../domain/engine';
import { DomainType, DocumentStatus, MissionStatus, QuoteStatus } from '../../domain/types';
import { getChannelLabel } from '../../i18n/translations';
import { FileProgressSummaryCard } from '../shared/FileProgressSummaryCard';
import { StatusBadge } from '../shared/StatusBadge';

interface ClientDashboardProps {
  activeSubTab: 'home' | 'files' | 'schedule' | 'notifications' | 'profile';
  selectedFileId: string | null;
  onSelectFile: (fileId: string) => void;
}

export const ClientDashboard: React.FC<ClientDashboardProps> = ({
  activeSubTab,
  selectedFileId,
  onSelectFile,
}) => {
  const { actor, state, dispatch, locale } = usePlatform();
  const fr = locale === 'fr';
  const myFiles = state.files;
  const primaryFile = myFiles.find((f) => f.id === selectedFileId) ?? myFiles[0];

  if (activeSubTab === 'notifications') {
    return (
      <div className="space-y-4 pb-16">
        <div className="flex items-center justify-between gap-4">
          <h1 className="font-display text-3xl font-semibold text-stone-900">
            {fr ? 'Notifications' : 'Notifications'}
          </h1>
          <button
            type="button"
            onClick={() => dispatch('MARK_NOTIFICATIONS_READ')}
            className="rounded-lg border border-stone-300 bg-white px-3 py-2 text-xs font-medium text-stone-800 hover:bg-stone-100 min-h-[38px]"
          >
            {fr ? 'Tout marquer comme lu' : 'Mark all read'}
          </button>
        </div>
        {state.notifications.length === 0 ? (
          <div className="rounded-xl border border-[#E5E0D8] bg-white p-8 text-center text-sm text-stone-600">
            {fr ? 'Aucune notification pour votre compte.' : 'No notifications yet for your account.'}
          </div>
        ) : (
          <div className="space-y-3">
            {state.notifications.map((n) => (
              <div
                key={n.id}
                className={`rounded-xl border p-4 space-y-1 ${
                  n.read ? 'border-[#E5E0D8] bg-white' : 'border-stone-900 bg-white'
                }`}
              >
                <div className="flex items-center justify-between gap-2 text-xs text-stone-500">
                  <span className="inline-flex items-center gap-1.5 font-medium text-stone-800">
                    <Bell className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>{n.title}</span>
                  </span>
                  <span>
                    {getChannelLabel(locale, n.channel)} · {n.createdAt.slice(0, 10)}
                  </span>
                </div>
                <p className="text-sm text-stone-700">{n.message}</p>
              </div>
            ))}
          </div>
        )}
      </div>
    );
  }

  if (activeSubTab === 'schedule') {
    const missions = state.missions;
    return (
      <div className="space-y-5 pb-16">
        <div className="space-y-1">
          <h1 className="font-display text-3xl font-semibold text-stone-900">
            {fr ? 'Calendrier de l’événement' : 'Event Schedule'}
          </h1>
          <p className="text-sm text-stone-600">
            {fr
              ? 'Chronologie des interventions coordonnées sur vos prestations (pilotée en interne par Maison Sélom).'
              : 'Coordinated milestone timeline across your services (managed internally by Maison Sélom).'}
          </p>
        </div>
        {missions.length === 0 ? (
          <div className="rounded-xl border border-[#E5E0D8] bg-white p-8 text-center text-sm text-stone-600">
            {fr
              ? 'Les jalons apparaîtront dès que votre devis sera accepté et la préparation lancée.'
              : 'Schedule milestones will appear once your quote is accepted and preparation starts.'}
          </div>
        ) : (
          <div className="space-y-3">
            {missions.map((m) => (
              <div key={m.id} className="rounded-xl border border-[#E5E0D8] bg-white p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div className="space-y-1">
                  <div className="flex items-center gap-2 text-xs text-stone-500 font-mono tabular-nums">
                    <span>{m.date}</span>
                    <span aria-hidden="true">·</span>
                    <span>{m.startTime}–{m.endTime}</span>
                  </div>
                  <p className="text-sm font-semibold text-stone-900">{m.serviceTitle}</p>
                  <p className="text-xs text-stone-600">
                    {m.location} · {fr ? 'Coordinateur :' : 'Coordinator:'} {m.coordinatorName}
                  </p>
                </div>
                <StatusBadge status={m.status} />
              </div>
            ))}
          </div>
        )}
      </div>
    );
  }

  if (activeSubTab === 'profile') {
    return (
      <div className="max-w-xl space-y-5 pb-16">
        <h1 className="font-display text-3xl font-semibold text-stone-900">
          {fr ? 'Profil client & Accès' : 'Client Profile & Access'}
        </h1>
        <div className="rounded-2xl border border-[#E5E0D8] bg-white p-6 space-y-3 text-sm">
          <div className="flex justify-between py-2 border-b border-[#E5E0D8]">
            <span className="text-stone-500">{fr ? 'Titulaire du compte' : 'Account Holder'}</span>
            <span className="font-medium text-stone-900">{actor.name}</span>
          </div>
          <div className="flex justify-between py-2 border-b border-[#E5E0D8]">
            <span className="text-stone-500">{fr ? 'E-mail' : 'Email'}</span>
            <span className="font-mono text-stone-800">{actor.email}</span>
          </div>
          <div className="flex justify-between py-2 border-b border-[#E5E0D8]">
            <span className="text-stone-500">{fr ? 'Téléphone' : 'Phone'}</span>
            <span className="font-mono text-stone-800">{actor.phone}</span>
          </div>
          <div className="flex justify-between py-2 gap-3">
            <span className="text-stone-500">{fr ? 'Périmètre des données' : 'Data Scope'}</span>
            <span className="text-xs text-emerald-800 font-medium text-right">
              {fr
                ? 'Cloisonnement strict par dossier (aucune exposition des coûts partenaires)'
                : 'Strict File Ownership (Zero Partner Cost Exposure)'}
            </span>
          </div>
        </div>
      </div>
    );
  }

  if (myFiles.length === 0) {
    return (
      <div className="rounded-2xl border border-[#E5E0D8] bg-white p-10 text-center space-y-2">
        <h2 className="font-display text-2xl font-semibold text-stone-900">
          {fr ? 'Aucun dossier actif' : 'No Active Event Files'}
        </h2>
        <p className="text-sm text-stone-600">
          {fr
            ? 'Dès qu’un coordinateur aura qualifié votre demande, votre dossier apparaîtra ici.'
            : 'Once an agency coordinator qualifies your request, your Event File will appear here.'}
        </p>
      </div>
    );
  }

  const summary = primaryFile ? computeFileProgress(state, primaryFile, locale) : null;
  const pendingQuotes = state.quotes.filter((q) => q.status === QuoteStatus.SUBMITTED);
  const expectedDocs = state.documents.filter((d) => d.status === DocumentStatus.EXPECTED);
  const evaluatedIds = new Set(state.evaluations.map((e) => e.missionId));
  const eligibleMissions = state.missions.filter(
    (m) => (m.status === MissionStatus.VALIDATED || m.status === MissionStatus.CLOSED) && !evaluatedIds.has(m.id)
  );

  const toneSubtitle =
    primaryFile?.domain === DomainType.FUNERAL
      ? fr
        ? 'Nous prenons en charge l’organisation logistique de votre famille avec sérénité et discrétion.'
        : 'We are carrying your family’s logistical arrangements with quiet care.'
      : primaryFile?.domain === DomainType.FAMILY_FESTIVE
      ? fr
        ? 'Le calendrier de votre célébration et les prestations d’accueil avancent selon le programme.'
        : 'Your celebration timeline and hospitality services are progressing smoothly.'
      : fr
      ? 'État de la coordination institutionnelle, validation des devis et préparation technique.'
      : 'Corporate coordination status, quote validation, and AV readiness.';

  return (
    <div className="space-y-6 pb-16">
      <div className="space-y-1">
        <p className="text-xs font-semibold text-[#0F5146]">
          {fr ? 'Espace Client' : 'Client Space'} · {actor.name}
        </p>
        <h1 className="font-display text-3xl sm:text-4xl font-semibold text-[#162421]">
          {activeSubTab === 'files'
            ? fr ? 'Mes dossiers événementiels' : 'My Event Files'
            : fr ? 'Où en est mon dossier ?' : 'Where Does My Event Stand?'}
        </h1>
        <p className="text-sm text-stone-600">{toneSubtitle}</p>
      </div>

      {/* Actionable Priorities Strip */}
      {activeSubTab === 'home' && primaryFile && summary && (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <div className={`rounded-xl border p-4 space-y-1 ${pendingQuotes.length > 0 ? 'border-amber-200 bg-amber-50/70' : 'border-[#CFE0DA] bg-[#F2F7F5]'}`}>
            <span className="text-xs font-medium text-stone-600">
              {fr ? 'Devis en attente de validation' : 'Pending Quote Validation'}
            </span>
            <p className="font-mono text-2xl font-semibold text-[#162421] tabular-nums">{pendingQuotes.length}</p>
            <p className="text-xs text-stone-600">
              {pendingQuotes[0]
                ? `${pendingQuotes[0].reference} · ${formatXOF(pendingQuotes[0].totalXOF)}`
                : fr ? 'Toutes les propositions sont traitées' : 'All proposals settled'}
            </p>
          </div>
          <div className={`rounded-xl border p-4 space-y-1 min-w-0 ${expectedDocs.length > 0 ? 'border-amber-200 bg-[#FFF8EB]' : 'border-[#E3DFD6] bg-white'}`}>
            <span className="text-xs font-medium text-stone-600">
              {fr ? 'Pièces à fournir' : 'Documents To Provide'}
            </span>
            <p className="font-mono text-2xl font-semibold text-[#B45309] tabular-nums">{expectedDocs.length}</p>
            <p className="text-xs text-stone-600 flex items-center gap-1 min-w-0">
              <FileText className="w-3.5 h-3.5 shrink-0 text-[#B45309]" aria-hidden="true" />
              <span className="truncate">
                {expectedDocs[0]?.title || (fr ? 'Toutes les pièces requises sont reçues' : 'All required files received')}
              </span>
            </p>
          </div>
          <div className="rounded-xl border border-[#F0D9B5] bg-[#FFFDF7] p-4 space-y-1 min-w-0">
            <span className="text-xs font-medium text-stone-600">
              {fr ? 'Prestations à évaluer' : 'Services Ready To Evaluate'}
            </span>
            <p className="font-mono text-2xl font-semibold text-[#162421] tabular-nums">{eligibleMissions.length}</p>
            <p className="text-xs text-stone-600 flex items-center gap-1 min-w-0">
              <Star className="w-3.5 h-3.5 text-amber-500 shrink-0" aria-hidden="true" />
              <span className="truncate">
                {eligibleMissions[0]?.serviceTitle || (fr ? 'Évaluées ou en cours d’exécution' : 'Evaluated or in execution')}
              </span>
            </p>
          </div>
          <div className="rounded-xl border border-[#CFE0DA] bg-[#EFF6F3] p-4 space-y-1">
            <span className="text-xs font-medium text-[#0F5146]">
              {fr ? 'Prochaine étape' : 'Next Coordination Step'}
            </span>
            <p className="text-sm font-semibold text-[#162421] flex items-center gap-1.5 pt-1">
              <CheckCircle2 className="w-4 h-4 text-[#0F5146] shrink-0" aria-hidden="true" />
              <span>
                {summary.steps.find((s) => s.state === 'CURRENT')?.label ||
                  (fr ? 'Préparation & Exécution' : 'Preparation & Execution')}
              </span>
            </p>
            <button
              type="button"
              onClick={() => onSelectFile(primaryFile.id)}
              className="text-xs font-semibold text-[#0F5146] underline inline-flex items-center gap-1 pt-1"
            >
              {fr ? 'Ouvrir l’espace dossier' : 'Open workspace'} <ArrowRight className="w-3 h-3" />
            </button>
          </div>
        </div>
      )}

      {/* File Cards */}
      <div className="space-y-5">
        {myFiles.map((file) => (
          <FileProgressSummaryCard
            key={file.id}
            file={file}
            state={state}
            onOpen={() => onSelectFile(file.id)}
            actionLabel={fr ? 'Gérer le dossier, devis & finances' : 'Manage File, Quotes & Finances'}
          />
        ))}
      </div>
    </div>
  );
};
