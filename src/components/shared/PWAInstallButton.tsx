import React, { useState } from 'react';
import { Download, Smartphone, X } from 'lucide-react';
import { usePlatform } from '../../context/PlatformContext';
import { usePWAInstall } from '../../hooks/usePWAInstall';

export const PWAInstallButton: React.FC<{ compact?: boolean }> = ({ compact = false }) => {
  const { locale } = usePlatform();
  const fr = locale === 'fr';
  const { isInstallable, isInstalled, isIOS, install } = usePWAInstall();
  const [showGuide, setShowGuide] = useState(false);

  if (isInstalled) return null;

  const handleClick = async () => {
    if (isInstallable) {
      await install();
    } else {
      setShowGuide(true);
    }
  };

  return (
    <>
      <button
        type="button"
        onClick={handleClick}
        aria-label={fr ? 'Installer l’application Maison Sélom' : 'Install Maison Sélom App'}
        className={`inline-flex items-center justify-center gap-1.5 rounded-lg border border-stone-300 bg-white text-stone-800 hover:bg-stone-100 transition-colors whitespace-nowrap shrink-0 min-h-[40px] ${
          compact ? 'px-2.5 py-1.5 text-xs font-medium' : 'px-3.5 py-2 text-xs font-medium'
        }`}
      >
        <Download className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
        <span>{compact ? (fr ? 'Installer' : 'Install') : (fr ? 'Installer l’app' : 'Install App')}</span>
      </button>

      {showGuide && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="pwa-install-title"
        >
          <div className="w-full max-w-sm rounded-2xl border border-[#E5E0D8] bg-white p-6 shadow-xl space-y-4">
            <div className="flex items-start justify-between gap-3">
              <div className="flex items-center gap-2.5">
                <div className="w-9 h-9 rounded-lg bg-stone-900 text-white flex items-center justify-center">
                  <Smartphone className="w-4 h-4" />
                </div>
                <div>
                  <h3 id="pwa-install-title" className="text-base font-semibold text-stone-900">
                    {fr ? 'Installer la PWA Maison Sélom' : 'Install Maison Sélom PWA'}
                  </h3>
                  <p className="text-xs text-stone-500">
                    {fr ? 'Expérience mobile avec mode hors ligne' : 'Offline-capable mobile experience'}
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setShowGuide(false)}
                aria-label={fr ? 'Fermer les instructions d’installation' : 'Close install instructions'}
                className="p-2 rounded-lg text-stone-500 hover:bg-stone-100"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            {isIOS ? (
              <ol className="space-y-2 text-sm text-stone-700 list-decimal pl-5">
                {fr ? (
                  <>
                    <li>Appuyez sur l’icône <strong>Partager</strong> dans la barre Safari.</li>
                    <li>Faites défiler puis choisissez <strong>Sur l’écran d’accueil</strong>.</li>
                    <li>Validez <strong>Maison Sélom</strong> pour un accès mobile dédié.</li>
                  </>
                ) : (
                  <>
                    <li>Tap the <strong>Share</strong> icon in Safari’s bottom toolbar.</li>
                    <li>Scroll down and tap <strong>Add to Home Screen</strong>.</li>
                    <li>Confirm <strong>Maison Sélom</strong> for standalone mobile access.</li>
                  </>
                )}
              </ol>
            ) : (
              <p className="text-sm text-stone-700 leading-relaxed">
                {fr ? (
                  <>
                    Ouvrez le menu de votre navigateur (ou l’icône d’installation dans la barre d’adresse) et sélectionnez{' '}
                    <strong>Installer Maison Sélom</strong> / <strong>Ajouter à l’écran d’accueil</strong>. Le cache Service Worker et l’instantané hors ligne sont actifs.
                  </>
                ) : (
                  <>
                    Open your browser menu (or address-bar install icon) and select{' '}
                    <strong>Install Maison Sélom</strong> / <strong>Add to Home Screen</strong>. Service Worker caching and offline snapshot storage are active.
                  </>
                )}
              </p>
            )}
            <button
              type="button"
              onClick={() => setShowGuide(false)}
              className="w-full rounded-lg bg-stone-900 py-2.5 text-sm font-medium text-white hover:bg-stone-800 min-h-[44px]"
            >
              {fr ? 'Compris' : 'Got it'}
            </button>
          </div>
        </div>
      )}
    </>
  );
};
