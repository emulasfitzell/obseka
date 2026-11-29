import React, { useEffect, useState } from 'react';
import { MotionConfig } from 'motion/react';
import { PlatformProvider, usePlatform } from './context/PlatformContext';
import { AppShell, getRoleNavItems } from './components/layout/AppShell';
import { PublicHome, PublicRoute } from './components/public/PublicHome';
import { CatalogueView } from './components/public/CatalogueView';
import { ProgressiveRequestWizard } from './components/public/ProgressiveRequestWizard';
import { EmergencyRequestView } from './components/public/EmergencyRequestView';
import { AppointmentView } from './components/public/AppointmentView';
import { GuestBookPublicView } from './components/public/GuestBookPublicView';
import { AuthView } from './components/public/AuthView';
import { ClientDashboard } from './components/client/ClientDashboard';
import { ClientFileDetail } from './components/client/ClientFileDetail';
import { AgentDashboard, AgentSubTab } from './components/agent/AgentDashboard';
import { AgentFileWorkbench } from './components/agent/AgentFileWorkbench';
import { PartnerSubTab, PartnerWorkspace } from './components/partner/PartnerWorkspace';
import { LogisticsWorkspace } from './components/logistics/LogisticsWorkspace';
import { FinanceWorkspace } from './components/finance/FinanceWorkspace';
import { AdminSubTab, AdminWorkspace } from './components/admin/AdminWorkspace';
import { DomainType, SystemRole } from './domain/types';

const AppRouter: React.FC = () => {
  const { actor, locale } = usePlatform();

  // Support direct Guest Book deep link via ?guestbook=CODE
  const initialParams =
    typeof window !== 'undefined' ? new URLSearchParams(window.location.search) : null;
  const gbParam = initialParams?.get('guestbook') || undefined;

  const [publicRoute, setPublicRoute] = useState<PublicRoute>(gbParam ? 'guestbook' : 'home');
  const [requestPrefill, setRequestPrefill] = useState<{
    domain?: DomainType;
    serviceId?: string;
    guestBookCode?: string;
  }>({ guestBookCode: gbParam });

  const [roleTab, setRoleTab] = useState<string>('home');
  const [selectedClientFileId, setSelectedClientFileId] = useState<string | null>(null);
  const [selectedAgentFileId, setSelectedAgentFileId] = useState<string | null>(null);

  // Reset sub-tab cleanly when switching roles
  useEffect(() => {
    const items = getRoleNavItems(actor.role, locale);
    if (items.length > 0) {
      setRoleTab(items[0].id);
    }
    setSelectedClientFileId(null);
    setSelectedAgentFileId(null);
  }, [actor.id, actor.role, locale]);

  const navigatePublic = (
    route: PublicRoute,
    prefill?: { domain?: DomainType; serviceId?: string; guestBookCode?: string }
  ) => {
    if (prefill) setRequestPrefill(prefill);
    setPublicRoute(route);
  };

  return (
    <AppShell
      publicRoute={publicRoute}
      onNavigatePublic={(r) => navigatePublic(r)}
      roleTab={roleTab}
      onSelectRoleTab={(tab) => {
        setRoleTab(tab);
        setSelectedClientFileId(null);
        setSelectedAgentFileId(null);
      }}
    >
      {actor.role === SystemRole.PUBLIC && (
        <>
          {publicRoute === 'home' && <PublicHome onNavigate={navigatePublic} />}
          {publicRoute === 'catalogue' && (
            <CatalogueView
              onRequestService={(item) =>
                navigatePublic('request', { domain: item.domain, serviceId: item.id })
              }
            />
          )}
          {publicRoute === 'request' && (
            <ProgressiveRequestWizard
              initialDomain={requestPrefill.domain}
              initialServiceId={requestPrefill.serviceId}
              onDone={() => navigatePublic('home')}
            />
          )}
          {publicRoute === 'appointment' && <AppointmentView onBackHome={() => navigatePublic('home')} />}
          {publicRoute === 'emergency' && <EmergencyRequestView onBackHome={() => navigatePublic('home')} />}
          {publicRoute === 'guestbook' && (
            <GuestBookPublicView initialCode={requestPrefill.guestBookCode} />
          )}
          {publicRoute === 'auth' && <AuthView onAuthenticated={() => setPublicRoute('home')} />}
        </>
      )}

      {actor.role === SystemRole.CLIENT && (
        selectedClientFileId ? (
          <ClientFileDetail
            fileId={selectedClientFileId}
            onBack={() => setSelectedClientFileId(null)}
          />
        ) : (
          <ClientDashboard
            activeSubTab={
              (['home', 'files', 'schedule', 'notifications', 'profile'].includes(roleTab)
                ? roleTab
                : 'home') as 'home' | 'files' | 'schedule' | 'notifications' | 'profile'
            }
            selectedFileId={selectedClientFileId}
            onSelectFile={(id) => setSelectedClientFileId(id)}
          />
        )
      )}

      {actor.role === SystemRole.AGENT && (
        selectedAgentFileId ? (
          <AgentFileWorkbench
            fileId={selectedAgentFileId}
            onBack={() => setSelectedAgentFileId(null)}
          />
        ) : (
          <AgentDashboard
            activeSubTab={
              (['dashboard', 'requests', 'emergencies', 'files', 'missions', 'quality'].includes(roleTab)
                ? roleTab
                : 'dashboard') as AgentSubTab
            }
            onSelectFile={(id) => setSelectedAgentFileId(id)}
            onNavigateTab={(t) => setRoleTab(t)}
          />
        )
      )}

      {actor.role === SystemRole.PARTNER && (
        <PartnerWorkspace
          activeSubTab={
            (['dashboard', 'missions', 'documents', 'invoicing', 'quality', 'profile'].includes(roleTab)
              ? roleTab
              : 'dashboard') as PartnerSubTab
          }
        />
      )}

      {actor.role === SystemRole.LOGISTICS && <LogisticsWorkspace />}
      {actor.role === SystemRole.FINANCE && <FinanceWorkspace />}
      {actor.role === SystemRole.ADMIN && (
        <AdminWorkspace
          activeSubTab={
            (['dashboard', 'partners', 'users', 'audit', 'settings'].includes(roleTab)
              ? roleTab
              : 'dashboard') as AdminSubTab
          }
        />
      )}
    </AppShell>
  );
};

export default function App() {
  return (
    <MotionConfig reducedMotion="user">
      <PlatformProvider>
        <AppRouter />
      </PlatformProvider>
    </MotionConfig>
  );
}
