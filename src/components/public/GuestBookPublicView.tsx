import React, { useState } from 'react';
import { BookOpen, CheckCircle2, Eye, Lock, Send, Shield } from 'lucide-react';
import { usePlatform } from '../../context/PlatformContext';
import { ContributionStatus, GuestBookAccessMode, GuestBookStatus } from '../../domain/types';
import { getAccessModeLabel, getStatusLabel } from '../../i18n/translations';
import { QrCodeCard } from '../shared/QrCodeCard';
import { SafeImage } from '../shared/SafeImage';
import { StatusBadge } from '../shared/StatusBadge';

export const GuestBookPublicView: React.FC<{ initialCode?: string }> = ({ initialCode }) => {
  const { state, dispatch, notifyToast, locale } = usePlatform();
  const fr = locale === 'fr';
  const [accessInput, setAccessInput] = useState(initialCode || 'MNS-2026');

  const activeBook =
    state.guestBooks.find((g) => g.accessCode.toLowerCase() === accessInput.trim().toLowerCase()) ||
    state.guestBooks[0];

  const [authorName, setAuthorName] = useState('');
  const [relationship, setRelationship] = useState('');
  const [message, setMessage] = useState('');
  const [selectedPhoto, setSelectedPhoto] = useState('');
  const [consent, setConsent] = useState(true);
  const [previewMode, setPreviewMode] = useState(false);
  const [submittedState, setSubmittedState] = useState<ContributionStatus | null>(null);
  const [error, setError] = useState('');

  if (!activeBook) {
    return (
      <div className="max-w-2xl mx-auto rounded-2xl border border-[#E5E0D8] bg-white p-8 text-center space-y-2">
        <Lock className="w-6 h-6 text-stone-500 mx-auto" />
        <h2 className="font-display text-2xl font-semibold text-stone-900">
          {fr ? 'Livre d’or indisponible' : 'Guest Book Unavailable'}
        </h2>
        <p className="text-sm text-stone-600">
          {fr ? 'Aucun livre d’or actif ne correspond à ce code d’accès.' : 'No active guest book matches that access code.'}
        </p>
      </div>
    );
  }

  const publishedEntries = state.guestBookContributions.filter(
    (c) => c.guestBookId === activeBook.id && c.status === ContributionStatus.PUBLISHED
  );

  const canContribute =
    activeBook.status === GuestBookStatus.ACTIVE &&
    (activeBook.accessMode === GuestBookAccessMode.CONTRIBUTE_MODERATED ||
      activeBook.accessMode === GuestBookAccessMode.CONTRIBUTE_OPEN);

  const handleSubmit = async () => {
    setError('');
    const res = await dispatch('SUBMIT_GUESTBOOK', {
      guestBookId: activeBook.id,
      authorName,
      relationship,
      message,
      photoUrl: selectedPhoto || undefined,
      consentPublished: consent,
    });
    if (res.ok) {
      const status = (res.data?.status as ContributionStatus) || ContributionStatus.UNDER_MODERATION;
      setSubmittedState(status);
      setPreviewMode(false);
      setAuthorName('');
      setRelationship('');
      setMessage('');
      setSelectedPhoto('');
      notifyToast(
        status === ContributionStatus.UNDER_MODERATION
          ? fr
            ? 'Hommage transmis pour modération par la famille et l’agence.'
            : 'Tribute submitted for family/agency moderation.'
          : fr
          ? 'Hommage publié dans le livre d’or.'
          : 'Tribute published to the guest book.',
        'success'
      );
    } else {
      setError(res.error || (fr ? 'Impossible d’envoyer votre message.' : 'Could not submit contribution.'));
    }
  };

  return (
    <div className="max-w-4xl mx-auto space-y-8 pb-16">
      {/* Access Switcher Bar (Controlled Link / Code) */}
      <div className="rounded-xl border border-[#E5E0D8] bg-white p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-center gap-2 text-xs text-stone-600">
          <Shield className="w-4 h-4 text-stone-700 shrink-0" aria-hidden="true" />
          <span>
            {fr
              ? 'Accès contrôlé (non indexé · sans compte visiteur · format hommage hors réseau social)'
              : 'Controlled access (unindexed · no visitor account required · non-social-network format)'}
          </span>
        </div>
        <div className="flex items-center gap-2">
          <label className="sr-only" htmlFor="gb-code-select">
            {fr ? 'Choisir un livre d’or de démonstration' : 'Select Demo Guest Book'}
          </label>
          <select
            id="gb-code-select"
            value={activeBook.accessCode}
            onChange={(e) => {
              setAccessInput(e.target.value);
              setSubmittedState(null);
              setPreviewMode(false);
            }}
            className="rounded-lg border border-stone-300 bg-[#F9F8F6] px-3 py-2 text-xs font-mono text-stone-900 min-h-[40px]"
          >
            {state.guestBooks.map((g) => (
              <option key={g.id} value={g.accessCode}>
                {g.accessCode} — {g.title}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Header & QR Sharing */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <div className="lg:col-span-7 rounded-2xl border border-[#E5E0D8] bg-white p-6 sm:p-8 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="inline-flex items-center gap-1.5 text-xs text-stone-500">
              <BookOpen className="w-3.5 h-3.5" aria-hidden="true" />
              <span>{fr ? 'Espace d’hommages contrôlé' : 'Controlled Tribute Space'}</span>
            </span>
            <StatusBadge status={activeBook.status} />
          </div>
          <h1 className="font-display text-3xl sm:text-4xl font-semibold text-stone-900 leading-tight">
            {activeBook.title}
          </h1>
          <p className="text-sm text-stone-600 leading-relaxed">{activeBook.subtitle}</p>
          <p className="text-xs text-stone-500">
            {fr ? 'Mode :' : 'Mode:'}{' '}
            <strong className="text-stone-800">{getAccessModeLabel(locale, activeBook.accessMode)}</strong> ·{' '}
            {fr ? 'Expiration :' : 'Expires:'} {activeBook.expiresAt}
          </p>
        </div>

        <div className="lg:col-span-5">
          <QrCodeCard
            value={activeBook.shareUrl}
            label={activeBook.title}
            accessCode={activeBook.accessCode}
          />
        </div>
      </div>

      {/* Contribution Flow: Write -> Preview -> Submit */}
      <section className="rounded-2xl border border-[#E5E0D8] bg-white p-6 space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="font-display text-2xl font-semibold text-stone-900">
            {fr ? 'Laisser un message' : 'Leave a Message'}
          </h2>
          <span className="text-xs text-stone-500">
            {fr
              ? 'Ouvert aux proches et amis, même s’ils ne figurent pas sur la liste RSVP'
              : 'Open to relatives & friends even if not individually on the RSVP guest list'}
          </span>
        </div>

        {!canContribute ? (
          <div className="rounded-xl border border-amber-200 bg-amber-50 p-4 text-xs text-amber-950">
            {fr ? (
              <>
                Ce livre d’or est actuellement en mode <strong>{getStatusLabel(locale, activeBook.status)}</strong> /{' '}
                <strong>{getAccessModeLabel(locale, activeBook.accessMode)}</strong> et n’accepte pas de nouveaux messages.
              </>
            ) : (
              <>
                This guest book is currently in <strong>{activeBook.status}</strong> /{' '}
                <strong>{activeBook.accessMode.replace(/_/g, ' ')}</strong> mode and cannot accept new messages.
              </>
            )}
          </div>
        ) : submittedState ? (
          <div className="rounded-xl border border-emerald-200 bg-emerald-50/70 p-5 space-y-3">
            <div className="flex items-start gap-2.5">
              <CheckCircle2 className="w-5 h-5 text-emerald-700 shrink-0 mt-0.5" />
              <div className="space-y-1">
                <p className="text-sm font-semibold text-stone-900">
                  {submittedState === ContributionStatus.UNDER_MODERATION
                    ? fr
                      ? 'Merci. Votre message est en attente de modération.'
                      : 'Thank you. Your tribute is awaiting moderation.'
                    : fr
                    ? 'Merci. Votre message a été publié ci-dessous.'
                    : 'Thank you. Your tribute has been published below.'}
                </p>
                <p className="text-xs text-stone-600">
                  {submittedState === ContributionStatus.UNDER_MODERATION
                    ? fr
                      ? 'Ce livre d’or fonctionne en mode modéré : un coordinateur relit chaque message avant publication (basculez vers Agent pour valider).'
                      : 'Because this book uses moderated contributions, an agency coordinator reviews messages before publication (switch to Agent to approve).'
                    : fr
                    ? 'Visible immédiatement pour les proches disposant du lien du livre d’or.'
                    : 'Visible immediately to visitors with the guest book link.'}
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => setSubmittedState(null)}
              className="rounded-lg border border-stone-300 bg-white px-3.5 py-2 text-xs font-medium text-stone-800 hover:bg-stone-100"
            >
              {fr ? 'Écrire un autre message' : 'Write Another Tribute'}
            </button>
          </div>
        ) : !previewMode ? (
          <div className="space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <label className="block space-y-1">
                <span className="text-xs font-medium text-stone-700">
                  {fr ? 'Votre nom ou signature *' : 'Your Name or Pseudonym *'}
                </span>
                <input
                  type="text"
                  value={authorName}
                  onChange={(e) => setAuthorName(e.target.value)}
                  placeholder={fr ? 'ex. Cousine Akossiwa (Paris)' : 'e.g. Cousin Akossiwa (Paris)'}
                  className="w-full rounded-lg border border-stone-300 px-3 py-2 text-sm min-h-[42px]"
                />
              </label>
              <label className="block space-y-1">
                <span className="text-xs font-medium text-stone-700">
                  {fr ? 'Lien / Contexte (optionnel)' : 'Relationship / Context (optional)'}
                </span>
                <input
                  type="text"
                  value={relationship}
                  onChange={(e) => setRelationship(e.target.value)}
                  placeholder={fr ? 'ex. Ancien collègue, Ami d’enfance' : 'e.g. Former colleague, Childhood friend'}
                  className="w-full rounded-lg border border-stone-300 px-3 py-2 text-sm min-h-[42px]"
                />
              </label>
            </div>

            <label className="block space-y-1">
              <span className="text-xs font-medium text-stone-700">{fr ? 'Votre message *' : 'Your Message *'}</span>
              <textarea
                rows={4}
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                placeholder={fr ? 'Toutes nos pensées accompagnent votre famille...' : 'All my thoughts are with your family...'}
                className="w-full rounded-lg border border-stone-300 px-3 py-2 text-sm"
              />
            </label>

            {activeBook.allowPhotos && (
              <div className="space-y-1.5">
                <span className="text-xs font-medium text-stone-700">
                  {fr ? 'Joindre une image d’hommage sobre (optionnel)' : 'Attach a Dignity Tribute Photo (optional demo choice)'}
                </span>
                <div className="flex flex-wrap gap-2">
                  {[
                    { label: fr ? 'Sans photo' : 'No photo', url: '' },
                    { label: fr ? 'Rose blanche & bougie' : 'White Rose & Candle', url: '/src/assets/images/catalogue_funeral_service_1795745747161.jpg' },
                    { label: fr ? 'Cour de la chapelle' : 'Chapel Courtyard', url: '/src/assets/images/hero_funeral_dignity_1795745745165.jpg' },
                  ].map((opt) => (
                    <button
                      key={opt.label}
                      type="button"
                      onClick={() => setSelectedPhoto(opt.url)}
                      className={`rounded-lg border px-3 py-2 text-xs font-medium transition-colors min-h-[38px] ${
                        selectedPhoto === opt.url
                          ? 'border-stone-900 bg-stone-900 text-white'
                          : 'border-stone-300 bg-white text-stone-700 hover:bg-stone-100'
                      }`}
                    >
                      {opt.label}
                    </button>
                  ))}
                </div>
              </div>
            )}

            <label className="flex items-start gap-2.5 text-xs text-stone-700 cursor-pointer">
              <input
                type="checkbox"
                checked={consent}
                onChange={(e) => setConsent(e.target.checked)}
                className="mt-0.5 rounded border-stone-300"
              />
              <span>
                {fr
                  ? 'J’autorise la conservation et l’affichage de ce message dans le livre d’or privé de la famille.'
                  : 'I consent to this message being preserved in the family’s controlled guest book archive.'}
              </span>
            </label>

            {error && <p className="text-xs text-red-700 font-medium">{error}</p>}

            <button
              type="button"
              onClick={() => {
                if (!authorName.trim() || message.trim().length < 5) {
                  setError(
                    fr
                      ? 'Veuillez saisir votre nom et un court message avant de prévisualiser.'
                      : 'Please enter your name and at least a short message to preview.'
                  );
                  return;
                }
                if (!consent) {
                  setError(fr ? 'Veuillez cocher le consentement de publication.' : 'Please check publication consent.');
                  return;
                }
                setError('');
                setPreviewMode(true);
              }}
              className="inline-flex items-center gap-2 rounded-lg bg-stone-900 px-5 py-2.5 text-xs font-medium text-white hover:bg-stone-800 min-h-[44px]"
            >
              <Eye className="w-4 h-4" /> {fr ? 'Prévisualiser le message' : 'Preview Message'}
            </button>
          </div>
        ) : (
          <div className="rounded-xl border border-[#E5E0D8] bg-[#F9F8F6] p-5 space-y-4">
            <p className="text-xs font-semibold uppercase tracking-wider text-stone-500">
              {fr ? 'Aperçu avant envoi' : 'Preview Before Sending'}
            </p>
            <blockquote className="font-display text-xl italic text-stone-900 leading-relaxed">
              « {message} »
            </blockquote>
            {selectedPhoto && (
              <div className="w-48 h-32 rounded-lg overflow-hidden border border-[#E5E0D8]">
                <SafeImage src={selectedPhoto} alt={fr ? 'Aperçu photo jointe' : 'Attached tribute photo preview'} className="w-full h-full object-cover" />
              </div>
            )}
            <p className="text-xs text-stone-600">
              — <strong>{authorName}</strong>
              {relationship ? ` · ${relationship}` : ''}
            </p>
            {error && <p className="text-xs text-red-700 font-medium">{error}</p>}
            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={() => setPreviewMode(false)}
                className="rounded-lg border border-stone-300 bg-white px-4 py-2 text-xs font-medium text-stone-800 min-h-[40px]"
              >
                {fr ? 'Modifier' : 'Edit'}
              </button>
              <button
                type="button"
                onClick={handleSubmit}
                className="inline-flex items-center gap-1.5 rounded-lg bg-stone-900 px-5 py-2 text-xs font-medium text-white hover:bg-stone-800 min-h-[40px]"
              >
                <Send className="w-3.5 h-3.5" /> {fr ? 'Envoyer l’hommage' : 'Submit Tribute'}
              </button>
            </div>
          </div>
        )}
      </section>

      {/* Published Tributes Wall */}
      <section className="space-y-4">
        <h2 className="font-display text-2xl font-semibold text-stone-900">
          {fr ? `Messages publiés (${publishedEntries.length})` : `Published Tributes (${publishedEntries.length})`}
        </h2>
        {publishedEntries.length === 0 ? (
          <div className="rounded-xl border border-[#E5E0D8] bg-white p-8 text-center text-sm text-stone-600">
            {fr ? 'Aucun message publié pour le moment.' : 'No published tributes yet.'}
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {publishedEntries.map((entry) => (
              <article key={entry.id} className="rounded-xl border border-[#E5E0D8] bg-white p-5 space-y-3">
                <p className="font-display text-xl italic text-stone-900 leading-relaxed">
                  « {entry.message} »
                </p>
                {entry.photoUrl && (
                  <div className="h-36 rounded-lg overflow-hidden border border-[#E5E0D8]">
                    <SafeImage
                      src={entry.photoUrl}
                      alt={fr ? `Hommage de ${entry.authorName}` : `Tribute by ${entry.authorName}`}
                      className="w-full h-full object-cover"
                    />
                  </div>
                )}
                <div className="pt-2 border-t border-[#E5E0D8] flex items-center justify-between text-xs text-stone-500">
                  <span>
                    <strong className="text-stone-800">{entry.authorName}</strong> · {entry.relationship}
                  </span>
                  <span className="font-mono tabular-nums">{entry.createdAt.slice(0, 10)}</span>
                </div>
              </article>
            ))}
          </div>
        )}
      </section>
    </div>
  );
};
