import { Lock, RefreshCw, Rocket, Upload } from 'lucide-react';
import { useState } from 'react';
import { apiRequest, formatInr, formatShortHash, formatTimeRemaining } from '../lib/api';
import type { BootstrapPayload, UpdateMode } from '../types/store';
import { AppIcon } from './AppIcon';

interface DeveloperStudioViewProps {
  data: BootstrapPayload;
  onUpdateData: (next: BootstrapPayload) => void;
}

export function DeveloperStudioView({ data, onUpdateData }: DeveloperStudioViewProps) {
  const [appName, setAppName] = useState('');
  const [packageName, setPackageName] = useState('');
  const [category, setCategory] = useState('Utilities');
  const [versionCode, setVersionCode] = useState('0.1.0');
  const [tagline, setTagline] = useState('');
  const [draftDirectApkUrl, setDraftDirectApkUrl] = useState('');
  const [draftFile, setDraftFile] = useState<File | null>(null);
  const [draftBlobUrl, setDraftBlobUrl] = useState<string | null>(null);
  const [directUrlDrafts, setDirectUrlDrafts] = useState<Record<string, string>>({});
  const [localBlobUrls, setLocalBlobUrls] = useState<Record<string, { url: string; name: string }>>({});
  const [selectedDevId, setSelectedDevId] = useState(data.developers[0]?.dev_id || '');
  const [updateVersions, setUpdateVersions] = useState<Record<string, string>>({});
  const [updateNotes, setUpdateNotes] = useState<Record<string, string>>({});
  const [feedback, setFeedback] = useState<{ type: 'ok' | 'err'; text: string } | null>(null);
  const [busy, setBusy] = useState(false);

  const createDraft = async (e: React.FormEvent) => {
    e.preventDefault();
    setBusy(true);
    setFeedback(null);
    try {
      const res = await apiRequest<{ app: { app_id: string; app_name: string }; bootstrap: BootstrapPayload }>('/api/apps/draft', {
        method: 'POST',
        body: JSON.stringify({
          app_name: appName,
          package_name: packageName,
          category,
          version_code: versionCode,
          tagline,
          dev_id: selectedDevId,
          direct_apk_url: draftDirectApkUrl.trim() || undefined,
        }),
      });
      let latestBootstrap = res.bootstrap;
      let extraMsg = '';
      if (draftFile) {
        const buf = await draftFile.arrayBuffer();
        const uploadRes = await fetch(
          `/api/apps/${encodeURIComponent(res.app.app_id)}/upload-binary`,
          {
            method: 'POST',
            headers: {
              'Content-Type': 'application/octet-stream',
              'x-file-name': draftFile.name,
            },
            body: buf,
          }
        );
        const uploadPayload = (await uploadRes.json()) as {
          error?: string;
          size_mb?: number;
          package_extension?: string;
          bootstrap?: BootstrapPayload;
        };
        if (uploadRes.ok && uploadPayload.bootstrap) {
          latestBootstrap = uploadPayload.bootstrap;
          const blobUrl = URL.createObjectURL(draftFile);
          setLocalBlobUrls((prev) => ({
            ...prev,
            [res.app.app_id]: { url: blobUrl, name: draftFile.name },
          }));
          extraMsg = ` Attached ${draftFile.name} (${uploadPayload.size_mb} MB) for direct download.`;
        } else {
          extraMsg = ` Draft created, but file upload failed: ${uploadPayload.error || 'invalid archive'}.`;
        }
      }
      onUpdateData(latestBootstrap);
      setAppName('');
      setPackageName('');
      setTagline('');
      setDraftDirectApkUrl('');
      if (draftBlobUrl) URL.revokeObjectURL(draftBlobUrl);
      setDraftBlobUrl(null);
      setDraftFile(null);
      setVersionCode('0.1.0');
      setFeedback({
        type: 'ok',
        text: `Private preview draft created.${extraMsg || ' Use [Recharge] to iterate before final [Submit].'}`,
      });
    } catch (err) {
      setFeedback({ type: 'err', text: err instanceof Error ? err.message : 'Unable to create draft.' });
    } finally {
      setBusy(false);
    }
  };

  const handleAction = async (url: string, body: object | undefined, okMsg: string) => {
    setBusy(true);
    setFeedback(null);
    try {
      const res = await apiRequest<{ bootstrap: BootstrapPayload }>(url, {
        method: 'POST',
        body: body ? JSON.stringify(body) : undefined,
      });
      onUpdateData(res.bootstrap);
      setFeedback({ type: 'ok', text: okMsg });
    } catch (err) {
      setFeedback({ type: 'err', text: err instanceof Error ? err.message : 'Action failed.' });
    } finally {
      setBusy(false);
    }
  };

  const handleSetting = async (appId: string, patch: Record<string, unknown>) => {
    setBusy(true);
    try {
      const res = await apiRequest<{ bootstrap: BootstrapPayload }>(`/api/apps/${appId}/settings`, {
        method: 'PATCH',
        body: JSON.stringify(patch),
      });
      onUpdateData(res.bootstrap);
    } catch (err) {
      setFeedback({ type: 'err', text: err instanceof Error ? err.message : 'Failed to update setting.' });
    } finally {
      setBusy(false);
    }
  };

  const uploadBinary = async (appId: string, file: File) => {
    const ext = file.name.slice(file.name.lastIndexOf('.')).toLowerCase();
    if (ext !== '.apk' && ext !== '.aab') {
      setFeedback({ type: 'err', text: 'Only .apk or .aab Android package files are supported.' });
      return;
    }
    setBusy(true);
    setFeedback(null);
    try {
      const buf = await file.arrayBuffer();
      const response = await fetch(`/api/apps/${encodeURIComponent(appId)}/upload-binary`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/octet-stream',
          'x-file-name': file.name,
        },
        body: buf,
      });
      const payload = (await response.json()) as {
        error?: string;
        package_extension?: string;
        size_mb?: number;
        sha256_hash?: string;
        bootstrap?: BootstrapPayload;
      };
      if (!response.ok || !payload.bootstrap) {
        throw new Error(payload.error || 'Upload failed.');
      }
      onUpdateData(payload.bootstrap);
      const blobUrl = URL.createObjectURL(file);
      setLocalBlobUrls((prev) => {
        if (prev[appId]?.url) URL.revokeObjectURL(prev[appId].url);
        return { ...prev, [appId]: { url: blobUrl, name: file.name } };
      });
      setFeedback({
        type: 'ok',
        text: `Uploaded ${file.name} (${payload.size_mb} MB · ${payload.package_extension?.toUpperCase()}) — SHA-256: ${formatShortHash(payload.sha256_hash || '')}. Ready for direct download once LIVE.`,
      });
    } catch (err) {
      setFeedback({ type: 'err', text: err instanceof Error ? err.message : 'Binary upload failed.' });
    } finally {
      setBusy(false);
    }
  };

  const saveDirectApkUrl = async (appId: string, urlValue: string) => {
    setBusy(true);
    setFeedback(null);
    try {
      const res = await apiRequest<{ bootstrap: BootstrapPayload }>(`/api/apps/${appId}/settings`, {
        method: 'PATCH',
        body: JSON.stringify({ direct_apk_url: urlValue.trim() }),
      });
      onUpdateData(res.bootstrap);
      setFeedback({
        type: 'ok',
        text: urlValue.trim()
          ? 'External direct .apk download link saved.'
          : 'External direct .apk link cleared.',
      });
    } catch (err) {
      setFeedback({ type: 'err', text: err instanceof Error ? err.message : 'Unable to save link.' });
    } finally {
      setBusy(false);
    }
  };

  const previewApps = data.apps.filter((a) => a.status === 'PREVIEW');
  const frozenApps = data.apps.filter((a) => a.status === 'FROZEN_24H' || a.status === 'TURBO_SCAN');
  const liveApps = data.apps.filter((a) => a.status === 'LIVE' && !a.is_play_catalog);

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl font-semibold text-slate-900 tracking-tight">
          Developer Studio &amp; Staged Release
        </h1>
        <p className="text-sm text-slate-600 mt-1">
          Iterate freely in Private Preview with unlimited [Recharge] edits, lock SHA-256 into the 24-hour AI-1 freeze with final [Submit], or ship emergency patches via AI-8 Turbo Scan (₹6,000).
        </p>
      </div>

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

      {/* Upload Private Preview Draft */}
      <section className="p-6 rounded-xl border border-slate-200 bg-white space-y-4">
        <div className="flex items-center gap-2">
          <Upload className="w-4 h-4 text-teal-700" />
          <h2 className="text-base font-semibold text-slate-900">
            01. Upload APK / AAB Draft to Private Preview
          </h2>
        </div>

        <form onSubmit={createDraft} className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          <div className="space-y-1">
            <label className="text-xs font-medium text-slate-600">App Name</label>
            <input
              required
              type="text"
              value={appName}
              onChange={(e) => setAppName(e.target.value)}
              placeholder="e.g., MandiTrack Lite"
              className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-teal-600"
            />
          </div>
          <div className="space-y-1">
            <label className="text-xs font-medium text-slate-600">Package Identifier</label>
            <input
              required
              type="text"
              value={packageName}
              onChange={(e) => setPackageName(e.target.value)}
              placeholder="in.studio.manditrack"
              className="w-full px-3 py-2 text-sm font-mono border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-teal-600"
            />
          </div>
          <div className="space-y-1">
            <label className="text-xs font-medium text-slate-600">Developer Identity</label>
            <select
              value={selectedDevId}
              onChange={(e) => setSelectedDevId(e.target.value)}
              className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg bg-white focus:outline-none focus:ring-2 focus:ring-teal-600"
            >
              {data.developers.map((d) => (
                <option key={d.dev_id} value={d.dev_id}>
                  {d.legal_name} {d.is_blacklisted ? '(Blacklisted)' : ''}
                </option>
              ))}
            </select>
          </div>
          <div className="space-y-1">
            <label className="text-xs font-medium text-slate-600">Category</label>
            <select
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg bg-white focus:outline-none focus:ring-2 focus:ring-teal-600"
            >
              {['Business', 'Productivity', 'Utilities', 'Education', 'Games', 'Shopping', 'Trading', 'Finance', 'Social', 'Entertainment', 'Health', 'Travel', 'News'].map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </select>
          </div>
          <div className="space-y-1">
            <label className="text-xs font-medium text-slate-600">Version Code</label>
            <input
              type="text"
              value={versionCode}
              onChange={(e) => setVersionCode(e.target.value)}
              placeholder="0.1.0"
              className="w-full px-3 py-2 text-sm font-mono border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-teal-600"
            />
          </div>
          <div className="space-y-1">
            <label className="text-xs font-medium text-slate-600">Short Tagline</label>
            <input
              type="text"
              value={tagline}
              onChange={(e) => setTagline(e.target.value)}
              placeholder="Offline-first utility with zero trackers"
              className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-teal-600"
            />
          </div>
          <div className="md:col-span-2 space-y-1">
            <label className="text-xs font-medium text-slate-600">
              External Direct .APK Download Link (optional — GitHub Releases / Cloudflare R2)
            </label>
            <input
              type="url"
              value={draftDirectApkUrl}
              onChange={(e) => setDraftDirectApkUrl(e.target.value)}
              placeholder="https://github.com/org/repo/releases/download/v1.0/app.apk"
              className="w-full px-3 py-2 text-xs font-mono border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-teal-600"
            />
          </div>
          <div className="space-y-1">
            <label className="text-xs font-medium text-slate-600">
              Upload .APK / .AAB File (optional)
            </label>
            <div className="flex items-center gap-2">
              <label className="flex-1 px-3 py-2 rounded-lg border border-teal-700 bg-white text-teal-800 text-xs font-medium hover:bg-teal-50 flex items-center justify-center gap-1.5 cursor-pointer truncate">
                <Upload className="w-3.5 h-3.5 shrink-0" />
                <span className="truncate">{draftFile ? draftFile.name : 'Choose .apk / .aab'}</span>
                <input
                  type="file"
                  accept=".apk,.aab"
                  className="hidden"
                  disabled={busy}
                  onChange={(e) => {
                    const f = e.target.files?.[0] || null;
                    if (draftBlobUrl) URL.revokeObjectURL(draftBlobUrl);
                    setDraftFile(f);
                    setDraftBlobUrl(f ? URL.createObjectURL(f) : null);
                  }}
                />
              </label>
              {draftBlobUrl && draftFile && (
                <a
                  href={draftBlobUrl}
                  download={draftFile.name}
                  className="px-2.5 py-2 rounded-lg border border-slate-300 text-xs font-medium text-slate-700 hover:bg-slate-50 whitespace-nowrap"
                >
                  Test Blob
                </a>
              )}
            </div>
          </div>
          <div className="md:col-span-2 lg:col-span-3 flex justify-end">
            <button
              type="submit"
              disabled={busy}
              className="px-4 py-2 rounded-lg bg-teal-700 text-white text-sm font-medium hover:bg-teal-800 disabled:opacity-50 cursor-pointer"
            >
              Create Private Preview Build
            </button>
          </div>
        </form>
      </section>

      {/* Private Preview Loop ([Recharge] vs [Submit]) */}
      <section className="space-y-3">
        <h2 className="text-base font-semibold text-slate-900">
          02. Private Preview Loop ([Recharge] vs. [Submit])
        </h2>
        {previewApps.length === 0 ? (
          <div className="p-6 rounded-xl border border-slate-200 bg-white text-sm text-slate-500">
            No builds currently in Private Preview. Upload a draft above to test unlimited [Recharge] iterations.
          </div>
        ) : (
          <div className="space-y-3">
            {previewApps.map((app) => (
              <div
                key={app.app_id}
                className="p-5 rounded-xl border border-slate-200 bg-white flex flex-col lg:flex-row lg:items-center justify-between gap-4"
              >
                <div className="flex items-start gap-3.5 min-w-0">
                  <AppIcon app={app} size="md" />
                  <div className="min-w-0">
                    <div className="text-xs text-slate-500">
                      Private Preview · v{app.current_version} · {app.recharge_count} [Recharge] edits
                    </div>
                    <h3 className="text-base font-semibold text-slate-900 truncate">
                      {app.app_name}
                    </h3>
                    <p className="text-xs font-mono text-slate-500 truncate mt-0.5">
                      SHA-256: {formatShortHash(app.sha256_hash)} · UI {app.ai1_ui_score}/100 · Safety {app.ai1_safety_score}/100
                    </p>
                  </div>
                </div>
                <div className="flex flex-wrap items-center gap-2 shrink-0">
                  <label className="px-3.5 py-2 rounded-lg border border-teal-700 bg-white text-teal-800 text-xs font-medium hover:bg-teal-50 flex items-center gap-1.5 cursor-pointer whitespace-nowrap">
                    <Upload className="w-3.5 h-3.5" />
                    <span>
                      {app.binary_uploaded && app.package_extension
                        ? `Replace ${app.package_extension.toUpperCase()}`
                        : 'Upload .APK / .AAB'}
                    </span>
                    <input
                      type="file"
                      accept=".apk,.aab"
                      className="hidden"
                      disabled={busy}
                      onChange={(e) => {
                        const f = e.target.files?.[0];
                        if (f) void uploadBinary(app.app_id, f);
                        e.target.value = '';
                      }}
                    />
                  </label>
                  <button
                    type="button"
                    disabled={busy}
                    onClick={() =>
                      void handleAction(
                        `/api/apps/${app.app_id}/recharge`,
                        undefined,
                        `[Recharge] refreshed ${app.app_name} SHA-256 hash and AI-1 UI score.`
                      )
                    }
                    className="px-3.5 py-2 rounded-lg border border-slate-300 bg-white text-slate-800 text-xs font-medium hover:bg-slate-50 flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
                  >
                    <RefreshCw className="w-3.5 h-3.5" />
                    <span>[Recharge] Edit</span>
                  </button>
                  <button
                    type="button"
                    disabled={busy}
                    onClick={() =>
                      void handleAction(
                        `/api/apps/${app.app_id}/submit`,
                        undefined,
                        `${app.app_name} locked into 24-Hour AI-1 Security Freeze.`
                      )
                    }
                    className="px-3.5 py-2 rounded-lg bg-slate-900 text-white text-xs font-medium hover:bg-slate-800 flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
                  >
                    <Lock className="w-3.5 h-3.5" />
                    <span>Final [Submit] · 24h Freeze</span>
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>

      {/* AI-1 24-Hour Freeze Queue */}
      <section className="space-y-3">
        <h2 className="text-base font-semibold text-slate-900">
          03. AI-1 Security Gatekeeper Freeze Queue (24-Hr Hold)
        </h2>
        {frozenApps.length === 0 ? (
          <div className="p-6 rounded-xl border border-slate-200 bg-white text-sm text-slate-500">
            No apps currently held in the 24-hour AI-1 freeze queue.
          </div>
        ) : (
          <div className="space-y-3">
            {frozenApps.map((app) => (
              <div
                key={app.app_id}
                className="p-5 rounded-xl border border-amber-200 bg-amber-50/40 flex flex-col lg:flex-row lg:items-center justify-between gap-4"
              >
                <div className="flex items-start gap-3.5 min-w-0">
                  <AppIcon app={app} size="md" />
                  <div className="min-w-0">
                    <div className="text-xs font-medium text-amber-800">
                      FROZEN_24H · {formatTimeRemaining(app.freeze_release_at)}
                    </div>
                    <h3 className="text-base font-semibold text-slate-900 truncate">
                      {app.app_name} (v{app.current_version})
                    </h3>
                    <p className="text-xs text-slate-600 mt-0.5">{app.ai1_report_summary}</p>
                  </div>
                </div>
                <button
                  type="button"
                  disabled={busy}
                  onClick={() =>
                    void handleAction(
                      `/api/apps/${app.app_id}/release-now`,
                      undefined,
                      `Hour-24 AI-1 audit passed — ${app.app_name} is now LIVE.`
                    )
                  }
                  className="px-4 py-2 rounded-lg bg-teal-700 text-white text-xs font-medium hover:bg-teal-800 cursor-pointer whitespace-nowrap shrink-0"
                >
                  Simulate Hour-24 Release
                </button>
              </div>
            ))}
          </div>
        )}
      </section>

      {/* Live App Update Manager & SDK Controls */}
      <section className="space-y-3">
        <h2 className="text-base font-semibold text-slate-900">
          04. Live Apps · Updates, AI-8 Express (₹6,000) &amp; Auto-Update SDK
        </h2>
        <div className="space-y-4">
          {liveApps.map((app) => {
            const ledger = data.escrow_ledger.find((l) => l.app_id === app.app_id);
            const freeLeft = ledger?.free_updates_remaining ?? 0;

            return (
              <div
                key={app.app_id}
                className="p-5 rounded-xl border border-slate-200 bg-white space-y-4"
              >
                <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                  <div className="flex items-center gap-3.5 min-w-0">
                    <AppIcon app={app} size="md" />
                    <div className="min-w-0">
                      <h3 className="text-base font-semibold text-slate-900 truncate">
                        {app.app_name}
                      </h3>
                      <p className="text-xs text-slate-500 font-mono tabular-nums">
                        v{app.current_version} · {freeLeft} free updates left · Ad revenue credited: {formatInr(ledger?.ad_revenue_credited ?? 0)}
                      </p>
                    </div>
                  </div>
                  <div className="flex flex-wrap items-center gap-3 text-xs">
                    <label className="px-2.5 py-1 rounded-md border border-teal-700 bg-white text-teal-800 text-xs font-medium hover:bg-teal-50 flex items-center gap-1 cursor-pointer whitespace-nowrap">
                      <Upload className="w-3 h-3" />
                      <span>
                        {app.binary_uploaded && app.package_extension
                          ? app.package_extension.toUpperCase()
                          : 'Attach .APK/.AAB'}
                      </span>
                      <input
                        type="file"
                        accept=".apk,.aab"
                        className="hidden"
                        disabled={busy}
                        onChange={(e) => {
                          const f = e.target.files?.[0];
                          if (f) void uploadBinary(app.app_id, f);
                          e.target.value = '';
                        }}
                      />
                    </label>
                    <label className="flex items-center gap-1.5 text-slate-700">
                      <span>SDK:</span>
                      <select
                        value={app.update_mode}
                        onChange={(e) =>
                          void handleSetting(app.app_id, {
                            update_mode: e.target.value as UpdateMode,
                          })
                        }
                        className="px-2 py-1 border border-slate-200 rounded-md bg-white text-xs font-mono"
                      >
                        <option value="FLEXIBLE">FLEXIBLE</option>
                        <option value="FORCE">FORCE</option>
                        <option value="ROLLBACK">ROLLBACK</option>
                      </select>
                    </label>
                    <label className="flex items-center gap-1.5 text-slate-700">
                      <span>AI-9 Ads:</span>
                      <select
                        value={app.ai9_ad_format}
                        onChange={(e) =>
                          void handleSetting(app.app_id, { ai9_ad_format: e.target.value })
                        }
                        className="px-2 py-1 border border-slate-200 rounded-md bg-white text-xs"
                      >
                        <option value="NONE">Off</option>
                        <option value="BANNER">Banner</option>
                        <option value="NATIVE">Native</option>
                        <option value="REWARDED_VIDEO">Rewarded Video</option>
                      </select>
                    </label>
                    <label className="flex items-center gap-1.5 text-slate-700 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={app.play_store_sync_enabled}
                        onChange={(e) =>
                          void handleSetting(app.app_id, {
                            play_store_sync_enabled: e.target.checked,
                          })
                        }
                        className="accent-teal-700"
                      />
                      <span>Play Sync</span>
                    </label>
                  </div>
                </div>

                <div className="pt-3 border-t border-slate-100 flex flex-col sm:flex-row sm:items-center gap-2">
                  <input
                    type="url"
                    value={directUrlDrafts[app.app_id] ?? app.direct_apk_url ?? ''}
                    onChange={(e) =>
                      setDirectUrlDrafts((prev) => ({ ...prev, [app.app_id]: e.target.value }))
                    }
                    placeholder="External direct .apk link (GitHub Releases / Cloudflare R2)…"
                    className="flex-1 px-3 py-1.5 text-xs font-mono border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-teal-600"
                  />
                  <button
                    type="button"
                    disabled={busy}
                    onClick={() =>
                      void saveDirectApkUrl(
                        app.app_id,
                        directUrlDrafts[app.app_id] ?? app.direct_apk_url ?? ''
                      )
                    }
                    className="px-3 py-1.5 rounded-lg border border-slate-300 bg-white text-slate-700 text-xs font-medium hover:bg-slate-50 cursor-pointer whitespace-nowrap"
                  >
                    Save Direct Link
                  </button>
                  {localBlobUrls[app.app_id] && (
                    <a
                      href={localBlobUrls[app.app_id].url}
                      download={localBlobUrls[app.app_id].name}
                      className="px-3 py-1.5 rounded-lg bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs font-medium hover:bg-emerald-100 whitespace-nowrap"
                    >
                      Test Uploaded Blob
                    </a>
                  )}
                </div>

                <div className="pt-4 border-t border-slate-100 grid grid-cols-1 md:grid-cols-12 gap-2.5 items-center">
                  <input
                    type="text"
                    value={updateVersions[app.app_id] || ''}
                    onChange={(e) =>
                      setUpdateVersions((prev) => ({ ...prev, [app.app_id]: e.target.value }))
                    }
                    placeholder="New version (e.g., 2.5.0)"
                    className="md:col-span-3 px-3 py-2 text-xs font-mono border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-teal-600"
                  />
                  <input
                    type="text"
                    value={updateNotes[app.app_id] || ''}
                    onChange={(e) =>
                      setUpdateNotes((prev) => ({ ...prev, [app.app_id]: e.target.value }))
                    }
                    placeholder="Release notes…"
                    className="md:col-span-4 px-3 py-2 text-xs border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-teal-600"
                  />
                  <button
                    type="button"
                    disabled={busy || !(updateVersions[app.app_id] || '').trim()}
                    onClick={() =>
                      void handleAction(
                        `/api/apps/${app.app_id}/update`,
                        {
                          version_code: updateVersions[app.app_id],
                          release_notes: updateNotes[app.app_id] || 'Scheduled maintenance update.',
                          release_type: 'NORMAL',
                        },
                        `Normal update queued in 24-Hr AI-1 Freeze (${freeLeft > 0 ? 'Free Quota' : '₹1,000 fee'}).`
                      )
                    }
                    className="md:col-span-2 px-3 py-2 rounded-lg border border-slate-300 text-xs font-medium text-slate-800 hover:bg-slate-50 disabled:opacity-50 cursor-pointer whitespace-nowrap"
                  >
                    {freeLeft > 0 ? 'Ship Free (24h)' : 'Ship ₹1,000 (24h)'}
                  </button>
                  <button
                    type="button"
                    disabled={busy || !(updateVersions[app.app_id] || '').trim()}
                    onClick={() =>
                      void handleAction(
                        `/api/apps/${app.app_id}/update`,
                        {
                          version_code: updateVersions[app.app_id],
                          release_notes: updateNotes[app.app_id] || 'Urgent security/hotfix patch.',
                          release_type: 'URGENT_6000',
                        },
                        `AI-8 Urgent Express (₹6,000) shipped live with 48-hr AI-2 High-Alert.`
                      )
                    }
                    className="md:col-span-3 px-3 py-2 rounded-lg bg-slate-900 text-white text-xs font-medium hover:bg-slate-800 disabled:opacity-50 flex items-center justify-center gap-1.5 cursor-pointer whitespace-nowrap"
                  >
                    <Rocket className="w-3.5 h-3.5" />
                    <span>AI-8 Express ₹6,000</span>
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </section>
    </div>
  );
}
