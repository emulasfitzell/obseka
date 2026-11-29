import React from 'react';
import {
  AlertTriangle,
  Bell,
  BookOpen,
  Briefcase,
  Calendar,
  ClipboardList,
  FolderKanban,
  History,
  Home,
  LayoutDashboard,
  LucideIcon,
  Receipt,
  Settings,
  ShieldCheck,
  Truck,
  User,
  Users,
  WifiOff,
  X,
} from 'lucide-react';
import { usePlatform } from '../../context/PlatformContext';
import { getDemoActors } from '../../domain/seed';
import { SystemRole } from '../../domain/types';
import { getRoleLabel, Locale } from '../../i18n/translations';
import { PublicRoute } from '../public/PublicHome';
import { PWAInstallButton } from '../shared/PWAInstallButton';

interface NavItem {
  id: string;
  label: string;
  icon: LucideIcon;
}

interface AppShellProps {
  publicRoute: PublicRoute;
  onNavigatePublic: (route: PublicRoute) => void;
  roleTab: string;
  onSelectRoleTab: (tab: string) => void;
  children: React.ReactNode;
}

export function getRoleNavItems(role: SystemRole, locale: Locale = 'fr'): NavItem[] {
  const fr = locale === 'fr';
  switch (role) {
    case SystemRole.CLIENT:
      return [
        { id: 'home', label: fr ? 'Accueil' : 'Home', icon: Home },
        { id: 'files', label: fr ? 'Dossiers' : 'My Files', icon: FolderKanban },
        { id: 'schedule', label: fr ? 'Planning' : 'Schedule', icon: Calendar },
        { id: 'notifications', label: fr ? 'Alertes' : 'Alerts', icon: Bell },
        { id: 'profile', label: fr ? 'Profil' : 'Profile', icon: User },
      ];
    case SystemRole.AGENT:
      return [
        { id: 'dashboard', label: fr ? 'Bureau' : 'Desk', icon: LayoutDashboard },
        { id: 'requests', label: fr ? 'Demandes' : 'Requests', icon: ClipboardList },
        { id: 'emergencies', label: fr ? 'Urgences' : 'Urgent', icon: AlertTriangle },
        { id: 'files', label: fr ? 'Dossiers' : 'Files', icon: FolderKanban },
        { id: 'missions', label: 'Missions', icon: Truck },
        { id: 'quality', label: fr ? 'Modération' : 'Moderation', icon: BookOpen },
      ];
    case SystemRole.PARTNER:
      return [
        { id: 'dashboard', label: fr ? 'Jour J' : 'Today', icon: LayoutDashboard },
        { id: 'missions', label: 'Missions', icon: Briefcase },
        { id: 'documents', label: 'Docs', icon: ClipboardList },
        { id: 'invoicing', label: fr ? 'Factures' : 'Invoices', icon: Receipt },
        { id: 'quality', label: fr ? 'Qualité' : 'Quality', icon: ShieldCheck },
        { id: 'profile', label: fr ? 'Profil' : 'Profile', icon: User },
      ];
    case SystemRole.LOGISTICS:
      return [
        { id: 'dashboard', label: fr ? 'Planning' : 'Schedule', icon: Truck },
      ];
    case SystemRole.FINANCE:
      return [
        { id: 'dashboard', label: 'Circuits A/B/C', icon: Receipt },
      ];
    case SystemRole.ADMIN:
      return [
        { id: 'dashboard', label: fr ? 'Vue 360°' : 'Overview', icon: LayoutDashboard },
        { id: 'partners', label: fr ? 'Réseau' : 'Partners', icon: Briefcase },
        { id: 'users', label: fr ? 'Comptes' : 'Users', icon: Users },
        { id: 'audit', label: 'Audit', icon: History },
        { id: 'settings', label: fr ? 'Réglages' : 'Settings', icon: Settings },
      ];
    default:
      return [];
  }
}

export const AppShell: React.FC<AppShellProps> = ({
  publicRoute,
  onNavigatePublic,
  roleTab,
  onSelectRoleTab,
  children,
}) => {
  const {
    locale,
    setLocale,
    actor,
    setActorById,
    isOnline,
    simulatedOffline,
    setSimulatedOffline,
    toasts,
    dismissToast,
  } = usePlatform();

  const fr = locale === 'fr';
  const isPublic = actor.role === SystemRole.PUBLIC;
  const roleNav = getRoleNavItems(actor.role, locale);
  const actors = getDemoActors(locale);

  const [mobileToolsOpen, setMobileToolsOpen] = React.useState(false);

  return (
    <div className="min-h-screen flex flex-col bg-[#FAFAF8] text-[#171717] max-w-full overflow-x-hidden">
      {/* Strict 3-Zone Top Bar Contract on Public Portal; Compact Workspace Topbar for Authenticated Roles */}
      {isPublic ? (
        <header className="sticky top-0 z-30 bg-[#FAFAF8]/95 backdrop-blur-md border-b border-[#E8E3D9]">
          <div className="max-w-7xl mx-auto px-5 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-4 sm:gap-6">
            {/* Zone 1: Single-line Brand wordmark */}
            <button
              type="button"
              onClick={() => onNavigatePublic('home')}
              className="font-display text-2xl font-semibold tracking-tight text-[#171717] whitespace-nowrap shrink-0 text-left cursor-pointer rounded-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1E3A8B] focus-visible:ring-offset-2 focus-visible:ring-offset-[#FAFAF8]"
            >
              Obseka
            </button>

            {/* Zone 2: 5 concise single-line text links */}
            <nav
              className="hidden md:flex items-center gap-5 lg:gap-7 text-sm font-medium text-[#4A4A4A]"
              aria-label={fr ? 'Navigation principale' : 'Primary Navigation'}
            >
              {[
                { id: 'home', label: fr ? 'Accueil' : 'Home' },
                { id: 'catalogue', label: 'Services' },
                { id: 'request', label: fr ? 'Demande' : 'Request' },
                { id: 'guestbook', label: fr ? 'Livre d’or' : 'Guest Book' },
                { id: 'emergency', label: fr ? 'Urgence' : 'Urgent Help' },
              ].map((link) => {
                const isActive = publicRoute === link.id;
                const isEmergency = link.id === 'emergency';
                return (
                  <button
                    key={link.id}
                    type="button"
                    aria-current={isActive ? 'page' : undefined}
                    onClick={() => onNavigatePublic(link.id as PublicRoute)}
                    className={`whitespace-nowrap shrink-0 py-1.5 cursor-pointer transition-colors rounded-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1E3A8B] focus-visible:ring-offset-2 focus-visible:ring-offset-[#FAFAF8] ${
                      isActive
                        ? isEmergency
                          ? 'text-[#B91C1C] font-semibold underline decoration-[#B91C1C] decoration-2 underline-offset-8'
                          : 'text-[#171717] font-semibold underline decoration-[#A16207] decoration-2 underline-offset-8'
                        : isEmergency
                        ? 'text-[#B91C1C] hover:text-[#991B1B]'
                        : 'hover:text-[#171717]'
                    }`}
                  >
                    {link.label}
                  </button>
                );
              })}
            </nav>

            {/* Zone 3: 1 Primary Action */}
            <div className="flex items-center shrink-0">
              <button
                type="button"
                onClick={() => onNavigatePublic('auth')}
                className="rounded-sm bg-[#171717] px-3.5 sm:px-4 py-2 text-xs font-semibold text-white hover:bg-[#2E2E2E] transition-colors whitespace-nowrap shrink-0 min-h-[44px] cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1E3A8B] focus-visible:ring-offset-2 focus-visible:ring-offset-[#FAFAF8]"
              >
                {fr ? 'Espace portail' : 'Portal Login'}
              </button>
            </div>
          </div>
        </header>
      ) : (
        <header className="sticky top-0 z-30 bg-white/95 backdrop-blur-md border-b border-[#E8E3D9]">
          <div className="px-5 sm:px-6 h-14 flex items-center justify-between gap-4">
            <div className="flex items-center gap-3 min-w-0">
              <span className="font-display text-xl font-semibold text-[#171717] whitespace-nowrap shrink-0">
                Obseka
              </span>
              <span className="text-stone-300 hidden sm:inline" aria-hidden="true">/</span>
              <span className="text-xs font-medium text-[#4A4A4A] truncate hidden sm:inline">
                {getRoleLabel(locale, actor.role)} · {actor.name}
              </span>
            </div>

            <div className="flex items-center gap-2 shrink-0">
              <PWAInstallButton compact />
              <button
                type="button"
                onClick={() => setActorById('actor-public')}
                className="rounded-sm border border-[#8A8377] bg-white px-3 py-1.5 text-xs font-medium text-[#171717] hover:bg-[#F5F0E1] whitespace-nowrap min-h-[38px] cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1E3A8B] focus-visible:ring-offset-2"
              >
                {fr ? 'Portail public' : 'Public Portal'}
              </button>
            </div>
          </div>
        </header>
      )}

      {/* Prototype Demo Context & PWA Utility Ribbon — Simplified single-row on mobile */}
      <div className="border-b border-[#E8E3D9] bg-[#F5F0E1]/75">
        <div className="max-w-7xl mx-auto px-5 sm:px-6 lg:px-8 py-2 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 text-xs">
          <div className="flex items-center gap-2 min-w-0 w-full sm:w-auto sm:flex-1">
            <label htmlFor="demo-role-select" className="hidden sm:inline font-medium text-[#171717] whitespace-nowrap shrink-0">
              {fr ? 'Rôle démo :' : 'Demo Role:'}
            </label>
            <select
              id="demo-role-select"
              aria-label={fr ? 'Sélecteur de rôle démo' : 'Demo Role Switcher'}
              value={actor.id}
              onChange={(e) => setActorById(e.target.value)}
              className="flex-1 min-w-0 sm:flex-initial sm:w-auto rounded-sm border border-[#8A8377] bg-white px-2.5 py-1.5 text-xs font-medium text-[#171717] min-h-[38px] sm:min-h-[36px] truncate focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1E3A8B]"
            >
              {actors.map((a) => (
                <option key={a.id} value={a.id}>
                  {a.label}
                </option>
              ))}
            </select>

            <button
              type="button"
              onClick={() => setMobileToolsOpen((prev) => !prev)}
              aria-expanded={mobileToolsOpen}
              aria-controls="mobile-demo-tools"
              className="sm:hidden inline-flex items-center justify-center rounded-sm border border-[#8A8377] bg-white px-3 py-1.5 text-xs font-medium text-[#171717] min-h-[38px] whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1E3A8B]"
            >
              {mobileToolsOpen ? (fr ? 'Masquer' : 'Hide') : (fr ? 'Outils' : 'Tools')}
            </button>
          </div>

          <div
            id="mobile-demo-tools"
            className={`${mobileToolsOpen ? 'flex' : 'hidden'} sm:flex flex-wrap items-center justify-end gap-2 shrink-0 pt-1 sm:pt-0 border-t border-[#E8E3D9] sm:border-t-0`}
          >
            {isPublic && <PWAInstallButton compact />}
            <div
              className="inline-flex rounded-sm border border-[#8A8377] bg-white p-0.5 shrink-0"
              role="group"
              aria-label={fr ? 'Choix de langue' : 'Language selector'}
            >
              {(['fr', 'en'] as const).map((lang) => (
                <button
                  key={lang}
                  type="button"
                  onClick={() => setLocale(lang)}
                  aria-pressed={locale === lang}
                  className={`rounded-sm px-2.5 py-1 text-[11px] font-semibold uppercase transition-colors min-h-[32px] cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1E3A8B] ${
                    locale === lang
                      ? 'bg-[#171717] text-white'
                      : 'text-[#4A4A4A] hover:text-[#171717]'
                  }`}
                >
                  {lang}
                </button>
              ))}
            </div>
            <button
              type="button"
              onClick={() => setSimulatedOffline(!simulatedOffline)}
              aria-pressed={simulatedOffline}
              className={`inline-flex items-center gap-1.5 rounded-sm border px-2.5 py-1.5 text-xs font-medium transition-colors min-h-[36px] whitespace-nowrap cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1E3A8B] ${
                !isOnline
                  ? 'border-[#854D0E] bg-[#F5F0E1] text-[#854D0E]'
                  : 'border-[#8A8377] bg-white text-[#171717] hover:bg-[#F5F0E1]'
              }`}
            >
              <WifiOff className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
              <span className="sm:hidden">{simulatedOffline ? (fr ? 'Hors ligne : ON' : 'Offline: ON') : (fr ? 'Mode hors ligne' : 'Offline Mode')}</span>
              <span className="hidden sm:inline">
                {simulatedOffline
                  ? fr ? 'Hors ligne : ACTIF' : 'Offline Sim: ON'
                  : fr ? 'Tester hors ligne' : 'Test Offline Mode'}
              </span>
            </button>
          </div>
        </div>
      </div>

      {/* Main Content Shell: Public Container OR Authenticated Desktop Sidebar + Content */}
      {isPublic ? (
        <>
          <main className="flex-1 max-w-7xl w-full mx-auto px-5 sm:px-6 lg:px-8 pt-6 sm:pt-10 pb-24 md:pb-16">
            {children}
          </main>

          {/* Warm Editorial Footer */}
          <footer className="hidden md:block border-t border-[#E8E3D9] bg-[#F5F0E1]">
            <div className="max-w-7xl mx-auto px-6 lg:px-8 py-10 flex flex-wrap items-center justify-between gap-6 text-xs text-[#4A4A4A]">
              <div className="space-y-1">
                <p className="font-display text-xl font-semibold text-[#171717]">Obseka</p>
                <p>
                  {fr
                    ? 'Lomé, Togo · Agence centrale de coordination funéraire, familiale & institutionnelle'
                    : 'Lomé, Togo · Centralized Funeral, Family & Institutional Event Coordination Agency'}
                </p>
              </div>
              <div className="flex flex-wrap items-center gap-6 font-medium text-[#171717]">
                <button type="button" onClick={() => onNavigatePublic('catalogue')} className="hover:text-[#854D0E] transition-colors cursor-pointer rounded-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1E3A8B]">
                  Services
                </button>
                <button type="button" onClick={() => onNavigatePublic('request')} className="hover:text-[#854D0E] transition-colors cursor-pointer rounded-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1E3A8B]">
                  {fr ? 'Déposer une demande' : 'Submit a Request'}
                </button>
                <button type="button" onClick={() => onNavigatePublic('appointment')} className="hover:text-[#854D0E] transition-colors cursor-pointer rounded-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1E3A8B]">
                  {fr ? 'Prendre rendez-vous' : 'Appointments'}
                </button>
                <button type="button" onClick={() => onNavigatePublic('guestbook')} className="hover:text-[#854D0E] transition-colors cursor-pointer rounded-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1E3A8B]">
                  {fr ? 'Livre d’or' : 'Guest Book'}
                </button>
                <button type="button" onClick={() => onNavigatePublic('emergency')} className="text-[#B91C1C] font-semibold hover:text-[#991B1B] transition-colors cursor-pointer rounded-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#B91C1C]">
                  {fr ? 'Assistance urgente' : 'Urgent Help'}
                </button>
              </div>
            </div>
          </footer>
        </>
      ) : (
        <div className="flex-1 flex max-w-7xl w-full mx-auto">
          {/* Desktop Sidebar (240px) */}
          <aside className="hidden lg:flex lg:w-60 lg:flex-col border-r border-[#E3DFD6] bg-[#F6F8F7] p-4 space-y-1 shrink-0">
            <p className="px-3 py-1.5 text-[11px] font-semibold uppercase tracking-wider text-[#0F5146]/70">
              {fr ? `Espace ${getRoleLabel(locale, actor.role)}` : `${actor.role} Space`}
            </p>
            {roleNav.map((item) => {
              const Icon = item.icon;
              const active = roleTab === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => onSelectRoleTab(item.id)}
                  className={`w-full flex items-center gap-2.5 rounded-lg px-3 py-2.5 text-xs font-medium transition-colors text-left min-h-[40px] ${
                    active
                      ? 'bg-[#0F5146] text-white shadow-sm'
                      : 'text-stone-700 hover:bg-[#E7F0EC] hover:text-[#0F5146]'
                  }`}
                >
                  <Icon className="w-4 h-4 shrink-0" aria-hidden="true" />
                  <span>{item.label}</span>
                </button>
              );
            })}
          </aside>

          <main className="flex-1 min-w-0 px-4 sm:px-6 lg:px-8 pt-6 pb-24 lg:pb-12">
            {children}
          </main>
        </div>
      )}

      {/* Mobile Bottom Thumb Navigation */}
      {isPublic ? (
        <nav
          className="md:hidden fixed bottom-0 left-0 right-0 z-40 bg-[#FAFAF8]/95 backdrop-blur-md border-t border-[#E8E3D9] grid grid-cols-5 h-16 pb-safe"
          aria-label={fr ? 'Navigation mobile' : 'Mobile Navigation'}
        >
          {[
            { id: 'home', label: fr ? 'Accueil' : 'Home', icon: Home },
            { id: 'catalogue', label: 'Services', icon: ClipboardList },
            { id: 'request', label: fr ? 'Demande' : 'Request', icon: Calendar },
            { id: 'guestbook', label: fr ? 'Hommages' : 'Tributes', icon: BookOpen },
            { id: 'emergency', label: fr ? 'Urgence' : 'Urgent', icon: AlertTriangle },
          ].map((item) => {
            const Icon = item.icon;
            const active = publicRoute === item.id;
            const isEmergency = item.id === 'emergency';
            return (
              <button
                key={item.id}
                type="button"
                aria-current={active ? 'page' : undefined}
                onClick={() => onNavigatePublic(item.id as PublicRoute)}
                className={`flex flex-col items-center justify-center min-h-[44px] text-[10px] font-medium cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-[#1E3A8B] ${
                  active
                    ? isEmergency
                      ? 'text-[#B91C1C] font-semibold'
                      : 'text-[#171717] font-semibold'
                    : isEmergency
                    ? 'text-[#B91C1C]'
                    : 'text-[#4A4A4A]'
                }`}
              >
                <Icon className="w-5 h-5 mb-0.5" strokeWidth={1.5} aria-hidden="true" />
                <span>{item.label}</span>
              </button>
            );
          })}
        </nav>
      ) : (
        roleNav.length > 1 && (
          <nav
            className="lg:hidden fixed bottom-0 left-0 right-0 z-40 bg-white/95 backdrop-blur-md border-t border-[#E3DFD6] flex items-center justify-around h-16 pb-safe px-1"
            aria-label={fr ? 'Navigation mobile du rôle' : 'Mobile Role Navigation'}
          >
            {roleNav.slice(0, 5).map((item) => {
              const Icon = item.icon;
              const active = roleTab === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => onSelectRoleTab(item.id)}
                  className={`flex-1 flex flex-col items-center justify-center min-h-[44px] text-[10px] font-medium ${
                    active ? 'text-[#0F5146] font-semibold' : 'text-stone-500'
                  }`}
                >
                  <Icon className="w-5 h-5 mb-0.5" aria-hidden="true" />
                  <span className="truncate max-w-[64px]">{item.label}</span>
                </button>
              );
            })}
          </nav>
        )
      )}

      {/* Offline Connectivity Banner */}
      {!isOnline && (
        <div
          role="status"
          className="fixed bottom-20 lg:bottom-4 left-4 z-50 flex items-center gap-2 rounded-lg bg-amber-600 px-3.5 py-2 text-xs font-medium text-white shadow-lg"
        >
          <WifiOff className="w-4 h-4 shrink-0" aria-hidden="true" />
          <span>
            {fr
              ? 'Mode hors ligne — Affichage de l’instantané local en cache.'
              : 'Offline Mode — Viewing locally cached workspace snapshot.'}
          </span>
        </div>
      )}

      {/* Real-time Toast Feedback */}
      <div className="fixed bottom-20 lg:bottom-4 right-3 left-3 sm:left-auto sm:right-4 z-50 space-y-2 sm:max-w-sm pointer-events-none">
        {toasts.map((t) => (
          <div
            key={t.id}
            role="status"
            className={`pointer-events-auto rounded-xl border px-4 py-2.5 text-xs font-medium shadow-lg flex items-start justify-between gap-3 ${
              t.type === 'error'
                ? 'bg-red-900 text-white border-red-950'
                : t.type === 'success'
                ? 'bg-[#0F5146] text-white border-[#0B3E36]'
                : 'bg-white text-[#162421] border-[#D0DCD7]'
            }`}
          >
            <span>{t.text}</span>
            <button
              type="button"
              onClick={() => dismissToast(t.id)}
              aria-label={fr ? 'Fermer la notification' : 'Dismiss notification'}
              className="opacity-75 hover:opacity-100 shrink-0"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          </div>
        ))}
      </div>
    </div>
  );
};
