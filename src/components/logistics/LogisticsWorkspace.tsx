import React, { useState } from 'react';
import { AlertTriangle, Calendar, CheckCircle2, Truck } from 'lucide-react';
import { usePlatform } from '../../context/PlatformContext';
import { MissionStatus } from '../../domain/types';
import { StatusBadge } from '../shared/StatusBadge';

export const LogisticsWorkspace: React.FC = () => {
  const { locale, state, dispatch, notifyToast } = usePlatform();
  const isFr = locale === 'fr';
  const [filter, setFilter] = useState<'ALL' | 'CONFLICTS' | 'TODAY'>('ALL');

  const conflicts = state.missions.filter((m) => m.hasScheduleConflict || m.status === MissionStatus.IN_ANOMALY);
  const todays = state.missions.filter((m) => m.date === '2026-11-26' || m.status === MissionStatus.IN_PROGRESS);
  const displayed =
    filter === 'CONFLICTS' ? conflicts : filter === 'TODAY' ? todays : state.missions;

  return (
    <div className="space-y-6 pb-16">
      <div className="space-y-1">
        <p className="text-xs font-semibold text-[#0F5146]">
          {isFr ? 'Opérations Logistique · Coordination terrain & flotte' : 'Logistics Operations · Field & Fleet Coordination'}
        </p>
        <h1 className="font-display text-3xl sm:text-4xl font-semibold text-[#162421]">
          {isFr ? 'Planning opérationnel & contrôle des conflits' : 'Operational Schedule & Conflict Control'}
        </h1>
      </div>

      {/* KPI Strip */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="rounded-xl border border-[#CBE0D8] bg-[#EFF6F3] p-4">
          <span className="text-xs font-medium text-[#0F5146]">
            {isFr ? 'Missions terrain du jour' : "Today's Field Missions"}
          </span>
          <p className="font-mono text-2xl font-semibold text-[#0F5146] mt-1 tabular-nums">{todays.length}</p>
        </div>
        <div className="rounded-xl border border-red-200 bg-red-50/70 p-4">
          <span className="text-xs font-medium text-red-800">
            {isFr ? 'Conflits horaires / Anomalies' : 'Schedule Conflicts / Anomalies'}
          </span>
          <p className="font-mono text-2xl font-semibold text-red-800 mt-1 tabular-nums">{conflicts.length}</p>
        </div>
        <div className="rounded-xl border border-[#F2D5A5] bg-[#FFF8EB] p-4">
          <span className="text-xs font-medium text-[#B45309]">
            {isFr ? 'Incidents opérationnels ouverts' : 'Open Operational Incidents'}
          </span>
          <p className="font-mono text-2xl font-semibold text-[#162421] mt-1 tabular-nums">
            {state.incidents.filter((i) => i.status !== 'RESOLVED').length}
          </p>
        </div>
      </div>

      {/* Filter Tabs */}
      <div className="flex flex-wrap items-center gap-1 p-1 bg-[#EBF1EE] rounded-lg w-fit">
        {[
          { id: 'ALL', label: isFr ? `Toutes (${state.missions.length})` : `All Scheduled (${state.missions.length})` },
          { id: 'TODAY', label: isFr ? `Aujourd’hui (${todays.length})` : `Today (${todays.length})` },
          {
            id: 'CONFLICTS',
            label: isFr ? `Conflits & anomalies (${conflicts.length})` : `Conflicts & Anomalies (${conflicts.length})`,
          },
        ].map((t) => (
          <button
            key={t.id}
            type="button"
            onClick={() => setFilter(t.id as typeof filter)}
            className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors ${
              filter === t.id ? 'bg-[#0F5146] text-white shadow-sm' : 'text-stone-700 hover:text-[#0F5146]'
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>

      {/* Operational Timeline */}
      <div className="space-y-3">
        {displayed.map((m) => (
          <article key={m.id} className="rounded-xl border border-[#E5E0D8] bg-white p-5 space-y-3">
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div className="space-y-1">
                <div className="flex items-center gap-2 text-xs font-mono text-stone-500">
                  <Calendar className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>
                    {m.date} · {m.startTime}–{m.endTime}
                  </span>
                  <span>·</span>
                  <span>{m.reference}</span>
                </div>
                <h2 className="text-base font-semibold text-stone-900">{m.serviceTitle}</h2>
                <p className="text-xs text-stone-600">
                  <Truck className="w-3.5 h-3.5 inline mr-1" />
                  {m.partnerName} · {m.location}
                </p>
              </div>
              <StatusBadge status={m.status} />
            </div>

            {m.anomalyReason && (
              <div className="rounded-lg border border-red-200 bg-red-50 p-3 flex flex-wrap items-center justify-between gap-3 text-xs text-red-900">
                <span className="flex items-center gap-2">
                  <AlertTriangle className="w-4 h-4 shrink-0" />
                  <span>{m.anomalyReason}</span>
                </span>
                <button
                  type="button"
                  onClick={async () => {
                    const r = await dispatch('TRANSITION_MISSION', { missionId: m.id, transition: 'RESOLVE_CONFLICT' });
                    if (r.ok) {
                      notifyToast(
                        isFr
                          ? `Conflit levé sur ${m.reference}. Mission replanifiée.`
                          : `Conflict cleared on ${m.reference}. Mission Scheduled.`,
                        'success'
                      );
                    }
                  }}
                  className="rounded-lg bg-stone-900 px-3 py-1.5 text-xs font-medium text-white"
                >
                  {isFr ? 'Lever le conflit & replanifier' : 'Resolve Conflict & Reschedule'}
                </button>
              </div>
            )}

            {m.status === MissionStatus.COMPLETED_TO_VERIFY && (
              <div className="flex justify-end">
                <button
                  type="button"
                  onClick={async () => {
                    const r = await dispatch('TRANSITION_MISSION', { missionId: m.id, transition: 'VALIDATE' });
                    if (r.ok) {
                      notifyToast(
                        isFr ? `Exécution terrain validée pour ${m.reference}.` : `Field execution validated for ${m.reference}.`,
                        'success'
                      );
                    }
                  }}
                  className="inline-flex items-center gap-1.5 rounded-lg bg-stone-900 px-3.5 py-2 text-xs font-medium text-white"
                >
                  <CheckCircle2 className="w-3.5 h-3.5" />{' '}
                  {isFr ? 'Valider l’exécution terrain' : 'Validate Field Execution'}
                </button>
              </div>
            )}
          </article>
        ))}
      </div>

      {/* Incidents Log */}
      <section className="rounded-xl border border-[#E5E0D8] bg-white p-5 space-y-3">
        <h2 className="text-base font-semibold text-stone-900">
          {isFr ? 'Journal des incidents opérationnels' : 'Operational Incidents'}
        </h2>
        <div className="divide-y divide-[#E5E0D8]">
          {state.incidents.map((inc) => (
            <div key={inc.id} className="py-3 flex flex-wrap items-center justify-between gap-3">
              <div>
                <p className="text-sm font-semibold text-stone-900">{inc.title}</p>
                <p className="text-xs text-stone-600">{inc.description}</p>
              </div>
              <div className="flex items-center gap-2">
                <StatusBadge status={inc.status} />
                {inc.status !== 'RESOLVED' && (
                  <button
                    type="button"
                    onClick={async () => {
                      const r = await dispatch('RESOLVE_INCIDENT', { incidentId: inc.id });
                      if (r.ok) {
                        notifyToast(isFr ? 'Incident marqué résolu.' : 'Incident marked resolved.', 'success');
                      }
                    }}
                    className="rounded-lg border border-stone-300 px-3 py-1.5 text-xs hover:bg-stone-100"
                  >
                    {isFr ? 'Marquer résolu' : 'Mark Resolved'}
                  </button>
                )}
              </div>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
};
