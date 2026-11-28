import React, { useState } from 'react';
import {
  AlertTriangle,
  Check,
  Clock,
  FileCheck2,
  MapPin,
  Receipt,
  ShieldCheck,
  Star,
  X,
} from 'lucide-react';
import { usePlatform } from '../../context/PlatformContext';
import { formatXOF } from '../../domain/engine';
import { MissionStatus } from '../../domain/types';
import { StatusBadge } from '../shared/StatusBadge';

export type PartnerSubTab = 'dashboard' | 'missions' | 'documents' | 'invoicing' | 'quality' | 'profile';

export const PartnerWorkspace: React.FC<{ activeSubTab: PartnerSubTab }> = ({ activeSubTab }) => {
  const { locale, actor, state, dispatch, notifyToast } = usePlatform();
  const isFr = locale === 'fr';
  const [refusingId, setRefusingId] = useState<string | null>(null);
  const [refusalReason, setRefusalReason] = useState('');
  const [proofId, setProofId] = useState<string | null>(null);
  const [proofNotes, setProofNotes] = useState('');

  const partnerProfile = state.partners[0];
  const missions = state.missions;
  const todaysMissions = missions.filter((m) => m.date === '2026-11-26' || m.status === MissionStatus.IN_PROGRESS);
  const pendingAccept = missions.filter((m) => m.status === MissionStatus.SENT);
  const invoices = state.financialOperations;

  if (activeSubTab === 'invoicing') {
    return (
      <div className="space-y-5 pb-16">
        <div className="space-y-1">
          <p className="text-xs text-stone-500">
            {isFr ? 'Circuit C · Règlements Agence → Partenaire' : 'Circuit C · Agency → Partner Settlements'}
          </p>
          <h1 className="font-display text-3xl font-semibold text-stone-900">
            {isFr ? 'Facturation partenaire' : 'Partner Invoicing'}
          </h1>
        </div>
        {invoices.length === 0 ? (
          <div className="rounded-xl border border-[#E5E0D8] bg-white p-8 text-center text-sm text-stone-600">
            {isFr
              ? 'Aucun règlement enregistré pour le moment. Les factures apparaissent une fois les missions validées.'
              : 'No settlement records yet. Invoices appear once missions are validated.'}
          </div>
        ) : (
          <div className="space-y-3">
            {invoices.map((inv) => (
              <div
                key={inv.id}
                className="rounded-xl border border-[#E5E0D8] bg-white p-4 flex flex-wrap items-center justify-between gap-3"
              >
                <div>
                  <p className="font-mono text-xs text-stone-500">
                    {inv.reference} · {inv.fileReference}
                  </p>
                  <p className="text-sm font-semibold text-stone-900">{inv.label}</p>
                </div>
                <div className="text-right space-y-1">
                  <p className="font-mono text-sm font-semibold text-stone-900 tabular-nums">
                    {formatXOF(inv.amountXOF)}
                  </p>
                  <StatusBadge status={inv.status} />
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    );
  }

  if (activeSubTab === 'quality') {
    return (
      <div className="space-y-5 pb-16">
        <div className="space-y-1">
          <h1 className="font-display text-3xl font-semibold text-stone-900">
            {isFr ? 'Qualité & Évaluations reçues' : 'Quality & Received Evaluations'}
          </h1>
          <p className="text-sm text-stone-600">
            {isFr
              ? 'Indicateurs de performance partagés pour vos missions exécutées.'
              : 'Performance indicators shared for your executed missions.'}
          </p>
        </div>

        {partnerProfile && (
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
            <div className="rounded-xl border border-[#E5E0D8] bg-white p-4">
              <span className="text-xs text-stone-500">{isFr ? 'Note moyenne' : 'Average Rating'}</span>
              <p className="font-mono text-2xl font-semibold text-stone-900 mt-1 tabular-nums">
                {partnerProfile.averageRating.toFixed(1)} / 5 ★
              </p>
            </div>
            <div className="rounded-xl border border-[#E5E0D8] bg-white p-4">
              <span className="text-xs text-stone-500">{isFr ? 'Évaluations' : 'Evaluations'}</span>
              <p className="font-mono text-2xl font-semibold text-stone-900 mt-1 tabular-nums">
                {partnerProfile.evaluationCount}
              </p>
            </div>
            <div className="rounded-xl border border-[#E5E0D8] bg-white p-4">
              <span className="text-xs text-stone-500">{isFr ? 'Missions réalisées' : 'Completed Missions'}</span>
              <p className="font-mono text-2xl font-semibold text-stone-900 mt-1 tabular-nums">
                {partnerProfile.completedMissions}
              </p>
            </div>
            <div className="rounded-xl border border-[#E5E0D8] bg-white p-4">
              <span className="text-xs text-stone-500">{isFr ? 'Incidents' : 'Incidents'}</span>
              <p className="font-mono text-2xl font-semibold text-stone-900 mt-1 tabular-nums">
                {partnerProfile.incidentCount}
              </p>
            </div>
          </div>
        )}

        <div className="space-y-3">
          {state.evaluations.length === 0 ? (
            <div className="rounded-xl border border-[#E5E0D8] bg-white p-6 text-center text-xs text-stone-600">
              {isFr ? 'Aucune évaluation client enregistrée sur vos missions.' : 'No client evaluations recorded on your missions yet.'}
            </div>
          ) : (
            state.evaluations.map((ev) => (
              <div key={ev.id} className="rounded-xl border border-[#E5E0D8] bg-white p-5 space-y-2">
                <div className="flex items-center justify-between gap-2">
                  <p className="text-sm font-semibold text-stone-900">{ev.serviceTitle}</p>
                  <span className="font-mono text-sm font-semibold text-stone-900">
                    <Star className="w-3.5 h-3.5 inline text-amber-600 mr-1" />
                    {ev.overallRating}.0
                  </span>
                </div>
                <p className="text-xs text-stone-700">« {ev.comment} »</p>
              </div>
            ))
          )}
        </div>
      </div>
    );
  }

  if (activeSubTab === 'documents') {
    return (
      <div className="space-y-5 pb-16">
        <h1 className="font-display text-3xl font-semibold text-stone-900">
          {isFr ? 'Pièces requises par mission' : 'Mission Required Documents'}
        </h1>
        <div className="space-y-3">
          {missions.map((m) => (
            <div key={m.id} className="rounded-xl border border-[#E5E0D8] bg-white p-4 space-y-2">
              <div className="flex items-center justify-between gap-2">
                <p className="text-sm font-semibold text-stone-900">
                  {m.reference} — {m.serviceTitle}
                </p>
                <StatusBadge status={m.status} />
              </div>
              <p className="text-xs text-stone-600">
                {isFr ? 'Requis :' : 'Required:'} {m.requiredDocuments.join(', ')} ·{' '}
                {isFr ? 'Soumis :' : 'Submitted:'}{' '}
                {m.submittedDocuments.length > 0
                  ? m.submittedDocuments.join(', ')
                  : isFr
                  ? 'En attente'
                  : 'Pending'}
              </p>
            </div>
          ))}
        </div>
      </div>
    );
  }

  if (activeSubTab === 'profile') {
    return (
      <div className="max-w-xl space-y-4 pb-16">
        <h1 className="font-display text-3xl font-semibold text-stone-900">
          {isFr ? 'Profil partenaire' : 'Partner Profile'}
        </h1>
        <div className="rounded-xl border border-[#E5E0D8] bg-white p-5 space-y-2 text-sm">
          <p>
            <strong>{isFr ? 'Structure :' : 'Organization:'}</strong> {partnerProfile?.name || actor.name}
          </p>
          <p>
            <strong>{isFr ? 'Spécialité :' : 'Specialty:'}</strong> {partnerProfile?.specialty}
          </p>
          <p>
            <strong>{isFr ? 'Zone d’intervention :' : 'Area:'}</strong> {partnerProfile?.area}
          </p>
          <p className="text-xs text-emerald-800 pt-2 flex items-center gap-1.5">
            <ShieldCheck className="w-4 h-4 shrink-0" />
            <span>
              {isFr
                ? 'Accès cloisonné : seules vos missions assignées et vos règlements Circuit C sont visibles.'
                : 'Scoped Access: Only your assigned missions & Circuit C settlements are visible.'}
            </span>
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6 pb-16">
      <div className="space-y-1">
        <p className="text-xs font-semibold text-[#0F5146]">
          {isFr ? `Opérations Partenaire · ${actor.name}` : `Partner Operations · ${actor.name}`}
        </p>
        <h1 className="font-display text-3xl sm:text-4xl font-semibold text-[#162421]">
          {activeSubTab === 'missions'
            ? isFr
              ? 'Missions assignées'
              : 'Assigned Missions'
            : isFr
            ? 'Missions du jour & à venir'
            : 'Today & Upcoming Missions'}
        </h1>
      </div>

      {/* Partner Quick Summary */}
      {activeSubTab === 'dashboard' && (
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div className="rounded-xl border border-[#CBE0D8] bg-[#EFF6F3] p-4 space-y-1">
            <span className="text-xs font-medium text-[#0F5146]">{isFr ? 'Aujourd’hui / Actives' : 'Today / Active'}</span>
            <p className="font-mono text-2xl font-semibold text-[#0F5146] tabular-nums">{todaysMissions.length}</p>
            <p className="text-xs text-stone-700">
              {isFr ? 'Missions prévues ce jour' : 'Missions scheduled for today'}
            </p>
          </div>
          <div className="rounded-xl border border-[#F2D5A5] bg-[#FFF8EB] p-4 space-y-1">
            <span className="text-xs font-medium text-[#B45309]">{isFr ? 'En attente de réponse' : 'Pending Acceptance'}</span>
            <p className="font-mono text-2xl font-semibold text-[#162421] tabular-nums">{pendingAccept.length}</p>
            <p className="text-xs text-stone-700">
              {isFr ? 'En attente de votre confirmation' : 'Awaiting your confirmation'}
            </p>
          </div>
          <div className="rounded-xl border border-[#CBD8EC] bg-[#EFF4FB] p-4 space-y-1">
            <span className="text-xs font-medium text-[#1E40AF]">{isFr ? 'Factures Circuit C' : 'Circuit C Invoices'}</span>
            <p className="font-mono text-2xl font-semibold text-[#162421] tabular-nums">{invoices.length}</p>
            <p className="text-xs text-stone-700 flex items-center gap-1">
              <Receipt className="w-3.5 h-3.5 text-[#1E40AF]" />
              {isFr ? 'Règlements partenaires cloisonnés' : 'Scoped partner settlements'}
            </p>
          </div>
        </div>
      )}

      {/* Mission Cards */}
      <div className="space-y-4">
        {missions.length === 0 ? (
          <div className="rounded-xl border border-[#E5E0D8] bg-white p-8 text-center text-sm text-stone-600">
            {isFr
              ? 'Aucune mission assignée à votre structure pour le moment.'
              : 'No missions assigned to your organization yet.'}
          </div>
        ) : (
          missions.map((m) => (
            <article key={m.id} className="rounded-xl border border-[#E5E0D8] bg-white p-5 space-y-4">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div className="space-y-1">
                  <div className="flex flex-wrap items-center gap-2 text-xs font-mono text-stone-500">
                    <span>{m.reference}</span>
                    <span>·</span>
                    <span>{m.date}</span>
                    <span>·</span>
                    <span>
                      {m.startTime}–{m.endTime}
                    </span>
                  </div>
                  <h2 className="text-lg font-semibold text-stone-900">{m.serviceTitle}</h2>
                  <p className="text-xs text-stone-600 flex items-center gap-1.5">
                    <MapPin className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                    <span>
                      {m.location} · {isFr ? 'Coordinateur :' : 'Coordinator:'} {m.coordinatorName}
                    </span>
                  </p>
                </div>
                <StatusBadge status={m.status} />
              </div>

              <div className="rounded-lg border border-[#E5E0D8] bg-[#F9F8F6] p-3 text-xs text-stone-700 space-y-1">
                <p>
                  <strong>{isFr ? 'Consignes :' : 'Instructions:'}</strong> {m.instructions}
                </p>
                {m.agreedPartnerPriceXOF !== undefined && (
                  <p className="font-mono">
                    <strong>{isFr ? 'Forfait mission convenu :' : 'Agreed Mission Fee:'}</strong>{' '}
                    {formatXOF(m.agreedPartnerPriceXOF)}
                  </p>
                )}
              </div>

              {/* Action Controls per Mission Status */}
              <div className="flex flex-wrap items-center justify-end gap-2">
                {m.status === MissionStatus.SENT && (
                  <>
                    <button
                      type="button"
                      onClick={() => setRefusingId(m.id)}
                      className="inline-flex items-center gap-1 rounded-lg border border-red-300 bg-white px-3.5 py-2 text-xs font-medium text-red-800 hover:bg-red-50 min-h-[40px]"
                    >
                      <X className="w-3.5 h-3.5" /> {isFr ? 'Refuser' : 'Refuse'}
                    </button>
                    <button
                      type="button"
                      onClick={async () => {
                        const r = await dispatch('TRANSITION_MISSION', { missionId: m.id, transition: 'ACCEPT' });
                        if (r.ok) {
                          notifyToast(
                            isFr ? `Mission ${m.reference} acceptée.` : `Mission ${m.reference} accepted.`,
                            'success'
                          );
                        }
                      }}
                      className="inline-flex items-center gap-1 rounded-lg bg-stone-900 px-4 py-2 text-xs font-medium text-white hover:bg-stone-800 min-h-[40px]"
                    >
                      <Check className="w-3.5 h-3.5" /> {isFr ? 'Accepter la mission' : 'Accept Mission'}
                    </button>
                  </>
                )}

                {(m.status === MissionStatus.ACCEPTED || m.status === MissionStatus.SCHEDULED) && (
                  <button
                    type="button"
                    onClick={async () => {
                      const r = await dispatch('TRANSITION_MISSION', { missionId: m.id, transition: 'START' });
                      if (r.ok) {
                        notifyToast(
                          isFr ? `Mission ${m.reference} démarrée sur site.` : `Mission ${m.reference} marked In Progress.`,
                          'info'
                        );
                      }
                    }}
                    className="inline-flex items-center gap-1.5 rounded-lg bg-stone-900 px-4 py-2 text-xs font-medium text-white min-h-[40px]"
                  >
                    <Clock className="w-3.5 h-3.5" /> {isFr ? 'Démarrer sur site' : 'Start On-Site Execution'}
                  </button>
                )}

                {m.status === MissionStatus.IN_PROGRESS && (
                  <button
                    type="button"
                    onClick={() => setProofId(m.id)}
                    className="inline-flex items-center gap-1.5 rounded-lg bg-stone-900 px-4 py-2 text-xs font-medium text-white min-h-[40px]"
                  >
                    <FileCheck2 className="w-3.5 h-3.5" />{' '}
                    {isFr ? 'Transmettre preuve & terminer' : 'Submit Proof & Complete'}
                  </button>
                )}

                {![MissionStatus.REFUSED, MissionStatus.VALIDATED, MissionStatus.CLOSED].includes(m.status) && (
                  <button
                    type="button"
                    onClick={async () => {
                      const r = await dispatch('REPORT_INCIDENT', {
                        fileId: m.fileId,
                        missionId: m.id,
                        title: isFr ? `Difficulté signalée sur ${m.reference}` : `Difficulty reported on ${m.reference}`,
                        severity: 'MEDIUM',
                        description: isFr
                          ? 'Le partenaire signale une contrainte d’accès ou d’horaire à vérifier par la coordination.'
                          : 'Partner flagged access or timing constraint for coordinator review.',
                      });
                      if (r.ok) {
                        notifyToast(
                          isFr
                            ? 'Difficulté transmise au coordinateur et à la logistique.'
                            : 'Difficulty reported to coordinator & logistics.',
                          'info'
                        );
                      }
                    }}
                    className="inline-flex items-center gap-1 rounded-lg border border-stone-300 px-3 py-2 text-xs text-stone-700 hover:bg-stone-100 min-h-[40px]"
                  >
                    <AlertTriangle className="w-3.5 h-3.5" /> {isFr ? 'Signaler une difficulté' : 'Report Difficulty'}
                  </button>
                )}
              </div>

              {/* Mandatory Reason Form for Refusal */}
              {refusingId === m.id && (
                <div className="rounded-lg border border-red-200 bg-red-50 p-4 space-y-2">
                  <label className="block text-xs font-medium text-red-950">
                    {isFr ? 'Motif de refus obligatoire *' : 'Mandatory Refusal Reason *'}
                  </label>
                  <input
                    type="text"
                    value={refusalReason}
                    onChange={(e) => setRefusalReason(e.target.value)}
                    placeholder={
                      isFr
                        ? 'Ex. : Conflit de capacité sur le même après-midi...'
                        : 'e.g. Capacity conflict on same afternoon...'
                    }
                    className="w-full rounded-lg border border-red-300 bg-white px-3 py-2 text-xs"
                  />
                  <div className="flex gap-2 justify-end">
                    <button type="button" onClick={() => setRefusingId(null)} className="text-xs px-3 py-1.5">
                      {isFr ? 'Annuler' : 'Cancel'}
                    </button>
                    <button
                      type="button"
                      onClick={async () => {
                        const r = await dispatch('TRANSITION_MISSION', {
                          missionId: m.id,
                          transition: 'REFUSE',
                          reason: refusalReason,
                        });
                        if (r.ok) {
                          setRefusingId(null);
                          setRefusalReason('');
                          notifyToast(
                            isFr
                              ? `Mission ${m.reference} refusée ; le coordinateur a été alerté.`
                              : `Mission ${m.reference} declined; coordinator alerted.`,
                            'info'
                          );
                        }
                      }}
                      className="rounded-lg bg-red-700 px-3 py-1.5 text-xs font-medium text-white"
                    >
                      {isFr ? 'Confirmer le refus' : 'Confirm Refusal'}
                    </button>
                  </div>
                </div>
              )}

              {/* Proof Submission Form */}
              {proofId === m.id && (
                <div className="rounded-lg border border-stone-300 bg-[#F9F8F6] p-4 space-y-2">
                  <label className="block text-xs font-medium text-stone-800">
                    {isFr
                      ? 'Compte-rendu d’exécution & confirmation de livraison *'
                      : 'Execution Proof Notes & Delivery Confirmation *'}
                  </label>
                  <textarea
                    rows={2}
                    value={proofNotes}
                    onChange={(e) => setProofNotes(e.target.value)}
                    placeholder={
                      isFr
                        ? 'Décrivez la mise en place effectuée, les photos transmises et la signature sur site...'
                        : 'Describe completed setup, photos uploaded, and site contact sign-off...'
                    }
                    className="w-full rounded-lg border border-stone-300 bg-white px-3 py-2 text-xs"
                  />
                  <div className="flex gap-2 justify-end">
                    <button type="button" onClick={() => setProofId(null)} className="text-xs px-3 py-1.5">
                      {isFr ? 'Annuler' : 'Cancel'}
                    </button>
                    <button
                      type="button"
                      onClick={async () => {
                        const r = await dispatch('TRANSITION_MISSION', {
                          missionId: m.id,
                          transition: 'SUBMIT_PROOF',
                          proofNotes,
                        });
                        if (r.ok) {
                          setProofId(null);
                          setProofNotes('');
                          notifyToast(
                            isFr
                              ? 'Preuve transmise. Mission en attente de validation par l’agence.'
                              : 'Proof submitted. Mission pending agency verification.',
                            'success'
                          );
                        }
                      }}
                      className="rounded-lg bg-stone-900 px-3 py-1.5 text-xs font-medium text-white"
                    >
                      {isFr ? 'Envoyer la preuve' : 'Send Proof'}
                    </button>
                  </div>
                </div>
              )}
            </article>
          ))
        )}
      </div>
    </div>
  );
};
