import test from 'node:test';
import assert from 'node:assert/strict';
import { createInitialSeedState, DEMO_ACTORS } from './seed';
import {
  acceptQuote,
  calculateQuoteTotals,
  createInitialRequest,
  declarePayment,
  projectStateForRole,
  qualifyRequestToFile,
  submitGuestBookContribution,
  submitServiceEvaluation,
  takeChargeEmergency,
  transitionMission,
  verifyPayment,
} from './engine';
import {
  ContributionStatus,
  DomainType,
  EmergencyStatus,
  FinancialCircuit,
  MissionStatus,
  PaymentStatus,
  QuoteStatus,
  RequestStatus,
} from './types';

test('quote totals compute discounts and taxes accurately', () => {
  const res = calculateQuoteTotals(
    [
      { serviceId: 's1', label: 'A', description: 'desc', quantity: 2, unitPriceXOF: 100000, discountPercent: 10 },
      { serviceId: 's2', label: 'B', description: 'desc', quantity: 1, unitPriceXOF: 50000 },
    ],
    10,
    18
  );
  // Line 1: 2*100000*0.9 = 180000; Line 2: 50000 -> Subtotal = 230000
  assert.equal(res.subtotalXOF, 230000);
  // Global discount 10% = 23000 -> base = 207000
  assert.equal(res.discountAmountXOF, 23000);
  // Tax 18% of 207000 = 37260 -> total = 244260
  assert.equal(res.taxAmountXOF, 37260);
  assert.equal(res.totalXOF, 244260);
});

test('atomic emergency takeover succeeds once and blocks concurrent second agent', () => {
  const seed = createInitialSeedState();
  const agent1 = DEMO_ACTORS.find((a) => a.id === 'actor-agent-kossi')!;
  const agent2 = DEMO_ACTORS.find((a) => a.id === 'actor-agent-ama')!;

  const first = takeChargeEmergency(seed, 'emg-009', agent1);
  assert.equal(first.ok, true);
  const taken = first.state.emergencies.find((e) => e.id === 'emg-009')!;
  assert.equal(taken.status, EmergencyStatus.TAKEN_IN_CHARGE);
  assert.equal(taken.takenByAgentId, agent1.id);
  assert.equal(taken.escalationStopped, true);

  const second = takeChargeEmergency(first.state, 'emg-009', agent2);
  assert.equal(second.ok, false);
  assert.equal(second.error, 'This request has just been taken in charge by another agent.');
});

test('initial request does not auto-create contract, quote, or mission', () => {
  const seed = createInitialSeedState();
  const res = createInitialRequest(seed, {
    firstName: 'Komi',
    lastName: 'Bocco',
    phone: '+228 90 12 34 56',
    domain: DomainType.FUNERAL,
    eventType: 'Funeral & Memorial',
    location: 'Lomé',
    urgency: 'HIGH',
    description: 'Need family briefing',
    contextualAnswers: { 'Deceased Name': 'M. Bocco' },
  });
  assert.equal(res.ok, true);
  assert.equal(res.state.requests[0].status, RequestStatus.RECEIVED);
  assert.equal(res.state.quotes.length, seed.quotes.length);
  assert.equal(res.state.missions.length, seed.missions.length);
  assert.equal(res.state.files.length, seed.files.length);
});

test('quote acceptance freezes version and blocks re-acceptance', () => {
  const seed = createInitialSeedState();
  const corpClient = DEMO_ACTORS.find((a) => a.id === 'actor-client-corp')!;
  const res = acceptQuote(seed, 'qt-corp-131-v1', corpClient);
  assert.equal(res.ok, true);
  const accepted = res.state.quotes.find((q) => q.id === 'qt-corp-131-v1')!;
  assert.equal(accepted.status, QuoteStatus.ACCEPTED);
  assert.equal(accepted.isFrozen, true);

  const second = acceptQuote(res.state, 'qt-corp-131-v1', corpClient);
  assert.equal(second.ok, false);
});

test('declared payments are not auto-confirmed and require finance verification', () => {
  const seed = createInitialSeedState();
  const client = DEMO_ACTORS.find((a) => a.id === 'actor-client-mensah')!;
  const finance = DEMO_ACTORS.find((a) => a.id === 'actor-finance')!;

  const dec = declarePayment(
    seed,
    {
      fileId: 'file-funeral-118',
      circuit: FinancialCircuit.CIRCUIT_A_COMMERCIAL,
      amountXOF: 250000,
      payerOrRecipientName: client.name,
      label: 'Second installment',
      channel: 'MOBILE_MONEY_SIM',
    },
    client
  );
  assert.equal(dec.ok, true);
  const createdOp = dec.state.financialOperations[0];
  assert.equal(createdOp.status, PaymentStatus.DECLARED);

  // Client cannot verify their own payment
  const clientVerify = verifyPayment(dec.state, createdOp.id, 'CONFIRM', client);
  assert.equal(clientVerify.ok, false);

  const finVerify = verifyPayment(dec.state, createdOp.id, 'CONFIRM', finance);
  assert.equal(finVerify.ok, true);
  assert.equal(finVerify.state.financialOperations[0].status, PaymentStatus.CONFIRMED);
});

test('evaluation is blocked before mission validation and allowed once validated', () => {
  const seed = createInitialSeedState();
  const weddingClient = DEMO_ACTORS.find((a) => a.id === 'actor-client-agbessi')!;
  const agent = DEMO_ACTORS.find((a) => a.id === 'actor-agent-ama')!;

  // mis-wed-1 is SENT -> cannot evaluate yet
  const blocked = submitServiceEvaluation(
    seed,
    {
      missionId: 'mis-wed-1',
      overallRating: 5,
      criteria: [{ criterion: 'Quality', score: 5 }],
      comment: 'Too early',
    },
    weddingClient
  );
  assert.equal(blocked.ok, false);

  // Validate mis-fun-4? Already validated, let funeral client evaluate it
  const funeralClient = DEMO_ACTORS.find((a) => a.id === 'actor-client-mensah')!;
  const validEval = submitServiceEvaluation(
    seed,
    {
      missionId: 'mis-fun-4',
      overallRating: 4,
      criteria: [
        { criterion: 'Quality', score: 4 },
        { criterion: 'Punctuality', score: 5 },
      ],
      comment: 'Respectful brass band performance.',
    },
    funeralClient
  );
  assert.equal(validEval.ok, true);
  assert.equal(validEval.state.evaluations.length, seed.evaluations.length + 1);
  assert.equal(
    validEval.state.missions.find((m) => m.id === 'mis-wed-1')?.status,
    MissionStatus.SENT
  );
  // Qualify request test
  const qualified = qualifyRequestToFile(validEval.state, 'req-041', agent);
  assert.equal(qualified.ok, true);
  assert.equal(qualified.state.files.length, seed.files.length + 1);
});

test('RBAC projections strip partner costs from clients and strip margins/other files from partners', () => {
  const seed = createInitialSeedState();
  const client = DEMO_ACTORS.find((a) => a.id === 'actor-client-mensah')!;
  const partner = DEMO_ACTORS.find((a) => a.id === 'actor-partner-floral')!;

  const clientView = projectStateForRole(seed, client);
  assert.equal(clientView.partners.length, 0);
  assert.ok(clientView.files.every((f) => f.clientId === client.clientId));
  assert.ok(clientView.services.every((s) => s.internalEstimatedCostXOF === undefined));
  assert.ok(clientView.missions.every((m) => m.agreedPartnerPriceXOF === undefined));

  const partnerView = projectStateForRole(seed, partner);
  assert.equal(partnerView.quotes.length, 0);
  assert.equal(partnerView.files.length, 0);
  assert.ok(partnerView.missions.every((m) => m.partnerId === partner.partnerId));
  assert.ok(partnerView.financialOperations.every((f) => f.circuit === FinancialCircuit.CIRCUIT_C_PARTNER_SETTLEMENT));
});

test('guest book enforces moderation mode and refuses empty consent', () => {
  const seed = createInitialSeedState();
  const noConsent = submitGuestBookContribution(seed, {
    guestBookId: 'gb-mensah',
    authorName: 'Cousin Yao',
    relationship: 'Cousin',
    message: 'All my thoughts are with your family.',
    consentPublished: false,
  });
  assert.equal(noConsent.ok, false);

  const okModerated = submitGuestBookContribution(seed, {
    guestBookId: 'gb-mensah',
    authorName: 'Cousin Yao',
    relationship: 'Cousin',
    message: 'All my thoughts are with your family.',
    consentPublished: true,
  });
  assert.equal(okModerated.ok, true);
  assert.equal(okModerated.data?.status, ContributionStatus.UNDER_MODERATION);
});

test('partner mission refusal requires reason', () => {
  const seed = createInitialSeedState();
  const partner = DEMO_ACTORS.find((a) => a.id === 'actor-partner-floral')!;
  const noReason = transitionMission(seed, 'mis-wed-1', 'REFUSE', partner, { reason: '' });
  assert.equal(noReason.ok, false);
  const withReason = transitionMission(seed, 'mis-wed-1', 'REFUSE', partner, { reason: 'Double booked in Kara' });
  assert.equal(withReason.ok, true);
  assert.equal(withReason.state.missions.find((m) => m.id === 'mis-wed-1')?.status, MissionStatus.REFUSED);
});

import { computeFileProgress } from './engine';
import { createFrenchSeedState } from './seed.fr';

test('French locale seed and engine provide French progress steps, conflict error, and RBAC partner mask', () => {
  const frSeed = createFrenchSeedState();
  const funeralFile = frSeed.files.find((f) => f.id === 'file-funeral-118')!;
  const progress = computeFileProgress(frSeed, funeralFile, 'fr');
  assert.deepEqual(
    progress.steps.map((s) => s.label),
    ['Besoins', 'Devis', 'Validation', 'Partenaires', 'Logistique', 'Jour J', 'Clôture']
  );

  const agent1 = DEMO_ACTORS.find((a) => a.id === 'actor-agent-kossi')!;
  const agent2 = DEMO_ACTORS.find((a) => a.id === 'actor-agent-ama')!;
  const first = takeChargeEmergency(frSeed, 'emg-009', agent1, 'fr');
  assert.equal(first.ok, true);
  const second = takeChargeEmergency(first.state, 'emg-009', agent2, 'fr');
  assert.equal(second.ok, false);
  assert.equal(second.error, 'Cette demande vient d’être prise en charge par un autre agent.');

  const client = DEMO_ACTORS.find((a) => a.id === 'actor-client-mensah')!;
  const clientView = projectStateForRole(frSeed, client, 'fr');
  assert.ok(clientView.missions.every((m) => m.partnerName === 'Spécialiste désigné par l’agence'));
});
