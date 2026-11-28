import {
  ActorIdentity,
  ContributionStatus,
  DocumentStatus,
  DomainType,
  EmergencyStatus,
  EvaluationCriterionScore,
  EventFile,
  EventFileStatus,
  FileDocument,
  FileService,
  FinancialCircuit,
  FinancialOperation,
  GuestBookAccessMode,
  GuestBookContribution,
  GuestBookStatus,
  Mission,
  MissionStatus,
  PaymentStatus,
  PlatformState,
  Quote,
  QuoteLine,
  QuoteStatus,
  RepatriationStatus,
  RequestStatus,
  SystemRole,
} from './types';

export type EngineLocale = 'fr' | 'en';

export interface EngineResult<T = undefined> {
  ok: boolean;
  error?: string;
  data?: T;
  state: PlatformState;
}

function msg(locale: EngineLocale, fr: string, en: string): string {
  return locale === 'fr' ? fr : en;
}

function nowIso(): string {
  return new Date().toISOString();
}

function shortId(prefix: string): string {
  return `${prefix}-${Math.random().toString(36).slice(2, 7).toUpperCase()}`;
}

export function formatXOF(amount: number): string {
  return `${Math.round(amount).toLocaleString('fr-FR')} FCFA`;
}

export function calculateQuoteTotals(
  rawLines: Array<{
    id?: string;
    serviceId: string;
    label: string;
    description: string;
    quantity: number;
    unitPriceXOF: number;
    discountPercent?: number;
    included?: boolean;
  }>,
  globalDiscountPercent = 0,
  taxRatePercent = 0
): {
  lines: QuoteLine[];
  subtotalXOF: number;
  discountAmountXOF: number;
  taxAmountXOF: number;
  totalXOF: number;
} {
  const safeGlobalDiscount = Math.max(0, Math.min(100, globalDiscountPercent));
  const safeTaxRate = Math.max(0, Math.min(50, taxRatePercent));

  const lines: QuoteLine[] = rawLines.map((item, idx) => {
    const qty = Math.max(1, Math.round(item.quantity));
    const unit = Math.max(0, Math.round(item.unitPriceXOF));
    const disc = Math.max(0, Math.min(100, item.discountPercent ?? 0));
    const lineTotalXOF = Math.round(qty * unit * (1 - disc / 100));
    return {
      id: item.id ?? `ql-${idx + 1}`,
      serviceId: item.serviceId,
      label: item.label,
      description: item.description,
      quantity: qty,
      unitPriceXOF: unit,
      discountPercent: disc,
      lineTotalXOF,
      included: item.included ?? true,
    };
  });

  const subtotalXOF = lines.reduce((sum, l) => (l.included ? sum + l.lineTotalXOF : sum), 0);
  const discountAmountXOF = Math.round((subtotalXOF * safeGlobalDiscount) / 100);
  const taxableBase = Math.max(0, subtotalXOF - discountAmountXOF);
  const taxAmountXOF = Math.round((taxableBase * safeTaxRate) / 100);
  const totalXOF = taxableBase + taxAmountXOF;

  return {
    lines,
    subtotalXOF,
    discountAmountXOF,
    taxAmountXOF,
    totalXOF,
  };
}

export interface FileProgressSummary {
  percent: number;
  steps: Array<{
    key: string;
    label: string;
    state: 'DONE' | 'CURRENT' | 'PENDING';
  }>;
  missingDocsCount: number;
  pendingMissionsCount: number;
  anomalyCount: number;
  eligibleEvaluationsCount: number;
  alertsCount: number;
}

export function computeFileProgress(
  state: PlatformState,
  file: EventFile,
  locale: EngineLocale = 'fr'
): FileProgressSummary {
  const services = state.services.filter((s) => s.fileId === file.id);
  const quotes = state.quotes.filter((q) => q.fileId === file.id);
  const missions = state.missions.filter((m) => m.fileId === file.id);
  const docs = state.documents.filter((d) => d.fileId === file.id);
  const evals = state.evaluations.filter((e) => e.fileId === file.id);

  const hasNeeds = Boolean(file.needs.summary && file.needs.summary.trim().length > 10);
  const hasQuote = quotes.length > 0;
  const hasAcceptedQuote = quotes.some((q) => q.status === QuoteStatus.ACCEPTED);
  const hasMissions = missions.length > 0;
  const allMissionsAcceptedOrFurther =
    hasMissions &&
    missions.every((m) =>
      [
        MissionStatus.ACCEPTED,
        MissionStatus.SCHEDULED,
        MissionStatus.IN_PROGRESS,
        MissionStatus.COMPLETED_TO_VERIFY,
        MissionStatus.VALIDATED,
        MissionStatus.CLOSED,
      ].includes(m.status)
    );
  const anyValidated = missions.some((m) =>
    [MissionStatus.VALIDATED, MissionStatus.CLOSED].includes(m.status)
  );
  const isClosed = file.status === EventFileStatus.CLOSED;

  const stepStates: Array<'DONE' | 'CURRENT' | 'PENDING'> = [
    hasNeeds ? 'DONE' : 'CURRENT',
    hasQuote ? 'DONE' : hasNeeds ? 'CURRENT' : 'PENDING',
    hasAcceptedQuote ? 'DONE' : hasQuote ? 'CURRENT' : 'PENDING',
    allMissionsAcceptedOrFurther ? 'DONE' : hasAcceptedQuote ? 'CURRENT' : 'PENDING',
    anyValidated ? 'DONE' : hasMissions ? 'CURRENT' : 'PENDING',
    isClosed ? 'DONE' : anyValidated ? 'CURRENT' : 'PENDING',
    isClosed ? 'DONE' : 'PENDING',
  ];

  const keys = ['needs', 'quote', 'validation', 'partners', 'logistics', 'd-day', 'closure'];
  const labels =
    locale === 'fr'
      ? ['Besoins', 'Devis', 'Validation', 'Partenaires', 'Logistique', 'Jour J', 'Clôture']
      : ['Needs', 'Quote', 'Validation', 'Partners', 'Logistics', 'D-Day', 'Closure'];
  const doneCount = stepStates.filter((s) => s === 'DONE').length;
  const currentBonus = stepStates.some((s) => s === 'CURRENT') ? 0.5 : 0;
  const percent = Math.min(100, Math.round(((doneCount + currentBonus) / labels.length) * 100));

  const missingDocsCount = docs.filter((d) => d.status === DocumentStatus.EXPECTED || d.status === DocumentStatus.REJECTED).length;
  const pendingMissionsCount = missions.filter((m) =>
    [MissionStatus.DRAFT, MissionStatus.SENT, MissionStatus.IN_ANOMALY].includes(m.status)
  ).length;
  const anomalyCount = missions.filter((m) => m.status === MissionStatus.IN_ANOMALY || m.hasScheduleConflict).length;

  const evaluatedMissionIds = new Set(evals.map((e) => e.missionId));
  const eligibleEvaluationsCount = missions.filter(
    (m) =>
      (m.status === MissionStatus.VALIDATED || m.status === MissionStatus.CLOSED) &&
      !evaluatedMissionIds.has(m.id)
  ).length;

  const alertsCount = missingDocsCount + anomalyCount + (quotes.some((q) => q.status === QuoteStatus.SUBMITTED) ? 1 : 0);

  return {
    percent: isClosed ? 100 : percent,
    steps: labels.map((label, idx) => ({
      key: keys[idx],
      label,
      state: stepStates[idx],
    })),
    missingDocsCount,
    pendingMissionsCount,
    anomalyCount,
    eligibleEvaluationsCount,
    alertsCount,
  };
}

export function createInitialRequest(
  state: PlatformState,
  input: {
    firstName: string;
    lastName: string;
    phone: string;
    email?: string;
    domain: DomainType;
    eventType: string;
    desiredServiceId?: string;
    preferredDate?: string;
    location: string;
    urgency: 'STANDARD' | 'HIGH' | 'IMMEDIATE';
    description: string;
    contextualAnswers: Record<string, string>;
  },
  locale: EngineLocale = 'en'
): EngineResult<{ requestId: string; reference: string }> {
  if (!input.firstName.trim() || !input.lastName.trim() || !input.phone.trim() || !input.location.trim()) {
    return {
      ok: false,
      error: msg(
        locale,
        'Veuillez renseigner votre nom complet, votre téléphone et le lieu de l’événement.',
        'Please provide your full name, phone number, and event location.'
      ),
      state,
    };
  }
  const reference = `REQ-2026-${String(state.requests.length + 43).padStart(3, '0')}`;
  const id = shortId('req');
  const createdAt = nowIso();
  const domainTextFr =
    input.domain === DomainType.FUNERAL ? 'Obsèques' : input.domain === DomainType.FAMILY_FESTIVE ? 'Famille' : 'Professionnelle';
  const domainTextEn =
    input.domain === DomainType.FUNERAL ? 'Funeral' : input.domain === DomainType.FAMILY_FESTIVE ? 'Family' : 'Corporate';

  const nextState: PlatformState = {
    ...state,
    requests: [
      {
        id,
        reference,
        createdAt,
        status: RequestStatus.RECEIVED,
        firstName: input.firstName.trim(),
        lastName: input.lastName.trim(),
        phone: input.phone.trim(),
        email: input.email?.trim() || undefined,
        domain: input.domain,
        eventType: input.eventType,
        desiredServiceId: input.desiredServiceId,
        preferredDate: input.preferredDate,
        location: input.location.trim(),
        urgency: input.urgency,
        description: input.description.trim(),
        contextualAnswers: input.contextualAnswers,
      },
      ...state.requests,
    ],
    notifications: [
      {
        id: shortId('not'),
        title: msg(locale, `Nouvelle demande ${domainTextFr}`, `New ${domainTextEn} Request`),
        message: msg(
          locale,
          `${reference} soumise par ${input.firstName.trim()} ${input.lastName.trim()} (${input.location.trim()}). Qualification requise.`,
          `${reference} submitted by ${input.firstName.trim()} ${input.lastName.trim()} (${input.location.trim()}). Qualification required.`
        ),
        channel: 'IN_APP',
        targetRole: SystemRole.AGENT,
        createdAt,
        read: false,
        isSimulation: true,
      },
      ...state.notifications,
    ],
    auditLogs: [
      {
        id: shortId('aud'),
        timestamp: createdAt,
        actorName: `${input.firstName.trim()} ${input.lastName.trim()}`,
        actorRole: SystemRole.PUBLIC,
        action: 'INITIAL_REQUEST_RECEIVED',
        entityType: 'InitialRequest',
        entityId: id,
        summary: msg(
          locale,
          `Demande ${reference} enregistrée (statut : REÇUE ; sans valeur contractuelle ni devis).`,
          `Request ${reference} recorded (status: RECEIVED; not a contract or quote).`
        ),
      },
      ...state.auditLogs,
    ],
  };

  return { ok: true, data: { requestId: id, reference }, state: nextState };
}

export function triggerEmergencyAlert(
  state: PlatformState,
  input: {
    callerName: string;
    phone: string;
    location: string;
    situation: string;
    description: string;
  },
  locale: EngineLocale = 'en'
): EngineResult<{ emergencyId: string; reference: string }> {
  if (!input.phone.trim() || !input.location.trim() || !input.situation.trim()) {
    return {
      ok: false,
      error: msg(
        locale,
        'Le numéro de téléphone, le lieu et la situation sont requis pour déclencher l’alerte.',
        'Phone number, location, and situation are required for urgent dispatch.'
      ),
      state,
    };
  }
  const reference = `EMG-2026-${String(state.emergencies.length + 10).padStart(3, '0')}`;
  const id = shortId('emg');
  const createdAt = nowIso();

  const nextState: PlatformState = {
    ...state,
    emergencies: [
      {
        id,
        reference,
        createdAt,
        callerName: input.callerName.trim() || msg(locale, 'Appelant urgent', 'Urgent Caller'),
        phone: input.phone.trim(),
        location: input.location.trim(),
        situation: input.situation.trim(),
        description: input.description.trim(),
        status: EmergencyStatus.ALERT_SENT,
        escalationStopped: false,
        escalationDelayMinutes: state.settings.emergencyEscalationDelayMinutes,
        notes: [
          msg(
            locale,
            `Alerte transmise au poste de permanence à ${createdAt}.`,
            `Alert dispatched to on-call desk at ${createdAt}.`
          ),
        ],
      },
      ...state.emergencies,
    ],
    notifications: [
      {
        id: shortId('not'),
        title: msg(locale, `ALERTE URGENTE · ${reference}`, `URGENT DISPATCH · ${reference}`),
        message: msg(
          locale,
          `${input.situation.trim()} à ${input.location.trim()} (${input.phone.trim()}). En attente de prise en charge atomique.`,
          `${input.situation.trim()} at ${input.location.trim()} (${input.phone.trim()}). Awaiting atomic agent takeover.`
        ),
        channel: 'SMS_SIMULATED',
        targetRole: SystemRole.AGENT,
        createdAt,
        read: false,
        isSimulation: true,
      },
      ...state.notifications,
    ],
    auditLogs: [
      {
        id: shortId('aud'),
        timestamp: createdAt,
        actorName: input.callerName.trim() || msg(locale, 'Visiteur public', 'Public Visitor'),
        actorRole: SystemRole.PUBLIC,
        action: 'EMERGENCY_ALERT_SENT',
        entityType: 'EmergencyAlert',
        entityId: id,
        summary: msg(
          locale,
          `Urgence ${reference} signalée à ${input.location.trim()}.`,
          `Emergency ${reference} raised at ${input.location.trim()}.`
        ),
      },
      ...state.auditLogs,
    ],
  };

  return { ok: true, data: { emergencyId: id, reference }, state: nextState };
}

export function takeChargeEmergency(
  state: PlatformState,
  emergencyId: string,
  agent: ActorIdentity,
  locale: EngineLocale = 'en'
): EngineResult {
  if (agent.role !== SystemRole.AGENT && agent.role !== SystemRole.ADMIN) {
    return {
      ok: false,
      error: msg(
        locale,
        'Seul un agent habilité de l’agence peut prendre en charge une urgence.',
        'Only an authorized agency agent can take charge of an emergency.'
      ),
      state,
    };
  }
  const target = state.emergencies.find((e) => e.id === emergencyId);
  if (!target) {
    return {
      ok: false,
      error: msg(locale, 'Dossier d’urgence introuvable.', 'Emergency record not found.'),
      state,
    };
  }
  // Atomic concurrency check
  if (
    target.takenByAgentId ||
    target.status === EmergencyStatus.TAKEN_IN_CHARGE ||
    target.status === EmergencyStatus.BEING_HANDLED ||
    target.status === EmergencyStatus.RESOLVED ||
    target.status === EmergencyStatus.CLOSED
  ) {
    return {
      ok: false,
      error: msg(
        locale,
        'Cette demande vient d’être prise en charge par un autre agent.',
        'This request has just been taken in charge by another agent.'
      ),
      state,
    };
  }

  const ts = nowIso();
  const nextEmergencies = state.emergencies.map((e) =>
    e.id === emergencyId
      ? {
          ...e,
          status: EmergencyStatus.TAKEN_IN_CHARGE,
          takenByAgentId: agent.id,
          takenByAgentName: agent.name,
          takenAt: ts,
          escalationStopped: true,
          notes: [
            ...e.notes,
            msg(
              locale,
              `Prise en charge atomique par ${agent.name} à ${ts}. Escalades arrêtées.`,
              `Atomic takeover by ${agent.name} at ${ts}. Escalations halted.`
            ),
          ],
        }
      : e
  );

  return {
    ok: true,
    state: {
      ...state,
      emergencies: nextEmergencies,
      notifications: [
        {
          id: shortId('not'),
          title: msg(locale, `${target.reference} prise en charge`, `${target.reference} Taken in Charge`),
          message: msg(
            locale,
            `Prise en charge par ${agent.name}. Délais d’escalade arrêtés.`,
            `Taken in charge by ${agent.name}. Escalation timers stopped.`
          ),
          channel: 'IN_APP',
          targetRole: SystemRole.AGENT,
          createdAt: ts,
          read: false,
          isSimulation: true,
        },
        ...state.notifications,
      ],
      auditLogs: [
        {
          id: shortId('aud'),
          timestamp: ts,
          actorName: agent.name,
          actorRole: agent.role,
          action: 'EMERGENCY_ATOMIC_TAKEOVER',
          entityType: 'EmergencyAlert',
          entityId: emergencyId,
          summary: msg(
            locale,
            `${target.reference} verrouillée atomiquement sur ${agent.name} ; escalades arrêtées.`,
            `${target.reference} locked atomically to ${agent.name}; escalations stopped.`
          ),
        },
        ...state.auditLogs,
      ],
    },
  };
}

export function resolveEmergency(
  state: PlatformState,
  emergencyId: string,
  agent: ActorIdentity,
  note?: string,
  locale: EngineLocale = 'en'
): EngineResult {
  const target = state.emergencies.find((e) => e.id === emergencyId);
  if (!target) return { ok: false, error: msg(locale, 'Urgence introuvable.', 'Emergency not found.'), state };
  if (target.takenByAgentId && target.takenByAgentId !== agent.id && agent.role !== SystemRole.ADMIN) {
    return {
      ok: false,
      error: msg(
        locale,
        `Seul ${target.takenByAgentName} ou la Direction peut clôturer cette prise en charge.`,
        `Only ${target.takenByAgentName} or Admin can resolve this takeover.`
      ),
      state,
    };
  }
  const ts = nowIso();
  return {
    ok: true,
    state: {
      ...state,
      emergencies: state.emergencies.map((e) =>
        e.id === emergencyId
          ? {
              ...e,
              status: EmergencyStatus.RESOLVED,
              notes: note
                ? [...e.notes, `${msg(locale, 'Résolue', 'Resolved')}: ${note}`]
                : [...e.notes, msg(locale, 'Marquée résolue par l’agent.', 'Marked resolved by agent.')],
            }
          : e
      ),
      auditLogs: [
        {
          id: shortId('aud'),
          timestamp: ts,
          actorName: agent.name,
          actorRole: agent.role,
          action: 'EMERGENCY_RESOLVED',
          entityType: 'EmergencyAlert',
          entityId: emergencyId,
          summary: msg(locale, `${target.reference} marquée RÉSOLUE.`, `${target.reference} marked RESOLVED.`),
        },
        ...state.auditLogs,
      ],
    },
  };
}

export function qualifyRequestToFile(
  state: PlatformState,
  requestId: string,
  agent: ActorIdentity,
  locale: EngineLocale = 'en'
): EngineResult<{ fileId: string; reference: string }> {
  if (agent.role !== SystemRole.AGENT && agent.role !== SystemRole.ADMIN) {
    return {
      ok: false,
      error: msg(locale, 'Seuls les agents peuvent qualifier une demande en dossier.', 'Only agents can qualify requests into event files.'),
      state,
    };
  }
  const req = state.requests.find((r) => r.id === requestId);
  if (!req) return { ok: false, error: msg(locale, 'Demande introuvable.', 'Request not found.'), state };
  if (req.status === RequestStatus.CONVERTED_TO_FILE && req.convertedFileId) {
    return {
      ok: false,
      error: msg(locale, 'Cette demande a déjà été convertie en dossier.', 'This request has already been converted into an event file.'),
      state,
    };
  }

  const ts = nowIso();
  const fileId = shortId('file');
  const fileRef = `#REF-2026-${String(state.files.length + 135).padStart(5, '0')}`;
  const clientId = `client-${req.lastName.toLowerCase().replace(/[^a-z0-9]/g, '') || 'demo'}`;
  const gbId = shortId('gb');
  const accessCode = `${req.lastName.slice(0, 3).toUpperCase()}-2026`;

  const deceasedName = req.contextualAnswers['Nom du défunt'] || req.contextualAnswers['Deceased Name'];
  const repatAns = (req.contextualAnswers['Rapatriement requis'] || req.contextualAnswers['Repatriation Needed'] || '').toLowerCase();

  const newFile: EventFile = {
    id: fileId,
    reference: fileRef,
    title: `${req.eventType} — ${req.firstName} ${req.lastName}`,
    domain: req.domain,
    eventType: req.eventType,
    clientId,
    clientName: `${req.firstName} ${req.lastName}`,
    location: req.location,
    eventDate: req.preferredDate || '2026-12-22',
    status: EventFileStatus.UNDER_VERIFICATION,
    assignedAgentId: agent.id,
    assignedAgentName: agent.name,
    guestBookId: gbId,
    createdAt: ts,
    updatedAt: ts,
    isDemoData: true,
    needs: {
      summary: req.description || `${req.eventType} (${req.location})`,
      deceasedFullName: deceasedName,
      requiresRepatriation: repatAns.includes('oui') || repatAns.includes('yes'),
      customFields: req.contextualAnswers,
    },
  };

  const addedServices: FileService[] = [];
  if (req.desiredServiceId) {
    const cat = state.catalogue.find((c) => c.id === req.desiredServiceId);
    if (cat) {
      addedServices.push({
        id: shortId('srv'),
        fileId,
        catalogueItemId: cat.id,
        title: cat.title,
        category: cat.category,
        quantity: 1,
        unitLabel: cat.unitLabel,
        clientUnitPriceXOF: cat.indicativePriceXOF,
        includedDetails: cat.inclusions,
        excludedDetails: [msg(locale, 'Sous réserve de validation technique sur site', 'Subject to final site conditions')],
        status: 'PLANNED',
        internalEstimatedCostXOF: cat.internalBasePartnerCostXOF,
      });
    }
  }

  const nextState: PlatformState = {
    ...state,
    requests: state.requests.map((r) =>
      r.id === requestId ? { ...r, status: RequestStatus.CONVERTED_TO_FILE, convertedFileId: fileId } : r
    ),
    files: [newFile, ...state.files],
    services: [...addedServices, ...state.services],
    guestBooks: [
      {
        id: gbId,
        fileId,
        accessCode,
        shareUrl: `?guestbook=${accessCode}`,
        title:
          req.domain === DomainType.FUNERAL
            ? msg(locale, `Hommages & Condoléances — ${req.firstName} ${req.lastName}`, `Tribute & Condolences — ${req.firstName} ${req.lastName}`)
            : msg(locale, `Livre d’or — ${req.eventType}`, `Guest Book — ${req.eventType}`),
        subtitle: msg(
          locale,
          'Déposez un message de soutien ou de félicitations. Aucun compte requis.',
          'Leave a message of support or celebration. No account required.'
        ),
        status: GuestBookStatus.DRAFT,
        accessMode: GuestBookAccessMode.CONTRIBUTE_MODERATED,
        expiresAt: '2027-03-01',
        allowPhotos: true,
      },
      ...state.guestBooks,
    ],
    auditLogs: [
      {
        id: shortId('aud'),
        timestamp: ts,
        actorName: agent.name,
        actorRole: agent.role,
        action: 'REQUEST_QUALIFIED_TO_FILE',
        entityType: 'EventFile',
        entityId: fileId,
        summary: msg(locale, `Demande ${req.reference} qualifiée en dossier ${fileRef}.`, `Qualified ${req.reference} into EventFile ${fileRef}.`),
      },
      ...state.auditLogs,
    ],
  };

  return { ok: true, data: { fileId, reference: fileRef }, state: nextState };
}

export function addCatalogueServiceToFile(
  state: PlatformState,
  fileId: string,
  catalogueItemId: string,
  quantity: number,
  actor: ActorIdentity,
  locale: EngineLocale = 'en'
): EngineResult {
  if (![SystemRole.AGENT, SystemRole.ADMIN].includes(actor.role)) {
    return { ok: false, error: msg(locale, 'Seule l’agence peut ajouter des prestations structurées au dossier.', 'Only agency staff can add structured services to a file.'), state };
  }
  const cat = state.catalogue.find((c) => c.id === catalogueItemId);
  const file = state.files.find((f) => f.id === fileId);
  if (!cat || !file) return { ok: false, error: msg(locale, 'Dossier ou prestation introuvable.', 'File or catalogue service not found.'), state };

  const newService: FileService = {
    id: shortId('srv'),
    fileId,
    catalogueItemId: cat.id,
    title: cat.title,
    category: cat.category,
    quantity: Math.max(1, Math.round(quantity)),
    unitLabel: cat.unitLabel,
    clientUnitPriceXOF: cat.indicativePriceXOF,
    includedDetails: cat.inclusions,
    excludedDetails: [cat.conditions],
    status: 'PLANNED',
    internalEstimatedCostXOF: cat.internalBasePartnerCostXOF,
  };

  const ts = nowIso();
  return {
    ok: true,
    state: {
      ...state,
      services: [...state.services, newService],
      auditLogs: [
        {
          id: shortId('aud'),
          timestamp: ts,
          actorName: actor.name,
          actorRole: actor.role,
          action: 'SERVICE_ADDED_TO_FILE',
          entityType: 'FileService',
          entityId: newService.id,
          summary: msg(
            locale,
            `Ajout de « ${cat.title} » (×${newService.quantity}) au dossier ${file.reference}.`,
            `Added "${cat.title}" (×${newService.quantity}) to ${file.reference}.`
          ),
        },
        ...state.auditLogs,
      ],
    },
  };
}

export function createAndSubmitQuote(
  state: PlatformState,
  fileId: string,
  actor: ActorIdentity,
  options: {
    globalDiscountPercent?: number;
    taxRatePercent?: number;
    conditions?: string;
    submitImmediately?: boolean;
  },
  locale: EngineLocale = 'en'
): EngineResult<{ quoteId: string; reference: string }> {
  if (![SystemRole.AGENT, SystemRole.ADMIN].includes(actor.role)) {
    return { ok: false, error: msg(locale, 'Seuls les agents ou la direction peuvent établir un devis.', 'Only agents or admins can prepare quotes.'), state };
  }
  const file = state.files.find((f) => f.id === fileId);
  if (!file) return { ok: false, error: msg(locale, 'Dossier introuvable.', 'File not found.'), state };

  const fileServices = state.services.filter((s) => s.fileId === fileId);
  if (fileServices.length === 0) {
    return {
      ok: false,
      error: msg(locale, 'Ajoutez au moins une prestation au dossier avant de générer un devis.', 'Add at least one service to the file before generating a quote.'),
      state,
    };
  }

  const existingQuotes = state.quotes.filter((q) => q.fileId === fileId);
  const nextVersion = existingQuotes.length + 1;
  const quoteId = shortId('qt');
  const reference = `DEV-2026-${file.reference.replace(/[^0-9]/g, '').slice(-3)}-V${nextVersion}`;
  const ts = nowIso();

  const calc = calculateQuoteTotals(
    fileServices.map((s) => ({
      serviceId: s.id,
      label: s.title,
      description: `${s.quantity} ${s.unitLabel} — ${s.includedDetails.slice(0, 2).join(', ')}`,
      quantity: s.quantity,
      unitPriceXOF: s.clientUnitPriceXOF,
      discountPercent: 0,
      included: true,
    })),
    options.globalDiscountPercent ?? 0,
    options.taxRatePercent ?? (file.domain === DomainType.FUNERAL ? 0 : 18)
  );

  const status = options.submitImmediately ? QuoteStatus.SUBMITTED : QuoteStatus.DRAFT;

  const newQuote: Quote = {
    id: quoteId,
    fileId,
    reference,
    version: nextVersion,
    status,
    isFrozen: false,
    createdAt: ts,
    validUntil: '2026-12-20',
    conditions:
      options.conditions ||
      msg(
        locale,
        'Acompte de 50 % à l’acceptation ; solde dû avant le Jour J. Les montants indicatifs deviennent fermes après validation explicite du client.',
        '50% deposit upon acceptance; balance due before D-Day. Indicative values become binding only upon explicit client acceptance.'
      ),
    exclusions: [
      msg(locale, 'Taxes municipales ou paroissiales sauf mention explicite', 'Municipal/parish fees unless explicitly listed'),
      msg(locale, 'Fret aérien externe', 'External air freight'),
    ],
    lines: calc.lines,
    globalDiscountPercent: options.globalDiscountPercent ?? 0,
    taxRatePercent: options.taxRatePercent ?? (file.domain === DomainType.FUNERAL ? 0 : 18),
    subtotalXOF: calc.subtotalXOF,
    discountAmountXOF: calc.discountAmountXOF,
    taxAmountXOF: calc.taxAmountXOF,
    totalXOF: calc.totalXOF,
  };

  // Supersede prior non-accepted draft/submitted quotes
  const updatedQuotes = state.quotes.map((q) =>
    q.fileId === fileId && (q.status === QuoteStatus.DRAFT || q.status === QuoteStatus.SUBMITTED)
      ? { ...q, status: QuoteStatus.REPLACED }
      : q
  );

  return {
    ok: true,
    data: { quoteId, reference },
    state: {
      ...state,
      quotes: [newQuote, ...updatedQuotes],
      services: state.services.map((s) => (s.fileId === fileId && s.status === 'PLANNED' ? { ...s, status: 'QUOTED' } : s)),
      notifications: options.submitImmediately
        ? [
            {
              id: shortId('not'),
              title: msg(locale, `Devis ${reference} disponible`, `Proposal ${reference} Ready`),
              message: msg(
                locale,
                `Une nouvelle proposition (${formatXOF(calc.totalXOF)}) est prête pour validation sur ${file.reference}.`,
                `A new quote (${formatXOF(calc.totalXOF)}) is available for review on ${file.reference}.`
              ),
              channel: 'EMAIL_SIMULATED',
              targetRole: SystemRole.CLIENT,
              targetActorId: file.clientId,
              relatedFileId: fileId,
              createdAt: ts,
              read: false,
              isSimulation: true,
            },
            ...state.notifications,
          ]
        : state.notifications,
      auditLogs: [
        {
          id: shortId('aud'),
          timestamp: ts,
          actorName: actor.name,
          actorRole: actor.role,
          action: options.submitImmediately ? 'QUOTE_SUBMITTED' : 'QUOTE_DRAFT_CREATED',
          entityType: 'Quote',
          entityId: quoteId,
          summary: msg(locale, `Devis ${reference} (${formatXOF(calc.totalXOF)}) établi pour ${file.reference}.`, `Created ${reference} (${formatXOF(calc.totalXOF)}) for ${file.reference}.`),
        },
        ...state.auditLogs,
      ],
    },
  };
}

export function acceptQuote(
  state: PlatformState,
  quoteId: string,
  actor: ActorIdentity,
  locale: EngineLocale = 'en'
): EngineResult {
  const quote = state.quotes.find((q) => q.id === quoteId);
  if (!quote) return { ok: false, error: msg(locale, 'Devis introuvable.', 'Quote not found.'), state };

  const file = state.files.find((f) => f.id === quote.fileId);
  if (!file) return { ok: false, error: msg(locale, 'Dossier associé introuvable.', 'Linked event file not found.'), state };

  if (actor.role === SystemRole.CLIENT && actor.clientId !== file.clientId) {
    return { ok: false, error: msg(locale, 'Accès refusé : vous n’êtes pas titulaire de ce dossier.', 'Access denied: you do not hold rights on this file.'), state };
  }
  if (actor.role === SystemRole.PARTNER || actor.role === SystemRole.PUBLIC) {
    return { ok: false, error: msg(locale, 'Rôle non autorisé pour valider un devis commercial.', 'Unauthorized role to accept commercial quote.'), state };
  }
  if (quote.isFrozen || quote.status === QuoteStatus.ACCEPTED) {
    return { ok: false, error: msg(locale, 'Cette version du devis est déjà acceptée et figée.', 'This quote version is already accepted and frozen.'), state };
  }
  if (quote.status === QuoteStatus.EXPIRED || quote.status === QuoteStatus.REPLACED) {
    return { ok: false, error: msg(locale, `Impossible d’accepter un devis au statut ${quote.status}.`, `Cannot accept a quote in ${quote.status} state.`), state };
  }

  const ts = nowIso();
  return {
    ok: true,
    state: {
      ...state,
      quotes: state.quotes.map((q) =>
        q.id === quoteId
          ? {
              ...q,
              status: QuoteStatus.ACCEPTED,
              isFrozen: true,
              acceptedAt: ts,
              acceptedByName: actor.name,
            }
          : q
      ),
      files: state.files.map((f) =>
        f.id === file.id ? { ...f, status: EventFileStatus.IN_PREPARATION, updatedAt: ts } : f
      ),
      services: state.services.map((s) =>
        s.fileId === file.id && (s.status === 'PLANNED' || s.status === 'QUOTED')
          ? { ...s, status: 'CONFIRMED' }
          : s
      ),
      notifications: [
        {
          id: shortId('not'),
          title: msg(locale, `Devis ${quote.reference} accepté`, `Quote ${quote.reference} Accepted`),
          message: msg(
            locale,
            `${actor.name} a accepté et figé ${quote.reference} (${formatXOF(quote.totalXOF)}). Le dossier ${file.reference} passe en préparation.`,
            `${actor.name} accepted & froze ${quote.reference} (${formatXOF(quote.totalXOF)}). File ${file.reference} is now IN PREPARATION.`
          ),
          channel: 'IN_APP',
          targetRole: SystemRole.AGENT,
          relatedFileId: file.id,
          createdAt: ts,
          read: false,
          isSimulation: true,
        },
        ...state.notifications,
      ],
      auditLogs: [
        {
          id: shortId('aud'),
          timestamp: ts,
          actorName: actor.name,
          actorRole: actor.role,
          action: 'QUOTE_ACCEPTED_AND_FROZEN',
          entityType: 'Quote',
          entityId: quoteId,
          summary: msg(
            locale,
            `Devis ${quote.reference} accepté et figé (${formatXOF(quote.totalXOF)}) ; dossier ${file.reference} passé en préparation.`,
            `Accepted & froze ${quote.reference} (${formatXOF(quote.totalXOF)}); file ${file.reference} moved to IN_PREPARATION.`
          ),
        },
        ...state.auditLogs,
      ],
    },
  };
}

export function assignPartnerMission(
  state: PlatformState,
  input: {
    fileId: string;
    serviceId: string;
    partnerId: string;
    date: string;
    startTime: string;
    endTime: string;
    instructions: string;
    agreedPartnerPriceXOF: number;
  },
  actor: ActorIdentity,
  locale: EngineLocale = 'en'
): EngineResult<{ missionId: string; hasConflict: boolean }> {
  if (![SystemRole.AGENT, SystemRole.LOGISTICS, SystemRole.ADMIN].includes(actor.role)) {
    return {
      ok: false,
      error: msg(locale, 'Seuls les coordinateurs de l’agence peuvent assigner des missions partenaires.', 'Only agency coordinators can assign partner missions.'),
      state,
    };
  }
  const file = state.files.find((f) => f.id === input.fileId);
  const service = state.services.find((s) => s.id === input.serviceId);
  const partner = state.partners.find((p) => p.id === input.partnerId);
  if (!file || !service || !partner) {
    return { ok: false, error: msg(locale, 'Dossier, prestation ou partenaire introuvable.', 'File, service, or partner record not found.'), state };
  }

  // Schedule conflict check for the same partner on the same date & overlapping time
  const sameDayMissions = state.missions.filter(
    (m) =>
      m.partnerId === partner.id &&
      m.date === input.date &&
      ![MissionStatus.CANCELLED, MissionStatus.REFUSED].includes(m.status)
  );
  const hasConflict = sameDayMissions.length >= partner.capacityPerDay ||
    sameDayMissions.some((m) => !(input.endTime <= m.startTime || input.startTime >= m.endTime));

  const ts = nowIso();
  const missionId = shortId('mis');
  const reference = `MIS-2026-${String(state.missions.length + 308)}`;

  const newMission: Mission = {
    id: missionId,
    reference,
    fileId: file.id,
    fileReference: file.reference,
    eventTitle: file.title,
    domain: file.domain,
    serviceId: service.id,
    serviceTitle: service.title,
    partnerId: partner.id,
    partnerName: partner.name,
    quantity: service.quantity,
    date: input.date,
    startTime: input.startTime,
    endTime: input.endTime,
    location: file.location,
    instructions: input.instructions || msg(locale, `Exécuter « ${service.title} » selon le protocole de l’agence.`, `Execute ${service.title} per agency protocol.`),
    coordinatorName: actor.name,
    status: hasConflict ? MissionStatus.IN_ANOMALY : MissionStatus.SENT,
    agreedPartnerPriceXOF: Math.max(0, Math.round(input.agreedPartnerPriceXOF)),
    hasScheduleConflict: hasConflict,
    anomalyReason: hasConflict
      ? msg(locale, `Conflit potentiel de créneau ou de capacité détecté pour ${partner.name} le ${input.date}.`, `Potential schedule/capacity conflict detected for ${partner.name} on ${input.date}.`)
      : undefined,
    requiredDocuments: [msg(locale, 'Preuve photo d’exécution', 'Execution Photo Proof')],
    submittedDocuments: [],
  };

  return {
    ok: true,
    data: { missionId, hasConflict },
    state: {
      ...state,
      missions: [newMission, ...state.missions],
      notifications: [
        {
          id: shortId('not'),
          title: msg(locale, `Nouvelle mission ${reference}`, `New Mission ${reference}`),
          message: msg(
            locale,
            `Prestation « ${service.title} » assignée le ${input.date} (${input.startTime}-${input.endTime}). Merci de répondre.`,
            `Assigned ${service.title} on ${input.date} (${input.startTime}-${input.endTime}). Please respond.`
          ),
          channel: 'WHATSAPP_SIMULATED',
          targetRole: SystemRole.PARTNER,
          targetActorId: partner.id,
          relatedFileId: file.id,
          createdAt: ts,
          read: false,
          isSimulation: true,
        },
        ...state.notifications,
      ],
      auditLogs: [
        {
          id: shortId('aud'),
          timestamp: ts,
          actorName: actor.name,
          actorRole: actor.role,
          action: 'MISSION_ASSIGNED',
          entityType: 'Mission',
          entityId: missionId,
          summary: msg(
            locale,
            `Mission ${reference} assignée à ${partner.name} (${formatXOF(newMission.agreedPartnerPriceXOF || 0)}).`,
            `Assigned ${reference} to ${partner.name} (${formatXOF(newMission.agreedPartnerPriceXOF || 0)}).`
          ),
        },
        ...state.auditLogs,
      ],
    },
  };
}

export function transitionMission(
  state: PlatformState,
  missionId: string,
  action: 'ACCEPT' | 'REFUSE' | 'START' | 'SUBMIT_PROOF' | 'VALIDATE' | 'RESOLVE_CONFLICT',
  actor: ActorIdentity,
  payload?: { reason?: string; proofNotes?: string },
  locale: EngineLocale = 'en'
): EngineResult {
  const mission = state.missions.find((m) => m.id === missionId);
  if (!mission) return { ok: false, error: msg(locale, 'Mission introuvable.', 'Mission not found.'), state };

  if (actor.role === SystemRole.PARTNER && mission.partnerId !== actor.partnerId) {
    return { ok: false, error: msg(locale, 'Accès refusé : cette mission appartient à un autre partenaire.', 'Access denied: mission belongs to another partner.'), state };
  }

  const ts = nowIso();
  let updated: Mission = { ...mission };
  let auditAction = 'MISSION_UPDATED';
  let nextNotifications = [...state.notifications];

  if (action === 'ACCEPT') {
    updated.status = MissionStatus.ACCEPTED;
    auditAction = 'MISSION_ACCEPTED';
  } else if (action === 'REFUSE') {
    if (!payload?.reason || payload.reason.trim().length < 4) {
      return { ok: false, error: msg(locale, 'Un motif de refus est obligatoire pour décliner une mission.', 'A refusal reason is mandatory when declining a mission.'), state };
    }
    updated.status = MissionStatus.REFUSED;
    updated.refusalReason = payload.reason.trim();
    auditAction = 'MISSION_REFUSED';
    nextNotifications.unshift({
      id: shortId('not'),
      title: msg(locale, `Mission refusée · ${mission.reference}`, `Mission Refused · ${mission.reference}`),
      message: msg(
        locale,
        `${mission.partnerName} a décliné ${mission.serviceTitle} : « ${updated.refusalReason} ». Réaffectation requise.`,
        `${mission.partnerName} declined ${mission.serviceTitle}: "${updated.refusalReason}". Reassignment required.`
      ),
      channel: 'IN_APP',
      targetRole: SystemRole.AGENT,
      relatedFileId: mission.fileId,
      createdAt: ts,
      read: false,
      isSimulation: true,
    });
  } else if (action === 'START') {
    updated.status = MissionStatus.IN_PROGRESS;
    auditAction = 'MISSION_STARTED';
  } else if (action === 'SUBMIT_PROOF') {
    if (!payload?.proofNotes || payload.proofNotes.trim().length < 5) {
      return { ok: false, error: msg(locale, 'Veuillez saisir une note de preuve d’exécution avant de soumettre.', 'Please include execution proof notes before marking completed.'), state };
    }
    updated.status = MissionStatus.COMPLETED_TO_VERIFY;
    updated.proofNotes = payload.proofNotes.trim();
    updated.proofSubmittedAt = ts;
    const proofLabel = msg(locale, 'Preuve photo d’exécution', 'Execution Photo Proof');
    if (!updated.submittedDocuments.includes(proofLabel) && !updated.submittedDocuments.includes('Execution Photo Proof')) {
      updated.submittedDocuments = [...updated.submittedDocuments, proofLabel];
    }
    auditAction = 'MISSION_PROOF_SUBMITTED';
    nextNotifications.unshift({
      id: shortId('not'),
      title: msg(locale, 'Mission terminée — En attente de validation', 'Mission Completed, Pending Verification'),
      message: msg(
        locale,
        `${mission.partnerName} a soumis la preuve d’exécution pour ${mission.reference}. En attente de contrôle agent/logistique.`,
        `${mission.partnerName} submitted proof for ${mission.reference}. Awaiting agent/logistics validation.`
      ),
      channel: 'IN_APP',
      targetRole: SystemRole.AGENT,
      relatedFileId: mission.fileId,
      createdAt: ts,
      read: false,
      isSimulation: true,
    });
  } else if (action === 'VALIDATE') {
    if (![SystemRole.AGENT, SystemRole.LOGISTICS, SystemRole.ADMIN].includes(actor.role)) {
      return { ok: false, error: msg(locale, 'Une mission exécutée ne peut être validée que par l’agence ou la logistique.', 'Executed missions can only be validated by agency/logistics staff.'), state };
    }
    updated.status = MissionStatus.VALIDATED;
    updated.hasScheduleConflict = false;
    auditAction = 'MISSION_VALIDATED';
    const file = state.files.find((f) => f.id === mission.fileId);
    if (file) {
      nextNotifications.unshift({
        id: shortId('not'),
        title: msg(locale, 'Prestation validée — Évaluation ouverte', 'Service Validated — Evaluation Available'),
        message: msg(
          locale,
          `« ${mission.serviceTitle} » est terminée et validée. Vous pouvez désormais évaluer cette prestation.`,
          `${mission.serviceTitle} is complete and validated. You may now evaluate this service.`
        ),
        channel: 'IN_APP',
        targetRole: SystemRole.CLIENT,
        targetActorId: file.clientId,
        relatedFileId: file.id,
        createdAt: ts,
        read: false,
        isSimulation: true,
      });
    }
  } else if (action === 'RESOLVE_CONFLICT') {
    if (![SystemRole.LOGISTICS, SystemRole.AGENT, SystemRole.ADMIN].includes(actor.role)) {
      return { ok: false, error: msg(locale, 'Seule la logistique ou un agent peut lever un conflit de planning.', 'Only logistics or agents can clear schedule conflicts.'), state };
    }
    updated.status = MissionStatus.SCHEDULED;
    updated.hasScheduleConflict = false;
    updated.anomalyReason = undefined;
    auditAction = 'LOGISTICS_CONFLICT_RESOLVED';
  }

  return {
    ok: true,
    state: {
      ...state,
      missions: state.missions.map((m) => (m.id === missionId ? updated : m)),
      services:
        action === 'VALIDATE'
          ? state.services.map((s) => (s.id === mission.serviceId ? { ...s, status: 'VALIDATED' } : s))
          : state.services,
      notifications: nextNotifications,
      auditLogs: [
        {
          id: shortId('aud'),
          timestamp: ts,
          actorName: actor.name,
          actorRole: actor.role,
          action: auditAction,
          entityType: 'Mission',
          entityId: missionId,
          summary: msg(locale, `${mission.reference} passée au statut ${updated.status}.`, `${mission.reference} transitioned to ${updated.status}.`),
        },
        ...state.auditLogs,
      ],
    },
  };
}

export function declarePayment(
  state: PlatformState,
  input: {
    fileId: string;
    circuit: FinancialCircuit;
    amountXOF: number;
    payerOrRecipientName: string;
    label: string;
    channel: FinancialOperation['channel'];
  },
  actor: ActorIdentity,
  locale: EngineLocale = 'en'
): EngineResult<{ operationId: string }> {
  if (input.amountXOF <= 0) {
    return { ok: false, error: msg(locale, 'Le montant déclaré doit être strictement positif.', 'Declared amount must be strictly positive.'), state };
  }
  const file = state.files.find((f) => f.id === input.fileId);
  if (!file) return { ok: false, error: msg(locale, 'Dossier introuvable.', 'Event file not found.'), state };

  const ts = nowIso();
  const id = shortId('fin');
  const prefix =
    input.circuit === FinancialCircuit.CIRCUIT_A_COMMERCIAL
      ? 'PAY-A'
      : input.circuit === FinancialCircuit.CIRCUIT_B_CONTRIBUTION
      ? 'CONT-B'
      : 'SET-C';
  const reference = `${prefix}-2026-${String(state.financialOperations.length + 100)}`;

  // Declared payments are NEVER auto-confirmed!
  const op: FinancialOperation = {
    id,
    reference,
    fileId: file.id,
    fileReference: file.reference,
    circuit: input.circuit,
    status: PaymentStatus.DECLARED,
    amountXOF: Math.round(input.amountXOF),
    label: input.label.trim() || msg(locale, 'Paiement déclaré', 'Declared payment'),
    payerOrRecipientName: input.payerOrRecipientName.trim() || actor.name,
    channel: input.channel,
    declaredAt: ts,
    isSimulatedExternal: true,
  };

  return {
    ok: true,
    data: { operationId: id },
    state: {
      ...state,
      financialOperations: [op, ...state.financialOperations],
      notifications: [
        {
          id: shortId('not'),
          title: msg(locale, `Paiement déclaré (${reference})`, `Payment Declared (${reference})`),
          message: msg(
            locale,
            `${formatXOF(op.amountXOF)} déclarés sur ${file.reference}. Vérification Finance requise avant confirmation.`,
            `${formatXOF(op.amountXOF)} declared on ${file.reference}. Verification by Finance required before confirmation.`
          ),
          channel: 'IN_APP',
          targetRole: SystemRole.FINANCE,
          relatedFileId: file.id,
          createdAt: ts,
          read: false,
          isSimulation: true,
        },
        ...state.notifications,
      ],
      auditLogs: [
        {
          id: shortId('aud'),
          timestamp: ts,
          actorName: actor.name,
          actorRole: actor.role,
          action: 'PAYMENT_DECLARED',
          entityType: 'FinancialOperation',
          entityId: id,
          summary: msg(
            locale,
            `Déclaration ${reference} (${formatXOF(op.amountXOF)}) sur ${input.circuit}. Statut : DÉCLARÉ (en attente de vérification).`,
            `Declared ${reference} (${formatXOF(op.amountXOF)}) in ${input.circuit}. Status: DECLARED (pending verification).`
          ),
        },
        ...state.auditLogs,
      ],
    },
  };
}

export function verifyPayment(
  state: PlatformState,
  operationId: string,
  decision: 'CONFIRM' | 'REJECT' | 'UNDER_VERIFICATION',
  actor: ActorIdentity,
  reason?: string,
  locale: EngineLocale = 'en'
): EngineResult {
  if (![SystemRole.FINANCE, SystemRole.ADMIN].includes(actor.role)) {
    return { ok: false, error: msg(locale, 'Seuls les rôles Finance ou Administrateur peuvent valider ou rejeter un paiement.', 'Only Finance or Admin roles can validate or reject payments.'), state };
  }
  const op = state.financialOperations.find((o) => o.id === operationId);
  if (!op) return { ok: false, error: msg(locale, 'Opération financière introuvable.', 'Financial operation not found.'), state };

  if (decision === 'REJECT' && (!reason || !reason.trim())) {
    return { ok: false, error: msg(locale, 'Veuillez préciser un motif de rejet.', 'Please specify a rejection reason.'), state };
  }

  const ts = nowIso();
  const nextStatus =
    decision === 'CONFIRM'
      ? PaymentStatus.CONFIRMED
      : decision === 'REJECT'
      ? PaymentStatus.REJECTED
      : PaymentStatus.UNDER_VERIFICATION;

  return {
    ok: true,
    state: {
      ...state,
      financialOperations: state.financialOperations.map((o) =>
        o.id === operationId
          ? {
              ...o,
              status: nextStatus,
              confirmedAt: decision === 'CONFIRM' ? ts : o.confirmedAt,
              verifiedByFinanceName: actor.name,
              rejectionReason: decision === 'REJECT' ? reason?.trim() : o.rejectionReason,
            }
          : o
      ),
      auditLogs: [
        {
          id: shortId('aud'),
          timestamp: ts,
          actorName: actor.name,
          actorRole: actor.role,
          action: `PAYMENT_${nextStatus}`,
          entityType: 'FinancialOperation',
          entityId: operationId,
          summary: msg(
            locale,
            `${op.reference} (${op.circuit}) marquée ${nextStatus} par ${actor.name}.`,
            `${op.reference} (${op.circuit}) marked ${nextStatus} by ${actor.name}.`
          ),
        },
        ...state.auditLogs,
      ],
    },
  };
}

export function submitGuestBookContribution(
  state: PlatformState,
  input: {
    guestBookId: string;
    authorName: string;
    relationship: string;
    message: string;
    photoUrl?: string;
    consentPublished: boolean;
  },
  locale: EngineLocale = 'en'
): EngineResult<{ status: ContributionStatus }> {
  const gb = state.guestBooks.find((g) => g.id === input.guestBookId);
  if (!gb) return { ok: false, error: msg(locale, 'Livre d’or introuvable.', 'Guest book not found.'), state };

  if (gb.status === GuestBookStatus.CLOSED || gb.status === GuestBookStatus.ARCHIVED || gb.status === GuestBookStatus.SUSPENDED) {
    return {
      ok: false,
      error: msg(
        locale,
        'Ce livre d’or est actuellement clos, archivé ou suspendu et n’accepte plus de nouveaux messages.',
        `This guest book is currently ${gb.status.toLowerCase()} and no longer accepts new tributes.`
      ),
      state,
    };
  }
  if (gb.accessMode === GuestBookAccessMode.VIEW_ONLY || gb.accessMode === GuestBookAccessMode.RESTRICTED) {
    return {
      ok: false,
      error: msg(locale, 'Les contributions sont désactivées pour le mode d’accès actuel.', 'Contributions are disabled for the current access mode.'),
      state,
    };
  }
  if (!input.authorName.trim() || input.message.trim().length < 5) {
    return {
      ok: false,
      error: msg(locale, 'Veuillez indiquer votre nom et un message d’hommage.', 'Please provide your name and a short tribute message.'),
      state,
    };
  }
  if (!input.consentPublished) {
    return {
      ok: false,
      error: msg(locale, 'Le consentement de publication doit être coché avant l’envoi.', 'Publication consent must be checked before submitting.'),
      state,
    };
  }

  const ts = nowIso();
  const status =
    gb.accessMode === GuestBookAccessMode.CONTRIBUTE_MODERATED
      ? ContributionStatus.UNDER_MODERATION
      : ContributionStatus.PUBLISHED;

  const entry: GuestBookContribution = {
    id: shortId('gbc'),
    guestBookId: gb.id,
    authorName: input.authorName.trim(),
    relationship: input.relationship.trim() || msg(locale, 'Proche / Ami', 'Relative / Friend'),
    message: input.message.trim(),
    photoUrl: gb.allowPhotos ? input.photoUrl : undefined,
    consentPublished: input.consentPublished,
    status,
    createdAt: ts,
  };

  return {
    ok: true,
    data: { status },
    state: {
      ...state,
      guestBookContributions: [entry, ...state.guestBookContributions],
      notifications:
        status === ContributionStatus.UNDER_MODERATION
          ? [
              {
                id: shortId('not'),
                title: msg(locale, 'Message du livre d’or à modérer', 'Guest Book Tribute Pending Moderation'),
                message: msg(locale, `Nouveau message de ${entry.authorName} sur « ${gb.title} ».`, `New tribute from ${entry.authorName} on "${gb.title}".`),
                channel: 'IN_APP',
                targetRole: SystemRole.AGENT,
                relatedFileId: gb.fileId,
                createdAt: ts,
                read: false,
                isSimulation: true,
              },
              ...state.notifications,
            ]
          : state.notifications,
      auditLogs: [
        {
          id: shortId('aud'),
          timestamp: ts,
          actorName: entry.authorName,
          actorRole: SystemRole.PUBLIC,
          action: 'GUESTBOOK_CONTRIBUTION_SUBMITTED',
          entityType: 'GuestBookContribution',
          entityId: entry.id,
          summary: msg(locale, `Contribution soumise sur ${gb.accessCode} (${status}).`, `Contribution submitted to ${gb.accessCode} (${status}).`),
        },
        ...state.auditLogs,
      ],
    },
  };
}

export function moderateGuestBookContribution(
  state: PlatformState,
  contributionId: string,
  decision: 'PUBLISH' | 'REFUSE',
  actor: ActorIdentity,
  locale: EngineLocale = 'en'
): EngineResult {
  if (![SystemRole.AGENT, SystemRole.ADMIN].includes(actor.role)) {
    return { ok: false, error: msg(locale, 'Seuls les agents ou administrateurs peuvent modérer les messages du livre d’or.', 'Only agents or administrators can moderate guest book tributes.'), state };
  }
  const target = state.guestBookContributions.find((c) => c.id === contributionId);
  if (!target) return { ok: false, error: msg(locale, 'Contribution introuvable.', 'Contribution not found.'), state };

  const ts = nowIso();
  const nextStatus = decision === 'PUBLISH' ? ContributionStatus.PUBLISHED : ContributionStatus.REFUSED;
  return {
    ok: true,
    state: {
      ...state,
      guestBookContributions: state.guestBookContributions.map((c) =>
        c.id === contributionId ? { ...c, status: nextStatus, moderatedBy: actor.name } : c
      ),
      auditLogs: [
        {
          id: shortId('aud'),
          timestamp: ts,
          actorName: actor.name,
          actorRole: actor.role,
          action: `GUESTBOOK_${nextStatus}`,
          entityType: 'GuestBookContribution',
          entityId: contributionId,
          summary: msg(locale, `Contribution de ${target.authorName} marquée ${nextStatus}.`, `Contribution by ${target.authorName} marked ${nextStatus}.`),
        },
        ...state.auditLogs,
      ],
    },
  };
}

export function submitServiceEvaluation(
  state: PlatformState,
  input: {
    missionId: string;
    overallRating: number;
    criteria: EvaluationCriterionScore[];
    comment: string;
  },
  actor: ActorIdentity,
  locale: EngineLocale = 'en'
): EngineResult {
  const mission = state.missions.find((m) => m.id === input.missionId);
  if (!mission) return { ok: false, error: msg(locale, 'Mission introuvable.', 'Service mission not found.'), state };

  const file = state.files.find((f) => f.id === mission.fileId);
  if (!file) return { ok: false, error: msg(locale, 'Dossier associé introuvable.', 'Linked file not found.'), state };

  if (actor.role === SystemRole.CLIENT && actor.clientId !== file.clientId) {
    return { ok: false, error: msg(locale, 'Accès refusé : vous ne pouvez pas évaluer une prestation hors de votre dossier.', 'Access denied: you cannot evaluate a service outside your file.'), state };
  }
  if (![MissionStatus.VALIDATED, MissionStatus.CLOSED].includes(mission.status)) {
    return {
      ok: false,
      error: msg(
        locale,
        'Cette prestation n’est pas encore éligible à l’évaluation : son exécution doit d’abord être validée.',
        'This service is not eligible for evaluation yet: execution must be validated first.'
      ),
      state,
    };
  }
  if (state.evaluations.some((e) => e.missionId === mission.id)) {
    return { ok: false, error: msg(locale, 'Cette prestation a déjà été évaluée.', 'This service has already been evaluated.'), state };
  }
  if (input.overallRating < 1 || input.overallRating > 5) {
    return { ok: false, error: msg(locale, 'La note doit être comprise entre 1 et 5.', 'Rating must be between 1 and 5.'), state };
  }

  const ts = nowIso();
  const evalId = shortId('eval');
  const partnerId = mission.partnerId || 'unknown';
  const partnerName = mission.partnerName || msg(locale, 'Partenaire assigné', 'Assigned Partner');

  const newEval = {
    id: evalId,
    fileId: file.id,
    serviceId: mission.serviceId,
    serviceTitle: mission.serviceTitle,
    missionId: mission.id,
    partnerId,
    partnerName,
    clientId: file.clientId,
    clientName: actor.name,
    overallRating: Math.round(input.overallRating),
    criteria: input.criteria,
    comment: input.comment.trim(),
    createdAt: ts,
  };

  // Recalculate partner rolling average
  const nextPartners = state.partners.map((p) => {
    if (p.id !== partnerId) return p;
    const totalScore = p.averageRating * p.evaluationCount + newEval.overallRating;
    const nextCount = p.evaluationCount + 1;
    return {
      ...p,
      evaluationCount: nextCount,
      averageRating: Number((totalScore / nextCount).toFixed(2)),
    };
  });

  return {
    ok: true,
    state: {
      ...state,
      evaluations: [newEval, ...state.evaluations],
      partners: nextPartners,
      auditLogs: [
        {
          id: shortId('aud'),
          timestamp: ts,
          actorName: actor.name,
          actorRole: actor.role,
          action: 'SERVICE_EVALUATED',
          entityType: 'Evaluation',
          entityId: evalId,
          summary: msg(locale, `${actor.name} a noté « ${mission.serviceTitle} » ${newEval.overallRating}/5.`, `${actor.name} rated ${mission.serviceTitle} ${newEval.overallRating}/5.`),
        },
        ...state.auditLogs,
      ],
    },
  };
}

export function verifyFileDocument(
  state: PlatformState,
  docId: string,
  decision: 'RECEIVE' | 'ACCEPT' | 'REJECT',
  actor: ActorIdentity,
  reason?: string,
  locale: EngineLocale = 'en'
): EngineResult {
  const doc = state.documents.find((d) => d.id === docId);
  if (!doc) return { ok: false, error: msg(locale, 'Document introuvable.', 'Document not found.'), state };
  const ts = nowIso();
  let status = doc.status;
  if (decision === 'RECEIVE') {
    status = DocumentStatus.TO_BE_VERIFIED;
  } else {
    if (![SystemRole.AGENT, SystemRole.ADMIN].includes(actor.role)) {
      return { ok: false, error: msg(locale, 'Seul le personnel de l’agence peut vérifier les documents.', 'Only agency staff can verify documents.'), state };
    }
    status = decision === 'ACCEPT' ? DocumentStatus.ACCEPTED : DocumentStatus.REJECTED;
  }
  return {
    ok: true,
    state: {
      ...state,
      documents: state.documents.map((d) =>
        d.id === docId
          ? {
              ...d,
              status,
              uploadedAt: decision === 'RECEIVE' ? ts : d.uploadedAt,
              verifiedBy: decision !== 'RECEIVE' ? actor.name : d.verifiedBy,
              rejectionReason: decision === 'REJECT' ? reason || msg(locale, 'Document illisible ou incomplet', 'Document illegible or incomplete') : undefined,
            }
          : d
      ),
      auditLogs: [
        {
          id: shortId('aud'),
          timestamp: ts,
          actorName: actor.name,
          actorRole: actor.role,
          action: `DOCUMENT_${status}`,
          entityType: 'FileDocument',
          entityId: docId,
          summary: msg(locale, `${doc.title} marqué ${status}.`, `${doc.title} marked ${status}.`),
        },
        ...state.auditLogs,
      ],
    },
  };
}

export function updateRepatriationStep(
  state: PlatformState,
  fileId: string,
  checklistItemId: string,
  actor: ActorIdentity,
  locale: EngineLocale = 'en'
): EngineResult {
  if (![SystemRole.AGENT, SystemRole.ADMIN, SystemRole.LOGISTICS].includes(actor.role)) {
    return { ok: false, error: msg(locale, 'Seuls les coordinateurs de l’agence peuvent mettre à jour le suivi de rapatriement.', 'Only agency coordinators can update repatriation tracking.'), state };
  }
  const file = state.files.find((f) => f.id === fileId);
  if (!file || !file.repatriation) return { ok: false, error: msg(locale, 'Volet rapatriement introuvable.', 'Repatriation dossier not found.'), state };

  const updatedChecklist = file.repatriation.formalitiesChecklist.map((item) =>
    item.id === checklistItemId ? { ...item, completed: !item.completed } : item
  );
  const done = updatedChecklist.filter((i) => i.completed).length;
  const nextRepStatus =
    done === updatedChecklist.length
      ? RepatriationStatus.LOCAL_RECEPTION_SCHEDULED
      : done >= 2
      ? RepatriationStatus.COORDINATION_IN_PROGRESS
      : RepatriationStatus.DOCUMENTS_TO_PREPARE;

  return {
    ok: true,
    state: {
      ...state,
      files: state.files.map((f) =>
        f.id === fileId && f.repatriation
          ? {
              ...f,
              repatriation: {
                ...f.repatriation,
                formalitiesChecklist: updatedChecklist,
                status: nextRepStatus,
              },
            }
          : f
      ),
    },
  };
}

/**
 * RBAC Data Projection — ensures a role only receives the slice of data it is entitled to.
 * Partners never see agency margins, client prices, other files, or other partners.
 * Clients never see internal partner negotiated costs or other clients' files.
 */
export function projectStateForRole(
  state: PlatformState,
  actor: ActorIdentity,
  locale: EngineLocale = 'en'
): PlatformState {
  if ([SystemRole.AGENT, SystemRole.ADMIN, SystemRole.LOGISTICS, SystemRole.FINANCE].includes(actor.role)) {
    return state;
  }

  // Strip internal costs from public catalogue
  const safeCatalogue = state.catalogue.map((c) => ({
    ...c,
    internalBasePartnerCostXOF: undefined,
  }));

  if (actor.role === SystemRole.PUBLIC) {
    return {
      ...state,
      catalogue: safeCatalogue.filter((c) => c.isPublic),
      requests: [],
      appointments: [],
      emergencies: [],
      files: [],
      services: [],
      quotes: [],
      partners: [],
      missions: [],
      documents: [],
      financialOperations: [],
      invitations: [],
      participants: [],
      guestBooks: state.guestBooks.filter((g) => g.status !== GuestBookStatus.DRAFT),
      guestBookContributions: state.guestBookContributions.filter(
        (c) => c.status === ContributionStatus.PUBLISHED
      ),
      evaluations: [],
      incidents: [],
      notifications: [],
      auditLogs: [],
    };
  }

  if (actor.role === SystemRole.CLIENT) {
    const myFiles = state.files.filter((f) => f.clientId === actor.clientId);
    const myFileIds = new Set(myFiles.map((f) => f.id));
    return {
      ...state,
      catalogue: safeCatalogue,
      requests: [],
      emergencies: [],
      files: myFiles,
      services: state.services
        .filter((s) => myFileIds.has(s.fileId))
        .map((s) => ({ ...s, internalEstimatedCostXOF: undefined })),
      quotes: state.quotes.filter((q) => myFileIds.has(q.fileId)),
      partners: [], // Clients NEVER browse or select raw partner records
      missions: state.missions
        .filter((m) => myFileIds.has(m.fileId))
        .map((m) => ({
          ...m,
          agreedPartnerPriceXOF: undefined, // Never expose partner payout/margin to client
          partnerName: msg(locale, 'Spécialiste désigné par l’agence', 'Assigned Agency Specialist'),
        })),
      documents: state.documents.filter((d) => myFileIds.has(d.fileId)),
      financialOperations: state.financialOperations.filter(
        (f) =>
          myFileIds.has(f.fileId) &&
          f.circuit !== FinancialCircuit.CIRCUIT_C_PARTNER_SETTLEMENT
      ),
      invitations: state.invitations.filter((i) => myFileIds.has(i.fileId)),
      participants: state.participants.filter((p) => myFileIds.has(p.fileId)),
      guestBooks: state.guestBooks.filter((g) => myFileIds.has(g.fileId)),
      guestBookContributions: state.guestBookContributions.filter(
        (c) => c.status === ContributionStatus.PUBLISHED
      ),
      evaluations: state.evaluations.filter((e) => myFileIds.has(e.fileId)),
      incidents: [],
      notifications: state.notifications.filter(
        (n) => n.targetRole === SystemRole.CLIENT && (!n.targetActorId || n.targetActorId === actor.clientId)
      ),
      auditLogs: [],
    };
  }

  // PARTNER projection: strictly scoped to missions assigned to this partner
  const partnerMissions = state.missions.filter((m) => m.partnerId === actor.partnerId);
  const partnerMissionIds = new Set(partnerMissions.map((m) => m.id));
  const partnerFileIds = new Set(partnerMissions.map((m) => m.fileId));

  return {
    ...state,
    catalogue: [],
    requests: [],
    appointments: [],
    emergencies: [],
    files: [], // Partners do not inspect full family/client dossiers
    services: [],
    quotes: [], // Partners never see agency commercial quotes or margins
    partners: state.partners.filter((p) => p.id === actor.partnerId),
    missions: partnerMissions,
    documents: state.documents.filter(
      (d) => partnerFileIds.has(d.fileId) && !d.isSensitive && d.ownerRole === 'PARTNER'
    ),
    financialOperations: state.financialOperations.filter(
      (f) =>
        f.circuit === FinancialCircuit.CIRCUIT_C_PARTNER_SETTLEMENT &&
        f.linkedMissionId &&
        partnerMissionIds.has(f.linkedMissionId)
    ),
    invitations: [],
    participants: [],
    guestBooks: [],
    guestBookContributions: [],
    evaluations: state.evaluations.filter((e) => e.partnerId === actor.partnerId),
    incidents: state.incidents.filter((i) => i.missionId && partnerMissionIds.has(i.missionId)),
    notifications: state.notifications.filter(
      (n) => n.targetRole === SystemRole.PARTNER && (!n.targetActorId || n.targetActorId === actor.partnerId)
    ),
    auditLogs: [],
  };
}
