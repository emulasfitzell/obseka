import { DomainType, SystemRole } from '../domain/types';

export type Locale = 'fr' | 'en';

export const STATUS_LABELS: Record<Locale, Record<string, string>> = {
  fr: {
    RECEIVED: 'Reçue',
    QUALIFYING: 'En qualification',
    CONVERTED_TO_FILE: 'Convertie en dossier',
    DRAFT: 'Brouillon',
    SUBMITTED: 'Soumis',
    UNDER_VERIFICATION: 'En vérification',
    IN_PREPARATION: 'En préparation',
    SCHEDULED: 'Planifié',
    IN_PROGRESS: 'En cours',
    CLOSED: 'Clôturé',
    CANCELLED: 'Annulé',
    ACCEPTED: 'Accepté',
    REFUSED: 'Refusé',
    REPLACED: 'Remplacé',
    EXPIRED: 'Expiré',
    TO_BE_PAID: 'À payer',
    DECLARED: 'Déclaré (à vérifier)',
    CONFIRMED: 'Confirmé',
    REJECTED: 'Rejeté',
    SENT: 'Envoyée — En attente',
    COMPLETED_TO_VERIFY: 'Terminée — À vérifier',
    VALIDATED: 'Validée',
    IN_ANOMALY: 'Anomalie / Conflit',
    EXPECTED: 'Attendu',
    TO_BE_VERIFIED: 'À vérifier',
    ALERT_SENT: 'Urgence — En attente',
    TAKEN_IN_CHARGE: 'Prise en charge',
    RESOLVED: 'Résolue',
    ACTIVE: 'Actif',
    UNDER_MODERATION: 'En modération',
    PUBLISHED: 'Publié',
    OPEN: 'Incident ouvert',
    MITIGATED: 'Atténué',
    SUSPENDED: 'Suspendu',
    ARCHIVED: 'Archivé',
    REQUESTED: 'Demandé',
    COMPLETED: 'Terminé',
    PLANNED: 'Planifié',
    QUOTED: 'Chiffré',
    IN_EXECUTION: 'En exécution',
    REQUEST_RECEIVED: 'Demande reçue',
    TO_BE_QUALIFIED: 'À qualifier',
    DOCUMENTS_TO_PREPARE: 'Pièces à préparer',
    COORDINATION_IN_PROGRESS: 'Coordination en cours',
    TRANSPORT_IN_TRANSIT: 'En transit aérien',
    LOCAL_RECEPTION_SCHEDULED: 'Accueil Lomé programmé',
    FOLLOW_UP_CLOSED: 'Suivi clôturé',
  },
  en: {
    RECEIVED: 'Received',
    QUALIFYING: 'Qualifying',
    CONVERTED_TO_FILE: 'Converted to File',
    DRAFT: 'Draft',
    SUBMITTED: 'Submitted',
    UNDER_VERIFICATION: 'Under Verification',
    IN_PREPARATION: 'In Preparation',
    SCHEDULED: 'Scheduled',
    IN_PROGRESS: 'In Progress',
    CLOSED: 'Closed',
    CANCELLED: 'Cancelled',
    ACCEPTED: 'Accepted',
    REFUSED: 'Refused',
    REPLACED: 'Replaced',
    EXPIRED: 'Expired',
    TO_BE_PAID: 'To Be Paid',
    DECLARED: 'Declared (Unverified)',
    CONFIRMED: 'Confirmed',
    REJECTED: 'Rejected',
    SENT: 'Sent — Awaiting Response',
    COMPLETED_TO_VERIFY: 'Completed — To Verify',
    VALIDATED: 'Validated',
    IN_ANOMALY: 'Anomaly / Conflict',
    EXPECTED: 'Expected',
    TO_BE_VERIFIED: 'To Verify',
    ALERT_SENT: 'Emergency — Pending',
    TAKEN_IN_CHARGE: 'Taken in Charge',
    RESOLVED: 'Resolved',
    ACTIVE: 'Active',
    UNDER_MODERATION: 'Under Moderation',
    PUBLISHED: 'Published',
    OPEN: 'Open Incident',
    MITIGATED: 'Mitigated',
    SUSPENDED: 'Suspended',
    ARCHIVED: 'Archived',
    REQUESTED: 'Requested',
    COMPLETED: 'Completed',
    PLANNED: 'Planned',
    QUOTED: 'Quoted',
    IN_EXECUTION: 'In Execution',
    REQUEST_RECEIVED: 'Request Received',
    TO_BE_QUALIFIED: 'To Be Qualified',
    DOCUMENTS_TO_PREPARE: 'Documents To Prepare',
    COORDINATION_IN_PROGRESS: 'Coordination In Progress',
    TRANSPORT_IN_TRANSIT: 'In Transit',
    LOCAL_RECEPTION_SCHEDULED: 'Local Reception Scheduled',
    FOLLOW_UP_CLOSED: 'Follow-up Closed',
  },
};

export function getStatusLabel(locale: Locale, status: string): string {
  return STATUS_LABELS[locale][status] ?? status.replace(/_/g, ' ');
}

export function getDomainLabel(locale: Locale, domain: DomainType): string {
  if (locale === 'fr') {
    if (domain === DomainType.FUNERAL) return 'Obsèques & Rapatriement';
    if (domain === DomainType.FAMILY_FESTIVE) return 'Famille & Célébrations';
    return 'Professionnel & Institutionnel';
  }
  if (domain === DomainType.FUNERAL) return 'Funeral Care';
  if (domain === DomainType.FAMILY_FESTIVE) return 'Family & Celebration';
  return 'Corporate & Institutional';
}

export function getRoleLabel(locale: Locale, role: SystemRole): string {
  if (locale === 'fr') {
    const map: Record<SystemRole, string> = {
      [SystemRole.PUBLIC]: 'Public',
      [SystemRole.CLIENT]: 'Client',
      [SystemRole.AGENT]: 'Agent',
      [SystemRole.PARTNER]: 'Partenaire',
      [SystemRole.LOGISTICS]: 'Logistique',
      [SystemRole.FINANCE]: 'Finances',
      [SystemRole.ADMIN]: 'Direction',
    };
    return map[role];
  }
  return role;
}

export function getChannelLabel(locale: Locale, channel: string): string {
  if (locale === 'fr') {
    const map: Record<string, string> = {
      AGENCY_LOME: 'Agence Lomé (en personne)',
      PHONE: 'Téléphone',
      VIDEO: 'Visioconférence (Diaspora)',
      MOBILE_MONEY_SIM: 'Mobile Money (Simulé)',
      BANK_TRANSFER_SIM: 'Virement bancaire (Simulé)',
      CASH_DESK: 'Caisse agence',
      CARD_SIM: 'Carte bancaire (Simulé)',
      IN_APP: 'Notification interne',
      SMS_SIMULATED: 'SMS (Simulé)',
      EMAIL_SIMULATED: 'E-mail (Simulé)',
      WHATSAPP_SIMULATED: 'WhatsApp (Simulé)',
    };
    return map[channel] ?? channel.replace(/_/g, ' ');
  }
  const map: Record<string, string> = {
    AGENCY_LOME: 'In-Person — Lomé Agency',
    PHONE: 'Phone Briefing',
    VIDEO: 'Video Call (Diaspora)',
    MOBILE_MONEY_SIM: 'Mobile Money (Sim)',
    BANK_TRANSFER_SIM: 'Bank Transfer (Sim)',
    CASH_DESK: 'Agency Cash Desk',
    CARD_SIM: 'Card (Sim)',
    IN_APP: 'In-App',
    SMS_SIMULATED: 'SMS (Simulated)',
    EMAIL_SIMULATED: 'Email (Simulated)',
    WHATSAPP_SIMULATED: 'WhatsApp (Simulated)',
  };
  return map[channel] ?? channel.replace(/_/g, ' ');
}

export function getAccessModeLabel(locale: Locale, mode: string): string {
  if (locale === 'fr') {
    const map: Record<string, string> = {
      VIEW_ONLY: 'Consultation seule',
      CONTRIBUTE_MODERATED: 'Contributions modérées',
      CONTRIBUTE_OPEN: 'Contributions ouvertes',
      RESTRICTED: 'Accès restreint',
    };
    return map[mode] ?? mode.replace(/_/g, ' ');
  }
  return mode.replace(/_/g, ' ');
}

export function getOwnerLabel(locale: Locale, owner: string): string {
  if (locale === 'fr') {
    const map: Record<string, string> = {
      FAMILY: 'Famille',
      CONSULATE_AIRLINE: 'Consulat / Compagnie aérienne',
      AGENCY_LOME: 'Agence Lomé',
    };
    return map[owner] ?? owner.replace(/_/g, ' ');
  }
  return owner.replace(/_/g, ' ');
}

export function getAvailabilityLabel(locale: Locale, avail: string): string {
  if (locale === 'fr') {
    const map: Record<string, string> = {
      AVAILABLE: 'Disponible',
      LIMITED: 'Capacité limitée',
      BUSY: 'Occupé',
      IMPROVING: 'En hausse',
      STABLE: 'Stable',
      WATCH: 'Sous surveillance',
    };
    return map[avail] ?? avail;
  }
  return avail;
}
