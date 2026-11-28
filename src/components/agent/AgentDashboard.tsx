import React, { useState } from 'react';
import {
  AlertTriangle,
  ArrowRight,
  BookOpen,
  Calendar,
  Check,
  CheckCircle2,
  ClipboardList,
  Lock,
  ShieldAlert,
  X,
} from 'lucide-react';
import { usePlatform } from '../../context/PlatformContext';
import { getDemoActors } from '../../domain/seed';
import {
  ContributionStatus,
  DomainType,
  EmergencyStatus,
  MissionStatus,
  RequestStatus,
} from '../../domain/types';
import { getChannelLabel, getDomainLabel } from '../../i18n/translations';
import { FileProgressSummaryCard } from '../shared/FileProgressSummaryCard';
import { StatusBadge } from '../shared/StatusBadge';

export type AgentSubTab =
  | 'dashboard'
  | 'requests'
  | 'emergencies'
  | 'files'
  | 'missions'
  | 'quality';

interface AgentDashboardProps {
  activeSubTab: AgentSubTab;
  onSelectFile: (fileId: string) => void;
  onNavigateTab: (tab: AgentSubTab) => void;
}

export const AgentDashboard: React.FC<AgentDashboardProps> = ({
  activeSubTab,
  onSelectFile,
  onNavigateTab,
}) => {
  const { actor, state, dispatch, notifyToast, setActorById, locale } = usePlatform();
  const fr = locale === 'fr';
  const actors = getDemoActors(locale);
  const [domainFilter, setDomainFilter] = useState('ALL');
  const [concurrentError, setConcurrentError] = useState<string | null>(null);

  const pendingEmergencies = state.emergencies.filter(
    (e) => e.status === EmergencyStatus.ALERT_SENT || e.status === EmergencyStatus.RECEIVED
  );
  const openRequests = state.requests.filter((r) => r.status !== RequestStatus.CONVERTED_TO_FILE);
  const toVerifyMissions = state.missions.filter((m) => m.status === MissionStatus.COMPLETED_TO_VERIFY);
  const pendingContributions = state.guestBookContributions.filter(
    (c) => c.status === ContributionStatus.UNDER_MODERATION
  );

  const handleTakeCharge = async (emergencyId: string) => {
    setConcurrentError(null);
    const res = await dispatch('TAKE_CHARGE_EMERGENCY', { emergencyId });
    if (res.ok) {
      notifyToast(
        fr
          ? `Urgence verrouillée de façon atomique sur ${actor.name}. Escalades arrêtées.`
          : `Emergency locked atomically to ${actor.name}. Escalations stopped.`,
        'success'
      );
    } else {
      setConcurrentError(res.error || (fr ? 'Prise en charge impossible.' : 'Could not take charge.'));
    }
  };

  if (activeSubTab === 'emergencies') {
    const otherAgent = actors.find((a) => a.role === actor.role && a.id !== actor.id);
    return (
      <div className="space-y-6 pb-16">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div className="space-y-1">
            <p className="text-xs text-stone-500">
              {fr ? 'Cellule d’astreinte · Verrouillage atomique de concurrence' : 'On-Call Desk · Atomic Concurrency Lock'}
            </p>
            <h1 className="font-display text-3xl font-semibold text-stone-900">
              {fr ? 'File d’assistance urgente' : 'Urgent Assistance Queue'}
            </h1>
            <p className="text-xs text-stone-600">
              {fr ? (
                <>
                  Le délai d’escalade ({state.settings.emergencyEscalationDelayMinutes} min) est paramétrable et non contractuel. Cliquer sur <strong>JE PRENDS EN CHARGE</strong> verrouille l’alerte sur un seul agent.
                </>
              ) : (
                <>
                  Escalation delay ({state.settings.emergencyEscalationDelayMinutes} min) is configurable and non-contractual. Clicking <strong>I'M TAKING CHARGE</strong> locks the alert to one agent only.
                </>
              )}
            </p>
          </div>
          {otherAgent && (
            <button
              type="button"
              onClick={() => setActorById(otherAgent.id)}
              className="rounded-lg border border-stone-300 bg-white px-3.5 py-2 text-xs font-medium text-stone-800 hover:bg-stone-100 min-h-[40px]"
            >
              {fr ? 'Changer d’agent →' : 'Switch Agent Identity →'} {otherAgent.name}
            </button>
          )}
        </div>

        {concurrentError && (
          <div className="rounded-xl border border-red-300 bg-red-50 p-4 text-xs font-medium text-red-900 flex items-center gap-2">
            <AlertTriangle className="w-4 h-4 text-red-700 shrink-0" />
            <span>{concurrentError}</span>
          </div>
        )}

        <div className="space-y-4">
          {state.emergencies.map((emg) => {
            const isPending =
              emg.status === EmergencyStatus.ALERT_SENT || emg.status === EmergencyStatus.RECEIVED;
            return (
              <article key={emg.id} className="rounded-xl border border-[#E5E0D8] bg-white p-5 space-y-4">
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div className="space-y-1">
                    <div className="flex items-center gap-2 text-xs font-mono text-stone-500">
                      <span>{emg.reference}</span>
                      <span>·</span>
                      <span>{emg.createdAt.slice(0, 16).replace('T', ' ')}</span>
                    </div>
                    <h2 className="text-lg font-semibold text-stone-900">{emg.situation}</h2>
                    <p className="text-xs text-stone-600">
                      {fr ? 'Appelant :' : 'Caller:'} <strong>{emg.callerName}</strong> ·{' '}
                      <span className="font-mono">{emg.phone}</span> · {emg.location}
                    </p>
                  </div>
                  <StatusBadge status={emg.status} />
                </div>

                <p className="text-sm text-stone-700">{emg.description}</p>

                <div className="rounded-lg border border-[#E5E0D8] bg-[#F9F8F6] p-3 text-xs text-stone-600 space-y-1">
                  {emg.notes.map((n, i) => (
                    <p key={i}>• {n}</p>
                  ))}
                </div>

                <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
                  {emg.takenByAgentName ? (
                    <span className="inline-flex items-center gap-1.5 text-xs font-medium text-emerald-900">
                      <Lock className="w-3.5 h-3.5" />
                      <span>
                        {fr ? 'Prise en charge par' : 'Taken in charge by'}{' '}
                        <strong>{emg.takenByAgentName}</strong> ·{' '}
                        {fr ? 'Escalades stoppées' : 'Escalations halted'}
                      </span>
                    </span>
                  ) : (
                    <span className="text-xs text-red-800 font-medium">
                      {fr
                        ? `En attente de prise en charge atomique (seuil d’escalade : ${emg.escalationDelayMinutes} min configurable)`
                        : `Awaiting atomic takeover (escalation threshold: ${emg.escalationDelayMinutes} min configurable)`}
                    </span>
                  )}

                  <div className="flex items-center gap-2">
                    {isPending ? (
                      <button
                        type="button"
                        onClick={() => handleTakeCharge(emg.id)}
                        className="rounded-lg bg-red-700 px-4 py-2 text-xs font-semibold text-white hover:bg-red-800 min-h-[42px]"
                      >
                        {fr ? 'JE PRENDS EN CHARGE' : "I'M TAKING CHARGE"}
                      </button>
                    ) : emg.status === EmergencyStatus.TAKEN_IN_CHARGE ? (
                      <>
                        <button
                          type="button"
                          onClick={() => handleTakeCharge(emg.id)}
                          className="rounded-lg border border-stone-300 px-3 py-2 text-xs text-stone-700 hover:bg-stone-100 min-h-[40px]"
                        >
                          {fr ? 'Tester un double verrou' : 'Test Duplicate Takeover'}
                        </button>
                        <button
                          type="button"
                          onClick={() =>
                            dispatch('RESOLVE_EMERGENCY', {
                              emergencyId: emg.id,
                              note: fr ? 'Famille rappelée et orientée' : 'Caller contacted & briefed',
                            })
                          }
                          className="rounded-lg bg-stone-900 px-4 py-2 text-xs font-medium text-white hover:bg-stone-800 min-h-[40px]"
                        >
                          {fr ? 'Marquer résolue' : 'Mark Resolved'}
                        </button>
                      </>
                    ) : null}
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      </div>
    );
  }

  if (activeSubTab === 'requests') {
    return (
      <div className="space-y-6 pb-16">
        <div className="space-y-1">
          <h1 className="font-display text-3xl font-semibold text-stone-900">
            {fr ? 'Demandes entrantes & Rendez-vous' : 'Incoming Requests & Appointments'}
          </h1>
          <p className="text-sm text-stone-600">
            {fr
              ? 'Qualifiez les demandes visiteurs en dossiers événementiels structurés. Aucune demande n’est contractualisée automatiquement.'
              : 'Qualify visitor requests into structured Event Files. Requests are never automatically contractualized.'}
          </p>
        </div>

        <div className="space-y-4">
          {state.requests.map((req) => (
            <article key={req.id} className="rounded-xl border border-[#E5E0D8] bg-white p-5 space-y-3">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <div className="flex items-center gap-2 text-xs font-mono text-stone-500">
                    <span>{req.reference}</span>
                    <span>·</span>
                    <span>{getDomainLabel(locale, req.domain)}</span>
                    <span>·</span>
                    <span>{fr ? 'Urgence :' : 'Urgency:'} {req.urgency}</span>
                  </div>
                  <h2 className="text-base font-semibold text-stone-900 mt-1">
                    {req.eventType} — {req.firstName} {req.lastName}
                  </h2>
                  <p className="text-xs text-stone-600">
                    {req.phone} · {req.location}{' '}
                    {req.preferredDate ? `· ${fr ? 'Cible :' : 'Target:'} ${req.preferredDate}` : ''}
                  </p>
                </div>
                <StatusBadge status={req.status} />
              </div>

              <p className="text-sm text-stone-700">{req.description}</p>

              <div className="flex flex-wrap gap-3 text-xs text-stone-600 bg-[#F9F8F6] rounded-lg p-3 border border-[#E5E0D8]">
                {Object.entries(req.contextualAnswers).map(([k, v]) => (
                  <span key={k}>
                    <strong>{k} :</strong> {v}
                  </span>
                ))}
              </div>

              <div className="flex justify-end">
                {req.status !== RequestStatus.CONVERTED_TO_FILE ? (
                  <button
                    type="button"
                    onClick={async () => {
                      const r = await dispatch('QUALIFY_REQUEST', { requestId: req.id });
                      if (r.ok && r.data?.fileId) {
                        notifyToast(
                          fr
                            ? `Demande ${req.reference} qualifiée en dossier ${r.data.reference}.`
                            : `Request ${req.reference} converted to Event File ${r.data.reference}.`,
                          'success'
                        );
                        onSelectFile(String(r.data.fileId));
                      }
                    }}
                    className="inline-flex items-center gap-1.5 rounded-lg bg-stone-900 px-4 py-2 text-xs font-medium text-white hover:bg-stone-800 min-h-[40px]"
                  >
                    <span>{fr ? 'Qualifier et créer le dossier' : 'Qualify & Create Event File'}</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </button>
                ) : (
                  req.convertedFileId && (
                    <button
                      type="button"
                      onClick={() => onSelectFile(req.convertedFileId!)}
                      className="text-xs font-medium text-stone-900 underline"
                    >
                      {fr ? 'Ouvrir le dossier créé →' : 'Open Created File →'}
                    </button>
                  )
                )}
              </div>
            </article>
          ))}
        </div>

        {/* Appointments */}
        <section className="space-y-3 pt-4">
          <h2 className="font-display text-2xl font-semibold text-stone-900">
            {fr ? `Rendez-vous (${state.appointments.length})` : `Consultations (${state.appointments.length})`}
          </h2>
          <div className="rounded-xl border border-[#E5E0D8] bg-white divide-y divide-[#E5E0D8]">
            {state.appointments.map((apt) => (
              <div key={apt.id} className="p-4 flex flex-wrap items-center justify-between gap-3">
                <div>
                  <p className="text-sm font-semibold text-stone-900">
                    {apt.requesterName} · <span className="font-mono text-xs">{apt.reference}</span>
                  </p>
                  <p className="text-xs text-stone-600">
                    <Calendar className="w-3.5 h-3.5 inline mr-1" />
                    {apt.date} {fr ? 'à' : 'at'} {apt.timeSlot} ({getChannelLabel(locale, apt.channel)}) — {apt.topic}
                  </p>
                </div>
                <StatusBadge status={apt.status} />
              </div>
            ))}
          </div>
        </section>
      </div>
    );
  }

  if (activeSubTab === 'missions') {
    return (
      <div className="space-y-6 pb-16">
        <div className="space-y-1">
          <h1 className="font-display text-3xl font-semibold text-stone-900">
            {fr ? 'Missions partenaires & Contrôle d’exécution' : 'Partner Missions & Execution Verification'}
          </h1>
          <p className="text-sm text-stone-600">
            {fr
              ? 'Vérifiez les preuves d’exécution transmises avant de valider les prestations et d’ouvrir l’évaluation client.'
              : 'Verify completed partner proofs before validating services and opening client evaluations.'}
          </p>
        </div>

        <div className="space-y-3">
          {state.missions.map((m) => (
            <div key={m.id} className="rounded-xl border border-[#E5E0D8] bg-white p-5 space-y-3">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <p className="text-xs font-mono text-stone-500">
                    {m.reference} · {m.fileReference} · {m.date} ({m.startTime}–{m.endTime})
                  </p>
                  <h2 className="text-base font-semibold text-stone-900">{m.serviceTitle}</h2>
                  <p className="text-xs text-stone-600">
                    {fr ? 'Partenaire :' : 'Partner:'} <strong>{m.partnerName || (fr ? 'Non assigné' : 'Unassigned')}</strong> · {m.location}
                  </p>
                </div>
                <StatusBadge status={m.status} />
              </div>

              {m.proofNotes && (
                <p className="text-xs text-stone-700 bg-[#F9F8F6] rounded-lg p-3 border border-[#E5E0D8]">
                  <strong>{fr ? 'Preuve partenaire :' : 'Partner Proof:'}</strong> {m.proofNotes}
                </p>
              )}
              {m.anomalyReason && (
                <p className="text-xs text-red-900 bg-red-50 rounded-lg p-3 border border-red-200">
                  <strong>{fr ? 'Anomalie :' : 'Anomaly:'}</strong> {m.anomalyReason}
                </p>
              )}

              <div className="flex flex-wrap items-center justify-end gap-2">
                <button
                  type="button"
                  onClick={() => onSelectFile(m.fileId)}
                  className="rounded-lg border border-stone-300 px-3 py-2 text-xs font-medium text-stone-800 hover:bg-stone-100"
                >
                  {fr ? 'Ouvrir le dossier' : 'Open File'}
                </button>
                {m.status === MissionStatus.COMPLETED_TO_VERIFY && (
                  <button
                    type="button"
                    onClick={async () => {
                      const r = await dispatch('TRANSITION_MISSION', { missionId: m.id, transition: 'VALIDATE' });
                      if (r.ok)
                        notifyToast(
                          fr
                            ? `Mission ${m.reference} validée. Évaluation client débloquée.`
                            : `Mission ${m.reference} validated. Client evaluation unlocked.`,
                          'success'
                        );
                    }}
                    className="inline-flex items-center gap-1.5 rounded-lg bg-stone-900 px-4 py-2 text-xs font-medium text-white hover:bg-stone-800"
                  >
                    <CheckCircle2 className="w-3.5 h-3.5" />{' '}
                    {fr ? 'Contrôler et valider l’exécution' : 'Verify & Validate Execution'}
                  </button>
                )}
              </div>
            </div>
          ))}
        </div>
      </div>
    );
  }

  if (activeSubTab === 'quality') {
    return (
      <div className="space-y-8 pb-16">
        <div className="space-y-1">
          <h1 className="font-display text-3xl font-semibold text-stone-900">
            {fr ? 'Modération Livre d’or, Qualité & Incidents' : 'Guest Book Moderation, Quality & Incidents'}
          </h1>
          <p className="text-sm text-stone-600">
            {fr
              ? 'Publiez ou refusez les messages modérés, consultez les évaluations partenaires et suivez les incidents.'
              : 'Approve or refuse moderated tributes, review partner evaluations, and track incidents.'}
          </p>
        </div>

        {/* Guest Book Moderation Queue */}
        <section className="rounded-xl border border-[#E5E0D8] bg-white p-5 space-y-4">
          <div className="flex items-center gap-2">
            <BookOpen className="w-4 h-4 text-stone-700" />
            <h2 className="text-base font-semibold text-stone-900">
              {fr
                ? `File de modération du livre d’or (${pendingContributions.length})`
                : `Guest Book Moderation Queue (${pendingContributions.length})`}
            </h2>
          </div>
          {pendingContributions.length === 0 ? (
            <p className="text-xs text-stone-500">
              {fr ? 'Tous les messages soumis ont été modérés.' : 'All submitted tributes have been moderated.'}
            </p>
          ) : (
            <div className="space-y-3">
              {pendingContributions.map((c) => (
                <div key={c.id} className="rounded-lg border border-[#E5E0D8] bg-[#F9F8F6] p-4 space-y-3">
                  <p className="font-display text-lg italic text-stone-900">« {c.message} »</p>
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <span className="text-xs text-stone-600">
                      <strong>{c.authorName}</strong> · {c.relationship}
                    </span>
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => dispatch('MODERATE_GUESTBOOK', { contributionId: c.id, decision: 'REFUSE' })}
                        className="inline-flex items-center gap-1 rounded-lg border border-red-300 bg-white px-3 py-1.5 text-xs font-medium text-red-800 hover:bg-red-50"
                      >
                        <X className="w-3.5 h-3.5" /> {fr ? 'Refuser' : 'Refuse'}
                      </button>
                      <button
                        type="button"
                        onClick={async () => {
                          const r = await dispatch('MODERATE_GUESTBOOK', { contributionId: c.id, decision: 'PUBLISH' });
                          if (r.ok)
                            notifyToast(
                              fr ? 'Message publié dans le livre d’or.' : 'Tribute published to Guest Book.',
                              'success'
                            );
                        }}
                        className="inline-flex items-center gap-1 rounded-lg bg-stone-900 px-3 py-1.5 text-xs font-medium text-white hover:bg-stone-800"
                      >
                        <Check className="w-3.5 h-3.5" /> {fr ? 'Approuver & Publier' : 'Approve & Publish'}
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>

        {/* Partner Quality & Incidents */}
        <section className="rounded-xl border border-[#E5E0D8] bg-white p-5 space-y-4">
          <h2 className="text-base font-semibold text-stone-900">
            {fr ? 'Évaluations récentes des prestations' : 'Recent Service Evaluations'}
          </h2>
          <div className="divide-y divide-[#E5E0D8]">
            {state.evaluations.map((ev) => (
              <div key={ev.id} className="py-3 flex flex-wrap items-start justify-between gap-3">
                <div>
                  <p className="text-sm font-semibold text-stone-900">
                    {ev.serviceTitle} — {ev.partnerName}
                  </p>
                  <p className="text-xs text-stone-600 mt-0.5">« {ev.comment} »</p>
                  <p className="text-[11px] text-stone-500 mt-1">
                    {fr ? 'Par' : 'By'} {ev.clientName}
                  </p>
                </div>
                <span className="font-mono text-sm font-semibold text-stone-900">{ev.overallRating}.0 / 5 ★</span>
              </div>
            ))}
          </div>
        </section>
      </div>
    );
  }

  const filteredFiles = state.files.filter(
    (f) => domainFilter === 'ALL' || f.domain === domainFilter
  );

  return (
    <div className="space-y-6 pb-16">
      <div className="space-y-1">
        <p className="text-xs font-semibold text-[#0F5146]">
          {fr ? 'Console opérationnelle Agent' : 'Agent Operational Console'} · {actor.name}
        </p>
        <h1 className="font-display text-3xl sm:text-4xl font-semibold text-[#162421]">
          {activeSubTab === 'files'
            ? fr ? 'Dossiers événementiels actifs' : 'Active Event Files'
            : fr ? 'Vue d’ensemble du bureau de coordination' : 'Coordination Desk Overview'}
        </h1>
      </div>

      {/* Urgent Emergency Alert Banner */}
      {pendingEmergencies.length > 0 && (
        <div className="rounded-xl border border-red-300 bg-red-50 p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-start gap-3">
            <ShieldAlert className="w-5 h-5 text-red-700 shrink-0 mt-0.5" aria-hidden="true" />
            <div>
              <p className="text-xs font-semibold text-red-900">
                {fr ? 'URGENCE — EN ATTENTE' : 'EMERGENCY — PENDING'} ({pendingEmergencies[0].reference})
              </p>
              <p className="text-sm font-medium text-red-950">
                {pendingEmergencies[0].situation} · {pendingEmergencies[0].location}
              </p>
            </div>
          </div>
          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => handleTakeCharge(pendingEmergencies[0].id)}
              className="rounded-lg bg-red-700 px-4 py-2 text-xs font-semibold text-white hover:bg-red-800 min-h-[40px]"
            >
              {fr ? 'JE PRENDS EN CHARGE' : "I'M TAKING CHARGE"}
            </button>
            <button
              type="button"
              onClick={() => onNavigateTab('emergencies')}
              className="rounded-lg border border-red-300 bg-white px-3 py-2 text-xs font-medium text-red-900 min-h-[40px]"
            >
              {fr ? 'Bureau Urgences' : 'Emergency Desk'}
            </button>
          </div>
        </div>
      )}

      {activeSubTab === 'dashboard' && (
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          <button
            type="button"
            onClick={() => onNavigateTab('requests')}
            className="text-left rounded-xl border border-[#CBD8EC] bg-[#EFF4FB] p-4 hover:border-[#1E40AF] transition-colors space-y-1"
          >
            <span className="text-xs font-medium text-[#1E40AF]">
              {fr ? 'Demandes à qualifier' : 'Requests To Qualify'}
            </span>
            <p className="font-mono text-2xl font-semibold text-[#162421] tabular-nums">{openRequests.length}</p>
            <span className="text-xs text-stone-700 inline-flex items-center gap-1">
              <ClipboardList className="w-3.5 h-3.5 text-[#1E40AF]" /> {fr ? 'Ouvrir la file' : 'Open intake queue'}
            </span>
          </button>
          <button
            type="button"
            onClick={() => onNavigateTab('missions')}
            className="text-left rounded-xl border border-[#F2D5A5] bg-[#FFF8EB] p-4 hover:border-[#B45309] transition-colors space-y-1"
          >
            <span className="text-xs font-medium text-[#B45309]">
              {fr ? 'Missions à vérifier' : 'Missions To Verify'}
            </span>
            <p className="font-mono text-2xl font-semibold text-[#162421] tabular-nums">{toVerifyMissions.length}</p>
            <span className="text-xs text-stone-700">
              {fr ? 'Contrôler preuve & valider' : 'Review proof & validate'}
            </span>
          </button>
          <button
            type="button"
            onClick={() => onNavigateTab('quality')}
            className="text-left rounded-xl border border-[#E7DEC9] bg-[#FFFDF7] p-4 hover:border-[#85643A] transition-colors space-y-1"
          >
            <span className="text-xs font-medium text-[#85643A]">
              {fr ? 'Modération Livre d’or' : 'Guest Book Moderation'}
            </span>
            <p className="font-mono text-2xl font-semibold text-[#162421] tabular-nums">{pendingContributions.length}</p>
            <span className="text-xs text-stone-700">
              {fr ? 'Hommages en attente' : 'Tributes awaiting review'}
            </span>
          </button>
          <div className="rounded-xl border border-[#CBE0D8] bg-[#EFF6F3] p-4 space-y-1">
            <span className="text-xs font-medium text-[#0F5146]">
              {fr ? 'Dossiers actifs' : 'Active Event Files'}
            </span>
            <p className="font-mono text-2xl font-semibold text-[#0F5146] tabular-nums">{state.files.length}</p>
            <span className="text-xs text-stone-700">
              {fr ? 'Obsèques, Mariage & Corporate' : 'Funeral, Wedding & Corporate'}
            </span>
          </div>
        </div>
      )}

      {/* Domain Filter + File List */}
      <div className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h2 className="font-display text-2xl font-semibold text-[#162421]">
            {fr ? 'Dossiers événementiels' : 'Event Files'}
          </h2>
          <div className="flex items-center gap-1 p-1 bg-[#EBF1EE] rounded-lg">
            {[
              { id: 'ALL', label: fr ? 'Tous' : 'All' },
              { id: DomainType.FUNERAL, label: fr ? 'Obsèques' : 'Funerals' },
              { id: DomainType.FAMILY_FESTIVE, label: fr ? 'Famille' : 'Family' },
              { id: DomainType.PROFESSIONAL, label: fr ? 'Entreprise' : 'Corporate' },
            ].map((t) => (
              <button
                key={t.id}
                type="button"
                onClick={() => setDomainFilter(t.id)}
                className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors ${
                  domainFilter === t.id ? 'bg-[#0F5146] text-white shadow-sm' : 'text-stone-700 hover:text-[#0F5146]'
                }`}
              >
                {t.label}
              </button>
            ))}
          </div>
        </div>

        <div className="space-y-4">
          {filteredFiles.map((file) => (
            <FileProgressSummaryCard
              key={file.id}
              file={file}
              state={state}
              onOpen={() => onSelectFile(file.id)}
              actionLabel={fr ? 'Piloter dossier, devis & partenaires' : 'Coordinate File, Quotes & Partners'}
            />
          ))}
        </div>
      </div>
    </div>
  );
};
