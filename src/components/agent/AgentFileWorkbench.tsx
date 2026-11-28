import React, { useState } from 'react';
import {
  ArrowLeft,
  Check,
  CheckCircle2,
  FileText,
  Lock,
  Plane,
  Plus,
  Send,
  Star,
  UserPlus,
  X,
} from 'lucide-react';
import { usePlatform } from '../../context/PlatformContext';
import { formatXOF } from '../../domain/engine';
import {
  DocumentStatus,
  EventFileStatus,
  MissionStatus,
} from '../../domain/types';
import { getAvailabilityLabel, getOwnerLabel } from '../../i18n/translations';
import { StatusBadge } from '../shared/StatusBadge';

export const AgentFileWorkbench: React.FC<{ fileId: string; onBack: () => void }> = ({
  fileId,
  onBack,
}) => {
  const { state, dispatch, notifyToast, locale } = usePlatform();
  const fr = locale === 'fr';
  const [selectedCatalogueId, setSelectedCatalogueId] = useState(state.catalogue[0]?.id || '');
  const [serviceQty, setServiceQty] = useState('1');
  const [discountPct, setDiscountPct] = useState('0');

  // Internal partner assignment state
  const [assignServiceId, setAssignServiceId] = useState('');
  const [assignPartnerId, setAssignPartnerId] = useState(state.partners[0]?.id || '');
  const [assignDate, setAssignDate] = useState('2026-12-10');
  const [assignStart, setAssignStart] = useState('14:00');
  const [assignEnd, setAssignEnd] = useState('19:00');
  const [assignCost, setAssignCost] = useState('150000');
  const [assignInstructions, setAssignInstructions] = useState('');

  const file = state.files.find((f) => f.id === fileId);
  if (!file) {
    return (
      <div className="rounded-xl border border-[#E5E0D8] bg-white p-8">
        <p className="text-sm text-stone-600">{fr ? 'Dossier introuvable.' : 'File not found.'}</p>
        <button type="button" onClick={onBack} className="text-xs underline mt-2">
          {fr ? 'Retour' : 'Back'}
        </button>
      </div>
    );
  }

  const services = state.services.filter((s) => s.fileId === file.id);
  const quotes = state.quotes.filter((q) => q.fileId === file.id);
  const missions = state.missions.filter((m) => m.fileId === file.id);
  const docs = state.documents.filter((d) => d.fileId === file.id);

  const handleAddService = async (e: React.FormEvent) => {
    e.preventDefault();
    const res = await dispatch('ADD_SERVICE_TO_FILE', {
      fileId: file.id,
      catalogueItemId: selectedCatalogueId,
      quantity: Number(serviceQty),
    });
    if (res.ok) notifyToast(fr ? 'Prestation ajoutée au dossier.' : 'Catalogue service added to Event File.', 'success');
  };

  const handleBuildQuote = async () => {
    const res = await dispatch('CREATE_QUOTE', {
      fileId: file.id,
      globalDiscountPercent: Number(discountPct) || 0,
      submitImmediately: true,
    });
    if (res.ok && res.data?.reference) {
      notifyToast(
        fr
          ? `Devis ${res.data.reference} calculé et envoyé au client.`
          : `Quote ${res.data.reference} calculated & sent to client.`,
        'success'
      );
    }
  };

  const handleAssignMission = async (e: React.FormEvent) => {
    e.preventDefault();
    const targetServiceId = assignServiceId || services[0]?.id;
    if (!targetServiceId) {
      notifyToast(
        fr ? 'Ajoutez une prestation au dossier avant d’assigner un partenaire.' : 'Add a service to the file before assigning a partner mission.',
        'error'
      );
      return;
    }
    const res = await dispatch('ASSIGN_MISSION', {
      fileId: file.id,
      serviceId: targetServiceId,
      partnerId: assignPartnerId,
      date: assignDate,
      startTime: assignStart,
      endTime: assignEnd,
      instructions: assignInstructions,
      agreedPartnerPriceXOF: Number(assignCost),
    });
    if (res.ok) {
      notifyToast(
        res.data?.hasConflict
          ? fr
            ? 'Mission créée avec alerte de conflit horaire (signalée à la Logistique).'
            : 'Mission created with Schedule Conflict alert (flagged for Logistics).'
          : fr
          ? 'Mission transmise au partenaire.'
          : 'Partner mission dispatched.',
        res.data?.hasConflict ? 'info' : 'success'
      );
      setAssignInstructions('');
    }
  };

  return (
    <div className="space-y-8 pb-16">
      {/* Header */}
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div className="space-y-1">
          <button
            type="button"
            onClick={onBack}
            className="inline-flex items-center gap-1.5 text-xs text-stone-600 hover:text-stone-900"
          >
            <ArrowLeft className="w-3.5 h-3.5" /> {fr ? 'Retour au bureau Agent' : 'Back to Agent Desk'}
          </button>
          <div className="flex flex-wrap items-center gap-2 text-xs text-stone-500 font-mono">
            <span>{file.reference}</span>
            <span>·</span>
            <span>{file.eventDate}</span>
            <span>·</span>
            <span>{file.location}</span>
          </div>
          <h1 className="font-display text-3xl font-semibold text-stone-900">{file.title}</h1>
        </div>
        <div className="flex items-center gap-2">
          <StatusBadge status={file.status} />
          {file.status !== EventFileStatus.CLOSED && (
            <button
              type="button"
              onClick={async () => {
                const r = await dispatch('CLOSE_FILE', { fileId: file.id });
                if (r.ok)
                  notifyToast(
                    fr ? `Dossier ${file.reference} clôturé et archivé.` : `File ${file.reference} closed and archived.`,
                    'success'
                  );
              }}
              className="rounded-lg border border-stone-300 bg-white px-3 py-2 text-xs font-medium text-stone-800 hover:bg-stone-100"
            >
              {fr ? 'Clôturer le dossier' : 'Close File'}
            </button>
          )}
        </div>
      </div>

      {/* 1. Services & Quote Builder */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <section className="lg:col-span-7 rounded-xl border border-[#E5E0D8] bg-white p-5 space-y-4">
          <h2 className="text-base font-semibold text-stone-900">
            {fr ? '1. Prestations du dossier (depuis le catalogue)' : '1. File Services (From Catalogue)'}
          </h2>
          <form onSubmit={handleAddService} className="grid grid-cols-1 sm:grid-cols-12 gap-2.5 items-end">
            <label className="sm:col-span-7 block space-y-1">
              <span className="text-xs font-medium text-stone-700">{fr ? 'Prestation catalogue' : 'Catalogue Item'}</span>
              <select
                value={selectedCatalogueId}
                onChange={(e) => setSelectedCatalogueId(e.target.value)}
                className="w-full rounded-lg border border-stone-300 bg-white px-3 py-2 text-xs min-h-[40px]"
              >
                {state.catalogue.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.code} — {c.title} ({formatXOF(c.indicativePriceXOF)})
                  </option>
                ))}
              </select>
            </label>
            <label className="sm:col-span-2 block space-y-1">
              <span className="text-xs font-medium text-stone-700">{fr ? 'Qté' : 'Qty'}</span>
              <input
                type="number"
                min={1}
                value={serviceQty}
                onChange={(e) => setServiceQty(e.target.value)}
                className="w-full rounded-lg border border-stone-300 px-3 py-2 text-xs font-mono min-h-[40px]"
              />
            </label>
            <button
              type="submit"
              className="sm:col-span-3 inline-flex items-center justify-center gap-1 rounded-lg bg-stone-900 px-3 py-2 text-xs font-medium text-white hover:bg-stone-800 min-h-[40px]"
            >
              <Plus className="w-3.5 h-3.5" /> {fr ? 'Ajouter' : 'Add Service'}
            </button>
          </form>

          <div className="divide-y divide-[#E5E0D8]">
            {services.map((s) => (
              <div key={s.id} className="py-3 flex flex-wrap items-center justify-between gap-2">
                <div>
                  <p className="text-sm font-medium text-stone-900">{s.title}</p>
                  <p className="text-xs text-stone-500 font-mono">
                    {fr ? 'Client :' : 'Client:'} {s.quantity} × {formatXOF(s.clientUnitPriceXOF)} ·{' '}
                    {fr ? 'Coût est. interne :' : 'Internal est. cost:'}{' '}
                    {s.internalEstimatedCostXOF ? formatXOF(s.internalEstimatedCostXOF) : '—'}
                  </p>
                </div>
                <StatusBadge status={s.status} />
              </div>
            ))}
          </div>
        </section>

        {/* Quote Generation */}
        <section className="lg:col-span-5 rounded-xl border border-[#E5E0D8] bg-white p-5 space-y-4">
          <h2 className="text-base font-semibold text-stone-900">
            {fr ? '2. Devis & Gestion des versions' : '2. Quotes & Version Control'}
          </h2>
          <div className="flex items-end gap-2">
            <label className="flex-1 space-y-1">
              <span className="text-xs font-medium text-stone-700">{fr ? 'Remise globale (%)' : 'Global Discount (%)'}</span>
              <input
                type="number"
                min={0}
                max={50}
                value={discountPct}
                onChange={(e) => setDiscountPct(e.target.value)}
                className="w-full rounded-lg border border-stone-300 px-3 py-2 text-xs font-mono min-h-[40px]"
              />
            </label>
            <button
              type="button"
              onClick={handleBuildQuote}
              className="inline-flex items-center gap-1.5 rounded-lg bg-stone-900 px-4 py-2 text-xs font-medium text-white hover:bg-stone-800 min-h-[40px]"
            >
              <Send className="w-3.5 h-3.5" /> {fr ? 'Générer & Envoyer' : 'Generate & Send Quote'}
            </button>
          </div>

          <div className="space-y-2.5">
            {quotes.map((qt) => (
              <div key={qt.id} className="rounded-lg border border-[#E5E0D8] bg-[#F9F8F6] p-3 flex items-center justify-between gap-2">
                <div>
                  <p className="font-mono text-xs font-semibold text-stone-900">
                    {qt.reference} {qt.isFrozen && <Lock className="w-3 h-3 inline ml-1" />}
                  </p>
                  <p className="font-mono text-xs text-stone-600 tabular-nums">{formatXOF(qt.totalXOF)}</p>
                </div>
                <StatusBadge status={qt.status} />
              </div>
            ))}
          </div>
        </section>
      </div>

      {/* 3. Internal Partner Comparison & Mission Dispatch */}
      <section className="rounded-xl border border-[#E5E0D8] bg-white p-6 space-y-5">
        <div>
          <p className="text-xs text-stone-500">
            {fr ? 'Réseau interne uniquement · Jamais exposé aux clients' : 'Internal Network Only · Never Exposed to Clients'}
          </p>
          <h2 className="text-base font-semibold text-stone-900">
            {fr ? '3. Comparer les partenaires & Assigner une mission' : '3. Compare Partners & Assign Mission'}
          </h2>
        </div>

        {/* Partner Comparison Matrix */}
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs border-collapse">
            <thead>
              <tr className="border-b border-[#E5E0D8] text-stone-500">
                <th className="py-2 pr-3 font-medium">{fr ? 'Partenaire' : 'Partner'}</th>
                <th className="py-2 px-3 font-medium">{fr ? 'Spécialité & Zone' : 'Specialty & Area'}</th>
                <th className="py-2 px-3 font-medium text-right">{fr ? 'Note' : 'Rating'}</th>
                <th className="py-2 px-3 font-medium text-right">{fr ? 'Incidents' : 'Incidents'}</th>
                <th className="py-2 px-3 font-medium">{fr ? 'Disponibilité' : 'Availability'}</th>
                <th className="py-2 pl-3 font-medium text-right">{fr ? 'Tarif négocié' : 'Negotiated Rate'}</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#E5E0D8]">
              {state.partners.map((p) => (
                <tr
                  key={p.id}
                  onClick={() => {
                    setAssignPartnerId(p.id);
                    setAssignCost(String(p.negotiatedStandardCostXOF));
                  }}
                  className={`cursor-pointer transition-colors ${
                    assignPartnerId === p.id ? 'bg-[#EFECE6]' : 'hover:bg-[#F9F8F6]'
                  }`}
                >
                  <td className="py-2.5 pr-3 font-semibold text-stone-900">{p.name}</td>
                  <td className="py-2.5 px-3 text-stone-600">{p.specialty} · {p.area}</td>
                  <td className="py-2.5 px-3 text-right font-mono tabular-nums">
                    <Star className="w-3 h-3 inline text-amber-600 mr-0.5" />
                    {p.averageRating.toFixed(1)} ({p.evaluationCount})
                  </td>
                  <td className="py-2.5 px-3 text-right font-mono tabular-nums">{p.incidentCount}</td>
                  <td className="py-2.5 px-3 text-stone-700">{getAvailabilityLabel(locale, p.availabilityStatus)}</td>
                  <td className="py-2.5 pl-3 text-right font-mono text-stone-800">{p.negotiatedRateLabel}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <form onSubmit={handleAssignMission} className="grid grid-cols-1 sm:grid-cols-6 gap-3 pt-2 border-t border-[#E5E0D8] items-end">
          <label className="sm:col-span-2 block space-y-1">
            <span className="text-xs font-medium text-stone-700">{fr ? 'Prestation à confier' : 'Service to Dispatch'}</span>
            <select
              value={assignServiceId || services[0]?.id || ''}
              onChange={(e) => setAssignServiceId(e.target.value)}
              className="w-full rounded-lg border border-stone-300 bg-white px-3 py-2 text-xs min-h-[40px]"
            >
              {services.map((s) => (
                <option key={s.id} value={s.id}>{s.title}</option>
              ))}
            </select>
          </label>
          <label className="sm:col-span-1 block space-y-1">
            <span className="text-xs font-medium text-stone-700">Date</span>
            <input
              type="date"
              value={assignDate}
              onChange={(e) => setAssignDate(e.target.value)}
              className="w-full rounded-lg border border-stone-300 px-2.5 py-2 text-xs min-h-[40px]"
            />
          </label>
          <label className="sm:col-span-1 block space-y-1">
            <span className="text-xs font-medium text-stone-700">{fr ? 'Début–Fin' : 'Start–End'}</span>
            <div className="flex gap-1">
              <input type="text" value={assignStart} onChange={(e) => setAssignStart(e.target.value)} className="w-1/2 rounded-lg border border-stone-300 px-2 py-2 text-xs font-mono min-h-[40px]" />
              <input type="text" value={assignEnd} onChange={(e) => setAssignEnd(e.target.value)} className="w-1/2 rounded-lg border border-stone-300 px-2 py-2 text-xs font-mono min-h-[40px]" />
            </div>
          </label>
          <label className="sm:col-span-1 block space-y-1">
            <span className="text-xs font-medium text-stone-700">{fr ? 'Coût convenu (FCFA)' : 'Agreed Cost (FCFA)'}</span>
            <input
              type="number"
              value={assignCost}
              onChange={(e) => setAssignCost(e.target.value)}
              className="w-full rounded-lg border border-stone-300 px-2.5 py-2 text-xs font-mono min-h-[40px]"
            />
          </label>
          <button
            type="submit"
            className="sm:col-span-1 inline-flex items-center justify-center gap-1.5 rounded-lg bg-stone-900 px-3 py-2 text-xs font-medium text-white hover:bg-stone-800 min-h-[40px]"
          >
            <UserPlus className="w-3.5 h-3.5" /> {fr ? 'Assigner' : 'Assign'}
          </button>
          <label className="sm:col-span-6 block space-y-1">
            <span className="text-xs font-medium text-stone-700">
              {fr ? 'Consignes au partenaire (limitées à cette mission)' : 'Partner Instructions (scoped only to this mission)'}
            </span>
            <input
              type="text"
              value={assignInstructions}
              onChange={(e) => setAssignInstructions(e.target.value)}
              placeholder={fr ? 'Contact sur site, accès, tenue, horaires...' : 'Venue contact, gate access, dress code, timing...'}
              className="w-full rounded-lg border border-stone-300 px-3 py-2 text-xs min-h-[38px]"
            />
          </label>
        </form>

        {/* File Missions List */}
        <div className="space-y-2 pt-2">
          {missions.map((m) => (
            <div key={m.id} className="rounded-lg border border-[#E5E0D8] bg-[#F9F8F6] p-3.5 flex flex-wrap items-center justify-between gap-3">
              <div>
                <p className="text-xs font-semibold text-stone-900">
                  {m.reference} · {m.serviceTitle} → {m.partnerName}
                </p>
                <p className="text-[11px] text-stone-600 font-mono">
                  {m.date} {m.startTime}–{m.endTime} · {fr ? 'Tarif partenaire :' : 'Partner price:'} {formatXOF(m.agreedPartnerPriceXOF || 0)}
                </p>
              </div>
              <div className="flex items-center gap-2">
                <StatusBadge status={m.status} />
                {m.status === MissionStatus.COMPLETED_TO_VERIFY && (
                  <button
                    type="button"
                    onClick={() => dispatch('TRANSITION_MISSION', { missionId: m.id, transition: 'VALIDATE' })}
                    className="rounded-lg bg-stone-900 px-3 py-1.5 text-xs font-medium text-white"
                  >
                    {fr ? 'Valider' : 'Validate'}
                  </button>
                )}
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* 4. Documents & Repatriation Control */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <section className="rounded-xl border border-[#E5E0D8] bg-white p-5 space-y-3">
          <div className="flex items-center gap-2">
            <FileText className="w-4 h-4 text-stone-700" />
            <h2 className="text-base font-semibold text-stone-900">
              {fr ? '4. Vérification des documents' : '4. Document Verification'}
            </h2>
          </div>
          <div className="divide-y divide-[#E5E0D8]">
            {docs.map((d) => (
              <div key={d.id} className="py-3 flex flex-wrap items-center justify-between gap-2">
                <div>
                  <p className="text-xs font-semibold text-stone-900">{d.title}</p>
                  <p className="text-[11px] text-stone-500">{d.category}</p>
                </div>
                <div className="flex items-center gap-2">
                  <StatusBadge status={d.status} />
                  {d.status === DocumentStatus.TO_BE_VERIFIED && (
                    <>
                      <button
                        type="button"
                        onClick={() => dispatch('VERIFY_DOCUMENT', { docId: d.id, decision: 'ACCEPT' })}
                        className="rounded border border-emerald-300 bg-emerald-50 p-1.5 text-emerald-800"
                        aria-label={fr ? `Accepter ${d.title}` : `Accept ${d.title}`}
                      >
                        <Check className="w-3.5 h-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() =>
                          dispatch('VERIFY_DOCUMENT', {
                            docId: d.id,
                            decision: 'REJECT',
                            reason: fr ? 'Numérisation illisible' : 'Unclear scan',
                          })
                        }
                        className="rounded border border-red-300 bg-red-50 p-1.5 text-red-800"
                        aria-label={fr ? `Rejeter ${d.title}` : `Reject ${d.title}`}
                      >
                        <X className="w-3.5 h-3.5" />
                      </button>
                    </>
                  )}
                </div>
              </div>
            ))}
          </div>
        </section>

        {file.repatriation && (
          <section className="rounded-xl border border-[#E5E0D8] bg-white p-5 space-y-3">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <Plane className="w-4 h-4 text-stone-700" />
                <h2 className="text-base font-semibold text-stone-900">
                  {fr ? '5. Suivi de rapatriement' : '5. Repatriation Checklist'}
                </h2>
              </div>
              <StatusBadge status={file.repatriation.status} />
            </div>
            <p className="text-xs text-stone-600">{file.repatriation.localReceptionPlan}</p>
            <div className="space-y-2">
              {file.repatriation.formalitiesChecklist.map((chk) => (
                <button
                  key={chk.id}
                  type="button"
                  onClick={() =>
                    dispatch('UPDATE_REPATRIATION_STEP', { fileId: file.id, checklistItemId: chk.id })
                  }
                  className="w-full text-left rounded-lg border border-[#E5E0D8] p-2.5 flex items-start gap-2.5 hover:bg-[#F9F8F6] text-xs"
                >
                  <CheckCircle2
                    className={`w-4 h-4 shrink-0 mt-0.5 ${chk.completed ? 'text-emerald-700' : 'text-stone-300'}`}
                  />
                  <span>
                    <strong className="text-stone-900">{chk.label}</strong>
                    <span className="block text-[11px] text-stone-500">
                      {fr ? 'Responsable :' : 'Owner:'} {getOwnerLabel(locale, chk.owner)}
                    </span>
                  </span>
                </button>
              ))}
            </div>
          </section>
        )}
      </div>
    </div>
  );
};
