import React from 'react';
import { Check, Circle, AlertTriangle, FileText, Truck, Star } from 'lucide-react';
import { usePlatform } from '../../context/PlatformContext';
import { computeFileProgress } from '../../domain/engine';
import { DomainType, EventFile, PlatformState } from '../../domain/types';
import { getDomainLabel } from '../../i18n/translations';
import { StatusBadge } from './StatusBadge';

interface FileProgressSummaryCardProps {
  file: EventFile;
  state: PlatformState;
  onOpen?: () => void;
  actionLabel?: string;
}

export const FileProgressSummaryCard: React.FC<FileProgressSummaryCardProps> = ({
  file,
  state,
  onOpen,
  actionLabel,
}) => {
  const { locale } = usePlatform();
  const fr = locale === 'fr';
  const summary = computeFileProgress(state, file, locale);
  const domainLabel = getDomainLabel(locale, file.domain);
  const buttonLabel = actionLabel ?? (fr ? 'Ouvrir le dossier' : 'Open Event File');

  const domainTheme =
    file.domain === DomainType.FUNERAL
      ? {
          cardBorder: 'border-[#CFE0DA] border-t-4 border-t-[#0F5146]',
          domainText: 'text-[#0F5146]',
          barColor: 'bg-gradient-to-r from-[#0F5146] to-[#1E7A69]',
          currentStep: 'border-[#0F5146] bg-[#0F5146] text-white',
          button: 'bg-[#0F5146] hover:bg-[#0B3E36]',
        }
      : file.domain === DomainType.FAMILY_FESTIVE
      ? {
          cardBorder: 'border-[#F2D7AE] border-t-4 border-t-[#D97706]',
          domainText: 'text-[#B45309]',
          barColor: 'bg-gradient-to-r from-[#D97706] to-[#EA580C]',
          currentStep: 'border-[#C2410C] bg-[#C2410C] text-white',
          button: 'bg-[#B45309] hover:bg-[#92400E]',
        }
      : {
          cardBorder: 'border-[#CBD8EC] border-t-4 border-t-[#1E40AF]',
          domainText: 'text-[#1E40AF]',
          barColor: 'bg-gradient-to-r from-[#1E40AF] to-[#0284C7]',
          currentStep: 'border-[#1E40AF] bg-[#1E40AF] text-white',
          button: 'bg-[#1E40AF] hover:bg-[#1E3A8A]',
        };

  return (
    <article className={`rounded-xl border bg-white p-5 sm:p-6 space-y-5 ${domainTheme.cardBorder}`}>
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="space-y-1 min-w-0">
          <div className="flex flex-wrap items-center gap-2 text-xs text-stone-500">
            <span className="font-mono font-semibold text-stone-700 tabular-nums">{file.reference}</span>
            <span aria-hidden="true">·</span>
            <span className={`font-semibold ${domainTheme.domainText}`}>{domainLabel}</span>
            <span aria-hidden="true">·</span>
            <span>{file.eventDate}</span>
            <span aria-hidden="true">·</span>
            <span className="truncate">{file.location}</span>
          </div>
          <h3 className="font-display text-2xl font-semibold text-[#162421] leading-tight text-balance">
            {file.title}
          </h3>
          <p className="text-xs text-stone-600">
            {fr ? 'Client' : 'Client'} : {file.clientName} · {fr ? 'Coordinateur' : 'Coordinator'} : {file.assignedAgentName}
          </p>
        </div>
        <StatusBadge status={file.status} />
      </div>

      {/* Progress Meter */}
      <div className="space-y-2">
        <div className="flex items-center justify-between text-xs">
          <span className="font-medium text-stone-700">
            {fr ? 'Avancement de la coordination' : 'Coordination Progress'}
          </span>
          <span className={`font-mono font-semibold tabular-nums ${domainTheme.domainText}`}>{summary.percent}%</span>
        </div>
        <div
          className="h-2.5 w-full rounded-full bg-[#EFECE6] overflow-hidden"
          role="progressbar"
          aria-valuenow={summary.percent}
          aria-valuemin={0}
          aria-valuemax={100}
        >
          <div
            className={`h-full rounded-full transition-all duration-300 ${domainTheme.barColor}`}
            style={{ width: `${summary.percent}%` }}
          />
        </div>
      </div>

      {/* 7-Stage Lifecycle Rail */}
      <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-7 gap-2 pt-1">
        {summary.steps.map((step) => (
          <div
            key={step.key}
            className={`flex items-center gap-1.5 rounded-lg border px-2.5 py-2 text-xs ${
              step.state === 'DONE'
                ? 'border-emerald-200 bg-emerald-50/80 text-emerald-900'
                : step.state === 'CURRENT'
                ? domainTheme.currentStep
                : 'border-[#E5E0D8] bg-[#FAF9F7] text-stone-500'
            }`}
          >
            {step.state === 'DONE' ? (
              <Check className="w-3.5 h-3.5 shrink-0 text-emerald-700" aria-hidden="true" />
            ) : (
              <Circle
                className={`w-3 h-3 shrink-0 ${step.state === 'CURRENT' ? 'fill-white text-white' : 'text-stone-400'}`}
                aria-hidden="true"
              />
            )}
            <span className="font-medium truncate">{step.label}</span>
          </div>
        ))}
      </div>

      {/* Operational Counters */}
      <div className="flex flex-wrap items-center justify-between gap-4 pt-3 border-t border-[#E5E0D8]">
        <div className="flex flex-wrap items-center gap-x-5 gap-y-2 text-xs text-stone-600 tabular-nums">
          <span className="inline-flex items-center gap-1.5">
            <AlertTriangle className={`w-3.5 h-3.5 ${summary.alertsCount > 0 ? 'text-amber-600' : 'text-stone-400'}`} aria-hidden="true" />
            <span>{fr ? 'Alertes' : 'Alerts'} : <strong className="text-stone-900">{summary.alertsCount}</strong></span>
          </span>
          <span className="inline-flex items-center gap-1.5">
            <FileText className="w-3.5 h-3.5 text-stone-500" aria-hidden="true" />
            <span>{fr ? 'Pièces manquantes' : 'Missing docs'} : <strong className="text-stone-900">{summary.missingDocsCount}</strong></span>
          </span>
          <span className="inline-flex items-center gap-1.5">
            <Truck className="w-3.5 h-3.5 text-stone-500" aria-hidden="true" />
            <span>{fr ? 'Missions en cours' : 'Pending missions'} : <strong className="text-stone-900">{summary.pendingMissionsCount}</strong></span>
          </span>
          <span className="inline-flex items-center gap-1.5">
            <Star className="w-3.5 h-3.5 text-amber-500" aria-hidden="true" />
            <span>{fr ? 'À évaluer' : 'To evaluate'} : <strong className="text-stone-900">{summary.eligibleEvaluationsCount}</strong></span>
          </span>
        </div>

        {onOpen && (
          <button
            type="button"
            onClick={onOpen}
            className={`inline-flex items-center justify-center rounded-lg px-4 py-2 text-xs font-medium text-white transition-colors whitespace-nowrap shrink-0 min-h-[40px] ${domainTheme.button}`}
          >
            {buttonLabel}
          </button>
        )}
      </div>
    </article>
  );
};
