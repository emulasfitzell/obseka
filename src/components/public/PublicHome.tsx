import React, { useDeferredValue, useState } from 'react';
import {
  AlertTriangle,
  ArrowRight,
  BookOpen,
  Calendar,
  CheckCircle2,
  Compass,
  FileCheck2,
  HeartHandshake,
  Lock,
  PhoneCall,
  ShieldCheck,
} from 'lucide-react';
import { motion } from 'motion/react';
import { usePlatform } from '../../context/PlatformContext';
import { formatXOF } from '../../domain/engine';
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
  onNavigate: (
    route: PublicRoute,
    prefill?: { domain?: DomainType; serviceId?: string; guestBookCode?: string }
  ) => void;
}

const SECTION_REVEAL = {
  initial: { opacity: 0.96, y: 8 },
  whileInView: { opacity: 1, y: 0 },
  viewport: { once: true, amount: 0.05 },
  transition: { duration: 0.28, ease: 'easeOut' as const },
};

const FOCUS_RING =
  'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1E3A8B] focus-visible:ring-offset-2 focus-visible:ring-offset-[#FAFAF8]';

export const PublicHome: React.FC<PublicHomeProps> = ({ onNavigate }) => {
  const { locale, state, loading } = usePlatform();
  const fr = locale === 'fr';

  const [serviceDomainFilter, setServiceDomainFilter] = useState<'ALL' | DomainType>('ALL');
  const deferredFilter = useDeferredValue(serviceDomainFilter);

  const visibleServices = state.catalogue
    .filter((item) => item.isPublic && (deferredFilter === 'ALL' || item.domain === deferredFilter))
    .slice(0, 6);

  const funeralGuestBook = state.guestBooks.find((g) => g.fileId === 'file-funeral-118');
  const familyGuestBook = state.guestBooks.find((g) => g.fileId === 'file-wedding-124');
  const funeralGuestBookCode = funeralGuestBook?.accessCode ?? 'MNS-2026';

  const authorizedRealizations = [
    {
      id: 'real-funeral-repatriation',
      domain: DomainType.FUNERAL,
      reference: '#REF-2026-00118',
      eventType: fr
        ? 'Obsèques & Rapatriement international'
        : 'Funeral Care & International Repatriation',
      location: fr ? 'Chapelle Saint-Jean & Aéroport de Lomé (LFW)' : 'Saint-Jean Chapel & Lomé Airport (LFW)',
      summary: fr
        ? 'Coordination complète entre la famille en diaspora (Paris CDG -> Lomé LFW), les formalités consulaires, l’aménagement sobre en chapelle, l’accompagnement floral blanc et le livre d’or modéré.'
        : 'End-to-end coordination between diaspora family (Paris CDG -> Lomé LFW), consular formalities, restrained chapel setup, white florals, and moderated tribute guest book.',
      guestBookCode: funeralGuestBook?.accessCode,
    },
    {
      id: 'real-family-celebration',
      domain: DomainType.FAMILY_FESTIVE,
      reference: '#REF-2026-00124',
      eventType: fr ? 'Cérémonie familiale & réception en cour' : 'Family Ceremony & Courtyard Reception',
      location: fr ? 'Boulevard du Mono, Lomé' : 'Boulevard du Mono, Lomé',
      summary: fr
        ? 'Scénographie en lin naturel et lanternes chaudes pour réception assise, dîner encadré avec gestion des régimes alimentaires, suivi RSVP et livre d’or dédié.'
        : 'Natural linen and warm lantern scenography for seated dining, supervised catering with dietary tracking, RSVP management, and dedicated guest book.',
      guestBookCode: familyGuestBook?.accessCode,
    },
    {
      id: 'real-corporate-afterwork',
      domain: DomainType.PROFESSIONAL,
      reference: '#REF-2026-00131',
      eventType: fr ? 'Réception institutionnelle & régie technique' : 'Institutional Reception & AV Production',
      location: fr ? 'Terrasse panoramique, Lomé' : 'Panoramic Terrace, Lomé',
      summary: fr
        ? 'Afterwork de direction avec gouvernance horaire stricte, accueil par émargement, régie sonore et projection pour allocutions, et circuit de facturation B2B dédié.'
        : 'Executive reception with strict schedule governance, badge check-in desk, speech AV production, and dedicated institutional billing workflow.',
      guestBookCode: undefined,
    },
  ];

  const lifecycleStages = fr
    ? [
        {
          num: '01',
          title: 'Demande initiale',
          desc: 'Recueil progressif et confidentiel de votre besoin, sans création de compte préalable.',
        },
        {
          num: '02',
          title: 'Qualification agence',
          desc: 'Un coordinateur dédié structure votre dossier et vérifie les contraintes de lieu, rites ou protocole.',
        },
        {
          num: '03',
          title: 'Devis détaillé & figé',
          desc: 'Proposition chiffrée ligne par ligne, transparente, puis verrouillée après votre accord écrit.',
        },
        {
          num: '04',
          title: 'Missions privées',
          desc: 'Obseka sélectionne, briefe et encadre directement des partenaires qualifiés — jamais en appel d’offres public.',
        },
        {
          num: '05',
          title: 'Supervision & clôture',
          desc: 'Contrôle logistique le jour J, validation interne d’exécution, puis ouverture de l’évaluation.',
        },
      ]
    : [
        {
          num: '01',
          title: 'Initial Intake',
          desc: 'Confidential, progressive needs intake with no mandatory account creation upfront.',
        },
        {
          num: '02',
          title: 'Agency Qualification',
          desc: 'A dedicated coordinator structures your Event File and verifies venue, rite, or protocol constraints.',
        },
        {
          num: '03',
          title: 'Itemized Proposal',
          desc: 'Transparent, line-by-line quote frozen upon your explicit validation.',
        },
        {
          num: '04',
          title: 'Private Partner Dispatch',
          desc: 'Obseka selects, briefs, and supervises vetted specialists directly—never via open marketplace bidding.',
        },
        {
          num: '05',
          title: 'Supervision & Closure',
          desc: 'On-site logistics control, verified completion, and post-execution quality review.',
        },
      ];

  const getDomainMeta = (domain: DomainType) => {
    if (domain === DomainType.FUNERAL) {
      return {
        label: fr ? 'Obsèques & Rapatriement' : 'Funerals & Repatriation',
        tagClass: 'text-[#1E3A8B] border-[#1E3A8B]/25 bg-[#F8FAFC]',
      };
    }
    if (domain === DomainType.FAMILY_FESTIVE) {
      return {
        label: fr ? 'Famille & Célébrations' : 'Family & Celebrations',
        tagClass: 'text-[#854D0E] border-[#A16207]/30 bg-[#F5F0E1]',
      };
    }
    return {
      label: fr ? 'Professionnel & Institutionnel' : 'Corporate & Institutional',
      tagClass: 'text-[#1E3A8B] border-[#1E3A8B]/25 bg-[#F8FAFC]',
    };
  };

  const getRealizationVisual = (domain: DomainType) => {
    if (domain === DomainType.FUNERAL) {
      return {
        src: '/src/assets/images/catalogue_repatriation_care_1795745746337.jpg',
        alt: fr
          ? 'Coordination documentaire et accueil d’un rapatriement funéraire'
          : 'Documentary coordination and dignified repatriation reception',
      };
    }
    if (domain === DomainType.FAMILY_FESTIVE) {
      return {
        src: '/src/assets/images/domain_wedding_elegance_1795745746346.jpg',
        alt: fr
          ? 'Réception familiale en cour arborée préparée à Lomé'
          : 'Courtyard family celebration prepared in Lomé',
      };
    }
    return {
      src: '/src/assets/images/domain_corporate_afterwork_1795745746433.jpg',
      alt: fr
        ? 'Terrasse aménagée pour une réception institutionnelle en fin de journée'
        : 'Prepared terrace for an evening corporate reception',
    };
  };

  return (
    <div className="space-y-12 sm:space-y-16 lg:space-y-24">
      {/* 1. HERO EDITORIAL — Composition verticale mobile, asymétrique 5 / 7 desktop */}
      <section aria-labelledby="hero-heading" className="grid grid-cols-1 lg:grid-cols-12 gap-7 sm:gap-9 lg:gap-12 items-start">
        <div className="lg:col-span-5 flex flex-col justify-between space-y-6 sm:space-y-8 pt-0 sm:pt-1">
          <div className="space-y-4 sm:space-y-5">
            <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1 text-xs font-medium text-[#4A4A4A]">
              <span className="font-mono uppercase tracking-[0.08em] text-[#854D0E] font-semibold">
                OBK · LOMÉ
              </span>
              <span className="text-[#8A8377]" aria-hidden="true">/</span>
              <span className="uppercase tracking-[0.06em]">
                {fr
                  ? 'Agence centrale de coordination'
                  : 'Centralized Coordination Agency'}
              </span>
            </div>

            <h1
              id="hero-heading"
              className="font-display text-[2.125rem] sm:text-5xl lg:text-[3.35rem] font-medium text-[#171717] leading-[1.08] tracking-[-0.02em] text-balance"
            >
              {fr ? (
                <>
                  L’exigence d’une maison centrale,{' '}
                  <span className="italic font-normal text-[#4A4A4A]">
                    pour chaque moment qui oblige.
                  </span>
                </>
              ) : (
                <>
                  One accountable house,{' '}
                  <span className="italic font-normal text-[#4A4A4A]">
                    for every moment that matters.
                  </span>
                </>
              )}
            </h1>

            <p className="text-base text-[#4A4A4A] leading-[1.65] max-w-prose">
              {fr
                ? 'Obseka n’est pas une place de marché de prestataires. Nos coordinateurs reçoivent votre demande, structurent vos exigences, préparent un devis transparent, mandatent des partenaires sélectionnés et supervisent l’exécution sur site.'
                : 'Obseka is not a public vendor marketplace. Our coordinators receive your brief, structure requirements, prepare a transparent proposal, brief selected partners, and supervise execution end-to-end.'}
            </p>
          </div>

          {/* Primary Conversion + Emergency Access */}
          <div className="space-y-5">
            <div className="flex flex-col sm:flex-row sm:flex-wrap items-stretch sm:items-center gap-3">
              <button
                type="button"
                onClick={() => onNavigate('request')}
                className={`w-full sm:w-auto inline-flex items-center justify-center gap-2 rounded-sm bg-[#171717] px-5 py-3 text-sm font-medium text-white hover:bg-[#2E2E2E] transition-colors min-h-[44px] cursor-pointer ${FOCUS_RING}`}
              >
                <span>{fr ? 'Déposer une demande' : 'Start a Coordination Brief'}</span>
                <ArrowRight className="w-4 h-4" strokeWidth={1.5} aria-hidden="true" />
              </button>

              <button
                type="button"
                onClick={() => onNavigate('appointment')}
                className={`w-full sm:w-auto inline-flex items-center justify-center gap-2 rounded-sm border border-[#8A8377] bg-white px-4 py-3 text-sm font-medium text-[#171717] hover:bg-[#F5F0E1] transition-colors min-h-[44px] cursor-pointer ${FOCUS_RING}`}
              >
                <Calendar className="w-4 h-4" strokeWidth={1.5} aria-hidden="true" />
                <span>{fr ? 'Prendre rendez-vous' : 'Book Consultation'}</span>
              </button>

              <button
                type="button"
                onClick={() => onNavigate('emergency')}
                className={`w-full sm:w-auto inline-flex items-center justify-center gap-2 rounded-sm border border-[#B91C1C]/35 bg-[#FEF2F2] px-4 py-3 text-sm font-medium text-[#B91C1C] hover:bg-[#FEE2E2] transition-colors min-h-[44px] cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#B91C1C] focus-visible:ring-offset-2 focus-visible:ring-offset-[#FAFAF8]`}
              >
                <AlertTriangle className="w-4 h-4 shrink-0" strokeWidth={1.5} aria-hidden="true" />
                <span>{fr ? 'Urgence obsèques' : 'Urgent Funeral Help'}</span>
              </button>
            </div>

            <nav
              aria-label={fr ? 'Accès rapides' : 'Quick routes'}
              className="flex flex-wrap items-center gap-x-5 gap-y-2 pt-3 border-t border-[#E8E3D9] text-xs font-medium text-[#4A4A4A]"
            >
              <a
                href="#domaines-intervention"
                className={`inline-flex items-center min-h-[36px] hover:text-[#171717] underline decoration-[#E8E3D9] underline-offset-4 py-1 rounded-sm ${FOCUS_RING}`}
              >
                {fr ? 'Découvrir les 3 domaines' : 'Explore 3 domains'}
              </a>
              <button
                type="button"
                onClick={() => onNavigate('catalogue')}
                className={`inline-flex items-center min-h-[36px] hover:text-[#171717] underline decoration-[#E8E3D9] underline-offset-4 py-1 cursor-pointer rounded-sm ${FOCUS_RING}`}
              >
                {fr ? 'Consulter le catalogue indicatif' : 'Browse indicative catalogue'}
              </button>
              <button
                type="button"
                onClick={() => onNavigate('guestbook', { guestBookCode: funeralGuestBookCode })}
                className={`inline-flex items-center gap-1.5 min-h-[36px] text-[#854D0E] hover:text-[#171717] py-1 cursor-pointer rounded-sm ${FOCUS_RING}`}
              >
                <BookOpen className="w-3.5 h-3.5 shrink-0" strokeWidth={1.5} aria-hidden="true" />
                <span>
                  {fr
                    ? `Ouvrir un livre d’or (${funeralGuestBookCode})`
                    : `Open Tribute Guest Book (${funeralGuestBookCode})`}
                </span>
              </button>
            </nav>
          </div>
        </div>

        <figure className="lg:col-span-7 space-y-2.5">
          <div className="aspect-[4/3] lg:aspect-[16/11] w-full overflow-hidden rounded-sm border border-[#E8E3D9] bg-[#F5F0E1]">
            <SafeImage
              src="/src/assets/images/hero_funeral_dignity_1795745745165.jpg"
              alt={
                fr
                  ? 'Cour architecturale en pierre claire préparée avec sobriété et lys blancs'
                  : 'Quiet stone courtyard prepared with understated elegance and white lilies'
              }
              className="w-full h-full object-cover"
              fallbackLabel={fr ? 'Architecture & accueil Obseka' : 'Obseka Architecture & Care'}
            />
          </div>
          <figcaption className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-1 sm:gap-3 text-xs text-[#4A4A4A] pt-1 border-b border-[#E8E3D9] pb-2.5">
            <span className="font-mono uppercase tracking-wider text-[11px] text-[#171717] shrink-0">
              FIG. 01 — {fr ? 'PROTOCOLE & RECUEILLEMENT' : 'PROTOCOL & CARE'}
            </span>
            <span className="leading-relaxed">
              {fr
                ? 'Accompagnement centralisé : obsèques, célébrations familiales et rencontres institutionnelles.'
                : 'Centralized agency stewardship across funeral care, family milestones, and corporate gatherings.'}
            </span>
          </figcaption>
        </figure>
      </section>

      {/* 2. EDITORIAL POSITIONING BAND */}
      <section
        aria-labelledby="positioning-heading"
        className="rounded-sm border border-[#E8E3D9] bg-[#F5F0E1] p-5 sm:px-10 sm:py-12 grid grid-cols-1 lg:grid-cols-12 gap-5 lg:gap-10 items-start"
      >
        <div className="lg:col-span-4 space-y-2">
          <p className="font-mono text-[11px] uppercase tracking-[0.08em] text-[#854D0E] font-medium">
            01 · {fr ? 'POSITIONNEMENT D’AGENCE' : 'AGENCY MODEL'}
          </p>
          <h2 id="positioning-heading" className="font-display text-2xl sm:text-3xl font-medium text-[#171717]">
            {fr ? 'Un seul responsable, de l’écoute au terrain.' : 'One accountable desk, from intake to execution.'}
          </h2>
        </div>

        <div className="lg:col-span-8 space-y-4">
          <blockquote className="font-display italic text-lg sm:text-2xl text-[#171717] leading-[1.5] sm:leading-[1.45]">
            {fr
              ? '« Vous ne comparez pas des fiches prestataires anonymes. Vous confiez une situation à un coordinateur qui assemble l’équipe juste, cadre les engagements et répond de chaque étape. »'
              : '“You never compare anonymous vendor listings. You entrust a moment to a coordinator who assembles the right team, locks scope, and stands behind every detail.”'}
          </blockquote>
          <p className="text-sm text-[#4A4A4A] leading-relaxed max-w-prose">
            {fr
              ? 'L’affectation des partenaires reste strictement pilotée en interne par l’agence : aucune enchère publique, aucun avis non vérifié, aucune dispersion entre interlocuteurs.'
              : 'Partner assignment stays strictly managed inside the agency—no public bidding, no unverified public reviews, and no fragmented point-of-contact.'}
          </p>
        </div>
      </section>

      {/* 3. THREE INTERVENTION DOMAINS — Editorial Grid (2x1 + 1x1 asymmetric) */}
      <section id="domaines-intervention" aria-labelledby="domains-heading" className="space-y-8 scroll-mt-24">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-end border-b border-[#E8E3D9] pb-5">
          <div className="lg:col-span-7 space-y-2">
            <p className="font-mono text-[11px] uppercase tracking-[0.08em] text-[#854D0E] font-medium">
              02 · {fr ? 'DOMAINES D’INTERVENTION' : 'INTERVENTION DOMAINS'}
            </p>
            <h2 id="domains-heading" className="font-display text-3xl sm:text-4xl font-medium text-[#171717] text-balance">
              {fr
                ? 'Trois registres humains, une même rigueur d’exécution'
                : 'Three Human Contexts, One Disciplined Architecture'}
            </h2>
          </div>
          <p className="lg:col-span-5 text-sm text-[#4A4A4A] leading-relaxed">
            {fr
              ? 'Le parcours de recueil, la sobriété visuelle, les pièces administratives et les équipes mobilisées s’ajustent à la nature exacte de l’événement.'
              : 'Intake questions, visual restraint, documentation, and partner profiles adapt cleanly to the gravity or tone of your occasion.'}
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-12 gap-6">
          {/* Domain 1: Funeral Services (7 cols) — Restrained, zero celebratory gold */}
          <article className="md:col-span-2 lg:col-span-7 rounded-md border border-[#E8E3D9] bg-white overflow-hidden grid grid-cols-1 md:grid-cols-12">
            <div className="md:col-span-5 aspect-[16/10] md:aspect-auto md:h-full bg-[#F5F0E1] overflow-hidden">
              <SafeImage
                src="/src/assets/images/catalogue_funeral_service_1795745747161.jpg"
                alt={
                  fr
                    ? 'Couronne de fleurs blanches et bougie en laiton pour veillée funéraire'
                    : 'White memorial wreath and brass candle for funeral vigil'
                }
                className="w-full h-full object-cover"
              />
            </div>
            <div className="md:col-span-7 p-5 sm:p-6 lg:p-8 flex flex-col justify-between space-y-5 sm:space-y-6">
              <div className="space-y-2.5 sm:space-y-3">
                <p className="font-mono text-[11px] uppercase tracking-[0.08em] text-[#1E3A8B] font-medium">
                  {fr ? 'Domaine 01 · Dignité & Rapatriement' : 'Domain 01 · Dignity & Repatriation'}
                </p>
                <h3 className="font-display text-2xl sm:text-3xl font-medium text-[#171717]">
                  {fr ? 'Services funéraires' : 'Funeral Services'}
                </h3>
                <p className="text-sm text-[#4A4A4A] leading-relaxed">
                  {fr
                    ? 'Aménagement de chapelle, veillée, accompagnement floral et musical sobre, livre d’or modéré pour la famille et coordination de rapatriement international vers Lomé.'
                    : 'Chapel preparation, vigils, understated florals and music, moderated tribute guest books, and diaspora repatriation reception in Lomé.'}
                </p>
              </div>
              <div className="flex flex-col sm:flex-row sm:flex-wrap items-stretch sm:items-center gap-3 pt-1">
                <button
                  type="button"
                  onClick={() => onNavigate('request', { domain: DomainType.FUNERAL })}
                  className={`w-full sm:w-auto inline-flex items-center justify-center gap-2 rounded-sm bg-[#171717] px-4 py-2.5 text-xs font-medium text-white hover:bg-[#2E2E2E] transition-colors min-h-[44px] cursor-pointer ${FOCUS_RING}`}
                >
                  <span>{fr ? 'Organiser des obsèques' : 'Coordinate Funeral Care'}</span>
                  <ArrowRight className="w-3.5 h-3.5" strokeWidth={1.5} aria-hidden="true" />
                </button>
                <button
                  type="button"
                  onClick={() => onNavigate('emergency')}
                  className={`w-full sm:w-auto inline-flex items-center justify-center gap-1.5 rounded-sm border border-[#B91C1C]/35 px-3.5 py-2.5 text-xs font-medium text-[#B91C1C] hover:bg-[#FEF2F2] transition-colors min-h-[44px] cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#B91C1C]`}
                >
                  <span>{fr ? 'Permanence urgente' : 'Urgent Desk'}</span>
                </button>
              </div>
            </div>
          </article>

          {/* Domain 2: Family & Social (5 cols) — Warm Soft Cream */}
          <article className="md:col-span-1 lg:col-span-5 rounded-md border border-[#E8E3D9] bg-[#F5F0E1] overflow-hidden flex flex-col">
            <div className="aspect-[16/10] w-full overflow-hidden bg-[#E8E3D9]">
              <SafeImage
                src="/src/assets/images/domain_wedding_elegance_1795745746346.jpg"
                alt={
                  fr
                    ? 'Réception de mariage chaleureuse en cour arborée à la tombée du jour'
                    : 'Warm courtyard wedding reception at dusk'
                }
                className="w-full h-full object-cover"
              />
            </div>
            <div className="p-5 sm:p-7 flex-1 flex flex-col justify-between space-y-5">
              <div className="space-y-2.5">
                <p className="font-mono text-[11px] uppercase tracking-[0.08em] text-[#854D0E] font-medium">
                  {fr ? 'Domaine 02 · Célébrations & Accueil' : 'Domain 02 · Family Milestones'}
                </p>
                <h3 className="font-display text-2xl sm:text-3xl font-medium text-[#171717]">
                  {fr ? 'Événements familiaux & sociaux' : 'Family & Social Events'}
                </h3>
                <p className="text-sm text-[#4A4A4A] leading-relaxed">
                  {fr
                    ? 'Mariages, fiançailles, baptêmes, anniversaires et levées de deuil : scénographie en matières naturelles, traiteur encadré et suivi des invitations RSVP.'
                    : 'Weddings, engagements, baptisms, anniversaries, and memorial receptions with natural scenography, supervised catering, and RSVP coordination.'}
                </p>
              </div>
              <button
                type="button"
                onClick={() => onNavigate('request', { domain: DomainType.FAMILY_FESTIVE })}
                className={`inline-flex items-center justify-center gap-2 rounded-sm bg-[#A16207] px-4 py-2.5 text-xs font-medium text-white hover:bg-[#854D0E] transition-colors min-h-[44px] w-full sm:w-fit cursor-pointer ${FOCUS_RING}`}
              >
                <span>{fr ? 'Planifier un événement familial' : 'Plan a Family Event'}</span>
                <ArrowRight className="w-3.5 h-3.5" strokeWidth={1.5} aria-hidden="true" />
              </button>
            </div>
          </article>

          {/* Direct Consultation & Guestbook Editorial Block (5 cols on lg; paired nicely next to Domain 2 on md) */}
          <article className="md:col-span-1 lg:col-span-5 lg:order-4 rounded-md border border-[#E8E3D9] bg-white p-5 sm:p-7 flex flex-col justify-between space-y-5 sm:space-y-6">
            <div className="space-y-2.5 sm:space-y-3">
              <p className="font-mono text-[11px] uppercase tracking-[0.08em] text-[#4A4A4A] font-medium">
                {fr ? 'Accueil humain & Mémoire' : 'Human Guidance & Memory'}
              </p>
              <h3 className="font-display text-2xl sm:text-3xl font-medium text-[#171717]">
                {fr ? 'Entretien conseil ou Livre d’or' : 'Advisory Session & Guest Book'}
              </h3>
              <p className="text-sm text-[#4A4A4A] leading-relaxed">
                {fr
                  ? 'Échangez avec un coordinateur en agence à Lomé ou en visioconférence depuis la diaspora, ou déposez un hommage sur un livre d’or modéré.'
                  : 'Meet with a coordinator in Lomé or over video from the diaspora, or sign an agency-moderated tribute guest book.'}
              </p>
            </div>

            <div className="flex flex-col sm:flex-row gap-3">
              <button
                type="button"
                onClick={() => onNavigate('appointment')}
                className={`w-full sm:flex-1 inline-flex items-center justify-center gap-2 rounded-sm border border-[#8A8377] bg-white px-4 py-2.5 text-xs font-medium text-[#171717] hover:bg-[#F5F0E1] transition-colors min-h-[44px] cursor-pointer ${FOCUS_RING}`}
              >
                <Calendar className="w-3.5 h-3.5" strokeWidth={1.5} aria-hidden="true" />
                <span>{fr ? 'Prendre rendez-vous' : 'Book Consultation'}</span>
              </button>
              <button
                type="button"
                onClick={() => onNavigate('guestbook', { guestBookCode: funeralGuestBookCode })}
                className={`w-full sm:flex-1 inline-flex items-center justify-center gap-2 rounded-sm border border-[#8A8377] bg-[#F5F0E1] px-4 py-2.5 text-xs font-medium text-[#171717] hover:bg-[#E8E3D9] transition-colors min-h-[44px] cursor-pointer ${FOCUS_RING}`}
              >
                <BookOpen className="w-3.5 h-3.5" strokeWidth={1.5} aria-hidden="true" />
                <span>{fr ? `Livre d’or (${funeralGuestBookCode})` : `Guest Book (${funeralGuestBookCode})`}</span>
              </button>
            </div>
          </article>

          {/* Domain 3: Corporate & Institutional (7 cols) — Trust Navy Anchor */}
          <article className="md:col-span-2 lg:col-span-7 lg:order-3 rounded-md border border-[#E8E3D9] bg-white overflow-hidden grid grid-cols-1 md:grid-cols-12">
            <div className="md:col-span-5 aspect-[16/10] md:aspect-auto md:h-full bg-[#F5F0E1] overflow-hidden">
              <SafeImage
                src="/src/assets/images/domain_corporate_afterwork_1795745746433.jpg"
                alt={
                  fr
                    ? 'Terrasse aménagée pour séminaire ou afterwork de direction'
                    : 'Executive seminar and evening reception terrace'
                }
                className="w-full h-full object-cover"
              />
            </div>
            <div className="md:col-span-7 p-5 sm:p-6 lg:p-8 flex flex-col justify-between space-y-5 sm:space-y-6">
              <div className="space-y-2.5 sm:space-y-3">
                <p className="font-mono text-[11px] uppercase tracking-[0.08em] text-[#1E3A8B] font-medium">
                  {fr ? 'Domaine 03 · Protocole & B2B' : 'Domain 03 · Institutional & B2B'}
                </p>
                <h3 className="font-display text-2xl sm:text-3xl font-medium text-[#171717]">
                  {fr ? 'Événements corporate & institutionnels' : 'Corporate & Institutional Events'}
                </h3>
                <p className="text-sm text-[#4A4A4A] leading-relaxed">
                  {fr
                    ? 'Séminaires de direction, afterworks, cérémonies officielles et lancements : maîtrise horaire, régie audiovisuelle, émargement et facturation institutionnelle.'
                    : 'Executive seminars, receptions, official ceremonies, and launches with strict schedule governance, AV production, and corporate billing.'}
                </p>
              </div>
              <button
                type="button"
                onClick={() => onNavigate('request', { domain: DomainType.PROFESSIONAL })}
                className={`inline-flex items-center justify-center gap-2 rounded-sm bg-[#1E3A8B] px-4 py-2.5 text-xs font-medium text-white hover:bg-[#172E6E] transition-colors min-h-[44px] w-full sm:w-fit cursor-pointer ${FOCUS_RING}`}
              >
                <span>{fr ? 'Organiser un événement corporate' : 'Organize a Corporate Event'}</span>
                <ArrowRight className="w-3.5 h-3.5" strokeWidth={1.5} aria-hidden="true" />
              </button>
            </div>
          </article>
        </div>
      </section>

      {/* 4. SERVICE PRESENTATION — Catalogue indicatif filtrable */}
      <motion.section
        {...SECTION_REVEAL}
        aria-labelledby="services-heading"
        className="space-y-8"
      >
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 border-b border-[#E8E3D9] pb-5">
          <div className="space-y-2 max-w-2xl">
            <p className="font-mono text-[11px] uppercase tracking-[0.08em] text-[#854D0E] font-medium">
              03 · {fr ? 'PRESTATIONS STRUCTURÉES' : 'STRUCTURED SERVICES'}
            </p>
            <h2 id="services-heading" className="font-display text-3xl sm:text-4xl font-medium text-[#171717]">
              {fr
                ? 'Des briques de service cadrées, assemblées sur devis'
                : 'Structured Service Modules, Assembled by Proposal'}
            </h2>
            <p className="text-sm text-[#4A4A4A] leading-relaxed">
              {fr
                ? 'Chaque référence ci-dessous sert de base indicative pour votre dossier. Les partenaires mobilisés restent coordonnés en interne par Obseka.'
                : 'Each reference below provides an indicative starting point for your Event File. Partner execution remains internally coordinated by Obseka.'}
            </p>
          </div>

          <button
            type="button"
            onClick={() => onNavigate('catalogue')}
            className={`w-full sm:w-auto inline-flex items-center justify-center gap-2 rounded-sm border border-[#8A8377] bg-white px-4 py-2.5 text-xs font-medium text-[#171717] hover:bg-[#F5F0E1] transition-colors min-h-[44px] shrink-0 cursor-pointer ${FOCUS_RING}`}
          >
            <span>
              {fr
                ? `Tout le catalogue (${state.catalogue.filter((c) => c.isPublic).length})`
                : `Full Catalogue (${state.catalogue.filter((c) => c.isPublic).length})`}
            </span>
            <ArrowRight className="w-3.5 h-3.5" strokeWidth={1.5} aria-hidden="true" />
          </button>
        </div>

        {/* Accessible native filter chips */}
        <div
          className="flex flex-wrap items-center gap-2"
          role="group"
          aria-label={fr ? 'Filtrer les prestations par domaine' : 'Filter services by domain'}
        >
          {[
            { id: 'ALL' as const, label: fr ? 'Tous les domaines' : 'All Domains' },
            { id: DomainType.FUNERAL, label: fr ? 'Obsèques' : 'Funerals' },
            { id: DomainType.FAMILY_FESTIVE, label: fr ? 'Famille & Fêtes' : 'Family & Social' },
            { id: DomainType.PROFESSIONAL, label: fr ? 'Corporate' : 'Corporate' },
          ].map((tab) => {
            const active = serviceDomainFilter === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                aria-pressed={active}
                onClick={() => setServiceDomainFilter(tab.id)}
                className={`rounded-sm border px-3.5 py-2 text-xs font-medium transition-colors min-h-[44px] cursor-pointer ${FOCUS_RING} ${
                  active
                    ? 'border-[#171717] bg-[#171717] text-white'
                    : 'border-[#8A8377] bg-white text-[#171717] hover:bg-[#F5F0E1]'
                }`}
              >
                {tab.label}
              </button>
            );
          })}
        </div>

        {loading && visibleServices.length === 0 ? (
          <div aria-busy="true" className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {[1, 2, 3].map((slot) => (
              <div
                key={slot}
                className="h-60 rounded-md border border-[#E8E3D9] bg-[#F5F0E1]/60 p-6"
              />
            ))}
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 border-t border-l border-[#E8E3D9]">
            {visibleServices.map((item) => {
              const meta = getDomainMeta(item.domain);
              return (
                <article
                  key={item.id}
                  className="border-r border-b border-[#E8E3D9] bg-white p-5 sm:p-6 flex flex-col justify-between gap-5"
                >
                  <div className="space-y-3">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span className="font-mono text-[11px] font-medium text-[#4A4A4A]">
                        {item.code} · {item.category}
                      </span>
                      <span className={`rounded-sm border px-2 py-0.5 text-[11px] font-medium ${meta.tagClass}`}>
                        {meta.label}
                      </span>
                    </div>

                    <h3 className="font-display text-xl sm:text-2xl font-medium text-[#171717]">
                      {item.title}
                    </h3>

                    <p className="text-sm text-[#4A4A4A] leading-relaxed">{item.description}</p>

                    <ul className="space-y-1.5 pt-1 text-xs text-[#4A4A4A]">
                      {item.inclusions.slice(0, 2).map((inc) => (
                        <li key={inc} className="flex items-start gap-2">
                          <CheckCircle2
                            className="w-3.5 h-3.5 text-[#4B572A] shrink-0 mt-0.5"
                            strokeWidth={1.75}
                            aria-hidden="true"
                          />
                          <span>{inc}</span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 pt-4 border-t border-[#E8E3D9]">
                    <div>
                      <p className="text-[11px] uppercase tracking-wider text-[#4A4A4A]">
                        {fr ? 'Base indicative' : 'Indicative rate'}
                      </p>
                      <p className="font-mono text-sm font-semibold text-[#171717] tabular-nums">
                        {formatXOF(item.indicativePriceXOF)}{' '}
                        <span className="font-sans font-normal text-xs text-[#4A4A4A]">
                          / {item.unitLabel}
                        </span>
                      </p>
                    </div>

                    <button
                      type="button"
                      onClick={() => onNavigate('request', { domain: item.domain, serviceId: item.id })}
                      className={`w-full sm:w-auto inline-flex items-center justify-center gap-1.5 rounded-sm border border-[#8A8377] bg-white px-3.5 py-2 text-xs font-medium text-[#171717] hover:bg-[#F5F0E1] transition-colors min-h-[44px] cursor-pointer ${FOCUS_RING}`}
                    >
                      <span>{fr ? 'Intégrer au brief' : 'Include in Brief'}</span>
                      <ArrowRight className="w-3.5 h-3.5" strokeWidth={1.5} aria-hidden="true" />
                    </button>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </motion.section>

      {/* 5. HOW OBSEKA WORKS — Flux vertical lisible sur mobile/tablette, 5 colonnes sur desktop */}
      <section
        aria-labelledby="workflow-heading"
        className="rounded-md bg-[#171717] text-white p-5 sm:p-8 lg:p-12 space-y-7 sm:space-y-8"
      >
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4 sm:gap-6 border-b border-white/15 pb-5 sm:pb-6">
          <div className="space-y-2 max-w-2xl">
            <p className="font-mono text-[11px] uppercase tracking-[0.08em] text-[#E8E3D9]">
              04 · {fr ? 'FONCTIONNEMENT D’OBSEKA' : 'HOW OBSEKA WORKS'}
            </p>
            <h2 id="workflow-heading" className="font-display text-3xl sm:text-4xl font-medium text-white">
              {fr
                ? 'De la demande initiale à la supervision sur site'
                : 'From First Intake to Supervised Execution'}
            </h2>
          </div>

          <div className="inline-flex items-center gap-2 text-xs text-[#F5F0E1]">
            <ShieldCheck className="w-4 h-4 shrink-0" strokeWidth={1.5} aria-hidden="true" />
            <span>
              {fr
                ? 'Aucune contractualisation automatique sans validation client'
                : 'No auto-contracting without explicit client approval'}
            </span>
          </div>
        </div>

        <ol className="grid grid-cols-1 lg:grid-cols-5 divide-y divide-white/15 lg:divide-y-0 gap-0 lg:gap-6">
          {lifecycleStages.map((stage) => (
            <li
              key={stage.num}
              className="py-4 first:pt-0 last:pb-0 lg:py-0 flex items-start gap-4 lg:block lg:space-y-2.5"
            >
              <span className="font-mono text-sm lg:text-xs font-semibold text-[#F5F0E1] shrink-0 pt-0.5 lg:pt-0 w-7 lg:w-auto block">
                {stage.num}
              </span>
              <div className="space-y-1.5 lg:space-y-2 min-w-0">
                <h3 className="text-base font-semibold text-white">{stage.title}</h3>
                <p className="text-sm lg:text-xs text-[#E8E3D9] leading-relaxed">{stage.desc}</p>
              </div>
            </li>
          ))}
        </ol>
      </section>

      {/* 6. AUTHORIZED REALIZATIONS — Cas types autorisés issus du référentiel */}
      <motion.section
        {...SECTION_REVEAL}
        aria-labelledby="realizations-heading"
        className="space-y-7 sm:space-y-8"
      >
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-end border-b border-[#E8E3D9] pb-5">
          <div className="lg:col-span-7 space-y-2">
            <p className="font-mono text-[11px] uppercase tracking-[0.08em] text-[#854D0E] font-medium">
              05 · {fr ? 'RÉALISATIONS AUTORISÉES' : 'AUTHORIZED CASE REFERENCES'}
            </p>
            <h2 id="realizations-heading" className="font-display text-3xl sm:text-4xl font-medium text-[#171717]">
              {fr
                ? 'Dossiers types coordonnés dans les trois domaines'
                : 'Representative Reference Files Across All Three Domains'}
            </h2>
          </div>
          <p className="lg:col-span-5 text-xs text-[#4A4A4A] leading-relaxed">
            {fr
              ? 'Aperçus représentatifs issus des dossiers de démonstration autorisés de la plateforme. Aucun chiffre ou témoignage commercial non vérifié n’est affiché.'
              : 'Representative case structures from authorized platform demonstration files. No unverified metrics or fabricated client endorsements are shown.'}
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {authorizedRealizations.map((item, idx) => {
            const visual = getRealizationVisual(item.domain);
            const meta = getDomainMeta(item.domain);
            const spanLastOnTablet = idx === 2 ? 'md:col-span-2 md:grid md:grid-cols-12 lg:col-span-1 lg:flex lg:flex-col' : '';

            return (
              <article
                key={item.id}
                className={`rounded-md border border-[#E8E3D9] bg-white overflow-hidden flex flex-col ${spanLastOnTablet}`}
              >
                <div className={`aspect-[16/10] w-full bg-[#F5F0E1] overflow-hidden ${idx === 2 ? 'md:col-span-5 md:aspect-auto md:h-full lg:aspect-[16/10] lg:h-auto' : ''}`}>
                  <SafeImage src={visual.src} alt={visual.alt} className="w-full h-full object-cover" />
                </div>

                <div className={`p-5 sm:p-6 flex-1 flex flex-col justify-between space-y-5 ${idx === 2 ? 'md:col-span-7' : ''}`}>
                  <div className="space-y-3">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span className={`rounded-sm border px-2 py-0.5 text-[11px] font-medium ${meta.tagClass}`}>
                        {meta.label}
                      </span>
                      <span className="font-mono text-[11px] text-[#4A4A4A]">
                        {fr ? 'Cas type' : 'Reference'} · {item.reference}
                      </span>
                    </div>

                    <h3 className="font-display text-xl font-medium text-[#171717]">
                      {item.eventType}
                    </h3>

                    <p className="text-xs text-[#4A4A4A] font-medium">{item.location}</p>

                    <p className="text-sm text-[#4A4A4A] leading-relaxed">{item.summary}</p>
                  </div>

                  <div className="flex flex-wrap items-center justify-between gap-3 pt-4 border-t border-[#E8E3D9]">
                    <button
                      type="button"
                      onClick={() => onNavigate('request', { domain: item.domain })}
                      className={`inline-flex items-center gap-1.5 text-xs font-semibold text-[#171717] hover:text-[#854D0E] py-1 min-h-[40px] cursor-pointer rounded-sm ${FOCUS_RING}`}
                    >
                      <span>{fr ? 'Préparer un besoin similaire' : 'Prepare a similar brief'}</span>
                      <ArrowRight className="w-3.5 h-3.5" strokeWidth={1.5} aria-hidden="true" />
                    </button>

                    {item.guestBookCode && (
                      <button
                        type="button"
                        onClick={() => onNavigate('guestbook', { guestBookCode: item.guestBookCode })}
                        className={`inline-flex items-center gap-1 text-xs font-medium text-[#854D0E] hover:underline underline-offset-4 py-1 min-h-[40px] cursor-pointer rounded-sm ${FOCUS_RING}`}
                      >
                        <BookOpen className="w-3.5 h-3.5" strokeWidth={1.5} aria-hidden="true" />
                        <span>{item.guestBookCode}</span>
                      </button>
                    )}
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      </motion.section>

      {/* 7. TRUST & REASSURANCE + URGENT ACCESS */}
      <section aria-labelledby="trust-heading" className="space-y-8 sm:space-y-10">
        <div className="space-y-2 border-b border-[#E8E3D9] pb-4">
          <p className="font-mono text-[11px] uppercase tracking-[0.08em] text-[#4A4A4A] font-medium">
            06 · {fr ? 'CONFIANCE, TRANSPARENCE & GOUVERNANCE' : 'TRUST & GOVERNANCE'}
          </p>
          <h2 id="trust-heading" className="font-display text-2xl sm:text-3xl font-medium text-[#171717]">
            {fr ? 'Engagements structurels de la plateforme' : 'Structural Platform Safeguards'}
          </h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-0 md:gap-8 divide-y divide-[#E8E3D9] md:divide-y-0 md:divide-x">
          <div className="space-y-2.5 py-6 first:pt-0 md:py-0 md:pr-6">
            <div className="w-10 h-10 rounded-sm border border-[#E8E3D9] bg-[#F5F0E1] text-[#171717] flex items-center justify-center">
              <Compass className="w-5 h-5" strokeWidth={1.5} aria-hidden="true" />
            </div>
            <h3 className="text-base font-semibold text-[#171717]">
              {fr ? 'Recueil progressif adapté au contexte' : 'Context-Aware Progressive Intake'}
            </h3>
            <p className="text-sm text-[#4A4A4A] leading-relaxed">
              {fr
                ? 'Les questions s’ajustent dès l’ouverture aux rites funéraires, au rapatriement diaspora, aux célébrations familiales ou aux contraintes corporate.'
                : 'Intake questions adapt immediately to funeral protocols, international repatriation, family milestones, or corporate governance.'}
            </p>
          </div>

          <div className="space-y-2.5 py-6 md:py-0 md:px-6">
            <div className="w-10 h-10 rounded-sm border border-[#E8E3D9] bg-[#F5F0E1] text-[#1E3A8B] flex items-center justify-center">
              <Lock className="w-5 h-5" strokeWidth={1.5} aria-hidden="true" />
            </div>
            <h3 className="text-base font-semibold text-[#171717]">
              {fr ? 'Circuits financiers strictement séparés' : 'Segregated Financial Circuits'}
            </h3>
            <p className="text-sm text-[#4A4A4A] leading-relaxed">
              {fr
                ? 'Les règlements commerciaux clients, les contributions familiales solidaires et les reversements partenaires demeurent isolés et vérifiés.'
                : 'Client commercial settlements, voluntary family solidarity contributions, and partner payouts remain strictly isolated and audited.'}
            </p>
          </div>

          <div className="space-y-2.5 py-6 last:pb-0 md:py-0 md:pl-6">
            <div className="w-10 h-10 rounded-sm border border-[#E8E3D9] bg-[#F5F0E1] text-[#4B572A] flex items-center justify-center">
              <FileCheck2 className="w-5 h-5" strokeWidth={1.5} aria-hidden="true" />
            </div>
            <h3 className="text-base font-semibold text-[#171717]">
              {fr ? 'Évaluation après exécution validée' : 'Verified Post-Execution Review'}
            </h3>
            <p className="text-sm text-[#4A4A4A] leading-relaxed">
              {fr
                ? 'Une prestation n’est ouverte à l’évaluation client qu’après contrôle réel et validation interne de la mission par l’agence.'
                : 'Client feedback opens only after real on-site completion and internal agency mission validation.'}
            </p>
          </div>
        </div>

        {/* Final Conversion & Emergency Access Strip */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 rounded-md border border-[#E8E3D9] bg-[#F5F0E1] p-5 sm:p-8 items-center">
          <div className="lg:col-span-7 space-y-4">
            <p className="font-mono text-[11px] uppercase tracking-[0.08em] text-[#854D0E] font-semibold">
              {fr ? 'PASSER À L’ACTION' : 'NEXT STEP'}
            </p>
            <h3 className="font-display text-2xl sm:text-3xl font-medium text-[#171717]">
              {fr
                ? 'Confiez votre situation à un coordinateur Obseka.'
                : 'Entrust your event or care request to an Obseka coordinator.'}
            </h3>
            <div className="flex flex-col sm:flex-row sm:flex-wrap items-stretch sm:items-center gap-3 pt-1">
              <button
                type="button"
                onClick={() => onNavigate('request')}
                className={`w-full sm:w-auto inline-flex items-center justify-center gap-2 rounded-sm bg-[#171717] px-5 py-3 text-sm font-medium text-white hover:bg-[#2E2E2E] transition-colors min-h-[44px] cursor-pointer ${FOCUS_RING}`}
              >
                <span>{fr ? 'Déposer une demande' : 'Submit a Request'}</span>
                <ArrowRight className="w-4 h-4" strokeWidth={1.5} aria-hidden="true" />
              </button>
              <button
                type="button"
                onClick={() => onNavigate('appointment')}
                className={`w-full sm:w-auto inline-flex items-center justify-center gap-2 rounded-sm border border-[#8A8377] bg-white px-4 py-3 text-sm font-medium text-[#171717] hover:bg-[#FAFAF8] transition-colors min-h-[44px] cursor-pointer ${FOCUS_RING}`}
              >
                <HeartHandshake className="w-4 h-4" strokeWidth={1.5} aria-hidden="true" />
                <span>{fr ? 'Planifier un entretien' : 'Schedule Consultation'}</span>
              </button>
            </div>
          </div>

          <div className="lg:col-span-5 rounded-sm border border-[#E8E3D9] border-l-4 border-l-[#B91C1C] bg-white p-4 sm:p-5 space-y-3">
            <div className="flex items-center gap-2 text-[#B91C1C]">
              <PhoneCall className="w-4 h-4 shrink-0" strokeWidth={1.75} aria-hidden="true" />
              <span className="font-mono text-xs font-semibold uppercase tracking-wider">
                {fr ? 'Assistance funéraire urgente' : 'Urgent Funeral Assistance'}
              </span>
            </div>
            <p className="text-xs text-[#4A4A4A] leading-relaxed">
              {fr
                ? 'Décès immédiat, besoin d’enlèvement ou urgence de rapatriement : accédez directement au formulaire prioritaire pour alerter la permanence de démonstration.'
                : 'Immediate bereavement or urgent repatriation coordination: open the priority intake desk directly.'}
            </p>
            <button
              type="button"
              onClick={() => onNavigate('emergency')}
              className="w-full sm:w-auto inline-flex items-center justify-center gap-2 rounded-sm bg-[#B91C1C] px-4 py-2.5 text-xs font-semibold text-white hover:bg-[#991B1B] transition-colors min-h-[44px] cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#B91C1C] focus-visible:ring-offset-2"
            >
              <AlertTriangle className="w-3.5 h-3.5" strokeWidth={1.75} aria-hidden="true" />
              <span>{fr ? 'Signaler une urgence' : 'Send Urgent Alert'}</span>
            </button>
          </div>
        </div>
      </section>
    </div>
  );
};
