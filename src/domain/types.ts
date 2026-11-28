export enum DomainType {
  FUNERAL = 'FUNERAL',
  FAMILY_FESTIVE = 'FAMILY_FESTIVE',
  PROFESSIONAL = 'PROFESSIONAL',
}

export enum SystemRole {
  PUBLIC = 'PUBLIC',
  CLIENT = 'CLIENT',
  AGENT = 'AGENT',
  PARTNER = 'PARTNER',
  LOGISTICS = 'LOGISTICS',
  FINANCE = 'FINANCE',
  ADMIN = 'ADMIN',
}

export enum EventFileStatus {
  DRAFT = 'DRAFT',
  SUBMITTED = 'SUBMITTED',
  UNDER_VERIFICATION = 'UNDER_VERIFICATION',
  IN_PREPARATION = 'IN_PREPARATION',
  SCHEDULED = 'SCHEDULED',
  IN_PROGRESS = 'IN_PROGRESS',
  CLOSED = 'CLOSED',
  CANCELLED = 'CANCELLED',
}

export enum QuoteStatus {
  DRAFT = 'DRAFT',
  SUBMITTED = 'SUBMITTED',
  ACCEPTED = 'ACCEPTED',
  REFUSED = 'REFUSED',
  EXPIRED = 'EXPIRED',
  REPLACED = 'REPLACED',
}

export enum FinancialCircuit {
  CIRCUIT_A_COMMERCIAL = 'CIRCUIT_A_COMMERCIAL', // Client -> Agency
  CIRCUIT_B_CONTRIBUTION = 'CIRCUIT_B_CONTRIBUTION', // Contributor -> Family mechanism
  CIRCUIT_C_PARTNER_SETTLEMENT = 'CIRCUIT_C_PARTNER_SETTLEMENT', // Agency -> Partner
}

export enum PaymentStatus {
  TO_BE_PAID = 'TO_BE_PAID',
  DECLARED = 'DECLARED',
  UNDER_VERIFICATION = 'UNDER_VERIFICATION',
  CONFIRMED = 'CONFIRMED',
  REJECTED = 'REJECTED',
  PARTIALLY_PAID = 'PARTIALLY_PAID',
  REFUNDED = 'REFUNDED',
}

export enum MissionStatus {
  DRAFT = 'DRAFT',
  SENT = 'SENT',
  ACCEPTED = 'ACCEPTED',
  REFUSED = 'REFUSED',
  SCHEDULED = 'SCHEDULED',
  IN_PROGRESS = 'IN_PROGRESS',
  COMPLETED_TO_VERIFY = 'COMPLETED_TO_VERIFY',
  VALIDATED = 'VALIDATED',
  IN_ANOMALY = 'IN_ANOMALY',
  CLOSED = 'CLOSED',
  CANCELLED = 'CANCELLED',
}

export enum DocumentStatus {
  EXPECTED = 'EXPECTED',
  RECEIVED = 'RECEIVED',
  TO_BE_VERIFIED = 'TO_BE_VERIFIED',
  ACCEPTED = 'ACCEPTED',
  REJECTED = 'REJECTED',
  REPLACED = 'REPLACED',
  ARCHIVED = 'ARCHIVED',
}

export enum EmergencyStatus {
  RECEIVED = 'RECEIVED',
  ALERT_SENT = 'ALERT_SENT',
  TAKEN_IN_CHARGE = 'TAKEN_IN_CHARGE',
  ESCALATED = 'ESCALATED',
  BEING_HANDLED = 'BEING_HANDLED',
  RESOLVED = 'RESOLVED',
  CLOSED = 'CLOSED',
}

export enum RepatriationStatus {
  REQUEST_RECEIVED = 'REQUEST_RECEIVED',
  TO_BE_QUALIFIED = 'TO_BE_QUALIFIED',
  DOCUMENTS_TO_PREPARE = 'DOCUMENTS_TO_PREPARE',
  COORDINATION_IN_PROGRESS = 'COORDINATION_IN_PROGRESS',
  TRANSPORT_IN_TRANSIT = 'TRANSPORT_IN_TRANSIT',
  LOCAL_RECEPTION_SCHEDULED = 'LOCAL_RECEPTION_SCHEDULED',
  FOLLOW_UP_CLOSED = 'FOLLOW_UP_CLOSED',
}

export enum GuestBookStatus {
  DRAFT = 'DRAFT',
  ACTIVE = 'ACTIVE',
  SUSPENDED = 'SUSPENDED',
  CLOSED = 'CLOSED',
  ARCHIVED = 'ARCHIVED',
}

export enum GuestBookAccessMode {
  VIEW_ONLY = 'VIEW_ONLY',
  CONTRIBUTE_MODERATED = 'CONTRIBUTE_MODERATED',
  CONTRIBUTE_OPEN = 'CONTRIBUTE_OPEN',
  RESTRICTED = 'RESTRICTED',
}

export enum ContributionStatus {
  SUBMITTED = 'SUBMITTED',
  UNDER_MODERATION = 'UNDER_MODERATION',
  PUBLISHED = 'PUBLISHED',
  REFUSED = 'REFUSED',
}

export enum RequestStatus {
  RECEIVED = 'RECEIVED',
  QUALIFYING = 'QUALIFYING',
  CONVERTED_TO_FILE = 'CONVERTED_TO_FILE',
  ARCHIVED = 'ARCHIVED',
}

export interface ActorIdentity {
  id: string;
  name: string;
  role: SystemRole;
  email: string;
  phone: string;
  organization?: string;
  clientId?: string;
  partnerId?: string;
  label: string;
}

export interface CatalogueItem {
  id: string;
  code: string;
  title: string;
  category: string;
  domain: DomainType;
  description: string;
  inclusions: string[];
  conditions: string;
  indicativePriceXOF: number;
  unitLabel: string;
  imageUrl: string;
  isPublic: boolean;
  // Strictly internal fields stripped from PUBLIC and CLIENT projections
  internalBasePartnerCostXOF?: number;
  defaultSpecialty?: string;
}

export interface InitialRequest {
  id: string;
  reference: string;
  createdAt: string;
  status: RequestStatus;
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
  convertedFileId?: string;
}

export interface Appointment {
  id: string;
  reference: string;
  requesterName: string;
  phone: string;
  email?: string;
  domain: DomainType;
  channel: 'AGENCY_LOME' | 'PHONE' | 'VIDEO';
  date: string;
  timeSlot: string;
  topic: string;
  status: 'REQUESTED' | 'CONFIRMED' | 'COMPLETED' | 'CANCELLED';
  assignedAgentName?: string;
}

export interface EmergencyAlert {
  id: string;
  reference: string;
  createdAt: string;
  phone: string;
  callerName: string;
  location: string;
  situation: string;
  description: string;
  status: EmergencyStatus;
  takenByAgentId?: string;
  takenByAgentName?: string;
  takenAt?: string;
  escalationStopped: boolean;
  escalationDelayMinutes: number; // Configurable, non-SLA
  notes: string[];
}

export interface NeedProfile {
  summary: string;
  guestCount?: number;
  ceremonyStyle?: string;
  venuePreference?: string;
  // Funeral specifics
  deceasedFullName?: string;
  chapelOrChurch?: string;
  coffinChoice?: string;
  requiresRepatriation?: boolean;
  repatriationOriginCountry?: string;
  // Wedding / Family specifics
  coupleOrHonoreeNames?: string;
  receptionFormat?: string;
  // Professional specifics
  companyName?: string;
  avNeeds?: string;
  customFields: Record<string, string>;
}

export interface RepatriationDossier {
  id: string;
  fileId: string;
  originCountry: string;
  originCity: string;
  destinationAirport: string;
  airline?: string;
  consulateOrEmbassy: string;
  status: RepatriationStatus;
  configurableNote: string;
  formalitiesChecklist: {
    id: string;
    label: string;
    owner: 'FAMILY' | 'CONSULATE_AIRLINE' | 'AGENCY_LOME';
    completed: boolean;
  }[];
  localReceptionPlan: string;
}

export interface EventFile {
  id: string;
  reference: string;
  title: string;
  domain: DomainType;
  eventType: string;
  clientId: string;
  clientName: string;
  clientOrganization?: string;
  location: string;
  eventDate: string;
  status: EventFileStatus;
  assignedAgentId: string;
  assignedAgentName: string;
  needs: NeedProfile;
  repatriation?: RepatriationDossier;
  guestBookId?: string;
  createdAt: string;
  updatedAt: string;
  isDemoData: boolean;
}

export interface FileService {
  id: string;
  fileId: string;
  catalogueItemId?: string;
  title: string;
  category: string;
  quantity: number;
  unitLabel: string;
  clientUnitPriceXOF: number;
  includedDetails: string[];
  excludedDetails: string[];
  status: 'PLANNED' | 'QUOTED' | 'CONFIRMED' | 'IN_EXECUTION' | 'COMPLETED' | 'VALIDATED';
  // Strictly internal
  internalEstimatedCostXOF?: number;
}

export interface QuoteLine {
  id: string;
  serviceId: string;
  label: string;
  description: string;
  quantity: number;
  unitPriceXOF: number;
  discountPercent: number;
  lineTotalXOF: number;
  included: boolean;
}

export interface Quote {
  id: string;
  fileId: string;
  reference: string;
  version: number;
  status: QuoteStatus;
  isFrozen: boolean;
  createdAt: string;
  validUntil: string;
  conditions: string;
  exclusions: string[];
  lines: QuoteLine[];
  globalDiscountPercent: number;
  taxRatePercent: number;
  subtotalXOF: number;
  discountAmountXOF: number;
  taxAmountXOF: number;
  totalXOF: number;
  acceptedAt?: string;
  acceptedByName?: string;
  refusalReason?: string;
}

export interface Partner {
  id: string;
  name: string;
  specialty: string;
  domains: DomainType[];
  area: string;
  capacityPerDay: number;
  negotiatedRateLabel: string;
  negotiatedStandardCostXOF: number;
  averageRating: number;
  evaluationCount: number;
  completedMissions: number;
  incidentCount: number;
  complaintCount: number;
  seniorityYears: number;
  availabilityStatus: 'AVAILABLE' | 'BUSY' | 'LIMITED';
  recentTrend: 'IMPROVING' | 'STABLE' | 'WATCH';
  contactPhone: string;
}

export interface Mission {
  id: string;
  reference: string;
  fileId: string;
  fileReference: string;
  eventTitle: string;
  domain: DomainType;
  serviceId: string;
  serviceTitle: string;
  partnerId?: string;
  partnerName?: string;
  quantity: number;
  date: string;
  startTime: string;
  endTime: string;
  location: string;
  instructions: string;
  coordinatorName: string;
  status: MissionStatus;
  agreedPartnerPriceXOF?: number;
  refusalReason?: string;
  proofNotes?: string;
  proofSubmittedAt?: string;
  hasScheduleConflict?: boolean;
  anomalyReason?: string;
  requiredDocuments: string[];
  submittedDocuments: string[];
}

export interface FileDocument {
  id: string;
  fileId: string;
  title: string;
  category: 'IDENTITY' | 'CIVIL_STATUS' | 'REPATRIATION' | 'VENUE' | 'CONTRACT' | 'PROOF';
  ownerRole: 'CLIENT' | 'AGENT' | 'PARTNER';
  status: DocumentStatus;
  isSensitive: boolean;
  uploadedAt?: string;
  verifiedBy?: string;
  rejectionReason?: string;
  note?: string;
}

export interface FinancialOperation {
  id: string;
  reference: string;
  fileId: string;
  fileReference: string;
  circuit: FinancialCircuit;
  status: PaymentStatus;
  amountXOF: number;
  label: string;
  payerOrRecipientName: string;
  channel: 'MOBILE_MONEY_SIM' | 'BANK_TRANSFER_SIM' | 'CASH_DESK' | 'CARD_SIM';
  declaredAt: string;
  confirmedAt?: string;
  verifiedByFinanceName?: string;
  rejectionReason?: string;
  linkedQuoteId?: string;
  linkedMissionId?: string;
  isSimulatedExternal: boolean;
}

export interface Invitation {
  id: string;
  fileId: string;
  guestName: string;
  guestGroup: string;
  contact: string;
  rsvpStatus: 'SENT' | 'CONFIRMED' | 'DECLINED' | 'INFO_REQUESTED';
  dietaryOrAccessNote?: string;
  sentAt: string;
}

export interface Participant {
  id: string;
  fileId: string;
  fullName: string;
  roleInEvent: string;
  checkedIn: boolean;
}

export interface GuestBook {
  id: string;
  fileId: string;
  accessCode: string;
  shareUrl: string;
  title: string;
  subtitle: string;
  status: GuestBookStatus;
  accessMode: GuestBookAccessMode;
  expiresAt: string;
  allowPhotos: boolean;
}

export interface GuestBookContribution {
  id: string;
  guestBookId: string;
  authorName: string;
  relationship: string;
  message: string;
  photoUrl?: string;
  consentPublished: boolean;
  status: ContributionStatus;
  createdAt: string;
  moderatedBy?: string;
  moderationNote?: string;
}

export interface EvaluationCriterionScore {
  criterion: 'Quality' | 'Punctuality' | 'Professionalism' | 'Compliance' | 'Communication';
  score: number;
}

export interface Evaluation {
  id: string;
  fileId: string;
  serviceId: string;
  serviceTitle: string;
  missionId: string;
  partnerId: string;
  partnerName: string;
  clientId: string;
  clientName: string;
  overallRating: number;
  criteria: EvaluationCriterionScore[];
  comment: string;
  createdAt: string;
}

export interface Incident {
  id: string;
  fileId: string;
  missionId?: string;
  title: string;
  severity: 'LOW' | 'MEDIUM' | 'HIGH';
  status: 'OPEN' | 'MITIGATED' | 'RESOLVED';
  reportedBy: string;
  createdAt: string;
  description: string;
  resolutionNote?: string;
}

export interface NotificationItem {
  id: string;
  title: string;
  message: string;
  channel: 'IN_APP' | 'SMS_SIMULATED' | 'EMAIL_SIMULATED' | 'WHATSAPP_SIMULATED';
  targetRole: SystemRole;
  targetActorId?: string;
  relatedFileId?: string;
  createdAt: string;
  read: boolean;
  isSimulation: boolean;
}

export interface AuditLogEntry {
  id: string;
  timestamp: string;
  actorName: string;
  actorRole: SystemRole;
  action: string;
  entityType: string;
  entityId: string;
  summary: string;
}

export interface SystemSettings {
  agencyName: string;
  city: string;
  onCallHoursLabel: string; // Configurable, non-contractual
  emergencyEscalationDelayMinutes: number; // Configurable, non-SLA
  defaultGuestBookModeration: boolean;
  smsProviderStatus: 'SIMULATED_GATEWAY' | 'UNCONFIGURED';
  whatsappProviderStatus: 'SIMULATED_GATEWAY' | 'UNCONFIGURED';
  paymentProviderStatus: 'SIMULATED_MANUAL_VERIFICATION';
  retentionPolicyNote: string;
}

export interface PlatformState {
  catalogue: CatalogueItem[];
  requests: InitialRequest[];
  appointments: Appointment[];
  emergencies: EmergencyAlert[];
  files: EventFile[];
  services: FileService[];
  quotes: Quote[];
  partners: Partner[];
  missions: Mission[];
  documents: FileDocument[];
  financialOperations: FinancialOperation[];
  invitations: Invitation[];
  participants: Participant[];
  guestBooks: GuestBook[];
  guestBookContributions: GuestBookContribution[];
  evaluations: Evaluation[];
  incidents: Incident[];
  notifications: NotificationItem[];
  auditLogs: AuditLogEntry[];
  settings: SystemSettings;
}
