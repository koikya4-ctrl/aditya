import {
  AlertTriangle,
  Play,
  Search,
  ShieldCheck,
  Star,
  X,
} from 'lucide-react';
import { useEffect, useMemo, useState } from 'react';
import { apiRequest, formatDate, formatInr, formatShortHash, formatTimeRemaining } from '../lib/api';
import type { AppListing, BootstrapPayload } from '../types/store';
import { AppIcon } from './AppIcon';

interface MarketplaceViewProps {
  data: BootstrapPayload;
  onUpdateData: (next: BootstrapPayload) => void;
  onNavigateTab: (tab: 'studio' | 'vault' | 'supporters' | 'legal') => void;
}

const CATEGORIES = ['All', 'Business', 'Productivity', 'Utilities', 'Education'];

export function MarketplaceView({
  data,
  onUpdateData,
  onNavigateTab,
}: MarketplaceViewProps) {
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState('All');
  const [selectedAppId, setSelectedAppId] = useState<string | null>(null);
  const [trialRunning, setTrialRunning] = useState(false);
  const [trialSecondsLeft, setTrialSecondsLeft] = useState(120);
  const [reviewAlias, setReviewAlias] = useState('');
  const [reviewRating, setReviewRating] = useState(5);
  const [reviewComment, setReviewComment] = useState('');
  const [replyDrafts, setReplyDrafts] = useState<Record<string, string>>({});
  const [reportReason, setReportReason] = useState('');
  const [feedback, setFeedback] = useState<{ type: 'ok' | 'err'; text: string } | null>(null);
  const [busy, setBusy] = useState(false);

  const selectedApp: AppListing | null = useMemo(
    () => data.apps.find((a) => a.app_id === selectedAppId) ?? null,
    [data.apps, selectedAppId]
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
    return data.apps.filter((app) => {
      const catOk = category === 'All' || app.category === category;
      const qOk =
        !q ||
        app.app_name.toLowerCase().includes(q) ||
        app.package_name.toLowerCase().includes(q) ||
        app.tagline.toLowerCase().includes(q) ||
        app.developer_name.toLowerCase().includes(q);
      return catOk && qOk;
    });
  }, [data.apps, search, category]);

  const liveApps = data.apps.filter((a) => a.status === 'LIVE');
  const frozenApps = data.apps.filter((a) => a.status === 'FROZEN_24H');

  const openApp = (app: AppListing) => {
    setSelectedAppId(app.app_id);
    setTrialRunning(false);
    setTrialSecondsLeft(120);
    setFeedback(null);
    setReportReason('');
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
      setFeedback({ type: 'ok', text: `Recorded +${minutes} min verified session time.` });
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
          user_alias: reviewAlias.trim() || 'Verified Tester',
          rating: reviewRating,
          comment_text: reviewComment,
        }),
      });
      onUpdateData(res.bootstrap);
      setReviewComment('');
      setReviewAlias('');
      setFeedback({ type: 'ok', text: 'Verified review published.' });
    } catch (err) {
      setFeedback({ type: 'err', text: err instanceof Error ? err.message : 'Review submission failed.' });
    } finally {
      setBusy(false);
    }
  };

  const submitReply = async (appId: string, reviewId: string) => {
    const text = (replyDrafts[reviewId] || '').trim();
    if (!text) return;
    setBusy(true);
    try {
      const res = await apiRequest<{ bootstrap: BootstrapPayload }>(
        `/api/apps/${appId}/reviews/${reviewId}/reply`,
        {
          method: 'POST',
          body: JSON.stringify({ dev_reply: text }),
        }
      );
      onUpdateData(res.bootstrap);
      setReplyDrafts((prev) => ({ ...prev, [reviewId]: '' }));
    } catch (err) {
      setFeedback({ type: 'err', text: err instanceof Error ? err.message : 'Reply failed.' });
    } finally {
      setBusy(false);
    }
  };

  const triggerAdImpression = async (appId: string) => {
    setBusy(true);
    setFeedback(null);
    try {
      const res = await apiRequest<{ credited_inr: number; bootstrap: BootstrapPayload }>(
        '/api/ai9/ad-impression',
        {
          method: 'POST',
          body: JSON.stringify({ app_id: appId }),
        }
      );
      onUpdateData(res.bootstrap);
      setFeedback({
        type: 'ok',
        text: `AI-9 contextual impression recorded. ${formatInr(res.credited_inr)} (95%) credited to developer Vault ledger.`,
      });
    } catch (err) {
      setFeedback({ type: 'err', text: err instanceof Error ? err.message : 'Ad impression error.' });
    } finally {
      setBusy(false);
    }
  };

  const submitWatchdogReport = async (appId: string, confirmViolation: boolean) => {
    setBusy(true);
    setFeedback(null);
    try {
      const res = await apiRequest<{ bootstrap: BootstrapPayload }>(
        `/api/apps/${appId}/watchdog-report`,
        {
          method: 'POST',
          body: JSON.stringify({
            reason: reportReason.trim() || 'User-reported endpoint anomaly / potential brand clone.',
            confirm_violation: confirmViolation,
          }),
        }
      );
      onUpdateData(res.bootstrap);
      setReportReason('');
      setFeedback({
        type: 'ok',
        text: confirmViolation
          ? 'AI-2 executed 1-second unpublish, KYC blacklist, and ₹1,500 bond forfeiture.'
          : 'Report logged for AI-2 24/7 Watchdog review.',
      });
    } catch (err) {
      setFeedback({ type: 'err', text: err instanceof Error ? err.message : 'Watchdog error.' });
    } finally {
      setBusy(false);
    }
  };

  const triggerApkFile = async (app: AppListing, directUrl?: string | null, downloadUrl?: string, filename?: string) => {
    const cleanName =
      filename ||
      `${app.app_name.replace(/[^a-zA-Z0-9]+/g, '_').replace(/^_+|_+$/g, '').slice(0, 48) || app.package_name}${app.package_extension === '.aab' ? '.aab' : '.apk'}`;
    const url = directUrl || downloadUrl || `/api/public/apps/${encodeURIComponent(app.app_id)}/package`;
    try {
      const resp = await fetch(url);
      if (!resp.ok) throw new Error(`HTTP ${resp.status}`);
      const blob = await resp.blob();
      const blobUrl = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = blobUrl;
      a.download = cleanName;
      a.rel = 'noopener';
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      setTimeout(() => URL.revokeObjectURL(blobUrl), 10000);
    } catch {
      const a = document.createElement('a');
      a.href = url;
      a.download = cleanName;
      a.rel = 'noopener noreferrer';
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
    }
  };

  const buyPaidApp = async (appId: string) => {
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
        body: JSON.stringify({ app_id: appId, buyer_name: 'Marketplace Buyer' }),
      });
      onUpdateData(res.bootstrap);
      const targetApp = data.apps.find((a) => a.app_id === appId);
      if (targetApp) {
        await triggerApkFile(targetApp, res.direct_apk_url, res.download_url, res.download_filename);
      }
      setFeedback({
        type: 'ok',
        text: `AI-10 License Unlocked (${res.license_key}) & APK download started! Paid ${formatInr(res.total_paid)} → ${formatInr(res.dev_share_95)} (95%) to Developer & ${formatInr(res.platform_fee_5)} (5%) Platform Cut.`,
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

  const statusText = (status: AppListing['status']) => {
    if (status === 'LIVE') return { label: 'Live · Verified', cls: 'text-emerald-700' };
    if (status === 'FROZEN_24H') return { label: 'AI-1 24h Freeze', cls: 'text-amber-700' };
    if (status === 'TURBO_SCAN') return { label: 'AI-8 Turbo Scan', cls: 'text-amber-700' };
    if (status === 'PREVIEW') return { label: 'Private Preview', cls: 'text-slate-600' };
    return { label: 'Banned · Watchdog', cls: 'text-red-700' };
  };

  return (
    <div className="space-y-8">
      {/* Editorial Hero Split */}
      <section className="grid grid-cols-1 lg:grid-cols-12 border border-slate-200 bg-white rounded-xl overflow-hidden items-stretch">
        <div className="lg:col-span-7 p-6 sm:p-8 flex flex-col justify-between gap-6">
          <div className="space-y-3">
            <p className="text-xs font-medium text-teal-700 tracking-wide">
              10-AI App Marketplace · Founder &amp; Owner: Adiitya Mishra
            </p>
            <h1 className="text-3xl sm:text-4xl font-semibold text-slate-900 tracking-tight leading-tight text-balance">
              Keep 100% of your subscription revenue with verified trust.
            </h1>
            <p className="text-sm sm:text-base text-slate-600 leading-relaxed max-w-xl">
              Every listing undergoes a 24-hour AI-1 SHA-256 freeze, continuous AI-2 watchdog monitoring, and isolated AES-256 vault accounting. End-user voice, OTP, and chat data auto-shred strictly in RAM within 60 seconds.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={() => onNavigateTab('vault')}
              className="px-4 py-2.5 rounded-lg bg-teal-700 text-white text-sm font-medium hover:bg-teal-800 transition-colors cursor-pointer whitespace-nowrap shrink-0"
            >
              Register &amp; Open Vault
            </button>
            <button
              type="button"
              onClick={() => onNavigateTab('studio')}
              className="px-4 py-2.5 rounded-lg border border-slate-300 bg-white text-slate-800 text-sm font-medium hover:bg-slate-50 transition-colors cursor-pointer whitespace-nowrap shrink-0"
            >
              Launch Developer Preview
            </button>
          </div>
        </div>
        <div className="lg:col-span-5 relative min-h-[220px] bg-slate-100">
          <img
            src="/src/assets/images/marketplace_hero_banner_1798182550366.jpg"
            alt="Minimalist smartphones showcasing the 10-AI App Store"
            referrerPolicy="no-referrer"
            className="w-full h-full object-cover"
          />
        </div>
      </section>

      {/* Full-Width 4-Column Metric Strip */}
      <section className="grid grid-cols-2 lg:grid-cols-4 border border-slate-200 bg-white rounded-xl divide-y lg:divide-y-0 lg:divide-x divide-slate-200">
        <div className="p-5">
          <p className="text-xs text-slate-500">Subscription Commission</p>
          <p className="text-2xl font-semibold text-slate-900 font-mono tabular-nums mt-1">0%</p>
          <p className="text-xs text-slate-500 mt-1">Direct developer UPI / Razorpay</p>
        </div>
        <div className="p-5">
          <p className="text-xs text-slate-500">Poor Children Welfare Fund</p>
          <p className="text-2xl font-semibold text-teal-700 font-mono tabular-nums mt-1">
            {formatInr(data.charity_total_inr)}
          </p>
          <p className="text-xs text-slate-500 mt-1">
            ₹500 per onboarded app · {data.charity_students_supported} students
          </p>
        </div>
        <div className="p-5">
          <p className="text-xs text-slate-500">Verified Live Listings</p>
          <p className="text-2xl font-semibold text-slate-900 font-mono tabular-nums mt-1">
            {liveApps.length}
          </p>
          <p className="text-xs text-slate-500 mt-1">
            {frozenApps.length} currently in 24-hr AI-1 freeze
          </p>
        </div>
        <div className="p-5">
          <p className="text-xs text-slate-500">AI-4 RAM Auto-Shred</p>
          <p className="text-2xl font-semibold text-slate-900 font-mono tabular-nums mt-1">60s</p>
          <p className="text-xs text-slate-500 mt-1">
            {data.ephemeral_shredded_count} ephemeral items purged
          </p>
        </div>
      </section>

      {/* AI-9 Contextual Sponsored Slots */}
      {data.sponsored_slots.length > 0 && (
        <section className="space-y-3">
          <div className="flex items-center justify-between gap-4">
            <h2 className="text-base font-semibold text-slate-900">
              Sponsored Slots (AI-9 Contextual · Zero Tracking)
            </h2>
            <span className="text-xs text-slate-500">
              Funds user download &amp; verified review cashback
            </span>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {data.sponsored_slots.map((slot) => {
              const app = data.apps.find((a) => a.app_id === slot.app_id);
              if (!app) return null;
              return (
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
                      <span className="font-mono tabular-nums">
                        {formatInr(slot.cashback_inr)} cashback
                      </span>
                    </div>
                    <p className="text-sm font-semibold text-slate-900 truncate mt-0.5">
                      {app.app_name}
                    </p>
                    <p className="text-xs text-slate-600 truncate mt-0.5">{slot.headline}</p>
                  </div>
                </button>
              );
            })}
          </div>
        </section>
      )}

      {/* Catalog Search & Segmented Category Filter */}
      <section className="space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="relative flex-1 max-w-sm">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search apps, packages, or developers…"
              className="w-full pl-9 pr-3 py-2 text-sm bg-white border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-teal-600"
            />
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

        {/* Apps Grid */}
        {filteredApps.length === 0 ? (
          <div className="p-10 text-center border border-slate-200 rounded-xl bg-white">
            <p className="text-sm font-medium text-slate-800">No matching applications found.</p>
            <p className="text-xs text-slate-500 mt-1">
              Clear your search filter or publish a new app in Developer Studio.
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
            {filteredApps.map((app) => {
              const st = statusText(app.status);
              const appReviews = data.reviews.filter((r) => r.app_id === app.app_id);
              const avgRating =
                appReviews.length > 0
                  ? (
                      appReviews.reduce((acc, r) => acc + r.rating, 0) / appReviews.length
                    ).toFixed(1)
                  : 'New';

              return (
                <article
                  key={app.app_id}
                  onClick={() => openApp(app)}
                  className="p-5 rounded-xl border border-slate-200 bg-white hover:border-slate-300 transition-colors flex flex-col justify-between gap-4 cursor-pointer"
                >
                  <div className="space-y-3">
                    <div className="flex items-start gap-3.5">
                      <AppIcon app={app} size="md" />
                      <div className="min-w-0 flex-1">
                        <div className="flex items-center gap-1.5 text-xs text-slate-500">
                          <span>{app.category}</span>
                          <span aria-hidden="true">·</span>
                          <span className={st.cls + ' font-medium'}>{st.label}</span>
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
                  </div>

                  <div className="pt-3 border-t border-slate-100 flex items-center justify-between text-xs text-slate-500">
                    <span className="font-mono tabular-nums">
                      {app.is_paid && app.price_inr ? formatInr(app.price_inr) : 'Free'} · v{app.current_version}
                    </span>
                    <span className="flex items-center gap-1 font-mono tabular-nums text-slate-700">
                      <Star className="w-3.5 h-3.5 text-amber-500 fill-amber-500" />
                      {avgRating} · AI-1 {app.ai1_safety_score}/100
                    </span>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </section>

      {/* App Detail Modal (Instant Trial + Verified 15-min Reviews + Watchdog) */}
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
                    <span className={statusText(selectedApp.status).cls + ' font-medium'}>
                      {statusText(selectedApp.status).label}
                    </span>
                    <span aria-hidden="true">·</span>
                    <span className="font-mono">v{selectedApp.current_version}</span>
                  </div>
                  <h2 className="text-xl font-semibold text-slate-900 truncate mt-0.5">
                    {selectedApp.app_name}
                  </h2>
                  <p className="text-xs text-slate-500 font-mono truncate">
                    {selectedApp.package_name} · SHA-256: {formatShortHash(selectedApp.sha256_hash)}
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setSelectedAppId(null)}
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

              {selectedApp.status === 'BANNED' && (
                <div className="p-4 rounded-lg border border-red-200 bg-red-50 text-sm text-red-800">
                  <strong>Uninstall Alert (AI-2 Watchdog):</strong> This app was permanently unpublished. The developer&apos;s KYC is blacklisted and the ₹1,500 escrow bond has been forfeited.
                </div>
              )}

              <p className="text-sm text-slate-700 leading-relaxed">{selectedApp.description}</p>

              <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 py-4 border-y border-slate-200 text-xs">
                <div>
                  <span className="text-slate-500">AI-1 Safety Score</span>
                  <p className="font-mono tabular-nums font-semibold text-slate-900 mt-0.5">
                    {selectedApp.ai1_safety_score}/100
                  </p>
                </div>
                <div>
                  <span className="text-slate-500">Update SDK Mode</span>
                  <p className="font-mono font-semibold text-slate-900 mt-0.5">
                    {selectedApp.update_mode}
                  </p>
                </div>
                <div>
                  <span className="text-slate-500">Google Play Sync</span>
                  <p className="font-semibold text-slate-900 mt-0.5">
                    {selectedApp.play_store_sync_enabled ? 'Enabled' : 'Disabled'}
                  </p>
                </div>
                <div>
                  <span className="text-slate-500">AI-9 Contextual Ads</span>
                  <p className="font-semibold text-slate-900 mt-0.5">
                    {selectedApp.ai9_ads_enabled ? selectedApp.ai9_ad_format : 'Off'}
                  </p>
                </div>
              </div>

              {selectedApp.freeze_release_at && selectedApp.status === 'FROZEN_24H' && (
                <div className="p-3.5 rounded-lg bg-amber-50 border border-amber-200 text-xs text-amber-900">
                  Locked in 24-Hour AI-1 Security Freeze ({formatTimeRemaining(selectedApp.freeze_release_at)}). {selectedApp.ai1_report_summary}
                </div>
              )}

              {selectedApp.high_alert_until && selectedApp.status === 'LIVE' && (
                <div className="p-3.5 rounded-lg bg-amber-50 border border-amber-200 text-xs text-amber-900">
                  AI-2 48-Hr High-Alert Active until {formatDate(selectedApp.high_alert_until)} following AI-8 Urgent Express release.
                </div>
              )}

              {/* Cloud Instant Trial + AI-9 Ad Simulation */}
              <div className="flex flex-wrap items-center justify-between gap-3 p-4 rounded-lg bg-slate-50 border border-slate-200">
                <div>
                  <p className="text-sm font-medium text-slate-900">
                    Cloud Instant Trial (2-min playable without install)
                  </p>
                  <p className="text-xs text-slate-500 font-mono tabular-nums mt-0.5">
                    {trialRunning
                      ? `Streaming Android sandbox · ${trialSecondsLeft}s left`
                      : `Your recorded usage: ${data.usage_minutes_by_app[selectedApp.app_id] || 0} min`}
                  </p>
                </div>
                <div className="flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    disabled={selectedApp.status === 'BANNED'}
                    onClick={() => setTrialRunning((v) => !v)}
                    className="px-3.5 py-2 rounded-lg bg-teal-700 text-white text-xs font-medium hover:bg-teal-800 disabled:opacity-50 flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
                  >
                    <Play className="w-3.5 h-3.5" />
                    <span>{trialRunning ? 'Pause Trial' : 'Start 2-Min Trial'}</span>
                  </button>
                  <button
                    type="button"
                    disabled={busy}
                    onClick={() => void logUsageMinutes(selectedApp.app_id, 5)}
                    className="px-3 py-2 rounded-lg border border-slate-300 bg-white text-slate-700 text-xs font-medium hover:bg-slate-50 cursor-pointer whitespace-nowrap"
                  >
                    +5 Min Usage
                  </button>
                  {selectedApp.ai9_ads_enabled && (
                    <button
                      type="button"
                      disabled={busy}
                      onClick={() => void triggerAdImpression(selectedApp.app_id)}
                      className="px-3 py-2 rounded-lg border border-slate-300 bg-white text-slate-700 text-xs font-medium hover:bg-slate-50 cursor-pointer whitespace-nowrap"
                    >
                      Test AI-9 Ad Credit
                    </button>
                  )}
                </div>
              </div>

              {/* AI-10 Paid App Purchase & 15-Min Instant Refund */}
              {selectedApp.is_paid && selectedApp.price_inr && (
                <div className="p-4 rounded-lg border border-slate-200 bg-white space-y-3">
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <div>
                      <p className="text-sm font-semibold text-slate-900">
                        AI-10 Paid App License · {formatInr(selectedApp.price_inr)} one-time
                      </p>
                      <p className="text-xs text-slate-500 mt-0.5">
                        95% ({formatInr(Math.round(selectedApp.price_inr * 0.95))}) to developer · 5% ({formatInr(Math.round(selectedApp.price_inr * 0.05))}) platform cut · 15-min instant refund
                      </p>
                    </div>
                    <button
                      type="button"
                      disabled={busy || selectedApp.status === 'BANNED'}
                      onClick={() => void buyPaidApp(selectedApp.app_id)}
                      className="px-4 py-2 rounded-lg bg-slate-900 text-white text-xs font-medium hover:bg-slate-800 disabled:opacity-50 cursor-pointer whitespace-nowrap"
                    >
                      Buy License — {formatInr(selectedApp.price_inr)}
                    </button>
                  </div>
                  {(data.paid_app_sales || [])
                    .filter((s) => s.app_id === selectedApp.app_id)
                    .slice(0, 2)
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
                              onClick={() => void triggerApkFile(selectedApp, selectedApp.direct_apk_url)}
                              className="text-teal-700 hover:underline font-medium cursor-pointer"
                            >
                              Download APK
                            </button>
                            <button
                              type="button"
                              disabled={busy}
                              onClick={() => void refundPaidSale(sale.sale_id)}
                              className="text-red-700 hover:underline font-medium cursor-pointer"
                            >
                              15-Min Instant Refund
                            </button>
                          </div>
                        )}
                      </div>
                    ))}
                </div>
              )}

              {/* 100% Real Reviews (15+ min gate) */}
              <div className="space-y-4">
                <div className="flex items-center justify-between gap-2">
                  <h3 className="text-sm font-semibold text-slate-900 flex items-center gap-1.5">
                    <ShieldCheck className="w-4 h-4 text-teal-700" />
                    <span>100% Real Reviews (Unlocked at 15+ min usage)</span>
                  </h3>
                  <span className="text-xs font-mono tabular-nums text-slate-500">
                    {data.usage_minutes_by_app[selectedApp.app_id] || 0} / 15 min
                  </span>
                </div>

                {(data.usage_minutes_by_app[selectedApp.app_id] || 0) >= 15 ? (
                  <div className="p-4 rounded-lg border border-slate-200 bg-slate-50 space-y-3">
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                      <input
                        type="text"
                        value={reviewAlias}
                        onChange={(e) => setReviewAlias(e.target.value)}
                        placeholder="Your name / city"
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
                      placeholder="Share genuine feedback after your 15+ minute session…"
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
                    Review form is locked until you record at least 15 minutes of app usage. Use the &ldquo;+5 Min Usage&rdquo; control above to unlock verification in this sandbox.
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
                        {rev.dev_reply ? (
                          <div className="pt-2 border-t border-slate-100 text-xs text-slate-600">
                            <span className="font-medium text-slate-900">Developer reply: </span>
                            {rev.dev_reply}
                          </div>
                        ) : (
                          <div className="pt-2 flex items-center gap-2">
                            <input
                              type="text"
                              value={replyDrafts[rev.review_id] || ''}
                              onChange={(e) =>
                                setReplyDrafts((prev) => ({
                                  ...prev,
                                  [rev.review_id]: e.target.value,
                                }))
                              }
                              placeholder="Write developer reply…"
                              className="flex-1 px-2.5 py-1.5 text-xs border border-slate-200 rounded-md focus:outline-none focus:ring-2 focus:ring-teal-600"
                            />
                            <button
                              type="button"
                              onClick={() => void submitReply(selectedApp.app_id, rev.review_id)}
                              className="px-3 py-1.5 text-xs font-medium rounded-md border border-slate-300 text-slate-700 hover:bg-slate-50 cursor-pointer"
                            >
                              Reply
                            </button>
                          </div>
                        )}
                      </div>
                    ))}
                </div>
              </div>

              {/* AI-2 Watchdog Report */}
              {selectedApp.status !== 'BANNED' && (
                <div className="pt-4 border-t border-slate-200 space-y-2.5">
                  <div className="flex items-center gap-1.5 text-xs font-semibold text-slate-900">
                    <AlertTriangle className="w-4 h-4 text-amber-600" />
                    <span>AI-2 Watchdog Fraud / Clone Report</span>
                  </div>
                  <div className="flex flex-col sm:flex-row gap-2">
                    <input
                      type="text"
                      value={reportReason}
                      onChange={(e) => setReportReason(e.target.value)}
                      placeholder="Describe phishing endpoint, malware, or clone violation…"
                      className="flex-1 px-3 py-2 text-xs border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-red-600"
                    />
                    <button
                      type="button"
                      disabled={busy}
                      onClick={() => void submitWatchdogReport(selectedApp.app_id, false)}
                      className="px-3 py-2 rounded-lg border border-slate-300 text-xs font-medium text-slate-700 hover:bg-slate-50 cursor-pointer whitespace-nowrap"
                    >
                      Log Warning
                    </button>
                    <button
                      type="button"
                      disabled={busy}
                      onClick={() => void submitWatchdogReport(selectedApp.app_id, true)}
                      className="px-3 py-2 rounded-lg bg-red-700 text-white text-xs font-medium hover:bg-red-800 cursor-pointer whitespace-nowrap"
                    >
                      Confirm Fraud &amp; Ban
                    </button>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
