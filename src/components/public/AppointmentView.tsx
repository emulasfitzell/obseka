import React, { useState } from 'react';
import { Calendar, CheckCircle2 } from 'lucide-react';
import { usePlatform } from '../../context/PlatformContext';
import { DomainType } from '../../domain/types';
import { getChannelLabel } from '../../i18n/translations';

export const AppointmentView: React.FC<{ onBackHome: () => void }> = ({ onBackHome }) => {
  const { dispatch, notifyToast, locale } = usePlatform();
  const fr = locale === 'fr';
  const [requesterName, setRequesterName] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [domain, setDomain] = useState<DomainType>(DomainType.FUNERAL);
  const [channel, setChannel] = useState<'AGENCY_LOME' | 'PHONE' | 'VIDEO'>('AGENCY_LOME');
  const [date, setDate] = useState('2026-11-30');
  const [timeSlot, setTimeSlot] = useState('10:30');
  const [topic, setTopic] = useState('');
  const [confirmedRef, setConfirmedRef] = useState<string | null>(null);
  const [error, setError] = useState('');

  const handleBook = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    const res = await dispatch('CREATE_APPOINTMENT', {
      requesterName,
      phone,
      email,
      domain,
      channel,
      date,
      timeSlot,
      topic,
    });
    if (res.ok && res.data?.reference) {
      setConfirmedRef(String(res.data.reference));
      notifyToast(
        fr ? `Rendez-vous ${res.data.reference} demandé.` : `Appointment ${res.data.reference} requested.`,
        'success'
      );
    } else {
      setError(res.error || (fr ? 'Impossible d’enregistrer le rendez-vous.' : 'Could not record appointment.'));
    }
  };

  return (
    <div className="max-w-2xl mx-auto space-y-6 pb-16">
      <div className="space-y-1">
        <p className="text-xs text-stone-500">
          {fr ? 'Entretien privé · Agence Lomé ou Visio Diaspora' : 'Private Consultation · Lomé or Remote Diaspora'}
        </p>
        <h1 className="font-display text-3xl sm:text-4xl font-semibold text-stone-900">
          {fr ? 'Planifier un rendez-vous de coordination' : 'Schedule a Coordination Briefing'}
        </h1>
        <p className="text-sm text-stone-600">
          {fr
            ? 'Rencontrez un conseiller Maison Sélom dans nos bureaux de Lomé, par téléphone ou par visioconférence pour les familles de la diaspora.'
            : 'Meet with a Maison Sélom advisor in our Lomé offices, by phone, or by video call for diaspora families.'}
        </p>
      </div>

      {!confirmedRef ? (
        <form onSubmit={handleBook} className="rounded-2xl border border-[#E5E0D8] bg-white p-6 space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <label className="block space-y-1">
              <span className="text-xs font-medium text-stone-700">{fr ? 'Nom complet *' : 'Full Name *'}</span>
              <input
                type="text"
                required
                value={requesterName}
                onChange={(e) => setRequesterName(e.target.value)}
                className="w-full rounded-lg border border-stone-300 px-3 py-2 text-sm min-h-[42px]"
              />
            </label>
            <label className="block space-y-1">
              <span className="text-xs font-medium text-stone-700">{fr ? 'Téléphone / WhatsApp *' : 'Phone / WhatsApp *'}</span>
              <input
                type="tel"
                required
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="+228 / +33 ..."
                className="w-full rounded-lg border border-stone-300 px-3 py-2 text-sm min-h-[42px]"
              />
            </label>
            <label className="block space-y-1">
              <span className="text-xs font-medium text-stone-700">{fr ? 'Domaine de l’événement' : 'Event Domain'}</span>
              <select
                value={domain}
                onChange={(e) => setDomain(e.target.value as DomainType)}
                className="w-full rounded-lg border border-stone-300 bg-white px-3 py-2 text-sm min-h-[42px]"
              >
                <option value={DomainType.FUNERAL}>{fr ? 'Obsèques & Rapatriement' : 'Funeral & Repatriation'}</option>
                <option value={DomainType.FAMILY_FESTIVE}>{fr ? 'Mariage & Célébration familiale' : 'Wedding & Family Celebration'}</option>
                <option value={DomainType.PROFESSIONAL}>{fr ? 'Professionnel & Institutionnel' : 'Corporate & Institutional'}</option>
              </select>
            </label>
            <label className="block space-y-1">
              <span className="text-xs font-medium text-stone-700">{fr ? 'Format de rendez-vous' : 'Meeting Mode'}</span>
              <select
                value={channel}
                onChange={(e) => setChannel(e.target.value as 'AGENCY_LOME' | 'PHONE' | 'VIDEO')}
                className="w-full rounded-lg border border-stone-300 bg-white px-3 py-2 text-sm min-h-[42px]"
              >
                <option value="AGENCY_LOME">{fr ? 'En personne — Agence de Lomé' : 'In-Person — Lomé Agency'}</option>
                <option value="VIDEO">{fr ? 'Visioconférence (Diaspora / International)' : 'Video Call (Diaspora / International)'}</option>
                <option value="PHONE">{fr ? 'Entretien téléphonique' : 'Phone Briefing'}</option>
              </select>
            </label>
            <label className="block space-y-1">
              <span className="text-xs font-medium text-stone-700">{fr ? 'Date souhaitée *' : 'Preferred Date *'}</span>
              <input
                type="date"
                required
                value={date}
                onChange={(e) => setDate(e.target.value)}
                className="w-full rounded-lg border border-stone-300 px-3 py-2 text-sm min-h-[42px]"
              />
            </label>
            <label className="block space-y-1">
              <span className="text-xs font-medium text-stone-700">{fr ? 'Créneau horaire' : 'Time Slot'}</span>
              <select
                value={timeSlot}
                onChange={(e) => setTimeSlot(e.target.value)}
                className="w-full rounded-lg border border-stone-300 bg-white px-3 py-2 text-sm min-h-[42px]"
              >
                <option value="09:00">09:00</option>
                <option value="10:30">10:30</option>
                <option value="14:30">14:30</option>
                <option value="16:30">16:30</option>
              </select>
            </label>
          </div>
          <label className="block space-y-1">
            <span className="text-xs font-medium text-stone-700">{fr ? 'E-mail (optionnel)' : 'Email (optional)'}</span>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full rounded-lg border border-stone-300 px-3 py-2 text-sm min-h-[42px]"
            />
          </label>
          <label className="block space-y-1">
            <span className="text-xs font-medium text-stone-700">{fr ? 'Objet de l’entretien' : 'Brief Topic'}</span>
            <textarea
              rows={2}
              value={topic}
              onChange={(e) => setTopic(e.target.value)}
              placeholder={
                fr
                  ? 'ex. Échanger sur le lieu de la veillée familiale et les formalités de rapatriement...'
                  : 'e.g. Discussing family vigil venue and repatriation logistics...'
              }
              className="w-full rounded-lg border border-stone-300 px-3 py-2 text-sm"
            />
          </label>
          {error && <p className="text-xs text-red-700 font-medium">{error}</p>}
          <button
            type="submit"
            className="inline-flex items-center justify-center gap-2 rounded-lg bg-stone-900 px-5 py-2.5 text-xs font-medium text-white hover:bg-stone-800 min-h-[44px]"
          >
            <Calendar className="w-4 h-4" /> {fr ? 'Demander le rendez-vous' : 'Request Appointment'}
          </button>
        </form>
      ) : (
        <div className="rounded-2xl border border-emerald-300 bg-white p-6 space-y-4">
          <div className="flex items-start gap-3">
            <CheckCircle2 className="w-6 h-6 text-emerald-700 shrink-0" />
            <div>
              <p className="font-mono text-xs font-semibold text-emerald-800">
                {fr ? `Référence : ${confirmedRef} · DEMANDÉ` : `Reference: ${confirmedRef} · REQUESTED`}
              </p>
              <h2 className="font-display text-2xl font-semibold text-stone-900 mt-1">
                {fr ? 'Demande de rendez-vous enregistrée' : 'Consultation Request Logged'}
              </h2>
              <p className="text-sm text-stone-600 mt-1">
                {fr
                  ? `Un conseiller confirmera votre rendez-vous (${getChannelLabel(locale, channel)}) le ${date} à ${timeSlot}.`
                  : `An advisor will confirm your ${getChannelLabel(locale, channel)} appointment for ${date} at ${timeSlot}.`}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onBackHome}
            className="rounded-lg bg-stone-900 px-4 py-2 text-xs font-medium text-white min-h-[40px]"
          >
            {fr ? 'Retour à l’accueil' : 'Back to Home'}
          </button>
        </div>
      )}
    </div>
  );
};
