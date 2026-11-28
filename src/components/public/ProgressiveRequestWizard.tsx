import React, { useState } from 'react';
import { ArrowLeft, ArrowRight, CheckCircle2, Info } from 'lucide-react';
import { usePlatform } from '../../context/PlatformContext';
import { DomainType } from '../../domain/types';
import { getDomainLabel } from '../../i18n/translations';

interface ProgressiveRequestWizardProps {
  initialDomain?: DomainType;
  initialServiceId?: string;
  onDone: () => void;
}

export const ProgressiveRequestWizard: React.FC<ProgressiveRequestWizardProps> = ({
  initialDomain,
  initialServiceId,
  onDone,
}) => {
  const { state, dispatch, notifyToast, locale } = usePlatform();
  const fr = locale === 'fr';

  const [step, setStep] = useState<1 | 2 | 3 | 4>(initialDomain ? 2 : 1);
  const [domain, setDomain] = useState<DomainType>(initialDomain ?? DomainType.FUNERAL);
  const [eventType, setEventType] = useState<string>(
    initialDomain === DomainType.FAMILY_FESTIVE
      ? fr ? 'Cérémonie de mariage & Réception' : 'Wedding Ceremony & Reception'
      : initialDomain === DomainType.PROFESSIONAL
      ? fr ? 'Afterwork d’entreprise' : 'Corporate Afterwork'
      : fr ? 'Obsèques & Cérémonie d’hommage' : 'Funeral & Memorial Service'
  );
  const [desiredServiceId, setDesiredServiceId] = useState<string>(initialServiceId ?? '');
  const [preferredDate, setPreferredDate] = useState('');
  const [location, setLocation] = useState('');
  const [description, setDescription] = useState('');

  // Adaptive context answers
  const [deceasedName, setDeceasedName] = useState('');
  const [repatriationNeeded, setRepatriationNeeded] = useState(
    fr ? 'Non — cérémonie locale au Togo' : 'No — local ceremony in Togo'
  );
  const [preferredRite, setPreferredRite] = useState(
    fr ? 'Liturgie chrétienne / paroissiale' : 'Christian / Parish Liturgy'
  );
  const [coupleNames, setCoupleNames] = useState('');
  const [guestCount, setGuestCount] = useState('120');
  const [companyName, setCompanyName] = useState('');
  const [avNeeds, setAvNeeds] = useState(
    fr ? 'Microphones sans fil & sonorisation d’ambiance' : 'Wireless microphones & ambient sound'
  );

  // Contact step (Step 3)
  const [firstName, setFirstName] = useState('');
  const [lastName, setLastName] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [urgency, setUrgency] = useState<'STANDARD' | 'HIGH' | 'IMMEDIATE'>('STANDARD');
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [confirmedRef, setConfirmedRef] = useState<string | null>(null);

  const selectDomainChoice = (d: DomainType, defaultType: string) => {
    setDomain(d);
    setEventType(defaultType);
    setStep(2);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');
    if (!firstName.trim() || !lastName.trim() || !phone.trim() || !location.trim()) {
      setErrorMsg(
        fr
          ? 'Veuillez renseigner tous les champs obligatoires marqués d’un *.'
          : 'Please complete all required fields marked with *.'
      );
      return;
    }

    const contextualAnswers: Record<string, string> =
      domain === DomainType.FUNERAL
        ? fr
          ? {
              'Nom du défunt': deceasedName || 'À confirmer lors de l’entretien',
              'Rapatriement requis': repatriationNeeded,
              'Rite souhaité': preferredRite,
            }
          : {
              'Deceased Name': deceasedName || 'To be confirmed in briefing',
              'Repatriation Needed': repatriationNeeded,
              'Preferred Rite': preferredRite,
            }
        : domain === DomainType.FAMILY_FESTIVE
        ? fr
          ? {
              'Couple / Personne honorée': coupleNames || 'À confirmer',
              'Invités estimés': guestCount || '100',
            }
          : {
              'Honoree / Couple': coupleNames || 'To be confirmed',
              'Estimated Guests': guestCount || '100',
            }
        : fr
        ? {
            'Organisation': companyName || 'À confirmer',
            'Participants estimés': guestCount || '80',
            'Besoins techniques / AV': avNeeds,
          }
        : {
            'Organization': companyName || 'To be confirmed',
            'Estimated Participants': guestCount || '80',
            'Technical / AV Needs': avNeeds,
          };

    setSubmitting(true);
    const res = await dispatch('CREATE_REQUEST', {
      firstName,
      lastName,
      phone,
      email,
      domain,
      eventType,
      desiredServiceId: desiredServiceId || undefined,
      preferredDate: preferredDate || undefined,
      location,
      urgency,
      description,
      contextualAnswers,
    });
    setSubmitting(false);

    if (res.ok && res.data?.reference) {
      setConfirmedRef(String(res.data.reference));
      setStep(4);
      notifyToast(
        fr
          ? `Demande ${res.data.reference} transmise au bureau de coordination.`
          : `Request ${res.data.reference} received by agency desk.`,
        'success'
      );
    } else {
      setErrorMsg(res.error || (fr ? 'Impossible d’enregistrer la demande.' : 'Unable to submit request.'));
    }
  };

  return (
    <div className="max-w-3xl mx-auto space-y-6 pb-16">
      <div className="space-y-2">
        <p className="text-xs text-stone-500">
          {fr ? 'Sans création de compte · Recueil adaptatif des besoins' : 'No Account Required · Adaptive Needs Intake'}
        </p>
        <h1 className="font-display text-3xl sm:text-4xl font-semibold text-stone-900">
          {step === 4
            ? fr ? 'Demande enregistrée pour qualification' : 'Request Recorded for Qualification'
            : fr ? 'Dites-nous ce que vous souhaitez organiser' : 'Tell Us What You Wish to Organize'}
        </h1>
        <p className="text-sm text-stone-600">
          {step === 1 && (fr ? 'Étape 1 sur 3 — Choisissez le type d’événement afin d’adapter les questions.' : 'Step 1 of 3 — Select the nature of your event so we only ask relevant questions.')}
          {step === 2 && (fr ? 'Étape 2 sur 3 — Précisions contextuelles propres à votre domaine.' : 'Step 2 of 3 — Contextual details tailored to your selected domain.')}
          {step === 3 && (fr ? 'Étape 3 sur 3 — Vos coordonnées pour un échange serein avec un coordinateur.' : 'Step 3 of 3 — How our coordinator can reach you calmly.')}
          {step === 4 && (fr ? 'Votre demande est entrée dans la file de qualification de l’agence.' : 'Your request has entered our coordination queue.')}
        </p>
      </div>

      {/* Stepper Indicator */}
      {step < 4 && (
        <div className="grid grid-cols-3 gap-2">
          {[
            { n: 1, label: fr ? '1. Domaine' : '1. Domain' },
            { n: 2, label: fr ? '2. Contexte' : '2. Context' },
            { n: 3, label: fr ? '3. Coordonnées' : '3. Contact' },
          ].map((s) => (
            <div
              key={s.n}
              className={`rounded-lg border px-3 py-2 text-xs font-medium text-center ${
                step === s.n
                  ? 'border-[#0F5146] bg-[#0F5146] text-white'
                  : step > s.n
                  ? 'border-emerald-300 bg-emerald-50 text-emerald-900'
                  : 'border-[#E3DFD6] bg-white text-stone-500'
              }`}
            >
              {s.label}
            </div>
          ))}
        </div>
      )}

      {/* Step 1: Domain & Event Type */}
      {step === 1 && (
        <div className="rounded-2xl border border-[#E3DFD6] bg-white p-6 space-y-4">
          <h2 className="text-base font-semibold text-[#162421]">
            {fr ? 'Que souhaitez-vous organiser ?' : 'What would you like to organize?'}
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <button
              type="button"
              onClick={() =>
                selectDomainChoice(DomainType.FUNERAL, fr ? 'Obsèques & Cérémonie d’hommage' : 'Funeral & Memorial Service')
              }
              className="text-left rounded-xl border border-[#CBE0D8] bg-[#EFF6F3]/60 p-4 hover:border-[#0F5146] hover:bg-[#EFF6F3] transition-colors space-y-1"
            >
              <p className="text-sm font-semibold text-[#0F5146]">
                {fr ? 'Obsèques & Accompagnement funéraire' : 'Funeral & Memorial Care'}
              </p>
              <p className="text-xs text-stone-700">
                {fr ? 'Veillée, chapelle, inhumation, hommage floral ou rapatriement.' : 'Vigil, chapel, burial coordination, floral tribute, or repatriation.'}
              </p>
            </button>
            <button
              type="button"
              onClick={() =>
                selectDomainChoice(DomainType.FAMILY_FESTIVE, fr ? 'Cérémonie de mariage & Réception' : 'Wedding Ceremony & Reception')
              }
              className="text-left rounded-xl border border-[#F2D5A5] bg-[#FFF8EB]/70 p-4 hover:border-[#C2410C] hover:bg-[#FFF8EB] transition-colors space-y-1"
            >
              <p className="text-sm font-semibold text-[#B45309]">{fr ? 'Mariage' : 'Wedding'}</p>
              <p className="text-xs text-stone-700">
                {fr ? 'Cérémonie, réception en cour arborée, traiteur, scénographie et suivi RSVP.' : 'Ceremony, courtyard reception, catering, scenography & guest tracking.'}
              </p>
            </button>
            <button
              type="button"
              onClick={() =>
                selectDomainChoice(
                  DomainType.FAMILY_FESTIVE,
                  fr ? 'Anniversaire / Levée de deuil / Réception familiale' : 'Birthday / End-of-Mourning / Family Gathering'
                )
              }
              className="text-left rounded-xl border border-[#F2D5A5] bg-[#FFFDF7] p-4 hover:border-[#C2410C] hover:bg-[#FFF8EB] transition-colors space-y-1"
            >
              <p className="text-sm font-semibold text-[#C2410C]">
                {fr ? 'Anniversaire, Baptême ou Réception familiale' : 'Birthday, Baptism or Family Gala'}
              </p>
              <p className="text-xs text-stone-700">
                {fr ? 'Célébration privée, réception de fin de deuil ou dîner familial.' : 'Private celebration, end-of-mourning reception, or milestone dinner.'}
              </p>
            </button>
            <button
              type="button"
              onClick={() =>
                selectDomainChoice(
                  DomainType.PROFESSIONAL,
                  fr ? 'Afterwork d’entreprise (80+ pers.)' : 'Corporate Afterwork (80+ pax)'
                )
              }
              className="text-left rounded-xl border border-[#CBD8EC] bg-[#EFF4FB]/70 p-4 hover:border-[#1E40AF] hover:bg-[#EFF4FB] transition-colors space-y-1"
            >
              <p className="text-sm font-semibold text-[#1E40AF]">
                {fr ? 'Afterwork, Séminaire ou Événement d’entreprise' : 'Afterwork, Seminar or Corporate Event'}
              </p>
              <p className="text-xs text-stone-700">
                {fr ? 'Réception corporate, régie AV de conférence, lancement ou événement institutionnel.' : 'Executive reception, conference AV, launch, or institutional event.'}
              </p>
            </button>
          </div>
        </div>
      )}

      {/* Step 2: Adaptive Context Questions */}
      {step === 2 && (
        <div className="rounded-2xl border border-[#E5E0D8] bg-white p-6 space-y-5">
          <div className="flex items-center justify-between gap-3">
            <div>
              <p className="text-xs text-stone-500">
                {fr ? 'Formulaire adaptatif' : 'Adaptive Form'} · {getDomainLabel(locale, domain)}
              </p>
              <h2 className="text-lg font-semibold text-stone-900">{eventType}</h2>
            </div>
            <button
              type="button"
              onClick={() => setStep(1)}
              className="text-xs text-stone-600 underline hover:text-stone-900"
            >
              {fr ? 'Changer de type' : 'Change type'}
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <label className="block space-y-1">
              <span className="text-xs font-medium text-stone-700">
                {fr ? 'Lieu / Quartier de l’événement *' : 'Event Location / Neighborhood *'}
              </span>
              <input
                type="text"
                value={location}
                onChange={(e) => setLocation(e.target.value)}
                placeholder={fr ? 'ex. Tokoin, Lomé ou Baguida' : 'e.g. Tokoin, Lomé or Baguida'}
                className="w-full rounded-lg border border-stone-300 px-3 py-2 text-sm min-h-[42px]"
                required
              />
            </label>
            <label className="block space-y-1">
              <span className="text-xs font-medium text-stone-700">
                {fr ? 'Date envisagée (optionnel)' : 'Target Date (optional)'}
              </span>
              <input
                type="date"
                value={preferredDate}
                onChange={(e) => setPreferredDate(e.target.value)}
                className="w-full rounded-lg border border-stone-300 px-3 py-2 text-sm min-h-[42px]"
              />
            </label>
          </div>

          {domain === DomainType.FUNERAL && (
            <div className="rounded-xl border border-[#E5E0D8] bg-[#F9F8F6] p-4 space-y-4">
              <p className="text-xs font-medium text-stone-700">
                {fr
                  ? 'Précisions funéraires (nous permettent de désigner un coordinateur spécialisé et attentif)'
                  : 'Funeral & Family Care Details (helps us assign a sensitive, specialized coordinator)'}
              </p>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <label className="block space-y-1">
                  <span className="text-xs font-medium text-stone-700">
                    {fr ? 'Nom du défunt (optionnel)' : 'Name of the Deceased (optional)'}
                  </span>
                  <input
                    type="text"
                    value={deceasedName}
                    onChange={(e) => setDeceasedName(e.target.value)}
                    placeholder={fr ? 'Nom complet si vous souhaitez le partager' : 'Full name if ready to share'}
                    className="w-full rounded-lg border border-stone-300 bg-white px-3 py-2 text-sm min-h-[42px]"
                  />
                </label>
                <label className="block space-y-1">
                  <span className="text-xs font-medium text-stone-700">
                    {fr ? 'Rapatriement nécessaire ?' : 'Repatriation Needed?'}
                  </span>
                  <select
                    value={repatriationNeeded}
                    onChange={(e) => setRepatriationNeeded(e.target.value)}
                    className="w-full rounded-lg border border-stone-300 bg-white px-3 py-2 text-sm min-h-[42px]"
                  >
                    <option value={fr ? 'Non — cérémonie locale au Togo' : 'No — local ceremony in Togo'}>
                      {fr ? 'Non — cérémonie locale au Togo' : 'No — local ceremony in Togo'}
                    </option>
                    <option value={fr ? 'Oui — rapatriement international vers Lomé' : 'Yes — international repatriation to Lomé'}>
                      {fr ? 'Oui — rapatriement international vers Lomé' : 'Yes — international repatriation to Lomé'}
                    </option>
                    <option value={fr ? 'Incertain — besoin de conseil consulaire' : 'Unsure — need consular guidance'}>
                      {fr ? 'Incertain — besoin de conseil consulaire' : 'Unsure — need consular guidance'}
                    </option>
                  </select>
                </label>
                <label className="block space-y-1 sm:col-span-2">
                  <span className="text-xs font-medium text-stone-700">
                    {fr ? 'Rite / Tradition de la cérémonie' : 'Ceremony Rite / Tradition'}
                  </span>
                  <select
                    value={preferredRite}
                    onChange={(e) => setPreferredRite(e.target.value)}
                    className="w-full rounded-lg border border-stone-300 bg-white px-3 py-2 text-sm min-h-[42px]"
                  >
                    <option value={fr ? 'Liturgie chrétienne / paroissiale' : 'Christian / Parish Liturgy'}>
                      {fr ? 'Liturgie chrétienne / paroissiale' : 'Christian / Parish Liturgy'}
                    </option>
                    <option value={fr ? 'Prière musulmane (Janazah) & recueillement' : 'Muslim Janazah & Family Prayer'}>
                      {fr ? 'Prière musulmane (Janazah) & recueillement' : 'Muslim Janazah & Family Prayer'}
                    </option>
                    <option value={fr ? 'Hommage traditionnel / civil' : 'Traditional / Civil Tribute'}>
                      {fr ? 'Hommage traditionnel / civil' : 'Traditional / Civil Tribute'}
                    </option>
                    <option value={fr ? 'Mixte ou à définir ensemble' : 'Mixed or To Be Defined'}>
                      {fr ? 'Mixte ou à définir ensemble' : 'Mixed or To Be Defined'}
                    </option>
                  </select>
                </label>
              </div>
            </div>
          )}

          {domain === DomainType.FAMILY_FESTIVE && (
            <div className="rounded-xl border border-[#E5E0D8] bg-[#F9F8F6] p-4 space-y-4">
              <p className="text-xs font-medium text-stone-700">
                {fr ? 'Cadre de la célébration' : 'Celebration Scope'}
              </p>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <label className="block space-y-1">
                  <span className="text-xs font-medium text-stone-700">
                    {fr ? 'Nom(s) du couple ou de la personne honorée' : 'Couple or Honoree Name(s)'}
                  </span>
                  <input
                    type="text"
                    value={coupleNames}
                    onChange={(e) => setCoupleNames(e.target.value)}
                    placeholder={fr ? 'ex. Afi & Kodjo' : 'e.g. Afi & Kodjo'}
                    className="w-full rounded-lg border border-stone-300 bg-white px-3 py-2 text-sm min-h-[42px]"
                  />
                </label>
                <label className="block space-y-1">
                  <span className="text-xs font-medium text-stone-700">
                    {fr ? 'Nombre d’invités estimé' : 'Estimated Guests'}
                  </span>
                  <input
                    type="number"
                    value={guestCount}
                    onChange={(e) => setGuestCount(e.target.value)}
                    className="w-full rounded-lg border border-stone-300 bg-white px-3 py-2 text-sm min-h-[42px]"
                  />
                </label>
              </div>
            </div>
          )}

          {domain === DomainType.PROFESSIONAL && (
            <div className="rounded-xl border border-[#E5E0D8] bg-[#F9F8F6] p-4 space-y-4">
              <p className="text-xs font-medium text-stone-700">
                {fr ? 'Cadre institutionnel & technique' : 'Corporate & Technical Scope'}
              </p>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <label className="block space-y-1">
                  <span className="text-xs font-medium text-stone-700">
                    {fr ? 'Entreprise / Institution' : 'Organization / Company'}
                  </span>
                  <input
                    type="text"
                    value={companyName}
                    onChange={(e) => setCompanyName(e.target.value)}
                    placeholder={fr ? 'Nom de l’organisation' : 'Company or institution name'}
                    className="w-full rounded-lg border border-stone-300 bg-white px-3 py-2 text-sm min-h-[42px]"
                  />
                </label>
                <label className="block space-y-1">
                  <span className="text-xs font-medium text-stone-700">
                    {fr ? 'Participants attendus' : 'Expected Participants'}
                  </span>
                  <input
                    type="number"
                    value={guestCount}
                    onChange={(e) => setGuestCount(e.target.value)}
                    className="w-full rounded-lg border border-stone-300 bg-white px-3 py-2 text-sm min-h-[42px]"
                  />
                </label>
                <label className="block space-y-1 sm:col-span-2">
                  <span className="text-xs font-medium text-stone-700">
                    {fr ? 'Besoins audiovisuels & accueil' : 'Audio-Visual & Hospitality Focus'}
                  </span>
                  <input
                    type="text"
                    value={avNeeds}
                    onChange={(e) => setAvNeeds(e.target.value)}
                    className="w-full rounded-lg border border-stone-300 bg-white px-3 py-2 text-sm min-h-[42px]"
                  />
                </label>
              </div>
            </div>
          )}

          <label className="block space-y-1">
            <span className="text-xs font-medium text-stone-700">
              {fr ? 'Prestation issue du catalogue (optionnel)' : 'Specific Service From Catalogue (optional)'}
            </span>
            <select
              value={desiredServiceId}
              onChange={(e) => setDesiredServiceId(e.target.value)}
              className="w-full rounded-lg border border-stone-300 bg-white px-3 py-2 text-sm min-h-[42px]"
            >
              <option value="">
                {fr ? 'Coordination globale — composer le programme avec l’agent' : 'General coordination — build service package with agent'}
              </option>
              {state.catalogue
                .filter((c) => c.domain === domain)
                .map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.title}
                  </option>
                ))}
            </select>
          </label>

          <label className="block space-y-1">
            <span className="text-xs font-medium text-stone-700">
              {fr ? 'Résumé de la situation (optionnel)' : 'Situation Summary (optional)'}
            </span>
            <textarea
              rows={3}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder={
                fr
                  ? 'Précisez tout contexte, contrainte horaire ou attente familiale particulière...'
                  : 'Share any context, timing constraints, or sensitive family expectations...'
              }
              className="w-full rounded-lg border border-stone-300 px-3 py-2 text-sm"
            />
          </label>

          <div className="flex items-center justify-between pt-2">
            <button
              type="button"
              onClick={() => setStep(1)}
              className="inline-flex items-center gap-1.5 rounded-lg border border-stone-300 px-4 py-2.5 text-xs font-medium text-stone-800 hover:bg-stone-100 min-h-[44px]"
            >
              <ArrowLeft className="w-4 h-4" /> {fr ? 'Retour' : 'Back'}
            </button>
            <button
              type="button"
              onClick={() => {
                if (!location.trim()) {
                  setErrorMsg(
                    fr
                      ? 'Veuillez saisir un lieu avant de passer à l’étape suivante.'
                      : 'Please enter an event location before continuing.'
                  );
                  return;
                }
                setErrorMsg('');
                setStep(3);
              }}
              className="inline-flex items-center gap-1.5 rounded-lg bg-stone-900 px-5 py-2.5 text-xs font-medium text-white hover:bg-stone-800 min-h-[44px]"
            >
              {fr ? 'Continuer' : 'Continue'} <ArrowRight className="w-4 h-4" />
            </button>
          </div>
          {errorMsg && <p className="text-xs text-red-700 font-medium">{errorMsg}</p>}
        </div>
      )}

      {/* Step 3: Contact Details */}
      {step === 3 && (
        <form onSubmit={handleSubmit} className="rounded-2xl border border-[#E5E0D8] bg-white p-6 space-y-5">
          <h2 className="text-lg font-semibold text-stone-900">
            {fr ? 'Vos coordonnées de contact' : 'Your Contact Coordinates'}
          </h2>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <label className="block space-y-1">
              <span className="text-xs font-medium text-stone-700">{fr ? 'Prénom *' : 'First Name *'}</span>
              <input
                type="text"
                value={firstName}
                onChange={(e) => setFirstName(e.target.value)}
                required
                className="w-full rounded-lg border border-stone-300 px-3 py-2 text-sm min-h-[42px]"
              />
            </label>
            <label className="block space-y-1">
              <span className="text-xs font-medium text-stone-700">{fr ? 'Nom *' : 'Last Name *'}</span>
              <input
                type="text"
                value={lastName}
                onChange={(e) => setLastName(e.target.value)}
                required
                className="w-full rounded-lg border border-stone-300 px-3 py-2 text-sm min-h-[42px]"
              />
            </label>
            <label className="block space-y-1">
              <span className="text-xs font-medium text-stone-700">{fr ? 'Téléphone / WhatsApp *' : 'Phone / WhatsApp Number *'}</span>
              <input
                type="tel"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="+228 90 ..."
                required
                className="w-full rounded-lg border border-stone-300 px-3 py-2 text-sm min-h-[42px]"
              />
            </label>
            <label className="block space-y-1">
              <span className="text-xs font-medium text-stone-700">{fr ? 'E-mail (optionnel)' : 'Email (optional)'}</span>
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="nom@exemple.com"
                className="w-full rounded-lg border border-stone-300 px-3 py-2 text-sm min-h-[42px]"
              />
            </label>
          </div>

          <label className="block space-y-1">
            <span className="text-xs font-medium text-stone-700">{fr ? 'Degré d’urgence' : 'Timeline Sensitivity'}</span>
            <select
              value={urgency}
              onChange={(e) => setUrgency(e.target.value as 'STANDARD' | 'HIGH' | 'IMMEDIATE')}
              className="w-full rounded-lg border border-stone-300 bg-white px-3 py-2 text-sm min-h-[42px]"
            >
              <option value="STANDARD">
                {fr ? 'Standard — réponse aux heures ouvrables' : 'Standard — response during business hours'}
              </option>
              <option value="HIGH">
                {fr ? 'Prioritaire — événement sous 7 jours' : 'Priority — event within 7 days'}
              </option>
              <option value="IMMEDIATE">
                {fr ? 'Immédiat — famille endeuillée nécessitant un rappel rapide' : 'Immediate — bereaved family needing rapid call-back'}
              </option>
            </select>
          </label>

          <div className="rounded-lg border border-[#E5E0D8] bg-[#F9F8F6] p-3.5 flex items-start gap-2.5 text-xs text-stone-700">
            <Info className="w-4 h-4 text-stone-500 shrink-0 mt-0.5" aria-hidden="true" />
            <span>
              {fr ? (
                <>
                  L’envoi de ce formulaire enregistre une <strong>demande à qualifier</strong>. Il ne génère ni contrat, ni facture, ni mission partenaire tant que vous n’avez pas validé un devis officiel.
                </>
              ) : (
                <>
                  Submitting this form registers a <strong>Request for Qualification</strong>. It does not generate a binding contract, invoice, or partner mission until reviewed with you and confirmed via a formal Quote.
                </>
              )}
            </span>
          </div>

          {errorMsg && <p className="text-xs text-red-700 font-medium">{errorMsg}</p>}

          <div className="flex items-center justify-between pt-2">
            <button
              type="button"
              onClick={() => setStep(2)}
              className="inline-flex items-center gap-1.5 rounded-lg border border-stone-300 px-4 py-2.5 text-xs font-medium text-stone-800 hover:bg-stone-100 min-h-[44px]"
            >
              <ArrowLeft className="w-4 h-4" /> {fr ? 'Retour' : 'Back'}
            </button>
            <button
              type="submit"
              disabled={submitting}
              className="inline-flex items-center gap-1.5 rounded-lg bg-stone-900 px-5 py-2.5 text-xs font-medium text-white hover:bg-stone-800 disabled:opacity-60 min-h-[44px]"
            >
              {submitting
                ? fr ? 'Enregistrement...' : 'Recording Request...'
                : fr ? 'Envoyer la demande' : 'Submit Request'}
            </button>
          </div>
        </form>
      )}

      {/* Step 4: Confirmation */}
      {step === 4 && confirmedRef && (
        <div className="rounded-2xl border border-emerald-300 bg-white p-6 sm:p-8 space-y-5">
          <div className="flex items-start gap-3">
            <CheckCircle2 className="w-7 h-7 text-emerald-700 shrink-0 mt-0.5" aria-hidden="true" />
            <div className="space-y-1">
              <p className="font-mono text-xs font-semibold text-emerald-800">
                {fr ? `Référence : ${confirmedRef} · Statut : REÇUE` : `Reference: ${confirmedRef} · Status: RECEIVED`}
              </p>
              <h2 className="font-display text-2xl font-semibold text-stone-900">
                {fr ? 'Votre demande a bien été reçue' : 'Your Request Has Been Received'}
              </h2>
              <p className="text-sm text-stone-600 leading-relaxed">
                {fr
                  ? 'Un coordinateur de l’agence a été notifié pour qualifier votre besoin en dossier structuré. Aucun engagement contractuel ni financier n’a été créé à ce stade.'
                  : 'An agency coordinator has been notified and will qualify your need into a structured Event File. No contract or payment commitment has been created at this stage.'}
              </p>
            </div>
          </div>

          <div className="rounded-xl border border-[#E5E0D8] bg-[#F9F8F6] p-4 text-xs text-stone-700 space-y-1">
            <p>
              {fr ? (
                <>
                  <strong>Étape suivante :</strong> Basculez vers le rôle <strong>Agent</strong> dans le sélecteur en haut pour qualifier <span className="font-mono">{confirmedRef}</span> en dossier actif.
                </>
              ) : (
                <>
                  <strong>Next step:</strong> Switch to the <strong>Agent</strong> role in the top demo switcher to qualify <span className="font-mono">{confirmedRef}</span> into a live Event File.
                </>
              )}
            </p>
          </div>

          <button
            type="button"
            onClick={onDone}
            className="rounded-lg bg-stone-900 px-5 py-2.5 text-xs font-medium text-white hover:bg-stone-800 min-h-[44px]"
          >
            {fr ? 'Retour à l’accueil' : 'Return to Home'}
          </button>
        </div>
      )}
    </div>
  );
};
