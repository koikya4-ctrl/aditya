import {
  Bot,
  FileText,
  Layers,
  Menu,
  MessageSquare,
  Shield,
  Store,
  X,
} from 'lucide-react';
import { useCallback, useEffect, useState } from 'react';
import { Ai3Drawer } from './components/Ai3Drawer';
import { DeveloperStudioView } from './components/DeveloperStudioView';
import { LegalComplianceView } from './components/LegalComplianceView';
import { MarketplaceView } from './components/MarketplaceView';
import { PublicPortalView } from './components/PublicPortalView';
import { SupportersConsoleView } from './components/SupportersConsoleView';
import { VaultComplianceView } from './components/VaultComplianceView';
import { apiRequest } from './lib/api';
import type { BootstrapPayload, EphemeralEntrySummary } from './types/store';

type PortalMode = 'public' | 'dev';
type NavTab = 'marketplace' | 'studio' | 'vault' | 'supporters' | 'legal';

const NAV_ITEMS: Array<{ id: NavTab; label: string; icon: typeof Store }> = [
  { id: 'marketplace', label: 'All Listings', icon: Store },
  { id: 'studio', label: 'Developer Studio', icon: Layers },
  { id: 'vault', label: 'KYC & Vault', icon: Shield },
  { id: 'supporters', label: '10-AI Supporters', icon: Bot },
  { id: 'legal', label: 'Privacy & Legal', icon: FileText },
];

const TAB_TITLES: Record<NavTab, string> = {
  marketplace: 'All Listings',
  studio: 'Developer Studio',
  vault: 'KYC & Vault',
  supporters: '10-AI Supporters',
  legal: 'Privacy & Legal',
};

function getInitialPortal(): PortalMode {
  if (typeof window === 'undefined') return 'public';
  const param = new URLSearchParams(window.location.search).get('portal');
  return param === 'dev' ? 'dev' : 'public';
}

export default function App() {
  const [portal, setPortal] = useState<PortalMode>(getInitialPortal);
  const [activeTab, setActiveTab] = useState<NavTab>('studio');
  const [showPublicLegal, setShowPublicLegal] = useState(false);
  const [mobileNavOpen, setMobileNavOpen] = useState(false);
  const [ai3Open, setAi3Open] = useState(false);
  const [data, setData] = useState<BootstrapPayload | null>(null);
  const [ephemeralEntries, setEphemeralEntries] = useState<EphemeralEntrySummary[]>([]);
  const [shreddedCount, setShreddedCount] = useState(0);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);

  const loadBootstrap = useCallback(async () => {
    setLoadError(null);
    try {
      const payload = await apiRequest<BootstrapPayload>('/api/bootstrap');
      setData(payload);
      setEphemeralEntries(payload.ephemeral_entries);
      setShreddedCount(payload.ephemeral_shredded_count);
    } catch (err) {
      setLoadError(err instanceof Error ? err.message : 'Unable to load marketplace state.');
    } finally {
      setLoading(false);
    }
  }, []);

  const refreshEphemeral = useCallback(async () => {
    try {
      const res = await apiRequest<{
        entries: EphemeralEntrySummary[];
        shredded_count: number;
      }>('/api/ephemeral');
      setEphemeralEntries(res.entries);
      setShreddedCount(res.shredded_count);
    } catch {
      // Ignore transient poll errors
    }
  }, []);

  useEffect(() => {
    void loadBootstrap();
  }, [loadBootstrap]);

  // Real 1-second tick for AI-4 60s volatile RAM shredder while entries exist
  useEffect(() => {
    if (ephemeralEntries.length === 0) return;
    const timer = setInterval(() => {
      void refreshEphemeral();
    }, 1000);
    return () => clearInterval(timer);
  }, [ephemeralEntries.length, refreshEphemeral]);

  const handleUpdateData = (next: BootstrapPayload) => {
    setData(next);
    setEphemeralEntries(next.ephemeral_entries);
    setShreddedCount(next.ephemeral_shredded_count);
  };

  const switchPortal = (nextPortal: PortalMode, tab?: NavTab) => {
    setPortal(nextPortal);
    setShowPublicLegal(false);
    setMobileNavOpen(false);
    if (tab) setActiveTab(tab);
    const url = new URL(window.location.href);
    url.searchParams.set('portal', nextPortal);
    window.history.replaceState({}, '', url.toString());
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const navigate = (tab: NavTab) => {
    setActiveTab(tab);
    setMobileNavOpen(false);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const renderLoadingOrError = () => {
    if (loading) {
      return (
        <div className="space-y-4">
          <div className="h-44 rounded-xl bg-slate-200/70 animate-pulse" />
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="h-28 rounded-xl bg-slate-200/70 animate-pulse" />
            <div className="h-28 rounded-xl bg-slate-200/70 animate-pulse" />
            <div className="h-28 rounded-xl bg-slate-200/70 animate-pulse" />
          </div>
        </div>
      );
    }
    return (
      <div className="p-8 rounded-xl border border-red-200 bg-white text-center space-y-3">
        <p className="text-sm font-medium text-red-800">
          {loadError || 'Unable to load application data.'}
        </p>
        <button
          type="button"
          onClick={() => {
            setLoading(true);
            void loadBootstrap();
          }}
          className="px-4 py-2 rounded-lg bg-slate-900 text-white text-xs font-medium hover:bg-slate-800 cursor-pointer"
        >
          Retry Connection
        </button>
      </div>
    );
  };

  // Module 1: Standalone Public App Store Portal (No developer sidebar)
  if (portal === 'public') {
    return (
      <div className="min-h-screen bg-slate-50 text-slate-900 flex flex-col">
        <header className="h-16 px-4 sm:px-8 border-b border-slate-200 bg-white sticky top-0 z-30">
          <div className="h-full max-w-[1200px] mx-auto flex items-center justify-between gap-3">
            <button
              type="button"
              onClick={() => {
                setShowPublicLegal(false);
                window.scrollTo({ top: 0, behavior: 'smooth' });
              }}
              className="text-base font-display font-bold tracking-tight text-slate-900 whitespace-nowrap shrink-0 cursor-pointer"
            >
              10-AI App Store
            </button>

            <div className="flex items-center gap-2 sm:gap-3">
              <div className="flex items-center gap-1 p-1 bg-slate-100 rounded-lg" role="tablist" aria-label="Portal switcher">
                <button
                  type="button"
                  role="tab"
                  aria-selected="true"
                  onClick={() => switchPortal('public')}
                  className="px-3 py-1.5 rounded-md text-xs font-medium bg-white text-slate-900 border border-slate-200 whitespace-nowrap cursor-pointer"
                >
                  Public Store
                </button>
                <button
                  type="button"
                  role="tab"
                  aria-selected="false"
                  onClick={() => switchPortal('dev', 'studio')}
                  className="px-3 py-1.5 rounded-md text-xs font-medium text-slate-600 hover:text-slate-900 whitespace-nowrap cursor-pointer"
                >
                  Developer Console
                </button>
              </div>

              <button
                type="button"
                onClick={() => setAi3Open(true)}
                className="px-3.5 py-2 rounded-lg bg-teal-700 text-white text-xs font-medium hover:bg-teal-800 transition-colors flex items-center gap-1.5 whitespace-nowrap shrink-0 cursor-pointer"
              >
                <MessageSquare className="w-3.5 h-3.5" />
                <span className="hidden sm:inline">AI-3 Helpline</span>
              </button>
            </div>
          </div>
        </header>

        <main className="flex-1 w-full max-w-[1200px] mx-auto px-4 sm:px-8 py-6 sm:py-8">
          {loading || loadError || !data ? (
            renderLoadingOrError()
          ) : showPublicLegal ? (
            <div className="space-y-4">
              <button
                type="button"
                onClick={() => setShowPublicLegal(false)}
                className="text-xs font-medium text-teal-700 hover:underline cursor-pointer"
              >
                ← Back to Public App Store
              </button>
              <LegalComplianceView data={data} onUpdateData={handleUpdateData} />
            </div>
          ) : (
            <PublicPortalView
              data={data}
              onUpdateData={handleUpdateData}
              onSwitchToDeveloper={() => switchPortal('dev', 'vault')}
            />
          )}
        </main>

        <footer className="border-t border-slate-200 bg-white mt-auto">
          <div className="max-w-[1200px] mx-auto px-4 sm:px-8 py-4 flex flex-col sm:flex-row items-center justify-between gap-2 text-xs text-slate-500">
            <span>Founded &amp; Owned by Adiitya Mishra · 0% Sub Fee · 5% Paid App Cut</span>
            <div className="flex items-center gap-4">
              <button
                type="button"
                onClick={() => {
                  setShowPublicLegal(true);
                  window.scrollTo({ top: 0, behavior: 'smooth' });
                }}
                className="hover:text-slate-900 cursor-pointer"
              >
                Privacy Policy &amp; DMCA
              </button>
              <button
                type="button"
                onClick={() => switchPortal('dev', 'vault')}
                className="hover:text-slate-900 cursor-pointer"
              >
                Developer Portal
              </button>
            </div>
          </div>
        </footer>

        <Ai3Drawer
          open={ai3Open}
          onClose={() => setAi3Open(false)}
          onEphemeralUpdate={(entries, count) => {
            setEphemeralEntries(entries);
            setShreddedCount(count);
          }}
        />
      </div>
    );
  }

  // Module 2: Developer & Admin Console (Sidebar Workspace)
  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 flex">
      {/* Desktop Sidebar */}
      <aside className="hidden lg:flex lg:flex-col lg:w-60 lg:shrink-0 border-r border-slate-200 bg-white sticky top-0 h-screen">
        <div className="h-16 px-5 border-b border-slate-200 flex items-center">
          <button
            type="button"
            onClick={() => switchPortal('public')}
            className="text-base font-display font-bold tracking-tight text-slate-900 whitespace-nowrap shrink-0 cursor-pointer"
          >
            10-AI App Store
          </button>
        </div>

        <nav className="flex-1 p-3 space-y-1" aria-label="Developer navigation">
          {NAV_ITEMS.map(({ id, label, icon: Icon }) => {
            const active = activeTab === id;
            return (
              <button
                key={id}
                type="button"
                onClick={() => navigate(id)}
                className={`w-full flex items-center gap-2.5 px-3 py-2.5 rounded-lg text-sm font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  active
                    ? 'bg-slate-100 text-slate-900'
                    : 'text-slate-600 hover:text-slate-900 hover:bg-slate-50'
                }`}
              >
                <Icon className={`w-4 h-4 shrink-0 ${active ? 'text-teal-700' : 'text-slate-400'}`} />
                <span className="truncate">{label}</span>
              </button>
            );
          })}
        </nav>

        <div className="p-4 border-t border-slate-200 space-y-3">
          <button
            type="button"
            onClick={() => switchPortal('public')}
            className="w-full px-3 py-2 rounded-lg border border-slate-300 bg-white text-slate-800 text-xs font-medium hover:bg-slate-50 transition-colors cursor-pointer"
          >
            ← Open Public Store
          </button>
          <div className="text-xs text-slate-500 space-y-1">
            <div className="flex items-center justify-between font-mono tabular-nums">
              <span>AI-4 RAM Active</span>
              <span className={ephemeralEntries.length > 0 ? 'text-amber-700 font-semibold' : 'text-slate-700'}>
                {ephemeralEntries.length}
              </span>
            </div>
            <div className="flex items-center justify-between font-mono tabular-nums">
              <span>Auto-Shredded</span>
              <span className="text-slate-700">{shreddedCount}</span>
            </div>
          </div>
        </div>
      </aside>

      {/* Mobile Sidebar Overlay */}
      {mobileNavOpen && (
        <div className="fixed inset-0 z-40 lg:hidden flex bg-slate-900/30">
          <aside className="w-64 bg-white h-full border-r border-slate-200 flex flex-col">
            <div className="h-14 px-4 border-b border-slate-200 flex items-center justify-between">
              <span className="text-base font-display font-bold text-slate-900">
                10-AI App Store
              </span>
              <button
                type="button"
                onClick={() => setMobileNavOpen(false)}
                className="p-2 text-slate-500 hover:text-slate-900 cursor-pointer"
                aria-label="Close navigation"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <nav className="p-3 space-y-1 flex-1">
              {NAV_ITEMS.map(({ id, label, icon: Icon }) => (
                <button
                  key={id}
                  type="button"
                  onClick={() => navigate(id)}
                  className={`w-full flex items-center gap-2.5 px-3 py-2.5 rounded-lg text-sm font-medium whitespace-nowrap cursor-pointer ${
                    activeTab === id
                      ? 'bg-slate-100 text-slate-900'
                      : 'text-slate-600 hover:bg-slate-50'
                  }`}
                >
                  <Icon className="w-4 h-4 shrink-0" />
                  <span>{label}</span>
                </button>
              ))}
            </nav>
            <div className="p-3 border-t border-slate-200">
              <button
                type="button"
                onClick={() => switchPortal('public')}
                className="w-full px-3 py-2 rounded-lg border border-slate-300 bg-white text-slate-800 text-xs font-medium hover:bg-slate-50 cursor-pointer"
              >
                ← Open Public Store
              </button>
            </div>
          </aside>
          <div className="flex-1" onClick={() => setMobileNavOpen(false)} />
        </div>
      )}

      {/* Main Content Area */}
      <div className="flex-1 min-w-0 flex flex-col">
        {/* Clean Top Header Contract */}
        <header className="h-16 px-4 sm:px-8 border-b border-slate-200 bg-white sticky top-0 z-30 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={() => setMobileNavOpen(true)}
              className="lg:hidden p-2 -ml-2 rounded-lg text-slate-600 hover:bg-slate-100 cursor-pointer"
              aria-label="Open navigation"
            >
              <Menu className="w-5 h-5" />
            </button>
            <div className="flex items-center gap-2 text-sm min-w-0 whitespace-nowrap">
              <span className="text-slate-500 hidden sm:inline">Developer Console</span>
              <span className="text-slate-300 hidden sm:inline" aria-hidden="true">/</span>
              <span className="font-semibold text-slate-900 truncate">
                {TAB_TITLES[activeTab]}
              </span>
            </div>
          </div>

          <div className="flex items-center gap-2 sm:gap-3">
            <button
              type="button"
              onClick={() => switchPortal('public')}
              className="hidden sm:inline-flex px-3 py-2 rounded-lg border border-slate-300 bg-white text-slate-700 text-xs font-medium hover:bg-slate-50 whitespace-nowrap shrink-0 cursor-pointer"
            >
              Public Store
            </button>
            <button
              type="button"
              onClick={() => setAi3Open(true)}
              className="px-3.5 py-2 rounded-lg bg-teal-700 text-white text-xs font-medium hover:bg-teal-800 transition-colors flex items-center gap-1.5 whitespace-nowrap shrink-0 cursor-pointer"
            >
              <MessageSquare className="w-3.5 h-3.5" />
              <span>AI-3 Helpline</span>
            </button>
          </div>
        </header>

        {/* Scrollable Workspace Viewport */}
        <main className="flex-1 w-full max-w-[1200px] mx-auto px-4 sm:px-8 py-6 sm:py-8">
          {loading || loadError || !data ? (
            renderLoadingOrError()
          ) : (
            <>
              {activeTab === 'marketplace' && (
                <MarketplaceView
                  data={data}
                  onUpdateData={handleUpdateData}
                  onNavigateTab={navigate}
                />
              )}
              {activeTab === 'studio' && (
                <DeveloperStudioView data={data} onUpdateData={handleUpdateData} />
              )}
              {activeTab === 'vault' && (
                <VaultComplianceView
                  data={data}
                  onUpdateData={handleUpdateData}
                  onRefreshEphemeral={refreshEphemeral}
                />
              )}
              {activeTab === 'supporters' && (
                <SupportersConsoleView
                  data={data}
                  ephemeralEntries={ephemeralEntries}
                  shreddedCount={shreddedCount}
                  onShredComplete={(entries, count) => {
                    setEphemeralEntries(entries);
                    setShreddedCount(count);
                  }}
                  onOpenAi3={() => setAi3Open(true)}
                />
              )}
              {activeTab === 'legal' && (
                <LegalComplianceView data={data} onUpdateData={handleUpdateData} />
              )}
            </>
          )}
        </main>

        <footer className="border-t border-slate-200 bg-white mt-auto">
          <div className="max-w-[1200px] mx-auto px-4 sm:px-8 py-4 flex flex-col sm:flex-row items-center justify-between gap-2 text-xs text-slate-500">
            <span>Founded &amp; Owned by Adiitya Mishra · 0% Sub Fee · 5% Paid App Cut</span>
            <div className="flex items-center gap-4">
              <button
                type="button"
                onClick={() => switchPortal('public')}
                className="hover:text-slate-900 cursor-pointer"
              >
                Public Store
              </button>
              <button
                type="button"
                onClick={() => navigate('legal')}
                className="hover:text-slate-900 cursor-pointer"
              >
                Privacy Policy &amp; DMCA
              </button>
              <button
                type="button"
                onClick={() => navigate('supporters')}
                className="hover:text-slate-900 cursor-pointer"
              >
                60s RAM Shredder
              </button>
            </div>
          </div>
        </footer>
      </div>

      {/* Persistent AI-3 Voice & Chat Helpline Drawer */}
      <Ai3Drawer
        open={ai3Open}
        onClose={() => setAi3Open(false)}
        onEphemeralUpdate={(entries, count) => {
          setEphemeralEntries(entries);
          setShreddedCount(count);
        }}
      />
    </div>
  );
}
