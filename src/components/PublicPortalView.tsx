import {
  AlertTriangle,
  Check,
  Download,
  Play,
  Plus,
  Search,
  Share2,
  ShieldCheck,
  Star,
  Trash2,
  X,
} from 'lucide-react';
import { useEffect, useMemo, useRef, useState } from 'react';
import { apiRequest, formatDate, formatInr, formatShortHash } from '../lib/api';
import type { AppListing, BootstrapPayload } from '../types/store';
import { AppIcon } from './AppIcon';

interface PublicPortalViewProps {
  data: BootstrapPayload;
  onUpdateData: (next: BootstrapPayload) => void;
  onSwitchToDeveloper: () => void;
}

const CATEGORIES = [
  'All',
  'Social',
  'Finance',
  'Trading',
  'Entertainment',
  'Shopping',
  'Productivity',
  'Education',
  'Utilities',
  'Business',
  'Health',
  'Travel',
  'News',
  'Games',
];

const PAGE_SIZE = 24;

export function PublicPortalView({
  data,
  onUpdateData,
  onSwitchToDeveloper,
}: PublicPortalViewProps) {
  const catalogRef = useRef<HTMLElement | null>(null);
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState('All');
  const [sourceFilter, setSourceFilter] = useState<'all' | 'hosted' | 'play' | 'installed'>('all');
  const [priceFilter, setPriceFilter] = useState<'all' | 'free' | 'paid'>('all');
  const [installedIds, setInstalledIds] = useState<string[]>(() => {
    try {
      const saved = localStorage.getItem('10ai_installed_apps');
      return saved ? (JSON.parse(saved) as string[]) : [];
    } catch {
      return [];
    }
  });
  const [downloadTasks, setDownloadTasks] = useState<
    Array<{
      app_id: string;
      app_name: string;
      progress: number;
      stage: 'DOWNLOADING' | 'VERIFYING' | 'INSTALLED';
      sha256?: string;
    }>
  >([]);
  const [autoOpenOnInstall, setAutoOpenOnInstall] = useState<boolean>(() => {
    try {
      const saved = localStorage.getItem('10ai_auto_open');
      return saved === null ? true : saved === 'true';
    } catch {
      return true;
    }
  });
  const [inStoreRunningAppId, setInStoreRunningAppId] = useState<string | null>(null);
  const [showImportForm, setShowImportForm] = useState(false);
  const [importInput, setImportInput] = useState('');
  const [importName, setImportName] = useState('');
  const [importDev, setImportDev] = useState('');
  const [importCategory, setImportCategory] = useState('Utilities');
  const [selectedAppId, setSelectedAppId] = useState<string | null>(null);
  const [trialRunning, setTrialRunning] = useState(false);
  const [trialSecondsLeft, setTrialSecondsLeft] = useState(120);
  const [reviewAlias, setReviewAlias] = useState('');
  const [reviewRating, setReviewRating] = useState(5);
  const [reviewComment, setReviewComment] = useState('');
  const [reportReason, setReportReason] = useState('');
  const [feedback, setFeedback] = useState<{ type: 'ok' | 'err'; text: string } | null>(null);
  const [storeBanner, setStoreBanner] = useState<string | null>(null);
  const [linkCopied, setLinkCopied] = useState(false);
  const [visibleCount, setVisibleCount] = useState(PAGE_SIZE);
  const [busy, setBusy] = useState(false);

  const liveApps = useMemo(
    () => data.apps.filter((a) => a.status === 'LIVE'),
    [data.apps]
  );

  const selectedApp: AppListing | null = useMemo(
    () => liveApps.find((a) => a.app_id === selectedAppId) ?? null,
    [liveApps, selectedAppId]
  );

  useEffect(() => {
    if (!trialRunning) return;
    const timer = setInterval(() => {
      setTrialSecondsLeft((prev) => {
        if (prev <= 1) {
          setTrialRunning(false);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => clearInterval(timer);
  }, [trialRunning]);

  const filteredApps = useMemo(() => {
    const q = search.trim().toLowerCase();
    return liveApps.filter((app) => {
      const catOk = category === 'All' || app.category === category;
      const sourceOk =
        sourceFilter === 'all' ||
        (sourceFilter === 'installed' && installedIds.includes(app.app_id)) ||
        (sourceFilter === 'play' && Boolean(app.is_play_catalog)) ||
        (sourceFilter === 'hosted' && !app.is_play_catalog);
      const priceOk =
        priceFilter === 'all' ||
        (priceFilter === 'paid' && Boolean(app.is_paid && app.price_inr)) ||
        (priceFilter === 'free' && !app.is_paid);
      const qOk =
        !q ||
        app.app_name.toLowerCase().includes(q) ||
        app.package_name.toLowerCase().includes(q) ||
        app.tagline.toLowerCase().includes(q) ||
        app.developer_name.toLowerCase().includes(q) ||
        app.category.toLowerCase().includes(q);
      return catOk && sourceOk && priceOk && qOk;
    });
  }, [liveApps, search, category, sourceFilter, priceFilter, installedIds]);

  const visibleApps = useMemo(
    () => filteredApps.slice(0, visibleCount),
    [filteredApps, visibleCount]
  );

  useEffect(() => {
    setVisibleCount(PAGE_SIZE);
  }, [search, category, sourceFilter, priceFilter]);

  const hostedCount = useMemo(
    () => liveApps.filter((a) => !a.is_play_catalog).length,
    [liveApps]
  );

  const playCount = useMemo(
    () => liveApps.filter((a) => a.is_play_catalog).length,
    [liveApps]
  );

  const handleImportPlayApp = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!importInput.trim()) return;
    setBusy(true);
    setStoreBanner(null);
    try {
      const res = await apiRequest<{ app: AppListing; bootstrap: BootstrapPayload }>(
        '/api/play-store/import',
        {
          method: 'POST',
          body: JSON.stringify({
            input: importInput.trim(),
            app_name: importName.trim(),
            developer_name: importDev.trim(),
            category: importCategory,
          }),
        }
      );
      onUpdateData(res.bootstrap);
      setImportInput('');
      setImportName('');
      setImportDev('');
      setShowImportForm(false);
      setStoreBanner(`${res.app.app_name} added to Public Store with its official Google Play link.`);
    } catch (err) {
      setStoreBanner(err instanceof Error ? err.message : 'Unable to add Google Play app.');
    } finally {
      setBusy(false);
    }
  };

  const sponsoredLive = useMemo(
    () =>
      data.sponsored_slots
        .map((slot) => ({
          slot,
          app: liveApps.find((a) => a.app_id === slot.app_id) ?? null,
        }))
        .filter((x): x is { slot: typeof data.sponsored_slots[number]; app: AppListing } => x.app !== null),
    [data.sponsored_slots, liveApps]
  );

  const totalDownloads = useMemo(
    () => liveApps.reduce((sum, a) => sum + a.downloads, 0),
    [liveApps]
  );

  const openApp = (app: AppListing, startTrial = false) => {
    setSelectedAppId(app.app_id);
    setTrialRunning(startTrial);
    setTrialSecondsLeft(120);
    setFeedback(null);
    setReportReason('');
  };

  const copyPublicLink = async () => {
    const url = new URL(window.location.href);
    url.searchParams.set('portal', 'public');
    try {
      await navigator.clipboard.writeText(url.toString());
      setLinkCopied(true);
      setStoreBanner('Public App Store link copied. Share it with users anywhere.');
      setTimeout(() => setLinkCopied(false), 2000);
    } catch {
      setStoreBanner(`Share this Public Store URL: ${url.toString()}`);
    }
  };

  const saveInstalled = (next: string[]) => {
    setInstalledIds(next);
    try {
      localStorage.setItem('10ai_installed_apps', JSON.stringify(next));
    } catch {
      // Ignore storage quota errors
    }
  };

  const toggleAutoOpen = () => {
    setAutoOpenOnInstall((prev) => {
      const next = !prev;
      try {
        localStorage.setItem('10ai_auto_open', String(next));
      } catch {
        // Ignore storage quota errors
      }
      return next;
    });
  };

  // Opens every app strictly inside the 10-AI App Store without redirecting to Play Store or any external site.
  const launchAppDirect = (app: AppListing) => {
    setSelectedAppId(app.app_id);
    setInStoreRunningAppId(app.app_id);
    setTrialRunning(true);
    setTrialSecondsLeft(120);
    setFeedback({
      type: 'ok',
      text: `${app.app_name} is open right here inside 10-AI App Store — no redirect to Play Store or any other platform.`,
    });
  };

  const safeApkFilename = (app: AppListing) => {
    const clean = app.app_name
      .replace(/[^a-zA-Z0-9]+/g, '_')
      .replace(/^_+|_+$/g, '')
      .slice(0, 48);
    const ext = app.package_extension === '.aab' ? '.aab' : '.apk';
    return `${clean || app.package_name}${ext}`;
  };

  const triggerLocalFileDownload = async (downloadUrl: string, fallbackName: string) => {
    try {
      const res = await fetch(downloadUrl);
      if (!res.ok) {
        throw new Error(`Download failed (HTTP ${res.status}).`);
      }
      const blob = await res.blob();
      const blobUrl = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = blobUrl;
      a.download = fallbackName;
      a.rel = 'noopener';
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      setTimeout(() => URL.revokeObjectURL(blobUrl), 10000);
    } catch (err) {
      // If a cross-origin direct URL blocks fetch() due to CORS, fall back to native <a download>.
      if (/^https?:\/\//i.test(downloadUrl)) {
        const a = document.createElement('a');
        a.href = downloadUrl;
        a.download = fallbackName;
        a.rel = 'noopener noreferrer';
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        return;
      }
      throw err;
    }
  };

  const uninstallApp = (app: AppListing) => {
    saveInstalled(installedIds.filter((id) => id !== app.app_id));
    setDownloadTasks((prev) => prev.filter((t) => t.app_id !== app.app_id));
    const msg = `${app.app_name} removed from My Apps.`;
    if (selectedAppId === app.app_id) {
      setFeedback({ type: 'ok', text: msg });
    } else {
      setStoreBanner(msg);
    }
  };

  const downloadApp = async (app: AppListing) => {
    if (downloadTasks.some((t) => t.app_id === app.app_id && t.stage !== 'INSTALLED')) return;
    setBusy(true);
    setFeedback(null);
    setStoreBanner(null);

    setDownloadTasks((prev) => [
      { app_id: app.app_id, app_name: app.app_name, progress: 22, stage: 'DOWNLOADING' },
      ...prev.filter((t) => t.app_id !== app.app_id),
    ]);

    try {
      const res = await apiRequest<{
        version: string;
        sha256_hash: string;
        ai1_safety_score: number;
        download_url: string;
        direct_apk_url?: string | null;
        download_filename?: string;
        has_binary?: boolean;
        is_play_catalog?: boolean;
        bootstrap: BootstrapPayload;
      }>(`/api/public/apps/${app.app_id}/download`, { method: 'POST' });

      onUpdateData(res.bootstrap);
      setDownloadTasks((prev) =>
        prev.map((t) =>
          t.app_id === app.app_id ? { ...t, progress: 74, stage: 'VERIFYING' } : t
        )
      );

      await new Promise((r) => setTimeout(r, 320));
      const hasRealBinary = Boolean(res.has_binary || res.direct_apk_url || (app.binary_uploaded && app.package_extension));
      const downloadFilename = res.download_filename || safeApkFilename(app);

      if (hasRealBinary) {
        const downloadUrl = res.direct_apk_url ? res.direct_apk_url : res.download_url;
        await triggerLocalFileDownload(downloadUrl, downloadFilename);
      }

      if (!installedIds.includes(app.app_id)) {
        saveInstalled([app.app_id, ...installedIds]);
      }

      setDownloadTasks((prev) =>
        prev.map((t) =>
          t.app_id === app.app_id
            ? { ...t, progress: 100, stage: 'INSTALLED', sha256: res.sha256_hash }
            : t
        )
      );

      // Stay 100% inside 10-AI App Store — never redirect to Play Store or external sites
      setSelectedAppId(app.app_id);

      if (autoOpenOnInstall) {
        setInStoreRunningAppId(app.app_id);
        setTrialRunning(true);
        setTrialSecondsLeft(120);
      }

      setFeedback({
        type: 'ok',
        text: hasRealBinary
          ? `Downloading ${downloadFilename} (${res.ai1_safety_score}/100 · SHA-256 ${formatShortHash(res.sha256_hash)}) directly onto your device.`
          : `${app.app_name} added to My Apps. No .apk binary is hosted for this third-party listing yet, so no misleading .html file was downloaded.`,
      });
    } catch (err) {
      setDownloadTasks((prev) => prev.filter((t) => t.app_id !== app.app_id));
      const msg = err instanceof Error ? err.message : 'Download unavailable.';
      if (selectedAppId === app.app_id) {
        setFeedback({ type: 'err', text: msg });
      } else {
        setStoreBanner(msg);
      }
    } finally {
      setBusy(false);
    }
  };

  const buyPaidApp = async (app: AppListing) => {
    setBusy(true);
    setFeedback(null);
    try {
      const res = await apiRequest<{
        license_key: string;
        total_paid: number;
        dev_share_95: number;
        platform_fee_5: number;
        download_url?: string;
        direct_apk_url?: string | null;
        download_filename?: string;
        bootstrap: BootstrapPayload;
      }>('/api/ai10/buy-paid-app', {
        method: 'POST',
        body: JSON.stringify({ app_id: app.app_id, buyer_name: 'Public Store User' }),
      });
      onUpdateData(res.bootstrap);

      // Immediately trigger real browser .apk download after purchase
      const targetUrl =
        res.direct_apk_url || res.download_url || `/api/public/apps/${encodeURIComponent(app.app_id)}/package`;
      const targetFilename = res.download_filename || safeApkFilename(app);
      await triggerLocalFileDownload(targetUrl, targetFilename);

      if (!installedIds.includes(app.app_id)) {
        saveInstalled([app.app_id, ...installedIds]);
      }

      setFeedback({
        type: 'ok',
        text: `AI-10 License Unlocked (${res.license_key}) & downloading ${targetFilename} now! Paid ${formatInr(res.total_paid)} (${formatInr(res.dev_share_95)} to developer · ${formatInr(res.platform_fee_5)} platform fee). 15-min refund active.`,
      });
    } catch (err) {
      setFeedback({ type: 'err', text: err instanceof Error ? err.message : 'Purchase failed.' });
    } finally {
      setBusy(false);
    }
  };

  const refundPaidSale = async (saleId: string) => {
    setBusy(true);
    setFeedback(null);
    try {
      const res = await apiRequest<{ bootstrap: BootstrapPayload }>('/api/ai10/refund-paid-app', {
        method: 'POST',
        body: JSON.stringify({ sale_id: saleId }),
      });
      onUpdateData(res.bootstrap);
      setFeedback({ type: 'ok', text: '15-minute instant refund processed and license revoked.' });
    } catch (err) {
      setFeedback({ type: 'err', text: err instanceof Error ? err.message : 'Refund failed.' });
    } finally {
      setBusy(false);
    }
  };

  const logUsageMinutes = async (appId: string, minutes: number) => {
    setBusy(true);
    setFeedback(null);
    try {
      const res = await apiRequest<{ bootstrap: BootstrapPayload }>(`/api/apps/${appId}/usage`, {
        method: 'POST',
        body: JSON.stringify({ minutes }),
      });
      onUpdateData(res.bootstrap);
      setFeedback({ type: 'ok', text: `Recorded +${minutes} min verified session usage.` });
    } catch (err) {
      setFeedback({ type: 'err', text: err instanceof Error ? err.message : 'Unable to log usage.' });
    } finally {
      setBusy(false);
    }
  };

  const submitReview = async (appId: string) => {
    setBusy(true);
    setFeedback(null);
    try {
      const res = await apiRequest<{ bootstrap: BootstrapPayload }>(`/api/apps/${appId}/reviews`, {
        method: 'POST',
        body: JSON.stringify({
          user_alias: reviewAlias.trim() || 'Verified User',
          rating: reviewRating,
          comment_text: reviewComment,
        }),
      });
      onUpdateData(res.bootstrap);
      setReviewAlias('');
      setReviewComment('');
      setFeedback({ type: 'ok', text: 'Thank you — your verified review is now live.' });
    } catch (err) {
      setFeedback({ type: 'err', text: err instanceof Error ? err.message : 'Review submission failed.' });
    } finally {
      setBusy(false);
    }
  };

  const submitUserReport = async (appId: string) => {
    if (!reportReason.trim()) {
      setFeedback({ type: 'err', text: 'Please briefly describe the issue before reporting.' });
      return;
    }
    setBusy(true);
    setFeedback(null);
    try {
      const res = await apiRequest<{ bootstrap: BootstrapPayload }>(
        `/api/apps/${appId}/watchdog-report`,
        {
          method: 'POST',
          body: JSON.stringify({
            reason: reportReason.trim(),
            confirm_violation: false,
          }),
        }
      );
      onUpdateData(res.bootstrap);
      setReportReason('');
      setFeedback({
        type: 'ok',
        text: 'Report sent to AI-2 24/7 Watchdog. We investigate safety alerts immediately.',
      });
    } catch (err) {
      setFeedback({ type: 'err', text: err instanceof Error ? err.message : 'Unable to submit report.' });
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="space-y-8">
      {/* Consumer Hero Split */}
      <section className="grid grid-cols-1 lg:grid-cols-12 border border-slate-200 bg-white rounded-xl overflow-hidden items-stretch">
        <div className="lg:col-span-7 p-6 sm:p-10 flex flex-col justify-between gap-6">
          <div className="space-y-3">
            <p className="text-xs font-medium text-teal-700 tracking-wide">
              Public App Store · Founded &amp; Owned by {data.owner_name || 'Adiitya Mishra'}
            </p>
            <h1 className="text-3xl sm:text-4xl font-semibold text-slate-900 tracking-tight leading-tight text-balance">
              Safe, AI-verified apps with zero hidden tracking.
            </h1>
            <p className="text-sm sm:text-base text-slate-600 leading-relaxed max-w-xl">
              Every app in this public store passes a 24-hour AI-1 security audit, runs continuously under AI-2 Watchdog protection, and deletes your voice, OTP, and chat data from RAM in 60 seconds.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={() => catalogRef.current?.scrollIntoView({ behavior: 'smooth' })}
              className="px-4 py-2.5 rounded-lg bg-teal-700 text-white text-sm font-medium hover:bg-teal-800 transition-colors cursor-pointer whitespace-nowrap shrink-0"
            >
              Browse Verified Apps
            </button>
            <button
              type="button"
              onClick={() => void copyPublicLink()}
              className="px-4 py-2.5 rounded-lg border border-slate-300 bg-white text-slate-800 text-sm font-medium hover:bg-slate-50 transition-colors flex items-center gap-1.5 cursor-pointer whitespace-nowrap shrink-0"
            >
              {linkCopied ? <Check className="w-4 h-4 text-emerald-700" /> : <Share2 className="w-4 h-4" />}
              <span>{linkCopied ? 'Link Copied' : 'Share Store Link'}</span>
            </button>
            <button
              type="button"
              onClick={onSwitchToDeveloper}
              className="px-3 py-2.5 text-sm font-medium text-slate-600 hover:text-slate-900 cursor-pointer whitespace-nowrap shrink-0"
            >
              Publish an App →
            </button>
          </div>
        </div>
        <div className="lg:col-span-5 relative min-h-[220px] bg-slate-100">
          <img
            src="/src/assets/images/marketplace_hero_banner_1798182550366.jpg"
            alt="10-AI Public App Store showcase"
            referrerPolicy="no-referrer"
            className="w-full h-full object-cover"
          />
        </div>
      </section>

      {storeBanner && (
        <div className="px-4 py-3 rounded-lg bg-emerald-50 border border-emerald-200 text-xs text-emerald-900 flex items-center justify-between gap-3">
          <span>{storeBanner}</span>
          <button
            type="button"
            onClick={() => setStoreBanner(null)}
            className="text-emerald-800 hover:text-emerald-950 cursor-pointer shrink-0"
            aria-label="Dismiss notification"
          >
            <X className="w-3.5 h-3.5" />
          </button>
        </div>
      )}

      {/* Public Trust Metrics */}
      <section className="grid grid-cols-2 lg:grid-cols-4 border border-slate-200 bg-white rounded-xl divide-y lg:divide-y-0 lg:divide-x divide-slate-200">
        <div className="p-5">
          <p className="text-xs text-slate-500">Total Live Apps</p>
          <p className="text-2xl font-semibold text-slate-900 font-mono tabular-nums mt-1">
            {liveApps.length}
          </p>
          <p className="text-xs text-slate-500 mt-1">
            {hostedCount} hosted · {playCount} Google Play
          </p>
        </div>
        <div className="p-5">
          <p className="text-xs text-slate-500">10-AI Verified Installs</p>
          <p className="text-2xl font-semibold text-slate-900 font-mono tabular-nums mt-1">
            {totalDownloads.toLocaleString('en-IN')}
          </p>
          <p className="text-xs text-slate-500 mt-1">Direct hosted builds</p>
        </div>
        <div className="p-5">
          <p className="text-xs text-slate-500">Poor Children Fund</p>
          <p className="text-2xl font-semibold text-teal-700 font-mono tabular-nums mt-1">
            {formatInr(data.charity_total_inr)}
          </p>
          <p className="text-xs text-slate-500 mt-1">
            {data.charity_students_supported} students supported
          </p>
        </div>
        <div className="p-5">
          <p className="text-xs text-slate-500">Privacy Auto-Shred</p>
          <p className="text-2xl font-semibold text-slate-900 font-mono tabular-nums mt-1">60s</p>
          <p className="text-xs text-slate-500 mt-1">Zero user tracking · AI-4</p>
        </div>
      </section>

      {/* Featured Contextual Slots (AI-9) */}
      {sponsoredLive.length > 0 && (
        <section className="space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2 className="text-base font-semibold text-slate-900">Featured Safe Picks</h2>
            <span className="text-xs text-slate-500">
              Family-safe contextual picks · Zero personal tracking
            </span>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {sponsoredLive.map(({ slot, app }) => (
              <button
                key={slot.slot_id}
                type="button"
                onClick={() => openApp(app)}
                className="text-left p-4 rounded-xl border border-slate-200 bg-white hover:border-slate-300 transition-colors flex items-center gap-4 cursor-pointer"
              >
                <AppIcon app={app} size="md" />
                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-2 text-xs text-slate-500">
                    <span>{slot.context_category}</span>
                    <span aria-hidden="true">·</span>
                    <span className="font-mono tabular-nums text-teal-700 font-medium">
                      {formatInr(slot.cashback_inr)} reward cashback
                    </span>
                  </div>
                  <p className="text-sm font-semibold text-slate-900 truncate mt-0.5">
                    {app.app_name}
                  </p>
                  <p className="text-xs text-slate-600 truncate mt-0.5">{slot.headline}</p>
                </div>
              </button>
            ))}
          </div>
        </section>
      )}

      {/* Public App Store Catalog */}
      <section ref={catalogRef} className="space-y-4 scroll-mt-20">
        {/* Quick-Access Spotlight: Gaming (Free Fire / PUBG / BGMI) & Shopping */}
        <div className="p-4 rounded-xl border border-slate-200 bg-white space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2 className="text-sm font-semibold text-slate-900">
              Popular Gaming, Shopping &amp; Trading
            </h2>
            <div className="flex items-center gap-2 text-xs">
              <button
                type="button"
                onClick={() => {
                  setCategory('Games');
                  setSourceFilter('all');
                  setSearch('');
                }}
                className="text-teal-700 hover:underline font-medium cursor-pointer"
              >
                All Games
              </button>
              <span className="text-slate-300" aria-hidden="true">·</span>
              <button
                type="button"
                onClick={() => {
                  setCategory('Shopping');
                  setSourceFilter('all');
                  setSearch('');
                }}
                className="text-teal-700 hover:underline font-medium cursor-pointer"
              >
                All Shopping
              </button>
              <span className="text-slate-300" aria-hidden="true">·</span>
              <button
                type="button"
                onClick={() => {
                  setCategory('Trading');
                  setSourceFilter('all');
                  setSearch('');
                }}
                className="text-teal-700 hover:underline font-medium cursor-pointer"
              >
                All Trading
              </button>
              <span className="text-slate-300" aria-hidden="true">·</span>
              <button
                type="button"
                onClick={() => {
                  setCategory('Education');
                  setSourceFilter('all');
                  setPriceFilter('free');
                  setSearch('');
                }}
                className="text-teal-700 hover:underline font-medium cursor-pointer"
              >
                Free AI Education
              </button>
            </div>
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-2.5">
            {liveApps
              .filter((a) =>
                [
                  'com.dts.freefiremax',
                  'com.pubg.imobile',
                  'com.tencent.ig',
                  'com.activision.callofduty.shooter',
                  'in.amazon.mShop.android.shopping',
                  'com.flipkart.android',
                ].includes(a.package_name)
              )
              .map((spot) => (
                <button
                  key={spot.app_id}
                  type="button"
                  onClick={() => openApp(spot)}
                  className="p-2.5 rounded-lg border border-slate-200 bg-slate-50 hover:bg-white hover:border-slate-300 transition-colors flex items-center gap-2.5 text-left cursor-pointer"
                >
                  <AppIcon app={spot} size="sm" />
                  <div className="min-w-0">
                    <p className="text-xs font-semibold text-slate-900 truncate">
                      {spot.app_name === 'Battlegrounds Mobile India' ? 'BGMI' : spot.app_name}
                    </p>
                    <p className="text-[11px] text-slate-500 truncate">{spot.category}</p>
                  </div>
                </button>
              ))}
          </div>
        </div>

        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h2 className="text-base font-semibold text-slate-900">
              All Verified Apps &amp; Google Play Directory
            </h2>
            <p className="text-xs text-slate-500 mt-0.5">
              Download and install directly inside this store with AI-1 verification and My Apps management. Add any other app below by URL or package ID.
            </p>
          </div>
          <button
            type="button"
            onClick={() => setShowImportForm((v) => !v)}
            className="px-3.5 py-2 rounded-lg border border-slate-300 bg-white text-slate-800 text-xs font-medium hover:bg-slate-50 flex items-center gap-1.5 whitespace-nowrap shrink-0 cursor-pointer"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>{showImportForm ? 'Close Importer' : 'Add from Google Play'}</span>
          </button>
        </div>

        {showImportForm && (
          <form
            onSubmit={handleImportPlayApp}
            className="p-4 rounded-xl border border-slate-200 bg-white grid grid-cols-1 md:grid-cols-5 gap-3 items-end"
          >
            <div className="md:col-span-2 space-y-1">
              <label className="text-xs font-medium text-slate-600">
                Google Play URL or Package Name
              </label>
              <input
                required
                type="text"
                value={importInput}
                onChange={(e) => setImportInput(e.target.value)}
                placeholder="https://play.google.com/store/apps/details?id=com.example.app"
                className="w-full px-3 py-2 text-xs font-mono border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-teal-600"
              />
            </div>
            <div className="space-y-1">
              <label className="text-xs font-medium text-slate-600">App Name (optional)</label>
              <input
                type="text"
                value={importName}
                onChange={(e) => setImportName(e.target.value)}
                placeholder="e.g., Reddit"
                className="w-full px-3 py-2 text-xs border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-teal-600"
              />
            </div>
            <div className="space-y-1">
              <label className="text-xs font-medium text-slate-600">Category</label>
              <select
                value={importCategory}
                onChange={(e) => setImportCategory(e.target.value)}
                className="w-full px-3 py-2 text-xs border border-slate-200 rounded-lg bg-white"
              >
                {CATEGORIES.filter((c) => c !== 'All').map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
            </div>
            <button
              type="submit"
              disabled={busy}
              className="px-4 py-2 rounded-lg bg-slate-900 text-white text-xs font-medium hover:bg-slate-800 disabled:opacity-50 cursor-pointer whitespace-nowrap"
            >
              Add to Store
            </button>
          </form>
        )}

        <div className="space-y-3">
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3">
            <div className="relative flex-1 max-w-md">
              <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search WhatsApp, UPI, games, or any package…"
                className="w-full pl-9 pr-3 py-2 text-sm bg-white border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-teal-600"
              />
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <div className="flex items-center gap-1 p-1 bg-slate-100 rounded-lg">
                {(
                  [
                    { id: 'all', label: 'All Sources' },
                    { id: 'hosted', label: `Direct .APK (${hostedCount})` },
                    { id: 'play', label: 'Directory' },
                    { id: 'installed', label: `My Apps (${installedIds.length})` },
                  ] as const
                ).map((sf) => (
                  <button
                    key={sf.id}
                    type="button"
                    onClick={() => setSourceFilter(sf.id)}
                    className={`px-2.5 py-1.5 text-xs font-medium rounded-md transition-colors cursor-pointer whitespace-nowrap ${
                      sourceFilter === sf.id
                        ? 'bg-white text-slate-900 border border-slate-200'
                        : 'text-slate-600 hover:text-slate-900'
                    }`}
                  >
                    {sf.label}
                  </button>
                ))}
              </div>
              <div className="flex items-center gap-1 p-1 bg-slate-100 rounded-lg">
                {(['all', 'free', 'paid'] as const).map((pf) => (
                  <button
                    key={pf}
                    type="button"
                    onClick={() => setPriceFilter(pf)}
                    className={`px-2.5 py-1.5 text-xs font-medium rounded-md capitalize transition-colors cursor-pointer whitespace-nowrap ${
                      priceFilter === pf
                        ? 'bg-white text-slate-900 border border-slate-200'
                        : 'text-slate-600 hover:text-slate-900'
                    }`}
                  >
                    {pf}
                  </button>
                ))}
              </div>
              <button
                type="button"
                onClick={toggleAutoOpen}
                aria-pressed={autoOpenOnInstall}
                className={`px-2.5 py-1.5 text-xs font-medium rounded-lg border transition-colors cursor-pointer whitespace-nowrap flex items-center gap-1.5 ${
                  autoOpenOnInstall
                    ? 'bg-emerald-50 border-emerald-200 text-emerald-800'
                    : 'bg-white border-slate-200 text-slate-600 hover:text-slate-900'
                }`}
                title="Automatically launch apps right after installation finishes"
              >
                <span
                  className={`w-2 h-2 rounded-full ${
                    autoOpenOnInstall ? 'bg-emerald-600' : 'bg-slate-300'
                  }`}
                />
                <span>Auto-Open: {autoOpenOnInstall ? 'On' : 'Off'}</span>
              </button>
            </div>
          </div>

          <div className="flex items-center gap-1 p-1 bg-slate-100 rounded-lg overflow-x-auto">
            {CATEGORIES.map((cat) => (
              <button
                key={cat}
                type="button"
                onClick={() => setCategory(cat)}
                className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  category === cat
                    ? 'bg-white text-slate-900 border border-slate-200'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                {cat}
              </button>
            ))}
          </div>
        </div>

        {filteredApps.length === 0 ? (
          <div className="p-10 text-center border border-slate-200 rounded-xl bg-white space-y-3">
            <p className="text-sm font-medium text-slate-800">No matching apps found in this directory.</p>
            <div className="flex flex-wrap items-center justify-center gap-2">
              <button
                type="button"
                onClick={() => setShowImportForm(true)}
                className="px-4 py-2 rounded-lg bg-teal-700 text-white text-xs font-medium hover:bg-teal-800 cursor-pointer"
              >
                Add App by Package ID or Link
              </button>
            </div>
          </div>
        ) : (
          <>
          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
            {visibleApps.map((app) => {
              const appReviews = data.reviews.filter((r) => r.app_id === app.app_id);
              const avgRating =
                appReviews.length > 0
                  ? (
                      appReviews.reduce((acc, r) => acc + r.rating, 0) / appReviews.length
                    ).toFixed(1)
                  : app.is_play_catalog
                    ? 'Play'
                    : 'New';
              const isPaid = Boolean(app.is_paid && app.price_inr);
              const isPlay = Boolean(app.is_play_catalog && app.play_store_url);

              return (
                <article
                  key={app.app_id}
                  className="p-5 rounded-xl border border-slate-200 bg-white hover:border-slate-300 transition-colors flex flex-col justify-between gap-4"
                >
                  <button
                    type="button"
                    onClick={() => openApp(app)}
                    className="text-left space-y-3 cursor-pointer"
                  >
                    <div className="flex items-start gap-3.5">
                      <AppIcon app={app} size="md" />
                      <div className="min-w-0 flex-1">
                        <div className="flex items-center gap-1.5 text-xs text-slate-500">
                          <span>{app.category}</span>
                          <span aria-hidden="true">·</span>
                          <span className={isPlay ? 'text-teal-700 font-medium' : 'text-emerald-700 font-medium'}>
                            {isPlay ? 'Google Play' : 'Verified Safe'}
                          </span>
                        </div>
                        <h3 className="text-base font-semibold text-slate-900 truncate mt-0.5">
                          {app.app_name}
                        </h3>
                        <p className="text-xs text-slate-500 truncate">{app.developer_name}</p>
                      </div>
                    </div>
                    <p className="text-sm text-slate-600 leading-relaxed line-clamp-2">
                      {app.tagline}
                    </p>
                  </button>

                  <div className="space-y-3 pt-3 border-t border-slate-100">
                    <div className="flex items-center justify-between text-xs text-slate-500 font-mono tabular-nums">
                      <span className="truncate">
                        {isPlay
                          ? app.package_name
                          : `${isPaid ? formatInr(app.price_inr!) : 'Free'} · ${app.downloads.toLocaleString('en-IN')} installs`}
                      </span>
                      <span className="flex items-center gap-1 text-slate-700 shrink-0 ml-2">
                        {!isPlay && <Star className="w-3.5 h-3.5 text-amber-500 fill-amber-500" />}
                        {isPlay ? 'Official' : `${avgRating} · ${app.ai1_safety_score}%`}
                      </span>
                    </div>
                    <div className="flex items-center gap-2">
                      {installedIds.includes(app.app_id) ? (
                        <>
                          <button
                            type="button"
                            onClick={() => launchAppDirect(app)}
                            className="flex-1 px-3 py-2 rounded-lg bg-emerald-700 text-white text-xs font-medium hover:bg-emerald-800 flex items-center justify-center gap-1.5 cursor-pointer whitespace-nowrap"
                          >
                            <Play className="w-3.5 h-3.5" />
                            <span>Open Now</span>
                          </button>
                          <button
                            type="button"
                            onClick={() => openApp(app)}
                            className="px-2.5 py-2 rounded-lg border border-slate-300 bg-white text-slate-700 text-xs font-medium hover:bg-slate-50 cursor-pointer whitespace-nowrap"
                          >
                            Info
                          </button>
                          <button
                            type="button"
                            onClick={() => uninstallApp(app)}
                            className="px-2.5 py-2 rounded-lg border border-slate-300 bg-white text-slate-600 text-xs font-medium hover:bg-slate-50 cursor-pointer whitespace-nowrap"
                            aria-label={`Uninstall ${app.app_name}`}
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </>
                      ) : isPaid ? (
                        <>
                          <button
                            type="button"
                            onClick={() => openApp(app)}
                            className="flex-1 px-3 py-2 rounded-lg bg-slate-900 text-white text-xs font-medium hover:bg-slate-800 cursor-pointer whitespace-nowrap"
                          >
                            Buy — {formatInr(app.price_inr!)}
                          </button>
                          <button
                            type="button"
                            onClick={() => openApp(app, true)}
                            className="px-3 py-2 rounded-lg border border-slate-300 bg-white text-slate-700 text-xs font-medium hover:bg-slate-50 flex items-center gap-1 cursor-pointer whitespace-nowrap"
                          >
                            <Play className="w-3 h-3" />
                            <span>Trial</span>
                          </button>
                        </>
                      ) : (
                        <>
                          <button
                            type="button"
                            disabled={downloadTasks.some(
                              (t) => t.app_id === app.app_id && t.stage !== 'INSTALLED'
                            )}
                            onClick={() => void downloadApp(app)}
                            className="flex-1 px-3 py-2 rounded-lg bg-teal-700 text-white text-xs font-medium hover:bg-teal-800 disabled:opacity-60 flex items-center justify-center gap-1.5 cursor-pointer whitespace-nowrap"
                          >
                            <Download className="w-3.5 h-3.5" />
                            <span>
                              {downloadTasks.find(
                                (t) => t.app_id === app.app_id && t.stage === 'VERIFYING'
                              )
                                ? 'Verifying…'
                                : downloadTasks.find(
                                      (t) => t.app_id === app.app_id && t.stage === 'DOWNLOADING'
                                    )
                                  ? 'Downloading…'
                                : (app.binary_uploaded && app.package_extension) || app.direct_apk_url
                                  ? 'Free Download'
                                  : 'Save to My Apps'}
                            </span>
                          </button>
                          {!isPlay ? (
                            <button
                              type="button"
                              onClick={() => openApp(app, true)}
                              className="px-3 py-2 rounded-lg border border-slate-300 bg-white text-slate-700 text-xs font-medium hover:bg-slate-50 flex items-center gap-1 cursor-pointer whitespace-nowrap"
                            >
                              <Play className="w-3 h-3" />
                              <span>Trial</span>
                            </button>
                          ) : (
                            <button
                              type="button"
                              onClick={() => openApp(app)}
                              className="px-3 py-2 rounded-lg border border-slate-300 bg-white text-slate-700 text-xs font-medium hover:bg-slate-50 cursor-pointer whitespace-nowrap"
                            >
                              Details
                            </button>
                          )}
                        </>
                      )}
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
          {filteredApps.length > visibleCount && (
            <div className="pt-4 flex flex-col items-center gap-2">
              <p className="text-xs text-slate-500 font-mono tabular-nums">
                Showing {visibleApps.length} of {filteredApps.length} apps
              </p>
              <button
                type="button"
                onClick={() => setVisibleCount((prev) => prev + PAGE_SIZE)}
                className="px-5 py-2.5 rounded-lg border border-slate-300 bg-white text-slate-800 text-xs font-medium hover:bg-slate-50 cursor-pointer"
              >
                Load More Apps ({filteredApps.length - visibleCount} remaining)
              </button>
            </div>
          )}
          </>
        )}
      </section>

      {/* Consumer App Detail Modal */}
      {selectedApp && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/40"
          role="dialog"
          aria-modal="true"
          aria-label={selectedApp.app_name}
        >
          <div className="bg-white border border-slate-200 rounded-xl w-full max-w-2xl max-h-[90vh] overflow-y-auto">
            <div className="flex items-start justify-between gap-4 p-6 border-b border-slate-200 sticky top-0 bg-white z-10">
              <div className="flex items-center gap-4 min-w-0">
                <AppIcon app={selectedApp} size="lg" />
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500">
                    <span>{selectedApp.category}</span>
                    <span aria-hidden="true">·</span>
                    <span className="text-emerald-700 font-medium">AI-1 Verified Safe</span>
                    <span aria-hidden="true">·</span>
                    <span className="font-mono">v{selectedApp.current_version}</span>
                  </div>
                  <h2 className="text-xl font-semibold text-slate-900 truncate mt-0.5">
                    {selectedApp.app_name}
                  </h2>
                  <p className="text-xs text-slate-500 truncate">
                    By {selectedApp.developer_name} · SHA-256: <span className="font-mono">{formatShortHash(selectedApp.sha256_hash)}</span>
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => {
                  setInStoreRunningAppId(null);
                  setTrialRunning(false);
                  setSelectedAppId(null);
                }}
                className="p-2 rounded-lg text-slate-500 hover:text-slate-900 hover:bg-slate-100 cursor-pointer"
                aria-label="Close app details"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="p-6 space-y-6">
              {feedback && (
                <div
                  className={`px-4 py-3 rounded-lg text-xs border ${
                    feedback.type === 'ok'
                      ? 'bg-emerald-50 border-emerald-200 text-emerald-800'
                      : 'bg-red-50 border-red-200 text-red-800'
                  }`}
                >
                  {feedback.text}
                </div>
              )}

              <p className="text-sm text-slate-700 leading-relaxed">{selectedApp.description}</p>

              <div className="grid grid-cols-3 gap-4 py-4 border-y border-slate-200 text-xs">
                <div>
                  <span className="text-slate-500">AI-1 Safety Score</span>
                  <p className="font-mono tabular-nums font-semibold text-emerald-700 mt-0.5">
                    {selectedApp.ai1_safety_score}/100
                  </p>
                </div>
                <div>
                  <span className="text-slate-500">
                    {selectedApp.is_play_catalog ? 'Source' : 'Installs'}
                  </span>
                  <p className="font-mono tabular-nums font-semibold text-slate-900 mt-0.5">
                    {selectedApp.is_play_catalog
                      ? 'Google Play'
                      : selectedApp.downloads.toLocaleString('en-IN')}
                  </p>
                </div>
                <div>
                  <span className="text-slate-500">Price</span>
                  <p className="font-mono tabular-nums font-semibold text-slate-900 mt-0.5">
                    {selectedApp.is_paid && selectedApp.price_inr
                      ? formatInr(selectedApp.price_inr)
                      : 'Free'}
                  </p>
                </div>
              </div>

              {selectedApp.high_alert_until && (
                <div className="p-3.5 rounded-lg bg-amber-50 border border-amber-200 text-xs text-amber-900">
                  Recent urgent update under enhanced AI-2 48-Hr monitoring until {formatDate(selectedApp.high_alert_until)}.
                </div>
              )}

              {/* Primary In-Store Install & Launch (No Play Store / External Redirects) */}
              <div className="p-4 rounded-lg bg-slate-50 border border-slate-200 space-y-3">
                {inStoreRunningAppId === selectedApp.app_id && (
                  <div className="p-3.5 rounded-lg bg-emerald-50 border border-emerald-200 space-y-2.5">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div className="flex items-center gap-2 text-xs font-semibold text-emerald-900">
                        <span className="w-2 h-2 rounded-full bg-emerald-600" />
                        <span>
                          Running Inside 10-AI App Store ·{' '}
                          <span className="font-mono tabular-nums">
                            {trialRunning ? `${trialSecondsLeft}s session` : 'Paused'}
                          </span>
                        </span>
                      </div>
                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => setTrialRunning((v) => !v)}
                          className="px-2.5 py-1 rounded border border-emerald-300 bg-white text-emerald-900 text-xs font-medium hover:bg-emerald-100 cursor-pointer"
                        >
                          {trialRunning ? 'Pause' : 'Resume'}
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            setInStoreRunningAppId(null);
                            setTrialRunning(false);
                          }}
                          className="px-2.5 py-1 rounded bg-emerald-700 text-white text-xs font-medium hover:bg-emerald-800 cursor-pointer"
                        >
                          Close App
                        </button>
                      </div>
                    </div>
                    <p className="text-xs text-emerald-900/90 leading-relaxed">
                      Stayed 100% inside 10-AI App Store (no redirect to Play Store or any external site). Session data auto-shreds from RAM in 60 seconds · AI-4 protected.
                      {selectedApp.is_play_catalog && !selectedApp.binary_uploaded
                        ? ' Note: Browsers cannot run third-party Android native binaries directly without a developer-uploaded build, so this listing opens in its local store workspace.'
                        : ''}
                    </p>
                  </div>
                )}

                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <p className="text-sm font-medium text-slate-900">
                      {installedIds.includes(selectedApp.app_id)
                        ? 'Installed in 10-AI App Store'
                        : 'Download & Open Inside This Store'}
                    </p>
                    <p className="text-xs text-slate-500 font-mono mt-0.5">
                      {selectedApp.package_name} · SHA-256 {formatShortHash(selectedApp.sha256_hash)}
                    </p>
                  </div>
                  <div className="flex flex-wrap items-center gap-2">
                    <button
                      type="button"
                      onClick={() => launchAppDirect(selectedApp)}
                      className="px-3.5 py-2 rounded-lg bg-emerald-700 text-white text-xs font-medium hover:bg-emerald-800 inline-flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
                    >
                      <Play className="w-3.5 h-3.5" />
                      <span>Open Here</span>
                    </button>
                    <button
                      type="button"
                      disabled={busy}
                      onClick={() => void downloadApp(selectedApp)}
                      className="px-3.5 py-2 rounded-lg bg-teal-700 text-white text-xs font-medium hover:bg-teal-800 disabled:opacity-50 inline-flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
                    >
                      <Download className="w-3.5 h-3.5" />
                      <span>
                        {selectedApp.is_paid && selectedApp.price_inr
                          ? `Download ${selectedApp.package_extension?.toUpperCase() || '.APK'}`
                          : (selectedApp.binary_uploaded && selectedApp.package_extension) || selectedApp.direct_apk_url
                            ? 'Free Download (.APK)'
                            : installedIds.includes(selectedApp.app_id)
                              ? 'Open in My Apps'
                              : 'Save to My Apps'}
                      </span>
                    </button>
                    {installedIds.includes(selectedApp.app_id) && (
                      <button
                        type="button"
                        onClick={() => uninstallApp(selectedApp)}
                        className="px-3 py-2 rounded-lg border border-slate-300 bg-white text-slate-600 text-xs font-medium hover:bg-slate-50 cursor-pointer whitespace-nowrap"
                      >
                        Remove
                      </button>
                    )}
                  </div>
                </div>
                {!((selectedApp.binary_uploaded && selectedApp.package_extension) || selectedApp.direct_apk_url) && (
                  <div className="p-3 rounded-lg bg-amber-50 border border-amber-200 text-xs text-amber-900 space-y-2">
                    <p className="leading-relaxed">
                      <strong>No .APK file is hosted for {selectedApp.app_name} yet.</strong> Third-party proprietary APKs (like Amazon, WhatsApp, or Free Fire) cannot be mirrored on this server — so clicking Save will no longer drop a confusing <code className="font-mono">.html</code> file on your device.
                    </p>
                    <div className="flex flex-wrap items-center gap-2">
                      <button
                        type="button"
                        onClick={() => {
                          setSelectedAppId(null);
                          setSourceFilter('hosted');
                          setCategory('All');
                          setSearch('');
                          catalogRef.current?.scrollIntoView({ behavior: 'smooth' });
                        }}
                        className="px-3 py-1.5 rounded-md bg-amber-800 text-white font-medium hover:bg-amber-900 cursor-pointer"
                      >
                        View Ready .APK Apps ({hostedCount})
                      </button>
                      <button
                        type="button"
                        onClick={() =>
                          void triggerLocalFileDownload(
                            `/api/public/apps/${encodeURIComponent(selectedApp.app_id)}/package?format=html`,
                            `${selectedApp.package_name}-info-card.html`
                          )
                        }
                        className="px-3 py-1.5 rounded-md border border-amber-300 bg-white text-amber-900 font-medium hover:bg-amber-100 cursor-pointer"
                      >
                        Save Info Card (.html)
                      </button>
                    </div>
                  </div>
                )}
                <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-slate-500 border-t border-slate-200 pt-2.5">
                  <p className="leading-relaxed">
                    Downloads and opens stay strictly inside 10-AI App Store — never redirecting you to Google Play or any other platform.
                  </p>
                  <button
                    type="button"
                    onClick={toggleAutoOpen}
                    className="text-teal-700 hover:underline font-medium shrink-0 cursor-pointer"
                  >
                    Auto-Open: {autoOpenOnInstall ? 'On' : 'Off'}
                  </button>
                </div>
              </div>

              {/* AI-10 Paid App License */}
              {selectedApp.is_paid && selectedApp.price_inr && (
                <div className="p-4 rounded-lg border border-slate-200 bg-white space-y-3">
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <div>
                      <p className="text-sm font-semibold text-slate-900">
                        One-Time License · {formatInr(selectedApp.price_inr)}
                      </p>
                      <p className="text-xs text-slate-500 mt-0.5">
                        95% goes directly to the creator · 15-minute instant no-questions refund
                      </p>
                    </div>
                    <button
                      type="button"
                      disabled={busy}
                      onClick={() => void buyPaidApp(selectedApp)}
                      className="px-4 py-2 rounded-lg bg-slate-900 text-white text-xs font-medium hover:bg-slate-800 disabled:opacity-50 cursor-pointer whitespace-nowrap"
                    >
                      Unlock License — {formatInr(selectedApp.price_inr)}
                    </button>
                  </div>
                  {(data.paid_app_sales || [])
                    .filter((s) => s.app_id === selectedApp.app_id)
                    .slice(0, 3)
                    .map((sale) => (
                      <div
                        key={sale.sale_id}
                        className="pt-2 border-t border-slate-100 flex flex-wrap items-center justify-between gap-2 text-xs"
                      >
                        <span className="font-mono text-slate-700">
                          {sale.license_key} · {sale.refunded ? 'Refunded' : 'Active License'}
                        </span>
                        {!sale.refunded && (
                          <div className="flex items-center gap-3">
                            <button
                              type="button"
                              disabled={busy}
                              onClick={() => void downloadApp(selectedApp)}
                              className="text-teal-700 hover:underline font-medium inline-flex items-center gap-1 cursor-pointer"
                            >
                              <Download className="w-3 h-3" />
                              <span>Download APK</span>
                            </button>
                            <button
                              type="button"
                              disabled={busy}
                              onClick={() => void refundPaidSale(sale.sale_id)}
                              className="text-red-700 hover:underline font-medium cursor-pointer"
                            >
                              Request 15-Min Refund
                            </button>
                          </div>
                        )}
                      </div>
                    ))}
                </div>
              )}

              {/* Verified Reviews */}
              <div className="space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <h3 className="text-sm font-semibold text-slate-900 flex items-center gap-1.5">
                    <ShieldCheck className="w-4 h-4 text-teal-700" />
                    <span>Verified User Reviews (15+ min usage gate)</span>
                  </h3>
                  <div className="flex items-center gap-2 text-xs">
                    <span className="font-mono tabular-nums text-slate-500">
                      {data.usage_minutes_by_app[selectedApp.app_id] || 0} / 15 min
                    </span>
                    <button
                      type="button"
                      disabled={busy}
                      onClick={() => void logUsageMinutes(selectedApp.app_id, 5)}
                      className="text-teal-700 hover:underline font-medium cursor-pointer"
                    >
                      +5 Min Demo
                    </button>
                  </div>
                </div>

                {(data.usage_minutes_by_app[selectedApp.app_id] || 0) >= 15 ? (
                  <div className="p-4 rounded-lg border border-slate-200 bg-slate-50 space-y-3">
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                      <input
                        type="text"
                        value={reviewAlias}
                        onChange={(e) => setReviewAlias(e.target.value)}
                        placeholder="Your name"
                        className="sm:col-span-2 px-3 py-2 text-xs bg-white border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-teal-600"
                      />
                      <select
                        value={reviewRating}
                        onChange={(e) => setReviewRating(Number(e.target.value))}
                        className="px-3 py-2 text-xs bg-white border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-teal-600"
                      >
                        {[5, 4, 3, 2, 1].map((n) => (
                          <option key={n} value={n}>
                            {n} Stars
                          </option>
                        ))}
                      </select>
                    </div>
                    <textarea
                      rows={2}
                      value={reviewComment}
                      onChange={(e) => setReviewComment(e.target.value)}
                      placeholder="Write your honest review (minimum 10 characters)…"
                      className="w-full px-3 py-2 text-xs bg-white border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-teal-600"
                    />
                    <button
                      type="button"
                      disabled={busy || reviewComment.trim().length < 10}
                      onClick={() => void submitReview(selectedApp.app_id)}
                      className="px-4 py-2 rounded-lg bg-slate-900 text-white text-xs font-medium hover:bg-slate-800 disabled:opacity-50 cursor-pointer"
                    >
                      Post Verified Review
                    </button>
                  </div>
                ) : (
                  <p className="text-xs text-slate-500 p-3 rounded-lg border border-slate-200 bg-slate-50">
                    Reviews unlock after 15 minutes of real usage so ratings stay spam-free.
                  </p>
                )}

                <div className="space-y-3">
                  {data.reviews
                    .filter((r) => r.app_id === selectedApp.app_id)
                    .map((rev) => (
                      <div key={rev.review_id} className="p-4 rounded-lg border border-slate-200 space-y-2">
                        <div className="flex items-center justify-between text-xs">
                          <span className="font-semibold text-slate-900">{rev.user_alias}</span>
                          <span className="font-mono tabular-nums text-slate-500">
                            {rev.rating}/5 · {rev.usage_minutes} min verified
                          </span>
                        </div>
                        <p className="text-sm text-slate-700 leading-relaxed">{rev.comment_text}</p>
                        {rev.dev_reply && (
                          <div className="pt-2 border-t border-slate-100 text-xs text-slate-600">
                            <span className="font-medium text-slate-900">Developer reply: </span>
                            {rev.dev_reply}
                          </div>
                        )}
                      </div>
                    ))}
                </div>
              </div>

              {/* User-Facing Safety Report (No Admin Ban Controls) */}
              <div className="pt-4 border-t border-slate-200 space-y-2.5">
                <div className="flex items-center gap-1.5 text-xs font-semibold text-slate-900">
                  <AlertTriangle className="w-4 h-4 text-amber-600" />
                  <span>Report a Safety or Copyright Issue</span>
                </div>
                <div className="flex flex-col sm:flex-row gap-2">
                  <input
                    type="text"
                    value={reportReason}
                    onChange={(e) => setReportReason(e.target.value)}
                    placeholder="Describe any suspicious behavior or copyright concern…"
                    className="flex-1 px-3 py-2 text-xs border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-amber-600"
                  />
                  <button
                    type="button"
                    disabled={busy}
                    onClick={() => void submitUserReport(selectedApp.app_id)}
                    className="px-3.5 py-2 rounded-lg border border-slate-300 text-xs font-medium text-slate-700 hover:bg-slate-50 cursor-pointer whitespace-nowrap"
                  >
                    Send to AI-2 Watchdog
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
      {/* In-Portal Download Manager Tray */}
      {downloadTasks.length > 0 && (
        <aside
          aria-label="In-store download queue"
          className="fixed bottom-4 right-4 z-40 w-[320px] max-w-[calc(100vw-2rem)] bg-white border border-slate-200 rounded-xl shadow-lg overflow-hidden"
        >
          <div className="px-4 py-2.5 border-b border-slate-200 flex items-center justify-between bg-slate-50">
            <span className="text-xs font-semibold text-slate-900">
              In-Store Downloads ({downloadTasks.length})
            </span>
            <button
              type="button"
              onClick={() => setDownloadTasks([])}
              className="text-slate-400 hover:text-slate-700 cursor-pointer"
              aria-label="Clear download tray"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          </div>
          <div className="divide-y divide-slate-100 max-h-56 overflow-y-auto">
            {downloadTasks.slice(0, 4).map((task) => {
              const targetApp = liveApps.find((a) => a.app_id === task.app_id);
              return (
                <div key={task.app_id} className="p-3 space-y-1.5">
                  <div className="flex items-center justify-between gap-2 text-xs">
                    <span className="font-medium text-slate-900 truncate">{task.app_name}</span>
                    {task.stage === 'INSTALLED' && targetApp ? (
                      <button
                        type="button"
                        onClick={() => launchAppDirect(targetApp)}
                        className="px-2 py-0.5 rounded bg-emerald-700 text-white text-[11px] font-medium hover:bg-emerald-800 cursor-pointer shrink-0 inline-flex items-center gap-1"
                      >
                        <Play className="w-2.5 h-2.5" />
                        <span>Open</span>
                      </button>
                    ) : (
                      <span className="font-mono tabular-nums text-slate-500 shrink-0">
                        {task.stage === 'INSTALLED'
                          ? 'Installed'
                          : task.stage === 'VERIFYING'
                            ? 'AI-1 Check'
                            : `${task.progress}%`}
                      </span>
                    )}
                  </div>
                  <div className="h-1.5 w-full rounded-full bg-slate-100 overflow-hidden">
                    <div
                      className={`h-full transition-all duration-300 ${
                        task.stage === 'INSTALLED' ? 'bg-emerald-600' : 'bg-teal-700'
                      }`}
                      style={{ width: `${task.progress}%` }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </aside>
      )}
    </div>
  );
}
