import React from 'react';
import {
  AlertTriangle,
  CheckCircle2,
  Clock,
  FileCheck2,
  Lock,
  ShieldAlert,
  XCircle,
} from 'lucide-react';
import { usePlatform } from '../../context/PlatformContext';
import { getStatusLabel } from '../../i18n/translations';

interface StatusBadgeProps {
  status: string;
}

const STYLE_MAP: Record<string, { style: string; icon: 'check' | 'clock' | 'alert' | 'lock' | 'error' | 'doc' }> = {
  RECEIVED: { style: 'bg-stone-100 text-stone-800 border-stone-300', icon: 'clock' },
  QUALIFYING: { style: 'bg-amber-50 text-amber-900 border-amber-300', icon: 'clock' },
  CONVERTED_TO_FILE: { style: 'bg-emerald-50 text-emerald-900 border-emerald-300', icon: 'check' },
  DRAFT: { style: 'bg-stone-100 text-stone-700 border-stone-300', icon: 'doc' },
  SUBMITTED: { style: 'bg-sky-50 text-sky-900 border-sky-300', icon: 'clock' },
  UNDER_VERIFICATION: { style: 'bg-amber-50 text-amber-900 border-amber-300', icon: 'clock' },
  IN_PREPARATION: { style: 'bg-stone-900 text-stone-50 border-stone-900', icon: 'doc' },
  SCHEDULED: { style: 'bg-sky-50 text-sky-900 border-sky-300', icon: 'check' },
  IN_PROGRESS: { style: 'bg-stone-900 text-white border-stone-900', icon: 'clock' },
  CLOSED: { style: 'bg-stone-200 text-stone-700 border-stone-300', icon: 'lock' },
  CANCELLED: { style: 'bg-red-50 text-red-900 border-red-300', icon: 'error' },
  ACCEPTED: { style: 'bg-emerald-50 text-emerald-900 border-emerald-300', icon: 'check' },
  REFUSED: { style: 'bg-red-50 text-red-900 border-red-300', icon: 'error' },
  REPLACED: { style: 'bg-stone-100 text-stone-600 border-stone-300', icon: 'doc' },
  EXPIRED: { style: 'bg-stone-100 text-stone-600 border-stone-300', icon: 'clock' },
  TO_BE_PAID: { style: 'bg-stone-100 text-stone-800 border-stone-300', icon: 'clock' },
  DECLARED: { style: 'bg-amber-50 text-amber-900 border-amber-300', icon: 'alert' },
  CONFIRMED: { style: 'bg-emerald-50 text-emerald-900 border-emerald-300', icon: 'check' },
  REJECTED: { style: 'bg-red-50 text-red-900 border-red-300', icon: 'error' },
  SENT: { style: 'bg-sky-50 text-sky-900 border-sky-300', icon: 'clock' },
  COMPLETED_TO_VERIFY: { style: 'bg-amber-50 text-amber-900 border-amber-300', icon: 'alert' },
  VALIDATED: { style: 'bg-emerald-50 text-emerald-900 border-emerald-300', icon: 'check' },
  IN_ANOMALY: { style: 'bg-red-50 text-red-900 border-red-300', icon: 'alert' },
  EXPECTED: { style: 'bg-amber-50 text-amber-900 border-amber-300', icon: 'clock' },
  TO_BE_VERIFIED: { style: 'bg-sky-50 text-sky-900 border-sky-300', icon: 'doc' },
  ALERT_SENT: { style: 'bg-red-700 text-white border-red-800', icon: 'alert' },
  TAKEN_IN_CHARGE: { style: 'bg-emerald-700 text-white border-emerald-800', icon: 'lock' },
  RESOLVED: { style: 'bg-emerald-50 text-emerald-900 border-emerald-300', icon: 'check' },
  ACTIVE: { style: 'bg-emerald-50 text-emerald-900 border-emerald-300', icon: 'check' },
  UNDER_MODERATION: { style: 'bg-amber-50 text-amber-900 border-amber-300', icon: 'clock' },
  PUBLISHED: { style: 'bg-emerald-50 text-emerald-900 border-emerald-300', icon: 'check' },
  OPEN: { style: 'bg-red-50 text-red-900 border-red-300', icon: 'alert' },
  MITIGATED: { style: 'bg-amber-50 text-amber-900 border-amber-300', icon: 'clock' },
};

export const StatusBadge: React.FC<StatusBadgeProps> = ({ status }) => {
  const { locale } = usePlatform();
  const cfg = STYLE_MAP[status] ?? {
    style: 'bg-stone-100 text-stone-800 border-stone-300',
    icon: 'doc',
  };
  const label = getStatusLabel(locale, status);

  const IconComp =
    cfg.icon === 'check'
      ? CheckCircle2
      : cfg.icon === 'clock'
      ? Clock
      : cfg.icon === 'alert'
      ? AlertTriangle
      : cfg.icon === 'lock'
      ? Lock
      : cfg.icon === 'error'
      ? XCircle
      : FileCheck2;

  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-md border px-2 py-0.5 text-xs font-medium whitespace-nowrap shrink-0 ${cfg.style}`}
    >
      <IconComp className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
      <span>{label}</span>
    </span>
  );
};

export const EmergencyShieldIcon = ShieldAlert;
