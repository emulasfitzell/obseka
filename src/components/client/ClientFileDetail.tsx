import React, { useState } from 'react';
import {
  ArrowLeft,
  Check,
  CheckCircle2,
  CreditCard,
  FileText,
  Lock,
  Plane,
  ShieldCheck,
  Star,
  Upload,
  Users,
} from 'lucide-react';
import { usePlatform } from '../../context/PlatformContext';
import { formatXOF } from '../../domain/engine';
import {
  DomainType,
  FinancialCircuit,
  FinancialOperation,
  MissionStatus,
  QuoteStatus,
} from '../../domain/types';
import { getChannelLabel, getOwnerLabel } from '../../i18n/translations';
import { QrCodeCard } from '../shared/QrCodeCard';
import { StatusBadge } from '../shared/StatusBadge';

type FileTab = 'overview' | 'services' | 'quotes' | 'finances' | 'invitations' | 'documents' | 'evaluations';

export const ClientFileDetail: React.FC<{ fileId: string; onBack: () => void }> = ({ fileId, onBack }) => {
  const { actor, state, dispatch, notifyToast, locale } = usePlatform();
  const fr = locale === 'fr';
  const [tab, setTab] = useState<FileTab>('overview');

  // Payment declaration form
  const [payCircuit, setPayCircuit] = useState<FinancialCircuit>(FinancialCircuit.CIRCUIT_A_COMMERCIAL);
  const [payAmount, setPayAmount] = useState('250000');
  const [payLabel, setPayLabel] = useState(fr ? 'Déclaration d’acompte / versement' : 'Installment declaration');
  const [payChannel, setPayChannel] = useState<FinancialOperation['channel']>('MOBILE_MONEY_SIM');

  // Invitation form
  const [guestName, setGuestName] = useState('');
  const [guestGroup, setGuestGroup] = useState(fr ? 'Famille' : 'Family');
  const [guestContact, setGuestContact] = useState('');

  // Evaluation form
  const [evalMissionId, setEvalMissionId] = useState<string>('');
  const [rating, setRating] = useState(5);
  const [critQuality, setCritQuality] = useState(5);
  const [critPunctuality, setCritPunctuality] = useState(5);
  const [critProf, setCritProf] = useState(5);
  const [critCompliance, setCritCompliance] = useState(5);
  const [evalComment, setEvalComment] = useState('');

  const file = state.files.find((f) => f.id === fileId);
  if (!file) {
    return (
      <div className="rounded-xl border border-[#E5E0D8] bg-white p-8 space-y-3">
        <p className="text-sm text-stone-700">
          {fr ? 'Dossier inaccessible pour votre compte.' : 'Event file unavailable for your account.'}
        </p>
        <button type="button" onClick={onBack} className="text-xs underline">
          {fr ? 'Retour' : 'Return'}
        </button>
      </div>
    );
  }

  const services = state.services.filter((s) => s.fileId === file.id);
  const quotes = state.quotes.filter((q) => q.fileId === file.id);
  const ops = state.financialOperations.filter((o) => o.fileId === file.id);
  const circuitA = ops.filter((o) => o.circuit === FinancialCircuit.CIRCUIT_A_COMMERCIAL);
  const circuitB = ops.filter((o) => o.circuit === FinancialCircuit.CIRCUIT_B_CONTRIBUTION);
  const docs = state.documents.filter((d) => d.fileId === file.id);
  const invitations = state.invitations.filter((i) => i.fileId === file.id);
  const missions = state.missions.filter((m) => m.fileId === file.id);
  const evaluations = state.evaluations.filter((e) => e.fileId === file.id);
  const guestBook = state.guestBooks.find((g) => g.fileId === file.id);

  const evaluatedMissionIds = new Set(evaluations.map((e) => e.missionId));

  const handleDeclarePayment = async (e: React.FormEvent) => {
    e.preventDefault();
    const res = await dispatch('DECLARE_PAYMENT', {
      fileId: file.id,
      circuit: payCircuit,
      amountXOF: Number(payAmount),
      payerOrRecipientName: actor.name,
      label: payLabel,
      channel: payChannel,
    });
    if (res.ok) {
      notifyToast(
        fr
          ? 'Paiement déclaré. En attente de vérification par les Finances avant confirmation.'
          : 'Payment declared. Awaiting Finance verification before confirmation.',
        'info'
      );
    }
  };

  const handleAddInvitation = async (e: React.FormEvent) => {
    e.preventDefault();
    const res = await dispatch('ADD_INVITATION', {
      fileId: file.id,
      guestName,
      guestGroup,
      contact: guestContact,
    });
    if (res.ok) {
      setGuestName('');
      setGuestContact('');
      notifyToast(fr ? 'Invitation enregistrée.' : 'Guest invitation logged.', 'success');
    }
  };

  const handleSubmitEval = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!evalMissionId) return;
    const res = await dispatch('SUBMIT_EVALUATION', {
      missionId: evalMissionId,
      overallRating: rating,
      criteria: [
        { criterion: fr ? 'Qualité' : 'Quality', score: critQuality },
        { criterion: fr ? 'Ponctualité' : 'Punctuality', score: critPunctuality },
        { criterion: fr ? 'Professionnalisme' : 'Professionalism', score: critProf },
        { criterion: fr ? 'Conformité' : 'Compliance', score: critCompliance },
      ],
      comment: evalComment,
    });
    if (res.ok) {
      setEvalMissionId('');
      setEvalComment('');
      notifyToast(
        fr
          ? 'Évaluation enregistrée. Merci de contribuer à l’exigence qualité de l’agence.'
          : 'Evaluation recorded. Thank you for helping maintain agency quality.',
        'success'
      );
    }
  };

  const tabs: Array<{ id: FileTab; label: string }> = [
    { id: 'overview', label: fr ? 'Synthèse & Besoins' : 'Overview & Needs' },
    { id: 'services', label: `${fr ? 'Prestations' : 'Services'} (${services.length})` },
    { id: 'quotes', label: `${fr ? 'Devis' : 'Quotes'} (${quotes.length})` },
    { id: 'finances', label: fr ? 'Finances (A / B)' : 'Finances (A / B)' },
    { id: 'invitations', label: `Invitations (${invitations.length})` },
    { id: 'documents', label: `Documents (${docs.length})` },
    { id: 'evaluations', label: fr ? 'Évaluations & Livre d’or' : 'Evaluations & Guest Book' },
  ];

  return (
    <div className="space-y-6 pb-16">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="space-y-1">
          <button
            type="button"
            onClick={onBack}
            className="inline-flex items-center gap-1.5 text-xs text-stone-600 hover:text-stone-900 py-1"
          >
            <ArrowLeft className="w-3.5 h-3.5" /> {fr ? 'Retour au tableau de bord' : 'Back to Dashboard'}
          </button>
          <div className="flex flex-wrap items-center gap-2 text-xs text-stone-500">
            <span className="font-mono font-medium text-stone-800">{file.reference}</span>
            <span aria-hidden="true">·</span>
            <span>{file.eventDate}</span>
            <span aria-hidden="true">·</span>
            <span>{file.location}</span>
          </div>
          <h1 className="font-display text-3xl font-semibold text-stone-900">{file.title}</h1>
        </div>
        <StatusBadge status={file.status} />
      </div>

      {/* Sub-Navigation Tabs */}
      <div className="flex items-center gap-1 overflow-x-auto pb-1 border-b border-[#E5E0D8]">
        {tabs.map((t) => (
          <button
            key={t.id}
            type="button"
            onClick={() => setTab(t.id)}
            className={`px-3.5 py-2.5 text-xs font-medium rounded-t-lg whitespace-nowrap shrink-0 transition-colors ${
              tab === t.id
                ? 'bg-stone-900 text-white'
                : 'text-stone-600 hover:text-stone-900 hover:bg-[#EFECE6]'
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>

      {/* TAB 1: Overview, Progressive Needs & Repatriation */}
      {tab === 'overview' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <div className="lg:col-span-7 rounded-xl border border-[#E5E0D8] bg-white p-6 space-y-4">
            <h2 className="text-base font-semibold text-stone-900">
              {fr ? 'Profil structuré des besoins' : 'Structured Needs Profile'}
            </h2>
            <p className="text-sm text-stone-700 leading-relaxed">{file.needs.summary}</p>
            <dl className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2 border-t border-[#E5E0D8] text-xs">
              {file.needs.deceasedFullName && (
                <div>
                  <dt className="text-stone-500">{fr ? 'Défunt(e)' : 'Deceased'}</dt>
                  <dd className="font-medium text-stone-900 mt-0.5">{file.needs.deceasedFullName}</dd>
                </div>
              )}
              {file.needs.coffinChoice && (
                <div>
                  <dt className="text-stone-500">{fr ? 'Choix du cercueil' : 'Casket Choice'}</dt>
                  <dd className="font-medium text-stone-900 mt-0.5">{file.needs.coffinChoice}</dd>
                </div>
              )}
              {file.needs.coupleOrHonoreeNames && (
                <div>
                  <dt className="text-stone-500">{fr ? 'Couple / Personne honorée' : 'Couple / Honoree'}</dt>
                  <dd className="font-medium text-stone-900 mt-0.5">{file.needs.coupleOrHonoreeNames}</dd>
                </div>
              )}
              {file.needs.guestCount && (
                <div>
                  <dt className="text-stone-500">{fr ? 'Invités estimés' : 'Estimated Guests'}</dt>
                  <dd className="font-mono font-medium text-stone-900 mt-0.5">{file.needs.guestCount}</dd>
                </div>
              )}
              <div>
                <dt className="text-stone-500">{fr ? 'Lieu / Chapelle' : 'Venue / Chapel'}</dt>
                <dd className="font-medium text-stone-900 mt-0.5">{file.needs.venuePreference || file.location}</dd>
              </div>
              {Object.entries(file.needs.customFields).map(([k, v]) => (
                <div key={k}>
                  <dt className="text-stone-500">{k}</dt>
                  <dd className="font-medium text-stone-900 mt-0.5">{v}</dd>
                </div>
              ))}
            </dl>
          </div>

          <div className="lg:col-span-5 space-y-4">
            {file.repatriation ? (
              <div className="rounded-xl border border-[#E5E0D8] bg-white p-6 space-y-4">
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <Plane className="w-4 h-4 text-stone-800" aria-hidden="true" />
                    <h2 className="text-base font-semibold text-stone-900">
                      {fr ? 'Suivi du rapatriement' : 'Repatriation Tracking'}
                    </h2>
                  </div>
                  <StatusBadge status={file.repatriation.status} />
                </div>
                <p className="text-xs text-stone-600">
                  {file.repatriation.originCity} → {file.repatriation.destinationAirport}
                </p>
                <p className="text-[11px] text-stone-600 bg-[#F9F8F6] rounded-lg p-3 border border-[#E5E0D8]">
                  {file.repatriation.configurableNote}
                </p>
                <ul className="space-y-2">
                  {file.repatriation.formalitiesChecklist.map((chk) => (
                    <li key={chk.id} className="flex items-start gap-2 text-xs">
                      <CheckCircle2
                        className={`w-4 h-4 shrink-0 mt-0.5 ${chk.completed ? 'text-emerald-700' : 'text-stone-300'}`}
                      />
                      <div>
                        <span className={chk.completed ? 'text-stone-900 font-medium' : 'text-stone-600'}>
                          {chk.label}
                        </span>
                        <span className="block text-[11px] text-stone-500">
                          {fr ? 'Responsable :' : 'Owner:'} {getOwnerLabel(locale, chk.owner)}
                        </span>
                      </div>
                    </li>
                  ))}
                </ul>
              </div>
            ) : (
              <div className="rounded-xl border border-[#E5E0D8] bg-white p-6 space-y-2">
                <h2 className="text-base font-semibold text-stone-900">
                  {fr ? 'Coordinateur dédié' : 'Dedicated Coordinator'}
                </h2>
                <p className="text-sm text-stone-700">{file.assignedAgentName}</p>
                <p className="text-xs text-stone-600">
                  {fr
                    ? 'Votre coordinateur pilote la sélection des partenaires, la vérification du planning et le contrôle qualité en interne.'
                    : 'Your coordinator manages partner assignments, schedule verification, and quality control internally.'}
                </p>
              </div>
            )}
          </div>
        </div>
      )}

      {/* TAB 2: Planned Services (Zero Partner Margin Exposure) */}
      {tab === 'services' && (
        <div className="space-y-4">
          <div className="rounded-xl border border-[#E5E0D8] bg-[#F9F8F6] p-4 flex items-center gap-2.5 text-xs text-stone-700">
            <ShieldCheck className="w-4 h-4 text-emerald-700 shrink-0" aria-hidden="true" />
            <span>
              {fr
                ? 'Voici les prestations structurées prévues pour votre événement. Le sourcing des partenaires et les tarifs négociés restent strictement internes à Maison Sélom.'
                : 'These are the structured services planned for your event. Partner sourcing and negotiated costs remain private to Maison Sélom.'}
            </span>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {services.map((srv) => (
              <article key={srv.id} className="rounded-xl border border-[#E5E0D8] bg-white p-5 space-y-3">
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <p className="text-xs text-stone-500">{srv.category}</p>
                    <h3 className="text-base font-semibold text-stone-900">{srv.title}</h3>
                  </div>
                  <StatusBadge status={srv.status} />
                </div>
                <p className="font-mono text-xs text-stone-700 tabular-nums">
                  {srv.quantity} {srv.unitLabel} × {formatXOF(srv.clientUnitPriceXOF)}
                </p>
                <div className="text-xs space-y-1 pt-2 border-t border-[#E5E0D8]">
                  <p className="font-medium text-stone-700">{fr ? 'Inclus :' : 'Included:'}</p>
                  <ul className="text-stone-600 space-y-0.5">
                    {srv.includedDetails.map((d, i) => (
                      <li key={i}>• {d}</li>
                    ))}
                  </ul>
                </div>
              </article>
            ))}
          </div>
        </div>
      )}

      {/* TAB 3: Quotes & Version Freeze */}
      {tab === 'quotes' && (
        <div className="space-y-5">
          {quotes.length === 0 ? (
            <div className="rounded-xl border border-[#E5E0D8] bg-white p-8 text-center text-sm text-stone-600">
              {fr ? 'Votre coordinateur prépare actuellement un devis détaillé.' : 'Your coordinator is preparing an itemized quote.'}
            </div>
          ) : (
            quotes.map((qt) => (
              <article key={qt.id} className="rounded-xl border border-[#E5E0D8] bg-white p-6 space-y-5">
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div>
                    <div className="flex items-center gap-2 text-xs text-stone-500 font-mono">
                      <span>{qt.reference}</span>
                      <span>·</span>
                      <span>Version {qt.version}</span>
                      <span>·</span>
                      <span>{fr ? `Valable jusqu’au ${qt.validUntil}` : `Valid until ${qt.validUntil}`}</span>
                    </div>
                    <h3 className="font-display text-2xl font-semibold text-stone-900 mt-1">
                      {fr ? 'Proposition commerciale' : 'Commercial Proposal'}
                    </h3>
                  </div>
                  <div className="flex items-center gap-2">
                    {qt.isFrozen && (
                      <span className="inline-flex items-center gap-1 text-xs font-medium text-stone-700 bg-stone-100 border border-stone-300 rounded-md px-2 py-0.5">
                        <Lock className="w-3 h-3" /> {fr ? 'Figé' : 'Frozen'}
                      </span>
                    )}
                    <StatusBadge status={qt.status} />
                  </div>
                </div>

                <div className="overflow-x-auto">
                  <table className="w-full text-left text-xs border-collapse">
                    <thead>
                      <tr className="border-b border-[#E5E0D8] text-stone-500">
                        <th className="py-2 pr-4 font-medium">{fr ? 'Prestation' : 'Service'}</th>
                        <th className="py-2 px-3 font-medium text-right">{fr ? 'Qté' : 'Qty'}</th>
                        <th className="py-2 px-3 font-medium text-right">{fr ? 'Prix unitaire' : 'Unit Price'}</th>
                        <th className="py-2 pl-3 font-medium text-right">{fr ? 'Total ligne' : 'Line Total'}</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[#E5E0D8]">
                      {qt.lines.map((line) => (
                        <tr key={line.id}>
                          <td className="py-2.5 pr-4">
                            <p className="font-medium text-stone-900">{line.label}</p>
                            <p className="text-stone-500">{line.description}</p>
                          </td>
                          <td className="py-2.5 px-3 text-right font-mono tabular-nums">{line.quantity}</td>
                          <td className="py-2.5 px-3 text-right font-mono tabular-nums">{formatXOF(line.unitPriceXOF)}</td>
                          <td className="py-2.5 pl-3 text-right font-mono font-medium text-stone-900 tabular-nums">
                            {formatXOF(line.lineTotalXOF)}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-3 border-t border-[#E5E0D8] text-xs">
                  <div className="space-y-2 text-stone-600">
                    <p><strong className="text-stone-900">{fr ? 'Conditions :' : 'Conditions:'}</strong> {qt.conditions}</p>
                    <p><strong className="text-stone-900">{fr ? 'Exclusions :' : 'Exclusions:'}</strong> {qt.exclusions.join('; ')}</p>
                  </div>
                  <div className="space-y-1.5 text-right font-mono tabular-nums">
                    <p className="text-stone-600">{fr ? 'Sous-total :' : 'Subtotal:'} {formatXOF(qt.subtotalXOF)}</p>
                    {qt.discountAmountXOF > 0 && (
                      <p className="text-emerald-800">
                        {fr ? `Remise (${qt.globalDiscountPercent}%) :` : `Discount (${qt.globalDiscountPercent}%):`} -{formatXOF(qt.discountAmountXOF)}
                      </p>
                    )}
                    <p className="text-stone-600">
                      {fr ? `TVA (${qt.taxRatePercent}%) :` : `Tax (${qt.taxRatePercent}%):`} {formatXOF(qt.taxAmountXOF)}
                    </p>
                    <p className="text-base font-bold text-stone-900 pt-1 border-t border-[#E5E0D8]">
                      Total : {formatXOF(qt.totalXOF)}
                    </p>
                  </div>
                </div>

                {qt.status === QuoteStatus.SUBMITTED && !qt.isFrozen && (
                  <div className="flex flex-wrap items-center justify-end gap-3 pt-2">
                    <button
                      type="button"
                      onClick={() =>
                        dispatch('REFUSE_QUOTE', {
                          quoteId: qt.id,
                          reason: fr ? 'Ajustements demandés par le client' : 'Client requested adjustments',
                        })
                      }
                      className="rounded-lg border border-stone-300 px-4 py-2 text-xs font-medium text-stone-800 hover:bg-stone-100 min-h-[42px]"
                    >
                      {fr ? 'Demander une révision' : 'Request Revision'}
                    </button>
                    <button
                      type="button"
                      onClick={async () => {
                        const r = await dispatch('ACCEPT_QUOTE', { quoteId: qt.id });
                        if (r.ok)
                          notifyToast(
                            fr
                              ? `Devis ${qt.reference} accepté et figé. Préparation démarrée.`
                              : `Quote ${qt.reference} accepted & frozen. Preparation started.`,
                            'success'
                          );
                      }}
                      className="rounded-lg bg-stone-900 px-5 py-2 text-xs font-medium text-white hover:bg-stone-800 min-h-[42px]"
                    >
                      {fr ? 'Accepter et figer le devis' : 'Accept & Freeze Quote'}
                    </button>
                  </div>
                )}
              </article>
            ))
          )}
        </div>
      )}

      {/* TAB 4: Segregated Finances */}
      {tab === 'finances' && (
        <div className="space-y-6">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Circuit A */}
            <section className="rounded-xl border border-[#E5E0D8] bg-white p-5 space-y-4">
              <div>
                <p className="text-xs font-medium text-stone-500">
                  {fr ? 'Circuit A · Client → Agence' : 'Circuit A · Client → Agency'}
                </p>
                <h3 className="text-base font-semibold text-stone-900">
                  {fr ? 'Règlements commerciaux' : 'Commercial Payments'}
                </h3>
              </div>
              <div className="space-y-2.5">
                {circuitA.length === 0 ? (
                  <p className="text-xs text-stone-500">
                    {fr ? 'Aucun règlement commercial enregistré pour le moment.' : 'No commercial payments recorded yet.'}
                  </p>
                ) : (
                  circuitA.map((op) => (
                    <div key={op.id} className="rounded-lg border border-[#E5E0D8] bg-[#F9F8F6] p-3 flex items-center justify-between gap-3">
                      <div className="min-w-0">
                        <p className="text-xs font-semibold text-stone-900 truncate">{op.label}</p>
                        <p className="text-[11px] text-stone-500 font-mono">
                          {op.reference} · {getChannelLabel(locale, op.channel)}
                        </p>
                      </div>
                      <div className="text-right space-y-1 shrink-0">
                        <p className="font-mono text-xs font-semibold text-stone-900 tabular-nums">
                          {formatXOF(op.amountXOF)}
                        </p>
                        <StatusBadge status={op.status} />
                      </div>
                    </div>
                  ))
                )}
              </div>
            </section>

            {/* Circuit B */}
            <section className="rounded-xl border border-[#E5E0D8] bg-white p-5 space-y-4">
              <div>
                <p className="text-xs font-medium text-stone-500">
                  {fr ? 'Circuit B · Contributeur → Dispositif familial' : 'Circuit B · Contributor → Family Mechanism'}
                </p>
                <h3 className="text-base font-semibold text-stone-900">
                  {fr ? 'Contributions solidaires volontaires' : 'Voluntary Solidarity Contributions'}
                </h3>
              </div>
              <div className="space-y-2.5">
                {circuitB.length === 0 ? (
                  <p className="text-xs text-stone-500">
                    {fr ? 'Aucune contribution familiale enregistrée sur ce dossier.' : 'No family contributions logged on this file.'}
                  </p>
                ) : (
                  circuitB.map((op) => (
                    <div key={op.id} className="rounded-lg border border-[#E5E0D8] bg-[#F9F8F6] p-3 flex items-center justify-between gap-3">
                      <div className="min-w-0">
                        <p className="text-xs font-semibold text-stone-900 truncate">{op.payerOrRecipientName}</p>
                        <p className="text-[11px] text-stone-500 truncate">{op.label}</p>
                      </div>
                      <div className="text-right space-y-1 shrink-0">
                        <p className="font-mono text-xs font-semibold text-stone-900 tabular-nums">
                          {formatXOF(op.amountXOF)}
                        </p>
                        <StatusBadge status={op.status} />
                      </div>
                    </div>
                  ))
                )}
              </div>
            </section>
          </div>

          {/* Declare Payment Form */}
          <form onSubmit={handleDeclarePayment} className="rounded-xl border border-[#E5E0D8] bg-white p-5 space-y-4">
            <div className="flex items-start justify-between gap-2">
              <div>
                <h3 className="text-base font-semibold text-stone-900">
                  {fr ? 'Déclarer un paiement ou une contribution (simulé)' : 'Declare a Simulated Payment / Contribution'}
                </h3>
                <p className="text-xs text-stone-600">
                  {fr ? (
                    <>
                      Les opérations déclarées passent au statut <strong>DÉCLARÉ</strong> et ne sont jamais confirmées avant vérification par les Finances.
                    </>
                  ) : (
                    <>
                      Declared operations enter status <strong>DECLARED</strong> and are never confirmed until verified by Finance.
                    </>
                  )}
                </p>
              </div>
              <CreditCard className="w-5 h-5 text-stone-500" aria-hidden="true" />
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-4 gap-3">
              <label className="block space-y-1">
                <span className="text-xs font-medium text-stone-700">Circuit</span>
                <select
                  value={payCircuit}
                  onChange={(e) => setPayCircuit(e.target.value as FinancialCircuit)}
                  className="w-full rounded-lg border border-stone-300 bg-white px-3 py-2 text-xs min-h-[40px]"
                >
                  <option value={FinancialCircuit.CIRCUIT_A_COMMERCIAL}>
                    {fr ? 'Circuit A — Commercial' : 'Circuit A — Commercial'}
                  </option>
                  {file.domain === DomainType.FUNERAL && (
                    <option value={FinancialCircuit.CIRCUIT_B_CONTRIBUTION}>
                      {fr ? 'Circuit B — Solidarité familiale' : 'Circuit B — Family Solidarity'}
                    </option>
                  )}
                </select>
              </label>
              <label className="block space-y-1">
                <span className="text-xs font-medium text-stone-700">{fr ? 'Montant (FCFA)' : 'Amount (FCFA)'}</span>
                <input
                  type="number"
                  value={payAmount}
                  onChange={(e) => setPayAmount(e.target.value)}
                  className="w-full rounded-lg border border-stone-300 px-3 py-2 text-xs font-mono min-h-[40px]"
                  required
                />
              </label>
              <label className="block space-y-1">
                <span className="text-xs font-medium text-stone-700">{fr ? 'Canal (simulé)' : 'Channel (Simulated)'}</span>
                <select
                  value={payChannel}
                  onChange={(e) => setPayChannel(e.target.value as FinancialOperation['channel'])}
                  className="w-full rounded-lg border border-stone-300 bg-white px-3 py-2 text-xs min-h-[40px]"
                >
                  <option value="MOBILE_MONEY_SIM">{fr ? 'Mobile Money (Simulé)' : 'Mobile Money (Sim)'}</option>
                  <option value="BANK_TRANSFER_SIM">{fr ? 'Virement bancaire (Simulé)' : 'Bank Transfer (Sim)'}</option>
                  <option value="CASH_DESK">{fr ? 'Caisse agence' : 'Agency Cash Desk'}</option>
                </select>
              </label>
              <label className="block space-y-1">
                <span className="text-xs font-medium text-stone-700">{fr ? 'Libellé / Référence' : 'Reference Note'}</span>
                <input
                  type="text"
                  value={payLabel}
                  onChange={(e) => setPayLabel(e.target.value)}
                  className="w-full rounded-lg border border-stone-300 px-3 py-2 text-xs min-h-[40px]"
                />
              </label>
            </div>
            <button
              type="submit"
              className="rounded-lg bg-stone-900 px-4 py-2 text-xs font-medium text-white hover:bg-stone-800 min-h-[40px]"
            >
              {fr ? 'Envoyer la déclaration de paiement' : 'Submit Payment Declaration'}
            </button>
          </form>
        </div>
      )}

      {/* TAB 5: Invitations & Participants */}
      {tab === 'invitations' && (
        <div className="space-y-5">
          <div className="rounded-xl border border-[#E5E0D8] bg-[#F9F8F6] p-4 text-xs text-stone-700 flex items-center gap-2">
            <Users className="w-4 h-4 text-stone-700 shrink-0" />
            <span>
              {fr ? (
                <>
                  <strong>Invitations & Participants</strong> suit les confirmations RSVP et l’accès protocolaire — totalement distinct du <strong>Livre d’or</strong> ouvert aux proches.
                </>
              ) : (
                <>
                  <strong>Invitations & Participants</strong> track official RSVPs and seating access — completely separate from the open <strong>Guest Book</strong>.
                </>
              )}
            </span>
          </div>

          <form onSubmit={handleAddInvitation} className="rounded-xl border border-[#E5E0D8] bg-white p-4 grid grid-cols-1 sm:grid-cols-4 gap-3 items-end">
            <label className="block space-y-1">
              <span className="text-xs font-medium text-stone-700">{fr ? 'Nom de l’invité *' : 'Guest Name *'}</span>
              <input
                type="text"
                required
                value={guestName}
                onChange={(e) => setGuestName(e.target.value)}
                placeholder="ex. Dr. Adjoa Kpogo"
                className="w-full rounded-lg border border-stone-300 px-3 py-2 text-xs min-h-[40px]"
              />
            </label>
            <label className="block space-y-1">
              <span className="text-xs font-medium text-stone-700">{fr ? 'Groupe' : 'Group'}</span>
              <input
                type="text"
                value={guestGroup}
                onChange={(e) => setGuestGroup(e.target.value)}
                className="w-full rounded-lg border border-stone-300 px-3 py-2 text-xs min-h-[40px]"
              />
            </label>
            <label className="block space-y-1">
              <span className="text-xs font-medium text-stone-700">{fr ? 'Téléphone / E-mail' : 'Phone / Email'}</span>
              <input
                type="text"
                value={guestContact}
                onChange={(e) => setGuestContact(e.target.value)}
                placeholder="+228 ..."
                className="w-full rounded-lg border border-stone-300 px-3 py-2 text-xs min-h-[40px]"
              />
            </label>
            <button
              type="submit"
              className="rounded-lg bg-stone-900 px-4 py-2 text-xs font-medium text-white hover:bg-stone-800 min-h-[40px]"
            >
              {fr ? 'Envoyer l’invitation' : 'Send Invitation'}
            </button>
          </form>

          <div className="rounded-xl border border-[#E5E0D8] bg-white divide-y divide-[#E5E0D8]">
            {invitations.length === 0 ? (
              <p className="p-6 text-xs text-stone-500 text-center">
                {fr ? 'Aucune invitation envoyée pour le moment.' : 'No invitations sent yet.'}
              </p>
            ) : (
              invitations.map((inv) => (
                <div key={inv.id} className="p-4 flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <p className="text-sm font-semibold text-stone-900">{inv.guestName}</p>
                    <p className="text-xs text-stone-500">
                      {inv.guestGroup} · {inv.contact} {inv.dietaryOrAccessNote ? `· ${inv.dietaryOrAccessNote}` : ''}
                    </p>
                  </div>
                  <div className="flex items-center gap-2">
                    <StatusBadge status={inv.rsvpStatus} />
                    {inv.rsvpStatus !== 'CONFIRMED' && (
                      <button
                        type="button"
                        onClick={() => dispatch('UPDATE_INVITATION_RSVP', { invitationId: inv.id, rsvpStatus: 'CONFIRMED' })}
                        className="rounded-lg border border-stone-300 px-2.5 py-1.5 text-xs hover:bg-stone-100"
                      >
                        {fr ? 'Marquer confirmé' : 'Mark Confirmed'}
                      </button>
                    )}
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      )}

      {/* TAB 6: Documents */}
      {tab === 'documents' && (
        <div className="rounded-xl border border-[#E5E0D8] bg-white divide-y divide-[#E5E0D8]">
          {docs.length === 0 ? (
            <p className="p-6 text-xs text-stone-500 text-center">
              {fr ? 'Aucune pièce listée sur ce dossier pour le moment.' : 'No documents listed on this file yet.'}
            </p>
          ) : (
            docs.map((d) => (
              <div key={d.id} className="p-4 flex flex-wrap items-center justify-between gap-3">
                <div className="space-y-1">
                  <div className="flex items-center gap-2">
                    <FileText className="w-4 h-4 text-stone-500" />
                    <span className="text-sm font-semibold text-stone-900">{d.title}</span>
                    {d.isSensitive && (
                      <span className="inline-flex items-center gap-1 text-[11px] text-stone-600">
                        <Lock className="w-3 h-3" /> {fr ? 'Protégé' : 'Protected'}
                      </span>
                    )}
                  </div>
                  <p className="text-xs text-stone-500">
                    {d.category} {d.note ? `· ${d.note}` : ''}{' '}
                    {d.verifiedBy ? `· ${fr ? 'Vérifié par' : 'Verified by'} ${d.verifiedBy}` : ''}
                  </p>
                </div>
                <div className="flex items-center gap-2">
                  <StatusBadge status={d.status} />
                  {(d.status === 'EXPECTED' || d.status === 'REJECTED') && (
                    <button
                      type="button"
                      onClick={async () => {
                        const r = await dispatch('VERIFY_DOCUMENT', { docId: d.id, decision: 'RECEIVE' });
                        if (r.ok)
                          notifyToast(
                            fr ? 'Pièce transmise pour vérification par le coordinateur.' : 'Document uploaded for coordinator verification.',
                            'success'
                          );
                      }}
                      className="inline-flex items-center gap-1.5 rounded-lg bg-stone-900 px-3 py-1.5 text-xs font-medium text-white min-h-[36px]"
                    >
                      <Upload className="w-3.5 h-3.5" /> {fr ? 'Déposer le fichier' : 'Submit File'}
                    </button>
                  )}
                </div>
              </div>
            ))
          )}
        </div>
      )}

      {/* TAB 7: Evaluations & Guest Book */}
      {tab === 'evaluations' && (
        <div className="space-y-6">
          <section className="rounded-xl border border-[#E5E0D8] bg-white p-5 space-y-4">
            <h2 className="text-base font-semibold text-stone-900">
              {fr ? 'Évaluations des prestations' : 'Service Evaluations'}
            </h2>
            <p className="text-xs text-stone-600">
              {fr
                ? 'L’évaluation est ouverte strictement après l’exécution réelle et la validation de la prestation par l’agence.'
                : 'Evaluations open strictly after a service mission has been executed and validated by the agency.'}
            </p>

            <div className="space-y-3">
              {missions.map((m) => {
                const already = evaluatedMissionIds.has(m.id);
                const eligible = (m.status === MissionStatus.VALIDATED || m.status === MissionStatus.CLOSED) && !already;
                return (
                  <div key={m.id} className="rounded-lg border border-[#E5E0D8] bg-[#F9F8F6] p-4 flex flex-wrap items-center justify-between gap-3">
                    <div>
                      <p className="text-sm font-semibold text-stone-900">{m.serviceTitle}</p>
                      <p className="text-xs text-stone-500">{m.date} · {m.location}</p>
                    </div>
                    <div className="flex items-center gap-2">
                      <StatusBadge status={m.status} />
                      {already ? (
                        <span className="inline-flex items-center gap-1 text-xs font-medium text-emerald-800">
                          <Check className="w-3.5 h-3.5" /> {fr ? 'Évaluée' : 'Evaluated'}
                        </span>
                      ) : eligible ? (
                        <button
                          type="button"
                          onClick={() => setEvalMissionId(m.id)}
                          className="inline-flex items-center gap-1.5 rounded-lg bg-stone-900 px-3 py-1.5 text-xs font-medium text-white min-h-[36px]"
                        >
                          <Star className="w-3.5 h-3.5" /> {fr ? 'Évaluer la prestation' : 'Evaluate Service'}
                        </button>
                      ) : (
                        <span className="text-[11px] text-stone-500">
                          {fr ? 'Pas encore éligible (validation en attente)' : 'Not yet eligible (awaiting validation)'}
                        </span>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>

            {evalMissionId && (
              <form onSubmit={handleSubmitEval} className="rounded-xl border border-stone-900 bg-white p-5 space-y-4">
                <h3 className="text-sm font-semibold text-stone-900">
                  {fr ? 'Noter la prestation exécutée' : 'Rate Executed Service'}
                </h3>
                <div className="grid grid-cols-2 sm:grid-cols-5 gap-3">
                  <label className="block space-y-1">
                    <span className="text-xs font-medium text-stone-700">{fr ? 'Note globale (1–5)' : 'Overall (1–5)'}</span>
                    <select value={rating} onChange={(e) => setRating(Number(e.target.value))} className="w-full rounded border border-stone-300 px-2 py-1.5 text-xs">
                      {[5, 4, 3, 2, 1].map((n) => <option key={n} value={n}>{n} ★</option>)}
                    </select>
                  </label>
                  <label className="block space-y-1">
                    <span className="text-xs font-medium text-stone-700">{fr ? 'Qualité' : 'Quality'}</span>
                    <select value={critQuality} onChange={(e) => setCritQuality(Number(e.target.value))} className="w-full rounded border border-stone-300 px-2 py-1.5 text-xs">
                      {[5, 4, 3, 2, 1].map((n) => <option key={n} value={n}>{n}/5</option>)}
                    </select>
                  </label>
                  <label className="block space-y-1">
                    <span className="text-xs font-medium text-stone-700">{fr ? 'Ponctualité' : 'Punctuality'}</span>
                    <select value={critPunctuality} onChange={(e) => setCritPunctuality(Number(e.target.value))} className="w-full rounded border border-stone-300 px-2 py-1.5 text-xs">
                      {[5, 4, 3, 2, 1].map((n) => <option key={n} value={n}>{n}/5</option>)}
                    </select>
                  </label>
                  <label className="block space-y-1">
                    <span className="text-xs font-medium text-stone-700">{fr ? 'Professionnalisme' : 'Professionalism'}</span>
                    <select value={critProf} onChange={(e) => setCritProf(Number(e.target.value))} className="w-full rounded border border-stone-300 px-2 py-1.5 text-xs">
                      {[5, 4, 3, 2, 1].map((n) => <option key={n} value={n}>{n}/5</option>)}
                    </select>
                  </label>
                  <label className="block space-y-1">
                    <span className="text-xs font-medium text-stone-700">{fr ? 'Conformité' : 'Compliance'}</span>
                    <select value={critCompliance} onChange={(e) => setCritCompliance(Number(e.target.value))} className="w-full rounded border border-stone-300 px-2 py-1.5 text-xs">
                      {[5, 4, 3, 2, 1].map((n) => <option key={n} value={n}>{n}/5</option>)}
                    </select>
                  </label>
                </div>
                <textarea
                  rows={2}
                  value={evalComment}
                  onChange={(e) => setEvalComment(e.target.value)}
                  placeholder={fr ? 'Commentaire qualitatif optionnel...' : 'Share optional qualitative feedback...'}
                  className="w-full rounded-lg border border-stone-300 px-3 py-2 text-xs"
                />
                <div className="flex gap-2">
                  <button type="button" onClick={() => setEvalMissionId('')} className="rounded-lg border border-stone-300 px-3 py-2 text-xs">
                    {fr ? 'Annuler' : 'Cancel'}
                  </button>
                  <button type="submit" className="rounded-lg bg-stone-900 px-4 py-2 text-xs font-medium text-white">
                    {fr ? 'Envoyer l’évaluation' : 'Submit Evaluation'}
                  </button>
                </div>
              </form>
            )}
          </section>

          {guestBook && (
            <QrCodeCard
              value={guestBook.shareUrl}
              label={guestBook.title}
              accessCode={guestBook.accessCode}
            />
          )}
        </div>
      )}
    </div>
  );
};
