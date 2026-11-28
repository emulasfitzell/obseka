import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { createInitialSeedState, getDemoActors } from '../domain/seed';
import { ActorIdentity, PlatformState } from '../domain/types';
import { useOnlineStatus } from '../hooks/useOnlineStatus';
import { Locale } from '../i18n/translations';

interface DispatchResponse {
  ok: boolean;
  error?: string;
  data?: Record<string, unknown>;
}

interface ToastMessage {
  id: string;
  type: 'success' | 'error' | 'info';
  text: string;
}

interface PlatformContextValue {
  locale: Locale;
  setLocale: (next: Locale) => void;
  actor: ActorIdentity;
  setActorById: (actorId: string) => void;
  state: PlatformState;
  loading: boolean;
  isOnline: boolean;
  simulatedOffline: boolean;
  setSimulatedOffline: (offline: boolean) => void;
  dispatch: (action: string, payload?: unknown) => Promise<DispatchResponse>;
  refreshState: () => Promise<void>;
  toasts: ToastMessage[];
  dismissToast: (id: string) => void;
  notifyToast: (text: string, type?: ToastMessage['type']) => void;
}

const PlatformContext = createContext<PlatformContextValue | null>(null);

const STORAGE_CACHE_KEY = 'maison_selom_cached_state_v2';
const LOCALE_STORAGE_KEY = 'maison_selom_locale_v1';

function getInitialLocale(): Locale {
  try {
    const saved = localStorage.getItem(LOCALE_STORAGE_KEY);
    if (saved === 'en' || saved === 'fr') return saved;
  } catch {
    // ignore storage errors
  }
  return 'fr';
}

export const PlatformProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const browserOnline = useOnlineStatus();
  const [simulatedOffline, setSimulatedOffline] = useState(false);
  const isOnline = browserOnline && !simulatedOffline;

  const [locale, setLocaleState] = useState<Locale>(getInitialLocale);
  const [actorId, setActorId] = useState<string>(() => getDemoActors(getInitialLocale())[0].id);
  const actor = getDemoActors(locale).find((a) => a.id === actorId) ?? getDemoActors(locale)[0];

  const [state, setState] = useState<PlatformState>(() => {
    const initLoc = getInitialLocale();
    try {
      const cached = localStorage.getItem(`${STORAGE_CACHE_KEY}_${initLoc}`);
      if (cached) return JSON.parse(cached) as PlatformState;
    } catch {
      // ignore storage errors
    }
    return createInitialSeedState(initLoc);
  });
  const [loading, setLoading] = useState(true);
  const [toasts, setToasts] = useState<ToastMessage[]>([]);

  useEffect(() => {
    document.documentElement.lang = locale;
  }, [locale]);

  const dismissToast = useCallback((id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const notifyToast = useCallback((text: string, type: ToastMessage['type'] = 'info') => {
    const id = `toast-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
    setToasts((prev) => [...prev.slice(-1), { id, type, text }]);
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 4500);
  }, []);

  const refreshState = useCallback(
    async (targetActorId?: string, targetLocale?: Locale) => {
      const id = targetActorId ?? actor.id;
      const loc = targetLocale ?? locale;
      if (!isOnline) {
        setLoading(false);
        return;
      }
      try {
        const res = await fetch(`/api/state?actorId=${encodeURIComponent(id)}&locale=${loc}`);
        if (!res.ok) throw new Error('Unable to load workspace state.');
        const json = await res.json();
        setState(json.state);
        try {
          localStorage.setItem(`${STORAGE_CACHE_KEY}_${loc}`, JSON.stringify(json.state));
        } catch {
          // ignore quota errors
        }
      } catch {
        // Keep cached state seamlessly when offline or server unreachable
      } finally {
        setLoading(false);
      }
    },
    [actor.id, isOnline, locale]
  );

  useEffect(() => {
    refreshState(actor.id, locale);
  }, [actor.id, locale, refreshState]);

  // Real-time Server-Sent Events subscription
  useEffect(() => {
    if (!isOnline) return;
    const evtSource = new EventSource('/api/stream');
    evtSource.onmessage = (event) => {
      try {
        const parsed = JSON.parse(event.data);
        if (parsed.type === 'STATE_UPDATED') {
          refreshState(actor.id, locale);
        }
      } catch {
        // ignore parse errors
      }
    };
    return () => {
      evtSource.close();
    };
  }, [actor.id, isOnline, locale, refreshState]);

  const setActorById = useCallback(
    (nextActorId: string) => {
      const found = getDemoActors(locale).find((a) => a.id === nextActorId) ?? getDemoActors(locale)[0];
      setActorId(found.id);
      notifyToast(
        locale === 'fr'
          ? `Espace actif : ${found.label}`
          : `Switched workspace context: ${found.label}`,
        'info'
      );
    },
    [locale, notifyToast]
  );

  const dispatch = useCallback(
    async (action: string, payload: unknown = {}, overrideLocale?: Locale): Promise<DispatchResponse> => {
      const activeLocale = overrideLocale ?? locale;
      if (!isOnline) {
        const msg =
          activeLocale === 'fr'
            ? 'Mode hors ligne : la synchronisation réseau est en pause. Reconnectez-vous pour enregistrer les modifications.'
            : 'Offline Mode: network synchronization is paused. Reconnect to commit changes.';
        notifyToast(msg, 'error');
        return { ok: false, error: msg };
      }
      try {
        const res = await fetch('/api/dispatch', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ actorId: actor.id, action, payload, locale: activeLocale }),
        });
        const json = await res.json();
        if (json.state) {
          setState(json.state);
          try {
            localStorage.setItem(`${STORAGE_CACHE_KEY}_${activeLocale}`, JSON.stringify(json.state));
          } catch {
            // ignore
          }
        }
        if (!res.ok || !json.ok) {
          const errMsg =
            json.error ||
            (activeLocale === 'fr' ? 'L’opération n’a pas pu être effectuée.' : 'Operation could not be completed.');
          notifyToast(errMsg, 'error');
          return { ok: false, error: errMsg };
        }
        return { ok: true, data: json.data };
      } catch {
        const errMsg =
          activeLocale === 'fr'
            ? 'Connexion interrompue avec le serveur Maison Sélom.'
            : 'Connection interrupted while communicating with Maison Sélom server.';
        notifyToast(errMsg, 'error');
        return { ok: false, error: errMsg };
      }
    },
    [actor.id, isOnline, locale, notifyToast]
  );

  const setLocale = useCallback(
    (next: Locale) => {
      if (next === locale) return;
      setLocaleState(next);
      try {
        localStorage.setItem(LOCALE_STORAGE_KEY, next);
      } catch {
        // ignore
      }
      if (isOnline) {
        void dispatch('RESET_DEMO', { locale: next }, next);
      } else {
        setState(createInitialSeedState(next));
      }
      notifyToast(
        next === 'fr' ? 'Langue définie sur Français (FR)' : 'Language switched to English (EN)',
        'info'
      );
    },
    [dispatch, isOnline, locale, notifyToast]
  );

  return (
    <PlatformContext.Provider
      value={{
        locale,
        setLocale,
        actor,
        setActorById,
        state,
        loading,
        isOnline,
        simulatedOffline,
        setSimulatedOffline,
        dispatch: (action, payload) => dispatch(action, payload),
        refreshState: () => refreshState(actor.id, locale),
        toasts,
        dismissToast,
        notifyToast,
      }}
    >
      {children}
    </PlatformContext.Provider>
  );
};

export function usePlatform() {
  const ctx = useContext(PlatformContext);
  if (!ctx) throw new Error('usePlatform must be used within PlatformProvider');
  return ctx;
}
