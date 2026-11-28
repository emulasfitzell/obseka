import express, { Request, Response } from 'express';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { createServer as createViteServer } from 'vite';
import { createInitialSeedState, getDemoActors, SeedLocale } from './src/domain/seed.ts';
import {
  acceptQuote,
  addCatalogueServiceToFile,
  assignPartnerMission,
  createAndSubmitQuote,
  createInitialRequest,
  declarePayment,
  moderateGuestBookContribution,
  projectStateForRole,
  qualifyRequestToFile,
  resolveEmergency,
  submitGuestBookContribution,
  submitServiceEvaluation,
  takeChargeEmergency,
  transitionMission,
  triggerEmergencyAlert,
  updateRepatriationStep,
  verifyFileDocument,
  verifyPayment,
} from './src/domain/engine.ts';
import {
  ActorIdentity,
  EventFileStatus,
  GuestBookAccessMode,
  GuestBookStatus,
  PlatformState,
  QuoteStatus,
  SystemRole,
} from './src/domain/types.ts';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

let currentLocale: SeedLocale = 'fr';
let platformState: PlatformState = createInitialSeedState('fr');
let stateVersion = 1;
const sseClients = new Set<Response>();

function broadcastUpdate(eventSummary?: string) {
  stateVersion += 1;
  const payload = JSON.stringify({ type: 'STATE_UPDATED', version: stateVersion, summary: eventSummary ?? '' });
  for (const res of sseClients) {
    res.write(`data: ${payload}\n\n`);
  }
}

function normalizeLocale(val: unknown): SeedLocale {
  return val === 'en' ? 'en' : 'fr';
}

function resolveActor(actorId?: string, locale: SeedLocale = currentLocale): ActorIdentity {
  const list = getDemoActors(locale);
  return list.find((a) => a.id === actorId) ?? list[0];
}

function serverMsg(locale: SeedLocale, fr: string, en: string): string {
  return locale === 'fr' ? fr : en;
}

async function startServer() {
  const app = express();
  app.use(express.json({ limit: '2mb' }));

  app.get('/api/health', (_req: Request, res: Response) => {
    res.json({ ok: true, version: stateVersion, locale: currentLocale });
  });

  app.get('/api/stream', (req: Request, res: Response) => {
    res.setHeader('Content-Type', 'text/event-stream');
    res.setHeader('Cache-Control', 'no-cache');
    res.setHeader('Connection', 'keep-alive');
    res.flushHeaders();
    res.write(`data: ${JSON.stringify({ type: 'CONNECTED', version: stateVersion })}\n\n`);
    sseClients.add(res);
    req.on('close', () => {
      sseClients.delete(res);
    });
  });

  app.get('/api/state', (req: Request, res: Response) => {
    const reqLocale = req.query.locale ? normalizeLocale(req.query.locale) : currentLocale;
    const actor = resolveActor(typeof req.query.actorId === 'string' ? req.query.actorId : undefined, reqLocale);
    res.json({
      version: stateVersion,
      locale: currentLocale,
      actor,
      state: projectStateForRole(platformState, actor, reqLocale),
    });
  });

  app.post('/api/dispatch', (req: Request, res: Response) => {
    const { actorId, action, payload, locale: rawLocale } = req.body ?? {};
    const reqLocale = rawLocale ? normalizeLocale(rawLocale) : currentLocale;
    const actor = resolveActor(actorId, reqLocale);

    try {
      let ok = true;
      let error: string | undefined;
      let data: unknown;
      let nextState = platformState;

      switch (action) {
        case 'CREATE_REQUEST': {
          const r = createInitialRequest(platformState, payload, reqLocale);
          ok = r.ok; error = r.error; data = r.data; nextState = r.state;
          break;
        }
        case 'CREATE_APPOINTMENT': {
          if (!payload?.requesterName?.trim() || !payload?.phone?.trim() || !payload?.date) {
            ok = false;
            error = serverMsg(reqLocale, 'Le nom, le téléphone et la date souhaitée sont requis.', 'Name, phone number, and preferred date are required.');
          } else {
            const ref = `RDV-2026-${String(platformState.appointments.length + 20).padStart(3, '0')}`;
            const id = `apt-${Date.now().toString(36)}`;
            nextState = {
              ...platformState,
              appointments: [
                {
                  id,
                  reference: ref,
                  requesterName: payload.requesterName.trim(),
                  phone: payload.phone.trim(),
                  email: payload.email?.trim() || undefined,
                  domain: payload.domain,
                  channel: payload.channel || 'AGENCY_LOME',
                  date: payload.date,
                  timeSlot: payload.timeSlot || '10:00',
                  topic: payload.topic?.trim() || serverMsg(reqLocale, 'Premier entretien de coordination', 'Initial coordination consultation'),
                  status: 'REQUESTED',
                },
                ...platformState.appointments,
              ],
              notifications: [
                {
                  id: `not-${Date.now()}`,
                  title: serverMsg(reqLocale, `Demande de rendez-vous · ${ref}`, `Appointment Requested · ${ref}`),
                  message: serverMsg(
                    reqLocale,
                    `${payload.requesterName.trim()} souhaite un entretien (${payload.channel}) le ${payload.date}.`,
                    `${payload.requesterName.trim()} requested a ${payload.channel} meeting on ${payload.date}.`
                  ),
                  channel: 'IN_APP',
                  targetRole: SystemRole.AGENT,
                  createdAt: new Date().toISOString(),
                  read: false,
                  isSimulation: true,
                },
                ...platformState.notifications,
              ],
            };
            data = { id, reference: ref };
          }
          break;
        }
        case 'TRIGGER_EMERGENCY': {
          const r = triggerEmergencyAlert(platformState, payload, reqLocale);
          ok = r.ok; error = r.error; data = r.data; nextState = r.state;
          break;
        }
        case 'TAKE_CHARGE_EMERGENCY': {
          const r = takeChargeEmergency(platformState, payload.emergencyId, actor, reqLocale);
          ok = r.ok; error = r.error; nextState = r.state;
          if (!ok) {
            return res.status(409).json({ ok: false, error, state: projectStateForRole(platformState, actor, reqLocale) });
          }
          break;
        }
        case 'RESOLVE_EMERGENCY': {
          const r = resolveEmergency(platformState, payload.emergencyId, actor, payload.note, reqLocale);
          ok = r.ok; error = r.error; nextState = r.state;
          break;
        }
        case 'QUALIFY_REQUEST': {
          const r = qualifyRequestToFile(platformState, payload.requestId, actor, reqLocale);
          ok = r.ok; error = r.error; data = r.data; nextState = r.state;
          break;
        }
        case 'ADD_SERVICE_TO_FILE': {
          const r = addCatalogueServiceToFile(platformState, payload.fileId, payload.catalogueItemId, payload.quantity ?? 1, actor, reqLocale);
          ok = r.ok; error = r.error; nextState = r.state;
          break;
        }
        case 'CREATE_QUOTE': {
          const r = createAndSubmitQuote(platformState, payload.fileId, actor, payload, reqLocale);
          ok = r.ok; error = r.error; data = r.data; nextState = r.state;
          break;
        }
        case 'ACCEPT_QUOTE': {
          const r = acceptQuote(platformState, payload.quoteId, actor, reqLocale);
          ok = r.ok; error = r.error; nextState = r.state;
          break;
        }
        case 'REFUSE_QUOTE': {
          const q = platformState.quotes.find((qt) => qt.id === payload.quoteId);
          if (!q || q.isFrozen) {
            ok = false;
            error = serverMsg(reqLocale, 'Ce devis ne peut plus être refusé une fois figé.', 'Quote cannot be refused once frozen.');
          } else {
            nextState = {
              ...platformState,
              quotes: platformState.quotes.map((qt) =>
                qt.id === payload.quoteId
                  ? {
                      ...qt,
                      status: QuoteStatus.REFUSED,
                      refusalReason: payload.reason || serverMsg(reqLocale, 'Révision demandée par le client', 'Revision requested by client'),
                    }
                  : qt
              ),
              auditLogs: [
                {
                  id: `aud-${Date.now()}`,
                  timestamp: new Date().toISOString(),
                  actorName: actor.name,
                  actorRole: actor.role,
                  action: 'QUOTE_REFUSED',
                  entityType: 'Quote',
                  entityId: q.id,
                  summary: serverMsg(reqLocale, `${q.reference} décliné par ${actor.name}.`, `${q.reference} declined by ${actor.name}.`),
                },
                ...platformState.auditLogs,
              ],
            };
          }
          break;
        }
        case 'ASSIGN_MISSION': {
          const r = assignPartnerMission(platformState, payload, actor, reqLocale);
          ok = r.ok; error = r.error; data = r.data; nextState = r.state;
          break;
        }
        case 'TRANSITION_MISSION': {
          const r = transitionMission(platformState, payload.missionId, payload.transition, actor, payload, reqLocale);
          ok = r.ok; error = r.error; nextState = r.state;
          break;
        }
        case 'DECLARE_PAYMENT': {
          const r = declarePayment(platformState, payload, actor, reqLocale);
          ok = r.ok; error = r.error; data = r.data; nextState = r.state;
          break;
        }
        case 'VERIFY_PAYMENT': {
          const r = verifyPayment(platformState, payload.operationId, payload.decision, actor, payload.reason, reqLocale);
          ok = r.ok; error = r.error; nextState = r.state;
          break;
        }
        case 'SUBMIT_GUESTBOOK': {
          const r = submitGuestBookContribution(platformState, payload, reqLocale);
          ok = r.ok; error = r.error; data = r.data; nextState = r.state;
          break;
        }
        case 'MODERATE_GUESTBOOK': {
          const r = moderateGuestBookContribution(platformState, payload.contributionId, payload.decision, actor, reqLocale);
          ok = r.ok; error = r.error; nextState = r.state;
          break;
        }
        case 'UPDATE_GUESTBOOK_SETTINGS': {
          if (![SystemRole.AGENT, SystemRole.ADMIN, SystemRole.CLIENT].includes(actor.role)) {
            ok = false;
            error = serverMsg(reqLocale, 'Action non autorisée.', 'Unauthorized.');
          } else {
            nextState = {
              ...platformState,
              guestBooks: platformState.guestBooks.map((g) =>
                g.id === payload.guestBookId
                  ? {
                      ...g,
                      status: (payload.status as GuestBookStatus) ?? g.status,
                      accessMode: (payload.accessMode as GuestBookAccessMode) ?? g.accessMode,
                    }
                  : g
              ),
            };
          }
          break;
        }
        case 'SUBMIT_EVALUATION': {
          const r = submitServiceEvaluation(platformState, payload, actor, reqLocale);
          ok = r.ok; error = r.error; nextState = r.state;
          break;
        }
        case 'VERIFY_DOCUMENT': {
          const r = verifyFileDocument(platformState, payload.docId, payload.decision, actor, payload.reason, reqLocale);
          ok = r.ok; error = r.error; nextState = r.state;
          break;
        }
        case 'UPDATE_REPATRIATION_STEP': {
          const r = updateRepatriationStep(platformState, payload.fileId, payload.checklistItemId, actor, reqLocale);
          ok = r.ok; error = r.error; nextState = r.state;
          break;
        }
        case 'ADD_INVITATION': {
          if (!payload.guestName?.trim()) {
            ok = false;
            error = serverMsg(reqLocale, 'Le nom de l’invité est requis.', 'Guest name is required.');
          } else {
            nextState = {
              ...platformState,
              invitations: [
                {
                  id: `inv-${Date.now()}`,
                  fileId: payload.fileId,
                  guestName: payload.guestName.trim(),
                  guestGroup: payload.guestGroup?.trim() || serverMsg(reqLocale, 'Invité', 'Invited Guest'),
                  contact: payload.contact?.trim() || serverMsg(reqLocale, 'Téléphone / WhatsApp', 'Phone/WhatsApp'),
                  rsvpStatus: 'SENT',
                  dietaryOrAccessNote: payload.note?.trim(),
                  sentAt: new Date().toISOString(),
                },
                ...platformState.invitations,
              ],
            };
          }
          break;
        }
        case 'UPDATE_INVITATION_RSVP': {
          nextState = {
            ...platformState,
            invitations: platformState.invitations.map((inv) =>
              inv.id === payload.invitationId ? { ...inv, rsvpStatus: payload.rsvpStatus } : inv
            ),
          };
          break;
        }
        case 'UPDATE_NEEDS': {
          nextState = {
            ...platformState,
            files: platformState.files.map((f) =>
              f.id === payload.fileId
                ? {
                    ...f,
                    needs: { ...f.needs, ...payload.needs },
                    updatedAt: new Date().toISOString(),
                  }
                : f
            ),
          };
          break;
        }
        case 'REPORT_INCIDENT': {
          nextState = {
            ...platformState,
            incidents: [
              {
                id: `inc-${Date.now()}`,
                fileId: payload.fileId,
                missionId: payload.missionId,
                title: payload.title?.trim() || serverMsg(reqLocale, 'Difficulté opérationnelle signalée', 'Operational difficulty reported'),
                severity: payload.severity || 'MEDIUM',
                status: 'OPEN',
                reportedBy: actor.name,
                createdAt: new Date().toISOString(),
                description: payload.description?.trim() || '',
              },
              ...platformState.incidents,
            ],
          };
          break;
        }
        case 'RESOLVE_INCIDENT': {
          nextState = {
            ...platformState,
            incidents: platformState.incidents.map((i) =>
              i.id === payload.incidentId
                ? {
                    ...i,
                    status: 'RESOLVED',
                    resolutionNote: payload.resolutionNote || serverMsg(reqLocale, 'Résolu par les opérations', 'Resolved by operations'),
                  }
                : i
            ),
          };
          break;
        }
        case 'CLOSE_FILE': {
          if (![SystemRole.AGENT, SystemRole.ADMIN].includes(actor.role)) {
            ok = false;
            error = serverMsg(reqLocale, 'Seuls les agents ou administrateurs peuvent clôturer un dossier.', 'Only agents or admins can close an event file.');
          } else {
            nextState = {
              ...platformState,
              files: platformState.files.map((f) =>
                f.id === payload.fileId ? { ...f, status: EventFileStatus.CLOSED, updatedAt: new Date().toISOString() } : f
              ),
              auditLogs: [
                {
                  id: `aud-${Date.now()}`,
                  timestamp: new Date().toISOString(),
                  actorName: actor.name,
                  actorRole: actor.role,
                  action: 'FILE_CLOSED',
                  entityType: 'EventFile',
                  entityId: payload.fileId,
                  summary: serverMsg(reqLocale, `Dossier clôturé par ${actor.name}.`, `Event file closed by ${actor.name}.`),
                },
                ...platformState.auditLogs,
              ],
            };
          }
          break;
        }
        case 'UPDATE_SETTINGS': {
          if (actor.role !== SystemRole.ADMIN) {
            ok = false;
            error = serverMsg(reqLocale, 'Seul un administrateur peut modifier la configuration système.', 'Only administrators can update system configuration.');
          } else {
            nextState = {
              ...platformState,
              settings: { ...platformState.settings, ...payload },
              auditLogs: [
                {
                  id: `aud-${Date.now()}`,
                  timestamp: new Date().toISOString(),
                  actorName: actor.name,
                  actorRole: actor.role,
                  action: 'SETTINGS_UPDATED',
                  entityType: 'SystemSettings',
                  entityId: 'global',
                  summary: serverMsg(reqLocale, 'Paramètres généraux du système mis à jour.', 'Updated system configuration parameters.'),
                },
                ...platformState.auditLogs,
              ],
            };
          }
          break;
        }
        case 'MARK_NOTIFICATIONS_READ': {
          nextState = {
            ...platformState,
            notifications: platformState.notifications.map((n) =>
              n.targetRole === actor.role ? { ...n, read: true } : n
            ),
          };
          break;
        }
        case 'RESET_DEMO': {
          const targetLocale = normalizeLocale(payload?.locale ?? reqLocale);
          currentLocale = targetLocale;
          nextState = createInitialSeedState(targetLocale);
          break;
        }
        default: {
          ok = false;
          error = serverMsg(reqLocale, `Action inconnue : ${action}`, `Unknown action: ${action}`);
        }
      }

      if (!ok) {
        return res.status(400).json({ ok: false, error, state: projectStateForRole(platformState, actor, reqLocale) });
      }

      platformState = nextState;
      broadcastUpdate(action);
      return res.json({
        ok: true,
        data,
        version: stateVersion,
        locale: currentLocale,
        state: projectStateForRole(platformState, actor, reqLocale),
      });
    } catch (err) {
      return res.status(500).json({
        ok: false,
        error: err instanceof Error ? err.message : serverMsg(reqLocale, 'Erreur serveur', 'Server error'),
      });
    }
  });

  const isProd = process.env.NODE_ENV === 'production' && fs.existsSync(path.join(__dirname, 'dist'));
  if (!isProd) {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.join(__dirname, 'dist');
    app.use(express.static(distDir));
    app.get('*', (_req: Request, res: Response) => {
      res.sendFile(path.join(distDir, 'index.html'));
    });
  }

  const port = Number(process.env.PORT) || 3000;
  app.listen(port, '0.0.0.0', () => {
    console.log(`Maison Sélom server running on http://0.0.0.0:${port}`);
  });
}

startServer();
