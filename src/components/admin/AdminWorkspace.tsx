import React, { useEffect, useState } from 'react';
import { History, Settings, ShieldCheck, Star, Users } from 'lucide-react';
import { usePlatform } from '../../context/PlatformContext';
import { getDemoActors } from '../../domain/seed';
import { MissionStatus } from '../../domain/types';
import { getAvailabilityLabel, getRoleLabel } from '../../i18n/translations';

export type AdminSubTab = 'dashboard' | 'partners' | 'users' | 'audit' | 'settings';

export const AdminWorkspace: React.FC<{ activeSubTab: AdminSubTab }> = ({ activeSubTab }) => {
  const { locale, state, dispatch, notifyToast } = usePlatform();
  const isFr = locale === 'fr';
  const [auditQuery, setAuditQuery] = useState('');
  const [escalationInput, setEscalationInput] = useState(
    String(state.settings.emergencyEscalationDelayMinutes)
  );
  const [onCallLabel, setOnCallLabel] = useState(state.settings.onCallHoursLabel);

  useEffect(() => {
    setEscalationInput(String(state.settings.emergencyEscalationDelayMinutes));
    setOnCallLabel(state.settings.onCallHoursLabel);
  }, [state.settings.emergencyEscalationDelayMinutes, state.settings.onCallHoursLabel]);

  if (activeSubTab === 'partners') {
    return (
      <div className="space-y-5 pb-16">
        <div className="space-y-1">
          <h1 className="font-display text-3xl font-semibold text-stone-900">
            {isFr ? 'Réseau partenaire interne & matrice qualité' : 'Internal Partner Network & Quality Matrix'}
          </h1>
          <p className="text-sm text-stone-600">
            {isFr
              ? 'Annuaire privé des prestataires avec tarifs négociés, zones couvertes, incidents et tendances qualité.'
              : 'Private supplier roster with negotiated rates, area coverage, incidents, and evaluation trends.'}
          </p>
        </div>

        <div className="rounded-xl border border-[#E5E0D8] bg-white overflow-x-auto">
          <table className="w-full text-left text-xs border-collapse">
            <thead>
              <tr className="border-b border-[#E5E0D8] text-stone-500 bg-[#F9F8F6]">
                <th className="py-3 px-4 font-medium">{isFr ? 'Partenaire' : 'Partner'}</th>
                <th className="py-3 px-4 font-medium">{isFr ? 'Spécialité & Zone' : 'Specialty & Area'}</th>
                <th className="py-3 px-4 font-medium text-right">{isFr ? 'Note' : 'Rating'}</th>
                <th className="py-3 px-4 font-medium text-right">{isFr ? 'Missions' : 'Missions'}</th>
                <th className="py-3 px-4 font-medium text-right">{isFr ? 'Incidents' : 'Incidents'}</th>
                <th className="py-3 px-4 font-medium">{isFr ? 'Tendance' : 'Trend'}</th>
                <th className="py-3 px-4 font-medium">{isFr ? 'Conditions négociées' : 'Negotiated Terms'}</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#E5E0D8]">
              {state.partners.map((p) => (
                <tr key={p.id}>
                  <td className="py-3 px-4 font-semibold text-stone-900">{p.name}</td>
                  <td className="py-3 px-4 text-stone-600">
                    {p.specialty} · {p.area}
                  </td>
                  <td className="py-3 px-4 text-right font-mono tabular-nums">
                    <Star className="w-3.5 h-3.5 inline text-amber-600 mr-1" />
                    {p.averageRating.toFixed(1)} ({p.evaluationCount})
                  </td>
                  <td className="py-3 px-4 text-right font-mono tabular-nums">{p.completedMissions}</td>
                  <td className="py-3 px-4 text-right font-mono tabular-nums">{p.incidentCount}</td>
                  <td className="py-3 px-4">{getAvailabilityLabel(locale, p.recentTrend)}</td>
                  <td className="py-3 px-4 font-mono text-stone-700">{p.negotiatedRateLabel}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    );
  }

  if (activeSubTab === 'users') {
    const actors = getDemoActors(locale);
    return (
      <div className="space-y-5 pb-16">
        <div className="space-y-1">
          <h1 className="font-display text-3xl font-semibold text-stone-900">
            {isFr ? 'Utilisateurs & habilitations par rôle' : 'Users & Role Permissions'}
          </h1>
          <p className="text-sm text-stone-600">
            {isFr
              ? 'Les accès sont régis par rôle et rattachement explicite aux entités (ex. : clientId ou partnerId assigné).'
              : 'Access is governed by role and explicit resource ownership (e.g., clientId or assigned partnerId).'}
          </p>
        </div>

        <div className="rounded-xl border border-[#E5E0D8] bg-white divide-y divide-[#E5E0D8]">
          {actors.map((a) => (
            <div key={a.id} className="p-4 flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-3">
                <Users className="w-4 h-4 text-stone-500" />
                <div>
                  <p className="text-sm font-semibold text-stone-900">{a.name}</p>
                  <p className="text-xs text-stone-500">
                    {a.email || (isFr ? 'Visiteur public non authentifié' : 'Unauthenticated public visitor')}
                  </p>
                </div>
              </div>
              <span className="font-mono text-xs rounded-md border border-stone-300 bg-[#F9F8F6] px-2.5 py-1 text-stone-800">
                {getRoleLabel(locale, a.role)}
              </span>
            </div>
          ))}
        </div>
      </div>
    );
  }

  if (activeSubTab === 'audit') {
    const filteredLogs = state.auditLogs.filter((l) => {
      const q = auditQuery.trim().toLowerCase();
      return (
        !q ||
        l.action.toLowerCase().includes(q) ||
        l.actorName.toLowerCase().includes(q) ||
        l.summary.toLowerCase().includes(q)
      );
    });
    return (
      <div className="space-y-5 pb-16">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h1 className="font-display text-3xl font-semibold text-stone-900">
              {isFr ? 'Journal d’audit' : 'Audit Trail'}
            </h1>
            <p className="text-sm text-stone-600">
              {isFr
                ? 'Trace immuable des transitions critiques et des validations financières.'
                : 'Immutable trace of sensitive state transitions and financial validations.'}
            </p>
          </div>
          <input
            type="search"
            value={auditQuery}
            onChange={(e) => setAuditQuery(e.target.value)}
            placeholder={isFr ? 'Filtrer le journal d’audit...' : 'Filter audit logs...'}
            className="rounded-lg border border-stone-300 bg-white px-3 py-2 text-xs w-64 min-h-[40px]"
          />
        </div>

        <div className="rounded-xl border border-[#E5E0D8] bg-white divide-y divide-[#E5E0D8]">
          {filteredLogs.map((log) => (
            <div key={log.id} className="p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs">
              <div className="space-y-0.5">
                <div className="flex items-center gap-2 font-mono text-stone-500">
                  <History className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>{log.timestamp.slice(0, 19).replace('T', ' ')}</span>
                  <span>·</span>
                  <span className="font-semibold text-stone-900">{log.action}</span>
                </div>
                <p className="text-sm text-stone-800">{log.summary}</p>
              </div>
              <span className="font-mono text-stone-600 shrink-0">
                {log.actorName} ({getRoleLabel(locale, log.actorRole)})
              </span>
            </div>
          ))}
        </div>
      </div>
    );
  }

  if (activeSubTab === 'settings') {
    return (
      <div className="max-w-2xl space-y-6 pb-16">
        <div className="space-y-1">
          <h1 className="font-display text-3xl font-semibold text-stone-900">
            {isFr ? 'Hypothèses configurables & paramètres' : 'Configurable Assumptions & System Settings'}
          </h1>
          <p className="text-sm text-stone-600">
            {isFr
              ? 'Paramètres opérationnels ajustables avant contractualisation définitive des SLA, opérateurs télécom et prestataires de paiement.'
              : 'Operational parameters marked configurable until real-world SLA, telecom, and payment contracts are finalized.'}
          </p>
        </div>

        <div className="rounded-xl border border-[#E5E0D8] bg-white p-6 space-y-4">
          <label className="block space-y-1">
            <span className="text-xs font-medium text-stone-700">
              {isFr
                ? 'Délai d’escalade d’urgence (minutes — configurable, hors SLA)'
                : 'Emergency Escalation Delay (Minutes — Configurable, Non-SLA)'}
            </span>
            <input
              type="number"
              min={5}
              max={60}
              value={escalationInput}
              onChange={(e) => setEscalationInput(e.target.value)}
              className="w-full rounded-lg border border-stone-300 px-3 py-2 text-sm font-mono min-h-[42px]"
            />
          </label>
          <label className="block space-y-1">
            <span className="text-xs font-medium text-stone-700">
              {isFr ? 'Libellé de permanence astreinte' : 'On-Call Desk Hours Label'}
            </span>
            <input
              type="text"
              value={onCallLabel}
              onChange={(e) => setOnCallLabel(e.target.value)}
              className="w-full rounded-lg border border-stone-300 px-3 py-2 text-sm min-h-[42px]"
            />
          </label>
          <div className="rounded-lg border border-[#E5E0D8] bg-[#F9F8F6] p-4 text-xs text-stone-700 space-y-1">
            <p>
              <strong>{isFr ? 'Passerelle SMS :' : 'SMS Gateway:'}</strong> {state.settings.smsProviderStatus} (
              {isFr ? 'prête pour connecteur externe' : 'Ready for external adapter'})
            </p>
            <p>
              <strong>WhatsApp Business :</strong> {state.settings.whatsappProviderStatus}
            </p>
            <p>
              <strong>{isFr ? 'Prestataire de paiement :' : 'Payment Provider:'}</strong>{' '}
              {state.settings.paymentProviderStatus}
            </p>
            <p>
              <strong>{isFr ? 'Rétention des données :' : 'Retention Policy:'}</strong>{' '}
              {state.settings.retentionPolicyNote}
            </p>
          </div>
          <div className="flex flex-wrap items-center justify-between gap-2 pt-2">
            <button
              type="button"
              onClick={async () => {
                const r = await dispatch('RESET_DEMO', { locale });
                if (r.ok) {
                  notifyToast(
                    isFr ? 'Jeu de démonstration réinitialisé.' : 'Demo dataset restored to initial baseline.',
                    'info'
                  );
                }
              }}
              className="rounded-lg border border-stone-300 px-4 py-2 text-xs font-medium text-stone-800 hover:bg-stone-100"
            >
              {isFr ? 'Réinitialiser les données démo' : 'Reset Demo Dataset'}
            </button>
            <button
              type="button"
              onClick={async () => {
                const r = await dispatch('UPDATE_SETTINGS', {
                  emergencyEscalationDelayMinutes: Number(escalationInput) || 15,
                  onCallHoursLabel: onCallLabel,
                });
                if (r.ok) {
                  notifyToast(isFr ? 'Paramètres enregistrés.' : 'Configurable settings saved.', 'success');
                }
              }}
              className="inline-flex items-center gap-1.5 rounded-lg bg-stone-900 px-5 py-2 text-xs font-medium text-white hover:bg-stone-800"
            >
              <Settings className="w-3.5 h-3.5" /> {isFr ? 'Enregistrer la configuration' : 'Save Configuration'}
            </button>
          </div>
        </div>
      </div>
    );
  }

  // 360° Admin Dashboard (ADM-01)
  const anomalyCount = state.missions.filter((m) => m.status === MissionStatus.IN_ANOMALY).length;
  return (
    <div className="space-y-6 pb-16">
      <div className="space-y-1">
        <p className="text-xs font-semibold text-[#0F5146]">
          {isFr
            ? 'Supervision Direction 360° · Données de démonstration clairement identifiées'
            : '360° Executive Oversight · Clearly Labeled Demonstration Data'}
        </p>
        <h1 className="font-display text-3xl sm:text-4xl font-semibold text-[#162421]">
          {isFr ? 'Vue d’ensemble des opérations' : 'Platform Operations Overview'}
        </h1>
      </div>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="rounded-xl border border-[#CBD8EC] bg-[#EFF4FB] p-4">
          <span className="text-xs font-medium text-[#1E40AF]">{isFr ? 'Demandes reçues' : 'Requests Received'}</span>
          <p className="font-mono text-2xl font-semibold text-[#162421] mt-1 tabular-nums">{state.requests.length}</p>
        </div>
        <div className="rounded-xl border border-[#CBE0D8] bg-[#EFF6F3] p-4">
          <span className="text-xs font-medium text-[#0F5146]">{isFr ? 'Dossiers actifs' : 'Active Event Files'}</span>
          <p className="font-mono text-2xl font-semibold text-[#0F5146] mt-1 tabular-nums">{state.files.length}</p>
        </div>
        <div className="rounded-xl border border-amber-200 bg-[#FFF8EB] p-4">
          <span className="text-xs font-medium text-[#B45309]">{isFr ? 'Missions / Anomalies' : 'Missions / Anomalies'}</span>
          <p className="font-mono text-2xl font-semibold text-[#162421] mt-1 tabular-nums">
            {state.missions.length}{' '}
            <span className="text-sm text-red-700">
              ({anomalyCount} {isFr ? (anomalyCount > 1 ? 'anomalies' : 'anomalie') : 'anomaly'})
            </span>
          </p>
        </div>
        <div className="rounded-xl border border-[#E6DEC8] bg-[#FFFDF7] p-4">
          <span className="text-xs font-medium text-[#85643A]">{isFr ? 'Partenaires actifs' : 'Active Partners'}</span>
          <p className="font-mono text-2xl font-semibold text-[#162421] mt-1 tabular-nums">{state.partners.length}</p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <section className="rounded-xl border border-[#E3DFD6] bg-white p-5 space-y-3">
          <h2 className="text-base font-semibold text-[#162421]">
            {isFr ? 'Activité d’audit récente' : 'Recent Audit Activity'}
          </h2>
          <div className="divide-y divide-[#E3DFD6]">
            {state.auditLogs.slice(0, 5).map((l) => (
              <div key={l.id} className="py-2.5 text-xs">
                <p className="font-mono font-semibold text-[#0F5146]">{l.action}</p>
                <p className="text-stone-600">{l.summary}</p>
              </div>
            ))}
          </div>
        </section>

        <section className="rounded-xl border border-[#CBE0D8] bg-[#F4F9F6] p-5 space-y-3">
          <h2 className="text-base font-semibold text-[#0F5146]">
            {isFr ? 'Gouvernance & robustesse système' : 'System Governance & Readiness'}
          </h2>
          <ul className="space-y-2.5 text-xs text-stone-700">
            <li className="flex items-start gap-2">
              <ShieldCheck className="w-4 h-4 text-[#0F5146] shrink-0 mt-0.5" />
              <span>
                {isFr
                  ? 'Cloisonnement RBAC actif entre Public, Client, Agent, Partenaire, Logistique, Finances et Direction.'
                  : 'RBAC resource scoping active across Public, Client, Agent, Partner, Logistics, Finance, and Admin.'}
              </span>
            </li>
            <li className="flex items-start gap-2">
              <ShieldCheck className="w-4 h-4 text-[#0F5146] shrink-0 mt-0.5" />
              <span>
                {isFr
                  ? 'Verrou atomique d’urgence empêchant la double prise en charge simultanée.'
                  : 'Atomic emergency lock prevents dual-agent takeover conflicts.'}
              </span>
            </li>
            <li className="flex items-start gap-2">
              <ShieldCheck className="w-4 h-4 text-[#0F5146] shrink-0 mt-0.5" />
              <span>
                {isFr
                  ? 'Circuits financiers A (Commercial), B (Solidarité) et C (Partenaires) strictement isolés.'
                  : 'Financial Circuits A (Commercial), B (Solidarity), and C (Partner Settlements) strictly separated.'}
              </span>
            </li>
          </ul>
        </section>
      </div>
    </div>
  );
};
