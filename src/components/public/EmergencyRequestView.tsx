import React, { useState } from 'react';
import { AlertTriangle, CheckCircle2, PhoneCall, ShieldAlert } from 'lucide-react';
import { usePlatform } from '../../context/PlatformContext';

interface EmergencyRequestViewProps {
  onBackHome: () => void;
}

export const EmergencyRequestView: React.FC<EmergencyRequestViewProps> = ({ onBackHome }) => {
  const { state, dispatch, notifyToast, locale } = usePlatform();
  const fr = locale === 'fr';
  const [callerName, setCallerName] = useState('');
  const [phone, setPhone] = useState('');
  const [location, setLocation] = useState('');
  const [situation, setSituation] = useState(
    fr
      ? 'Décès récent — transfert et accompagnement familial immédiat requis'
      : 'Immediate bereavement — transfer & family guidance needed'
  );
  const [description, setDescription] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [createdRef, setCreatedRef] = useState<string | null>(null);

  const handleAlert = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    if (!phone.trim() || !location.trim()) {
      setError(
        fr
          ? 'Le numéro de téléphone et le lieu sont requis pour alerter la permanence.'
          : 'Phone number and location are required to alert the on-call desk.'
      );
      return;
    }
    setSubmitting(true);
    const res = await dispatch('TRIGGER_EMERGENCY', {
      callerName,
      phone,
      location,
      situation,
      description,
    });
    setSubmitting(false);
    if (res.ok && res.data?.reference) {
      setCreatedRef(String(res.data.reference));
      notifyToast(
        fr
          ? `Alerte urgente ${res.data.reference} transmise à la permanence.`
          : `Urgent alert ${res.data.reference} transmitted to on-call desk.`,
        'success'
      );
    } else {
      setError(res.error || (fr ? 'Impossible de transmettre l’alerte.' : 'Could not dispatch emergency alert.'));
    }
  };

  return (
    <div className="max-w-2xl mx-auto space-y-6 pb-16">
      <div className="rounded-xl border border-red-200 bg-red-50/70 p-4 flex items-start gap-3">
        <ShieldAlert className="w-5 h-5 text-red-700 shrink-0 mt-0.5" aria-hidden="true" />
        <div className="text-xs text-red-950 space-y-1">
          <p className="font-semibold">
            {fr ? 'Canal dédié d’assistance urgente (sans création de compte)' : 'Dedicated Urgent Assistance Channel (No Account Needed)'}
          </p>
          <p>
            {fr
              ? `L’alerte parvient immédiatement à notre cellule d’astreinte. Le délai d’escalade est paramétrable (${state.settings.emergencyEscalationDelayMinutes} min en démo) sans valoir d’engagement SLA contractuel.`
              : `Alerts reach our on-call coordinator desk immediately. Escalation delay is configurable (${state.settings.emergencyEscalationDelayMinutes} min demo setting) and is not presented as a contractual SLA.`}
          </p>
        </div>
      </div>

      {!createdRef ? (
        <form onSubmit={handleAlert} className="rounded-2xl border border-[#E5E0D8] bg-white p-6 space-y-5">
          <div className="space-y-1">
            <h1 className="font-display text-3xl font-semibold text-stone-900">
              {fr ? 'Demander une assistance funéraire urgente' : 'Request Urgent Bereavement Assistance'}
            </h1>
            <p className="text-sm text-stone-600">
              {fr
                ? 'Renseignez quatre informations essentielles pour qu’un coordinateur prenne le relais de façon exclusive et vous rappelle immédiatement.'
                : 'Share four essential details so a coordinator can take atomic charge and call you right back.'}
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <label className="block space-y-1">
              <span className="text-xs font-medium text-stone-700">{fr ? 'Téléphone *' : 'Phone Number *'}</span>
              <input
                type="tel"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="+228 90 ..."
                required
                className="w-full rounded-lg border border-stone-300 px-3 py-2 text-sm min-h-[44px]"
              />
            </label>
            <label className="block space-y-1">
              <span className="text-xs font-medium text-stone-700">{fr ? 'Votre nom (optionnel)' : 'Your Name (optional)'}</span>
              <input
                type="text"
                value={callerName}
                onChange={(e) => setCallerName(e.target.value)}
                placeholder={fr ? 'ex. M. Koffi' : 'e.g. M. Koffi'}
                className="w-full rounded-lg border border-stone-300 px-3 py-2 text-sm min-h-[44px]"
              />
            </label>
          </div>

          <label className="block space-y-1">
            <span className="text-xs font-medium text-stone-700">
              {fr ? 'Localisation actuelle (Hôpital / Domicile / Aéroport) *' : 'Current Location (Hospital / Home / Airport) *'}
            </span>
            <input
              type="text"
              value={location}
              onChange={(e) => setLocation(e.target.value)}
              placeholder={fr ? 'ex. CHU Campus, Lomé' : 'e.g. CHU Campus, Lomé'}
              required
              className="w-full rounded-lg border border-stone-300 px-3 py-2 text-sm min-h-[44px]"
            />
          </label>

          <label className="block space-y-1">
            <span className="text-xs font-medium text-stone-700">{fr ? 'Situation *' : 'Situation *'}</span>
            <select
              value={situation}
              onChange={(e) => setSituation(e.target.value)}
              className="w-full rounded-lg border border-stone-300 bg-white px-3 py-2 text-sm min-h-[44px]"
            >
              <option
                value={
                  fr
                    ? 'Décès récent — transfert et accompagnement familial immédiat requis'
                    : 'Immediate bereavement — transfer & family guidance needed'
                }
              >
                {fr
                  ? 'Décès récent — transfert et accompagnement familial immédiat requis'
                  : 'Immediate bereavement — transfer & family guidance needed'}
              </option>
              <option
                value={
                  fr
                    ? 'Arrivée rapatriement urgente / blocage douane aéroport Lomé LFW'
                    : 'Urgent repatriation arrival / customs issue at Lomé LFW'
                }
              >
                {fr
                  ? 'Arrivée rapatriement urgente / blocage douane aéroport Lomé LFW'
                  : 'Urgent repatriation arrival / customs issue at Lomé LFW'}
              </option>
              <option
                value={
                  fr
                    ? 'Aléa critique de cérémonie nécessitant un coordinateur sur place'
                    : 'Critical ceremony disruption requiring immediate coordinator'
                }
              >
                {fr
                  ? 'Aléa critique de cérémonie nécessitant un coordinateur sur place'
                  : 'Critical ceremony disruption requiring immediate coordinator'}
              </option>
            </select>
          </label>

          <label className="block space-y-1">
            <span className="text-xs font-medium text-stone-700">{fr ? 'Contexte succinct' : 'Brief Context'}</span>
            <textarea
              rows={3}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder={
                fr
                  ? 'Tout détail utile sur l’établissement, la morgue ou les proches présents...'
                  : 'Any immediate medical, mortuary, or family details...'
              }
              className="w-full rounded-lg border border-stone-300 px-3 py-2 text-sm"
            />
          </label>

          {error && (
            <p className="text-xs font-medium text-red-700 flex items-center gap-1.5">
              <AlertTriangle className="w-4 h-4 shrink-0" /> {error}
            </p>
          )}

          <button
            type="submit"
            disabled={submitting}
            className="w-full rounded-lg bg-red-700 py-3 px-5 text-sm font-semibold text-white hover:bg-red-800 transition-colors flex items-center justify-center gap-2 min-h-[48px] disabled:opacity-60"
          >
            <PhoneCall className="w-4 h-4" aria-hidden="true" />
            <span>
              {submitting
                ? fr ? 'Transmission en cours...' : 'Transmitting Alert...'
                : fr ? 'ALERTER L’AGENCE' : 'ALERT THE AGENCY'}
            </span>
          </button>
        </form>
      ) : (
        <div className="rounded-2xl border border-emerald-300 bg-white p-6 sm:p-8 space-y-5">
          <div className="flex items-start gap-3">
            <CheckCircle2 className="w-7 h-7 text-emerald-700 shrink-0" aria-hidden="true" />
            <div className="space-y-1">
              <p className="font-mono text-xs font-semibold text-red-800">
                {fr ? `Réf. Urgence : ${createdRef} · Statut : ALERTE ENVOYÉE` : `Emergency Ref: ${createdRef} · Status: ALERT SENT`}
              </p>
              <h2 className="font-display text-2xl font-semibold text-stone-900">
                {fr ? 'Cellule d’astreinte alertée' : 'On-Call Desk Alerted'}
              </h2>
              <p className="text-sm text-stone-600 leading-relaxed">
                {fr ? (
                  <>
                    Votre alerte figure désormais dans la file d’astreinte en direct. Basculez sur le rôle <strong>Agent</strong> dans la barre de démonstration puis cliquez sur <strong>JE PRENDS EN CHARGE</strong> pour verrouiller le traitement de manière atomique.
                  </>
                ) : (
                  <>
                    Your urgent alert has entered the live On-Call Desk. Switch to <strong>Agent</strong> in the demo bar to click <strong>I'M TAKING CHARGE</strong> and lock handling atomically.
                  </>
                )}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onBackHome}
            className="rounded-lg bg-stone-900 px-5 py-2.5 text-xs font-medium text-white hover:bg-stone-800 min-h-[44px]"
          >
            {fr ? 'Retour à l’accueil' : 'Return to Home'}
          </button>
        </div>
      )}
    </div>
  );
};
