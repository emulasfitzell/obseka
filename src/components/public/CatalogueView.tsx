import React, { useState } from 'react';
import { Check, Info, Search, X } from 'lucide-react';
import { usePlatform } from '../../context/PlatformContext';
import { formatXOF } from '../../domain/engine';
import { CatalogueItem, DomainType } from '../../domain/types';
import { SafeImage } from '../shared/SafeImage';

interface CatalogueViewProps {
  onRequestService: (item: CatalogueItem) => void;
}

export const CatalogueView: React.FC<CatalogueViewProps> = ({ onRequestService }) => {
  const { state, locale } = usePlatform();
  const fr = locale === 'fr';
  const [domainFilter, setDomainFilter] = useState<'ALL' | DomainType>('ALL');
  const [query, setQuery] = useState('');
  const [selectedItem, setSelectedItem] = useState<CatalogueItem | null>(null);

  const filtered = state.catalogue.filter((item) => {
    const matchesDomain = domainFilter === 'ALL' || item.domain === domainFilter;
    const q = query.trim().toLowerCase();
    const matchesText =
      !q ||
      item.title.toLowerCase().includes(q) ||
      item.category.toLowerCase().includes(q) ||
      item.description.toLowerCase().includes(q);
    return matchesDomain && matchesText;
  });

  const getDomainAccent = (domain: DomainType) => {
    if (domain === DomainType.FUNERAL) {
      return {
        topBar: 'border-t-4 border-t-[#0F5146] border-[#D0DCD7]',
        kicker: 'text-[#0F5146]',
        cta: 'bg-[#0F5146] hover:bg-[#0B3E36]',
      };
    }
    if (domain === DomainType.FAMILY_FESTIVE) {
      return {
        topBar: 'border-t-4 border-t-[#D97706] border-[#F0D9B5]',
        kicker: 'text-[#B45309]',
        cta: 'bg-[#C2410C] hover:bg-[#9A3412]',
      };
    }
    return {
      topBar: 'border-t-4 border-t-[#1E40AF] border-[#CDD9EC]',
      kicker: 'text-[#1E40AF]',
      cta: 'bg-[#1E40AF] hover:bg-[#1E3A8A]',
    };
  };

  return (
    <div className="space-y-8 pb-16">
      <div className="space-y-2">
        <p className="text-xs font-semibold text-[#0F5146] uppercase tracking-wider">
          {fr ? 'Catalogue public de prestations · Tarifs indicatifs de référence' : 'Public Service Catalogue · Indicative Reference Pricing'}
        </p>
        <h1 className="font-display text-3xl sm:text-4xl font-semibold text-[#162421]">
          {fr ? 'Prestations structurées coordonnées par notre agence' : 'Structured Services Coordinated by Our Agency'}
        </h1>
        <p className="text-sm text-stone-600 max-w-2xl">
          {fr
            ? 'Chaque fiche catalogue peut intégrer votre dossier événementiel, être chiffrée sur devis puis confiée sous notre supervision à un partenaire qualifié. L’affectation des partenaires reste interne.'
            : 'Every catalogue item can become a service inside your Event File, then a formal quote line and an agency-supervised mission. Partner assignments remain internal.'}
        </p>
      </div>

      {/* Filters & Search */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex flex-wrap items-center gap-1 p-1 bg-[#EBF1EE] rounded-lg w-fit">
          {[
            { id: 'ALL', label: fr ? 'Tous domaines' : 'All Domains', activeClass: 'bg-[#0F5146] text-white shadow-sm' },
            { id: DomainType.FUNERAL, label: fr ? 'Obsèques' : 'Funerals', activeClass: 'bg-[#0F5146] text-white shadow-sm' },
            { id: DomainType.FAMILY_FESTIVE, label: fr ? 'Famille & Fêtes' : 'Family & Festive', activeClass: 'bg-[#C2410C] text-white shadow-sm' },
            { id: DomainType.PROFESSIONAL, label: fr ? 'Professionnel' : 'Professional', activeClass: 'bg-[#1E40AF] text-white shadow-sm' },
          ].map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setDomainFilter(tab.id as 'ALL' | DomainType)}
              className={`px-3 py-2 text-xs font-medium rounded-md transition-colors whitespace-nowrap min-h-[36px] ${
                domainFilter === tab.id
                  ? tab.activeClass
                  : 'text-stone-700 hover:text-[#0F5146]'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        <div className="relative w-full sm:w-72">
          <Search className="w-4 h-4 text-stone-400 absolute left-3 top-1/2 -translate-y-1/2" aria-hidden="true" />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={fr ? 'Rechercher une prestation...' : 'Search services or categories...'}
            aria-label={fr ? 'Rechercher dans le catalogue' : 'Search catalogue services'}
            className="w-full rounded-lg border border-[#D0DCD7] bg-white pl-9 pr-3 py-2 text-sm text-[#162421] placeholder:text-stone-400 focus:outline-none focus:ring-2 focus:ring-[#0F5146] min-h-[42px]"
          />
        </div>
      </div>

      {filtered.length === 0 ? (
        <div className="rounded-xl border border-[#E3DFD6] bg-white p-10 text-center space-y-2">
          <p className="text-sm font-semibold text-[#162421]">
            {fr ? 'Aucune prestation ne correspond à votre filtre' : 'No catalogue services match your filter'}
          </p>
          <p className="text-xs text-stone-600">
            {fr ? 'Essayez d’effacer votre recherche ou de changer de domaine.' : 'Try clearing your search or switching domain tabs.'}
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filtered.map((item) => {
            const theme = getDomainAccent(item.domain);
            return (
              <article
                key={item.id}
                className={`group rounded-xl border bg-white overflow-hidden flex flex-col ${theme.topBar}`}
              >
                <div className="h-44 overflow-hidden">
                  <SafeImage
                    src={item.imageUrl}
                    alt={item.title}
                    className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-[1.03]"
                  />
                </div>
                <div className="p-5 flex-1 flex flex-col justify-between space-y-4">
                  <div className="space-y-2">
                    <div className={`flex items-center gap-2 text-xs font-semibold ${theme.kicker}`}>
                      <span className="font-mono">{item.code}</span>
                      <span aria-hidden="true">·</span>
                      <span>{item.category}</span>
                    </div>
                    <h2 className="font-display text-2xl font-semibold text-[#162421] leading-snug">
                      {item.title}
                    </h2>
                    <p className="text-xs text-stone-600 leading-relaxed line-clamp-3">
                      {item.description}
                    </p>
                  </div>

                  <div className="pt-3 border-t border-[#E3DFD6] space-y-3">
                    <div className="flex items-baseline justify-between gap-2">
                      <span className="text-xs text-stone-500">
                        {fr ? 'À partir de (indicatif)' : 'Indicative from'}
                      </span>
                      <span className="font-mono text-sm font-semibold text-[#162421] tabular-nums">
                        {formatXOF(item.indicativePriceXOF)}{' '}
                        <span className="font-sans text-xs font-normal text-stone-500">/ {item.unitLabel}</span>
                      </span>
                    </div>
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => setSelectedItem(item)}
                        className="flex-1 rounded-lg border border-stone-300 bg-white px-3 py-2 text-xs font-medium text-stone-800 hover:bg-stone-100 transition-colors min-h-[40px]"
                      >
                        {fr ? 'Détails' : 'Details'}
                      </button>
                      <button
                        type="button"
                        onClick={() => onRequestService(item)}
                        className={`flex-1 rounded-lg px-3 py-2 text-xs font-semibold text-white transition-colors min-h-[40px] ${theme.cta}`}
                      >
                        {fr ? 'Demander' : 'Request Service'}
                      </button>
                    </div>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}

      {/* Service Detail Modal */}
      {selectedItem && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="service-detail-title"
        >
          <div className="w-full max-w-xl rounded-2xl border border-[#E3DFD6] bg-white overflow-hidden shadow-xl max-h-[90vh] flex flex-col">
            <div className="h-48 relative shrink-0">
              <SafeImage src={selectedItem.imageUrl} alt={selectedItem.title} className="w-full h-full object-cover" />
              <button
                type="button"
                onClick={() => setSelectedItem(null)}
                aria-label={fr ? 'Fermer les détails de la prestation' : 'Close service details'}
                className="absolute top-3 right-3 rounded-full bg-white/90 p-2 text-stone-900 hover:bg-white shadow"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="p-6 overflow-y-auto space-y-5">
              <div>
                <p className="text-xs font-semibold text-[#0F5146]">
                  {selectedItem.code} · {selectedItem.category}
                </p>
                <h2 id="service-detail-title" className="font-display text-3xl font-semibold text-[#162421] mt-1">
                  {selectedItem.title}
                </h2>
                <p className="text-sm text-stone-600 mt-2 leading-relaxed">{selectedItem.description}</p>
              </div>

              <div className="space-y-2">
                <h3 className="text-xs font-semibold uppercase tracking-wider text-stone-500">
                  {fr ? 'Ce qui est inclus' : 'What Is Included'}
                </h3>
                <ul className="space-y-1.5">
                  {selectedItem.inclusions.map((inc, idx) => (
                    <li key={idx} className="flex items-start gap-2 text-sm text-stone-800">
                      <Check className="w-4 h-4 text-[#0F5146] mt-0.5 shrink-0" aria-hidden="true" />
                      <span>{inc}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="rounded-lg border border-[#D4DFDA] bg-[#F2F7F5] p-3.5 flex items-start gap-2.5 text-xs text-stone-700">
                <Info className="w-4 h-4 text-[#0F5146] shrink-0 mt-0.5" aria-hidden="true" />
                <div>
                  <p className="font-medium text-[#162421]">
                    {fr ? 'Conditions & tarification indicative' : 'Conditions & Indicative Pricing'}
                  </p>
                  <p className="mt-0.5">{selectedItem.conditions}</p>
                  <p className="mt-1 font-mono font-semibold text-[#0F5146] tabular-nums">
                    {fr ? 'Base indicative :' : 'Indicative base:'} {formatXOF(selectedItem.indicativePriceXOF)} ({selectedItem.unitLabel})
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => setSelectedItem(null)}
                  className="rounded-lg border border-stone-300 px-4 py-2.5 text-xs font-medium text-stone-800 hover:bg-stone-100 min-h-[44px]"
                >
                  {fr ? 'Fermer' : 'Close'}
                </button>
                <button
                  type="button"
                  onClick={() => {
                    const item = selectedItem;
                    setSelectedItem(null);
                    onRequestService(item);
                  }}
                  className="flex-1 rounded-lg bg-[#0F5146] px-4 py-2.5 text-xs font-semibold text-white hover:bg-[#0B3E36] min-h-[44px]"
                >
                  {fr ? 'Demander cette prestation dans un dossier' : 'Request This Service in an Event File'}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
