import React from 'react';
import {
  AlertTriangle,
  ArrowRight,
  BookOpen,
  Calendar,
  CheckCircle2,
  Compass,
  HeartHandshake,
  ShieldCheck,
} from 'lucide-react';
import { usePlatform } from '../../context/PlatformContext';
import { DomainType } from '../../domain/types';
import { SafeImage } from '../shared/SafeImage';

export type PublicRoute =
  | 'home'
  | 'catalogue'
  | 'request'
  | 'appointment'
  | 'emergency'
  | 'guestbook'
  | 'auth';

interface PublicHomeProps {
  onNavigate: (route: PublicRoute, prefill?: { domain?: DomainType; serviceId?: string; guestBookCode?: string }) => void;
}

export const PublicHome: React.FC<PublicHomeProps> = ({ onNavigate }) => {
  const { locale } = usePlatform();
  const fr = locale === 'fr';

  const lifecycleStages = fr
    ? [
        { num: '01', title: 'Demande initiale', desc: 'Décrivez votre besoin sans obligation de créer un compte au préalable.' },
        { num: '02', title: 'Qualification', desc: 'Un coordinateur de l’agence structure votre dossier événementiel.' },
        { num: '03', title: 'Devis détaillé', desc: 'Une proposition claire, chiffrée et figée après votre validation.' },
        { num: '04', title: 'Missions privées', desc: 'Nous sélectionnons, briefons et supervisons des partenaires qualifiés.' },
        { num: '05', title: 'Contrôle & Clôture', desc: 'Suivi logistique, vérification d’exécution, évaluation et archivage.' },
      ]
    : [
        { num: '01', title: 'Initial Intake', desc: 'Share your situation without creating an account first.' },
        { num: '02', title: 'Qualification', desc: 'An agency coordinator structures your Event File.' },
        { num: '03', title: 'Tailored Proposal', desc: 'Transparent, itemized quote validated and frozen by you.' },
        { num: '04', title: 'Private Partner Dispatch', desc: 'We select vetted specialists and supervise every mission.' },
        { num: '05', title: 'Control & Tribute', desc: 'Logistics check, verified quality, and closure.' },
      ];

  return (
    <div className="space-y-16 pb-12">
      {/* Hero Split — Warm Architectural Presence */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-stretch pt-2">
        <div className="lg:col-span-6 flex flex-col justify-between space-y-6 py-2">
          <div className="space-y-4">
            <p className="text-xs font-semibold tracking-wider text-[#0F5146] uppercase">
              {fr
                ? 'Lomé, Togo · Maison de Coordination Événementielle & Funéraire'
                : 'Lomé, Togo · Event & Funeral Coordination House'}
            </p>
            <h1 className="font-display text-4xl sm:text-5xl lg:text-[3.35rem] font-semibold text-[#162421] leading-[1.08] text-balance">
              {fr ? (
                <>
                  Dites-nous ce qui compte.{' '}
                  <span className="italic text-[#0F5146]">Nous coordonnons chaque main</span>{' '}
                  derrière votre événement.
                </>
              ) : (
                <>
                  Tell us what matters.{' '}
                  <span className="italic text-[#0F5146]">We coordinate every hand</span>{' '}
                  behind it.
                </>
              )}
            </h1>
            <p className="text-base text-stone-600 leading-relaxed max-w-xl">
              {fr
                ? 'Maison Sélom n’est pas une place de marché de prestataires. Nos coordinateurs assument l’intégralité de la charge opérationnelle — des obsèques et du rapatriement international aux cérémonies familiales et événements d’entreprise — en sélectionnant, briefant et vérifiant chaque spécialiste pour vous.'
                : 'Maison Sélom is not an open provider marketplace. Our coordinators carry the operational weight—from dignified funeral care and international repatriation to family celebrations and corporate gatherings—selecting, briefing, and verifying every specialist on your behalf.'}
            </p>
          </div>

          <div className="space-y-4">
            <div className="flex flex-wrap items-center gap-3">
              <button
                type="button"
                onClick={() => onNavigate('request', { domain: DomainType.FUNERAL })}
                className="inline-flex items-center justify-center gap-2 rounded-lg bg-[#0F5146] px-5 py-3 text-sm font-semibold text-white hover:bg-[#0B3E36] transition-colors min-h-[44px] whitespace-nowrap shadow-sm"
              >
                <span>{fr ? 'Déposer une demande' : 'Submit a Request'}</span>
                <ArrowRight className="w-4 h-4" aria-hidden="true" />
              </button>
              <button
                type="button"
                onClick={() => onNavigate('emergency')}
                className="inline-flex items-center justify-center gap-2 rounded-lg border border-red-300 bg-red-50 px-4 py-3 text-sm font-medium text-red-900 hover:bg-red-100 transition-colors min-h-[44px] whitespace-nowrap"
              >
                <AlertTriangle className="w-4 h-4 text-red-700" aria-hidden="true" />
                <span>{fr ? 'Assistance urgente' : 'Urgent Assistance'}</span>
              </button>
              <button
                type="button"
                onClick={() => onNavigate('catalogue')}
                className="inline-flex items-center justify-center gap-2 rounded-lg border border-[#D4DFDA] bg-[#F2F7F5] px-4 py-3 text-sm font-medium text-[#0F5146] hover:bg-[#E5EFEA] transition-colors min-h-[44px] whitespace-nowrap"
              >
                <span>{fr ? 'Explorer les services' : 'Explore Services'}</span>
              </button>
            </div>

            <div className="flex flex-wrap items-center gap-x-5 gap-y-2 text-xs text-stone-600 pt-3 border-t border-[#E3DFD6]">
              <button
                type="button"
                onClick={() => onNavigate('appointment')}
                className="inline-flex items-center gap-1.5 text-[#0F5146] font-medium hover:underline underline-offset-4 py-1"
              >
                <Calendar className="w-3.5 h-3.5" aria-hidden="true" />
                <span>{fr ? 'Prendre rendez-vous en agence ou en visio' : 'Book an agency or video consultation'}</span>
              </button>
              <button
                type="button"
                onClick={() => onNavigate('guestbook', { guestBookCode: 'MNS-2026' })}
                className="inline-flex items-center gap-1.5 text-[#B45309] font-medium hover:underline underline-offset-4 py-1"
              >
                <BookOpen className="w-3.5 h-3.5" aria-hidden="true" />
                <span>{fr ? 'Ouvrir un livre d’or d’hommages' : 'Open a Tribute Guest Book'}</span>
              </button>
            </div>
          </div>
        </div>

        <div className="lg:col-span-6">
          <div className="relative h-72 sm:h-96 lg:h-full min-h-[340px] rounded-2xl overflow-hidden border border-[#D0DCD7] shadow-sm">
            <SafeImage
              src="/src/assets/images/hero_funeral_dignity_1795745745165.jpg"
              alt={fr ? 'Cour commémorative en pierre avec lys blancs' : 'Serene stone memorial courtyard with white calla lilies'}
              className="w-full h-full object-cover"
              fallbackLabel="Architecture mémorielle Maison Sélom"
            />
            <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-[#0A2E27]/90 via-[#0A2E27]/45 to-transparent p-6 text-white">
              <p className="text-xs tracking-wider uppercase text-amber-300 font-semibold">
                {fr ? 'Spécialisation historique' : 'Historical Specialization'}
              </p>
              <p className="font-display text-2xl font-medium mt-1">
                {fr
                  ? 'Coordination funéraire digne & Rapatriement Diaspora'
                  : 'Dignified Funeral Coordination & Diaspora Repatriation'}
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Three Domains — Asymmetric Color-Coded Bento Grid */}
      <section className="space-y-6">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div className="space-y-1">
            <h2 className="font-display text-3xl sm:text-4xl font-semibold text-[#162421]">
              {fr
                ? 'Trois domaines de coordination, un seul système rigoureux'
                : 'Three Coordination Domains, One Rigorous System'}
            </h2>
            <p className="text-sm text-stone-600 max-w-2xl">
              {fr
                ? 'Le recueil des besoins, le ton, les pièces justificatives et le choix des partenaires s’adaptent automatiquement à la solennité ou à la nature de votre événement.'
                : 'Needs collection, tone, documents, and partner selection adapt automatically to the gravity or celebration of your event.'}
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          {/* Row 1 Left (7 cols): Domain 1 Funerals — Featured Horizontal Split in Botanical Sage */}
          <article className="lg:col-span-7 group rounded-2xl border border-[#CBE0D8] bg-[#EFF6F3] overflow-hidden grid grid-cols-1 sm:grid-cols-12">
            <div className="sm:col-span-5 h-52 sm:h-auto overflow-hidden">
              <SafeImage
                src="/src/assets/images/catalogue_funeral_service_1795745747161.jpg"
                alt={fr ? 'Couronne de roses blanches et bougie en bronze' : 'White memorial rose wreath and bronze candle'}
                className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-[1.03]"
              />
            </div>
            <div className="sm:col-span-7 p-6 flex flex-col justify-between space-y-4">
              <div className="space-y-2">
                <p className="text-xs font-semibold text-[#0F5146]">
                  {fr ? 'Spécialisation principale · Sobre & Apaisée' : 'Primary Specialization · Sober & Calm'}
                </p>
                <h3 className="font-display text-2xl sm:text-3xl font-semibold text-[#162421]">
                  {fr ? 'Obsèques & Rapatriement' : 'Funerals & Repatriation'}
                </h3>
                <p className="text-sm text-stone-700 leading-relaxed">
                  {fr
                    ? 'Installation de veillée, accompagnement liturgique, compositions florales, fanfare, suivi de solidarité familiale, livre d’or et accueil de rapatriement à Lomé.'
                    : 'Vigil setup, liturgical accompaniment, florals, brass ensemble, family solidarity tracking, guest book, and international repatriation reception in Lomé.'}
                </p>
              </div>
              <button
                type="button"
                onClick={() => onNavigate('request', { domain: DomainType.FUNERAL })}
                className="inline-flex items-center justify-center gap-2 rounded-lg bg-[#0F5146] px-4 py-2.5 text-xs font-semibold text-white hover:bg-[#0B3E36] transition-colors min-h-[44px] w-full sm:w-fit"
              >
                <span>{fr ? 'Organiser des obsèques' : 'Organize a Funeral'}</span>
                <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
              </button>
            </div>
          </article>

          {/* Row 1 Right (5 cols): Domain 2 Family & Festive — Sunlit Warm Amber & Terracotta */}
          <article className="lg:col-span-5 group rounded-2xl border border-[#F2D5A5] bg-[#FFF7E8] overflow-hidden flex flex-col">
            <div className="h-44 overflow-hidden">
              <SafeImage
                src="/src/assets/images/domain_wedding_elegance_1795745746346.jpg"
                alt={fr ? 'Réception de mariage en cour arborée à Lomé' : 'Courtyard wedding reception in Lomé at golden hour'}
                className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-[1.03]"
              />
            </div>
            <div className="p-6 flex-1 flex flex-col justify-between space-y-4">
              <div className="space-y-2">
                <p className="text-xs font-semibold text-[#B45309]">
                  {fr ? 'Chaleureux & Joyeux · Moments de vie' : 'Warm & Joyful · Milestones'}
                </p>
                <h3 className="font-display text-2xl sm:text-3xl font-semibold text-[#162421]">
                  {fr ? 'Famille & Célébrations' : 'Family & Celebrations'}
                </h3>
                <p className="text-sm text-stone-700 leading-relaxed">
                  {fr
                    ? 'Mariages, fiançailles, baptêmes, anniversaires et levées de deuil avec suivi des invitations RSVP, traiteur et scénographie lumineuse.'
                    : 'Weddings, engagements, baptisms, birthdays, and end-of-mourning receptions with dedicated RSVP management, catering, and warm scenography.'}
                </p>
              </div>
              <button
                type="button"
                onClick={() => onNavigate('request', { domain: DomainType.FAMILY_FESTIVE })}
                className="w-full rounded-lg bg-[#C2410C] px-4 py-2.5 text-xs font-semibold text-white hover:bg-[#9A3412] transition-colors min-h-[44px]"
              >
                {fr ? 'Planifier un événement familial' : 'Plan a Family Event'}
              </button>
            </div>
          </article>

          {/* Row 2 Left (7 cols): Domain 3 Corporate & Institutional — Crisp Ocean Indigo */}
          <article className="lg:col-span-7 group rounded-2xl border border-[#C8D8EE] bg-[#EFF4FB] overflow-hidden grid grid-cols-1 sm:grid-cols-12">
            <div className="sm:col-span-5 h-52 sm:h-auto overflow-hidden">
              <SafeImage
                src="/src/assets/images/domain_corporate_afterwork_1795745746433.jpg"
                alt={fr ? 'Terrasse de réception afterwork en fin de journée' : 'Executive afterwork reception terrace at dusk'}
                className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-[1.03]"
              />
            </div>
            <div className="sm:col-span-7 p-6 flex flex-col justify-between space-y-4">
              <div className="space-y-2">
                <p className="text-xs font-semibold text-[#1E40AF]">
                  {fr ? 'Structuré & Institutionnel · B2B' : 'Structured & Corporate · B2B'}
                </p>
                <h3 className="font-display text-2xl sm:text-3xl font-semibold text-[#162421]">
                  {fr ? 'Professionnel & Institutionnel' : 'Professional & Institutional'}
                </h3>
                <p className="text-sm text-stone-700 leading-relaxed">
                  {fr
                    ? 'Afterworks, séminaires de direction, galas et lancements de produits avec gouvernance horaire stricte, régie audiovisuelle et facturation dédiée.'
                    : 'Afterworks, executive seminars, galas, and product launches with strict schedule governance, AV technical rigs, and corporate invoicing.'}
                </p>
              </div>
              <button
                type="button"
                onClick={() => onNavigate('request', { domain: DomainType.PROFESSIONAL })}
                className="inline-flex items-center justify-center gap-2 rounded-lg bg-[#1E40AF] px-4 py-2.5 text-xs font-semibold text-white hover:bg-[#1E3A8A] transition-colors min-h-[44px] w-full sm:w-fit"
              >
                <span>{fr ? 'Organiser un événement pro' : 'Organize a Corporate Event'}</span>
                <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
              </button>
            </div>
          </article>

          {/* Row 2 Right (5 cols): Direct Accompaniment & Guest Book Card */}
          <article className="lg:col-span-5 rounded-2xl border border-[#E6DEC8] bg-[#FFFDF7] p-6 flex flex-col justify-between space-y-5">
            <div className="space-y-2">
              <p className="text-xs font-semibold text-[#85643A]">
                {fr ? 'Accueil humain & Mémoire partagée' : 'Human Guidance & Shared Memory'}
              </p>
              <h3 className="font-display text-2xl sm:text-3xl font-semibold text-[#162421]">
                {fr ? 'Rendez-vous ou Livre d’or' : 'Consultations & Tribute Book'}
              </h3>
              <p className="text-sm text-stone-600 leading-relaxed">
                {fr
                  ? 'Échangez de vive voix avec un coordinateur à Lomé ou en visio pour la diaspora, ou déposez un message de soutien sur un livre d’or modéré.'
                  : 'Speak directly with a Lomé coordinator in person or by video from the diaspora, or sign a moderated tribute guest book.'}
              </p>
            </div>
            <div className="flex flex-col sm:flex-row gap-2.5">
              <button
                type="button"
                onClick={() => onNavigate('appointment')}
                className="flex-1 inline-flex items-center justify-center gap-1.5 rounded-lg border border-[#0F5146] bg-white px-4 py-2.5 text-xs font-semibold text-[#0F5146] hover:bg-[#F2F7F5] transition-colors min-h-[44px]"
              >
                <Calendar className="w-3.5 h-3.5" aria-hidden="true" />
                <span>{fr ? 'Prendre rendez-vous' : 'Book Consultation'}</span>
              </button>
              <button
                type="button"
                onClick={() => onNavigate('guestbook', { guestBookCode: 'MNS-2026' })}
                className="flex-1 inline-flex items-center justify-center gap-1.5 rounded-lg border border-amber-300 bg-amber-50 px-4 py-2.5 text-xs font-semibold text-amber-950 hover:bg-amber-100 transition-colors min-h-[44px]"
              >
                <BookOpen className="w-3.5 h-3.5" aria-hidden="true" />
                <span>{fr ? 'Livre d’or MNS-2026' : 'Guest Book MNS-2026'}</span>
              </button>
            </div>
          </article>
        </div>
      </section>

      {/* How Central Coordination Works — Deep Botanical Emerald Feature Band */}
      <section className="rounded-3xl bg-[#0F5146] text-white p-6 sm:p-10 space-y-8 shadow-sm">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="space-y-1">
            <h2 className="font-display text-2xl sm:text-3xl font-semibold text-white">
              {fr
                ? 'Comment votre dossier progresse de la demande à la clôture'
                : 'How Your Event Moves From Request to Closure'}
            </h2>
            <p className="text-sm text-emerald-100/90 max-w-2xl">
              {fr
                ? 'Chaque étape est traçable, cloisonnée par rôle et n’est jamais contractualisée sans votre validation explicite.'
                : 'Every step is traceable, role-protected, and never auto-contractualized without your explicit validation.'}
            </p>
          </div>
          <div className="flex items-center gap-2 text-xs text-amber-200 font-medium">
            <ShieldCheck className="w-4 h-4 text-amber-300 shrink-0" aria-hidden="true" />
            <span>
              {fr
                ? 'Interlocuteur unique · Aucune mise en concurrence publique'
                : 'Single accountability · No public supplier bidding'}
            </span>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-6 pt-2 border-t border-white/15">
          {lifecycleStages.map((s) => (
            <div key={s.num} className="space-y-2 pt-2">
              <span className="font-mono text-sm font-semibold text-amber-300">{s.num}</span>
              <h3 className="text-base font-semibold text-white">{s.title}</h3>
              <p className="text-xs text-emerald-50/85 leading-relaxed">{s.desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Distinction Strip: Editorial Columns Without Box Clutter */}
      <section className="grid grid-cols-1 md:grid-cols-3 gap-8 pt-2 md:divide-x md:divide-[#E3DFD6]">
        <div className="space-y-2.5 md:pr-4">
          <div className="w-9 h-9 rounded-lg bg-[#EFF6F3] text-[#0F5146] flex items-center justify-center">
            <Compass className="w-5 h-5" aria-hidden="true" />
          </div>
          <h3 className="text-base font-semibold text-[#162421]">
            {fr ? 'Recueil progressif des besoins' : 'Progressive Needs Collection'}
          </h3>
          <p className="text-xs text-stone-600 leading-relaxed">
            {fr
              ? 'Aucun formulaire générique interminable. Les questions s’adaptent immédiatement aux rites funéraires, au rapatriement, au mariage ou au format corporate.'
              : 'No giant generic questionnaire. Questions adapt immediately to funeral rites, diaspora repatriation, weddings, or corporate logistics.'}
          </p>
        </div>
        <div className="space-y-2.5 md:px-6">
          <div className="w-9 h-9 rounded-lg bg-[#FFF7E8] text-[#B45309] flex items-center justify-center">
            <HeartHandshake className="w-5 h-5" aria-hidden="true" />
          </div>
          <h3 className="text-base font-semibold text-[#162421]">
            {fr ? 'Circuits financiers étanches' : 'Segregated Financial Circuits'}
          </h3>
          <p className="text-xs text-stone-600 leading-relaxed">
            {fr
              ? 'Les règlements commerciaux clients, les contributions solidaires familiales et les reversements partenaires sont strictement isolés et vérifiés.'
              : 'Client commercial payments, voluntary family solidarity contributions, and partner settlements are strictly isolated and verified.'}
          </p>
        </div>
        <div className="space-y-2.5 md:pl-6">
          <div className="w-9 h-9 rounded-lg bg-[#EFF4FB] text-[#1E40AF] flex items-center justify-center">
            <CheckCircle2 className="w-5 h-5" aria-hidden="true" />
          </div>
          <h3 className="text-base font-semibold text-[#162421]">
            {fr ? 'Validation avant évaluation' : 'Verified Before Evaluation'}
          </h3>
          <p className="text-xs text-stone-600 leading-relaxed">
            {fr
              ? 'Les clients n’évaluent une prestation qu’après exécution réelle et validation par l’agence — nourrissant un pilotage qualité fiable sans avis publics bruts.'
              : 'Clients evaluate services only after execution and agency validation—feeding real quality metrics without raw public reviews.'}
          </p>
        </div>
      </section>
    </div>
  );
};
