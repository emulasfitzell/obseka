import React, { useState } from 'react';
import { Check, ShieldAlert, X } from 'lucide-react';
import { usePlatform } from '../../context/PlatformContext';
import { formatXOF } from '../../domain/engine';
import { FinancialCircuit, PaymentStatus } from '../../domain/types';
import { getChannelLabel } from '../../i18n/translations';
import { StatusBadge } from '../shared/StatusBadge';

export const FinanceWorkspace: React.FC = () => {
  const { locale, state, dispatch, notifyToast } = usePlatform();
  const isFr = locale === 'fr';
  const [activeCircuit, setActiveCircuit] = useState<'ALL' | FinancialCircuit>('ALL');

  const circuitA = state.financialOperations.filter((o) => o.circuit === FinancialCircuit.CIRCUIT_A_COMMERCIAL);
  const circuitB = state.financialOperations.filter((o) => o.circuit === FinancialCircuit.CIRCUIT_B_CONTRIBUTION);
  const circuitC = state.financialOperations.filter((o) => o.circuit === FinancialCircuit.CIRCUIT_C_PARTNER_SETTLEMENT);

  const sumConfirmed = (list: typeof circuitA) =>
    list.filter((o) => o.status === PaymentStatus.CONFIRMED).reduce((s, o) => s + o.amountXOF, 0);

  const displayed =
    activeCircuit === 'ALL'
      ? state.financialOperations
      : state.financialOperations.filter((o) => o.circuit === activeCircuit);

  return (
    <div className="space-y-6 pb-16">
      <div className="space-y-1">
        <p className="text-xs font-semibold text-[#0F5146]">
          {isFr ? 'Pôle Finances · Séparation stricte des 3 circuits' : 'Finance Desk · Strict 3-Circuit Isolation'}
        </p>
        <h1 className="font-display text-3xl sm:text-4xl font-semibold text-[#162421]">
          {isFr
            ? 'Encaissements, cagnottes solidaires & règlements partenaires'
            : 'Collections, Family Contributions & Partner Settlements'}
        </h1>
        <p className="text-xs text-stone-600">
          {isFr
            ? 'Le chiffre d’affaires commercial (A), les contributions familiales volontaires (B) et les règlements partenaires (C) ne sont jamais mélangés. Tout paiement déclaré exige une vérification Finance.'
            : 'Commercial revenue (A), voluntary family solidarity contributions (B), and partner payouts (C) are never mixed. Declared payments always require Finance verification.'}
        </p>
      </div>

      {/* Segregated Summary Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="rounded-xl border border-[#CBE0D8] border-t-4 border-t-[#0F5146] bg-[#EFF6F3] p-5 space-y-1">
          <span className="text-xs font-semibold text-[#0F5146]">
            {isFr ? 'Circuit A · Client → Agence (Confirmé)' : 'Circuit A · Client → Agency (Confirmed)'}
          </span>
          <p className="font-mono text-2xl font-semibold text-[#162421] tabular-nums">
            {formatXOF(sumConfirmed(circuitA))}
          </p>
          <p className="text-xs text-amber-800 font-medium">
            {circuitA.filter((o) => o.status === PaymentStatus.DECLARED).length}{' '}
            {isFr ? 'déclaré(s) en attente de vérification' : 'declared awaiting verification'}
          </p>
        </div>

        <div className="rounded-xl border border-[#F2D5A5] border-t-4 border-t-[#D97706] bg-[#FFF8EB] p-5 space-y-1">
          <span className="text-xs font-semibold text-[#B45309]">
            {isFr ? 'Circuit B · Solidarité familiale (Isolé)' : 'Circuit B · Voluntary Family Solidarity (Isolated)'}
          </span>
          <p className="font-mono text-2xl font-semibold text-[#162421] tabular-nums">
            {formatXOF(sumConfirmed(circuitB))}
          </p>
          <p className="text-xs text-stone-700">
            {isFr
              ? 'Détenu strictement pour le dispositif familial — exclu du chiffre d’affaires'
              : 'Held strictly for family mechanism — excluded from agency turnover'}
          </p>
        </div>

        <div className="rounded-xl border border-[#CBD8EC] border-t-4 border-t-[#1E40AF] bg-[#EFF4FB] p-5 space-y-1">
          <span className="text-xs font-semibold text-[#1E40AF]">
            {isFr ? 'Circuit C · Agence → Règlements partenaires' : 'Circuit C · Agency → Partner Settlements'}
          </span>
          <p className="font-mono text-2xl font-semibold text-[#162421] tabular-nums">
            {formatXOF(sumConfirmed(circuitC))}
          </p>
          <p className="text-xs text-stone-700">
            {circuitC.filter((o) => o.status === PaymentStatus.TO_BE_PAID).length}{' '}
            {isFr ? 'règlement(s) partenaire en attente' : 'pending partner payouts'}
          </p>
        </div>
      </div>

      {/* Circuit Filter */}
      <div className="flex flex-wrap items-center gap-1 p-1 bg-[#EBF1EE] rounded-lg w-fit">
        {[
          { id: 'ALL', label: isFr ? 'Tous les circuits' : 'All Circuits' },
          { id: FinancialCircuit.CIRCUIT_A_COMMERCIAL, label: isFr ? 'Circuit A · Commercial' : 'Circuit A · Commercial' },
          {
            id: FinancialCircuit.CIRCUIT_B_CONTRIBUTION,
            label: isFr ? 'Circuit B · Solidarité familiale' : 'Circuit B · Family Solidarity',
          },
          {
            id: FinancialCircuit.CIRCUIT_C_PARTNER_SETTLEMENT,
            label: isFr ? 'Circuit C · Partenaires' : 'Circuit C · Partner Settlements',
          },
        ].map((t) => (
          <button
            key={t.id}
            type="button"
            onClick={() => setActiveCircuit(t.id as typeof activeCircuit)}
            className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors ${
              activeCircuit === t.id ? 'bg-[#0F5146] text-white shadow-sm' : 'text-stone-700 hover:text-[#0F5146]'
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>

      {/* Ledger Table */}
      <div className="rounded-xl border border-[#E3DFD6] bg-white overflow-x-auto">
        <table className="w-full text-left text-xs border-collapse">
          <thead>
            <tr className="border-b border-[#E3DFD6] text-stone-600 bg-[#F6F8F7]">
              <th className="py-3 px-4 font-medium">{isFr ? 'Référence / Dossier' : 'Reference / File'}</th>
              <th className="py-3 px-4 font-medium">{isFr ? 'Circuit' : 'Circuit'}</th>
              <th className="py-3 px-4 font-medium">{isFr ? 'Tiers & Libellé' : 'Counterparty & Label'}</th>
              <th className="py-3 px-4 font-medium text-right">{isFr ? 'Montant' : 'Amount'}</th>
              <th className="py-3 px-4 font-medium">{isFr ? 'Statut' : 'Status'}</th>
              <th className="py-3 px-4 font-medium text-right">{isFr ? 'Vérification' : 'Verification'}</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#E3DFD6]">
            {displayed.map((op) => {
              const needsAction =
                op.status === PaymentStatus.DECLARED ||
                op.status === PaymentStatus.UNDER_VERIFICATION ||
                op.status === PaymentStatus.TO_BE_PAID;
              return (
                <tr key={op.id} className="hover:bg-[#F7FAF8]">
                  <td className="py-3 px-4 font-mono">
                    <p className="font-semibold text-[#162421]">{op.reference}</p>
                    <p className="text-[11px] text-stone-500">{op.fileReference}</p>
                  </td>
                  <td className="py-3 px-4 font-medium text-stone-700">
                    {op.circuit === FinancialCircuit.CIRCUIT_A_COMMERCIAL
                      ? 'A · Commercial'
                      : op.circuit === FinancialCircuit.CIRCUIT_B_CONTRIBUTION
                      ? isFr
                        ? 'B · Solidarité'
                        : 'B · Solidarity'
                      : isFr
                      ? 'C · Partenaire'
                      : 'C · Partner'}
                  </td>
                  <td className="py-3 px-4">
                    <p className="font-medium text-[#162421]">{op.payerOrRecipientName}</p>
                    <p className="text-stone-500">
                      {op.label} ({getChannelLabel(locale, op.channel)})
                    </p>
                  </td>
                  <td className="py-3 px-4 text-right font-mono font-semibold text-[#162421] tabular-nums">
                    {formatXOF(op.amountXOF)}
                  </td>
                  <td className="py-3 px-4">
                    <StatusBadge status={op.status} />
                  </td>
                  <td className="py-3 px-4 text-right">
                    {needsAction ? (
                      <div className="inline-flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={async () => {
                            const r = await dispatch('VERIFY_PAYMENT', { operationId: op.id, decision: 'CONFIRM' });
                            if (r.ok) {
                              notifyToast(
                                isFr
                                  ? `${op.reference} vérifié et confirmé.`
                                  : `${op.reference} verified and confirmed.`,
                                'success'
                              );
                            }
                          }}
                          className="inline-flex items-center gap-1 rounded-lg bg-[#0F5146] px-2.5 py-1.5 text-xs font-medium text-white hover:bg-[#0B3E36]"
                        >
                          <Check className="w-3.5 h-3.5" /> {isFr ? 'Confirmer' : 'Confirm'}
                        </button>
                        <button
                          type="button"
                          onClick={async () => {
                            const r = await dispatch('VERIFY_PAYMENT', {
                              operationId: op.id,
                              decision: 'REJECT',
                              reason: isFr
                                ? 'Discordance du justificatif lors du rapprochement'
                                : 'Receipt mismatch during reconciliation',
                            });
                            if (r.ok) {
                              notifyToast(
                                isFr ? `${op.reference} rejeté.` : `${op.reference} rejected.`,
                                'info'
                              );
                            }
                          }}
                          className="inline-flex items-center gap-1 rounded-lg border border-red-300 bg-white px-2.5 py-1.5 text-xs font-medium text-red-800 hover:bg-red-50"
                        >
                          <X className="w-3.5 h-3.5" /> {isFr ? 'Rejeter' : 'Reject'}
                        </button>
                      </div>
                    ) : (
                      <span className="text-[11px] text-stone-500">
                        {op.verifiedByFinanceName
                          ? isFr
                            ? `Par ${op.verifiedByFinanceName}`
                            : `By ${op.verifiedByFinanceName}`
                          : isFr
                          ? 'Clôturé'
                          : 'Closed'}
                      </span>
                    )}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      <div className="rounded-xl border border-[#E5E0D8] bg-[#F9F8F6] p-4 flex items-center gap-2.5 text-xs text-stone-700">
        <ShieldAlert className="w-4 h-4 text-stone-600 shrink-0" />
        <span>
          {isFr ? (
            <>
              Les canaux affichés (Mobile Money / Virement bancaire) sont des{' '}
              <strong>circuits simulés</strong> pour la validation du prototype. Aucune passerelle de paiement réelle n’est connectée.
            </>
          ) : (
            <>
              Payment channels shown (Mobile Money / Bank Transfer) are <strong>simulated workflows</strong> for prototype validation. No live payment gateway is connected.
            </>
          )}
        </span>
      </div>
    </div>
  );
};
