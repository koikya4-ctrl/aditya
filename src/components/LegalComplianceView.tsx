import { useState } from 'react';
import { apiRequest, formatDate } from '../lib/api';
import type { BootstrapPayload } from '../types/store';

interface LegalComplianceViewProps {
  data: BootstrapPayload;
  onUpdateData: (next: BootstrapPayload) => void;
}

export function LegalComplianceView({ data, onUpdateData }: LegalComplianceViewProps) {
  const [dmcaAppId, setDmcaAppId] = useState('');
  const [dmcaName, setDmcaName] = useState('');
  const [dmcaEmail, setDmcaEmail] = useState('');
  const [dmcaUrl, setDmcaUrl] = useState('');
  const [dmcaEvidence, setDmcaEvidence] = useState('');

  const [grvName, setGrvName] = useState('');
  const [grvEmail, setGrvEmail] = useState('');
  const [grvCategory, setGrvCategory] = useState<'PRIVACY_WIPE' | 'COPYRIGHT_IP' | 'PAYMENT_ESCROW' | 'FRAUD_REPORT'>('PRIVACY_WIPE');
  const [grvDesc, setGrvDesc] = useState('');

  const [confirmWipe, setConfirmWipe] = useState(false);
  const [feedback, setFeedback] = useState<{ type: 'ok' | 'err'; text: string } | null>(null);
  const [busy, setBusy] = useState(false);

  const submitDmca = async (e: React.FormEvent) => {
    e.preventDefault();
    setBusy(true);
    setFeedback(null);
    try {
      const res = await apiRequest<{ bootstrap: BootstrapPayload }>('/api/legal/dmca', {
        method: 'POST',
        body: JSON.stringify({
          app_id: dmcaAppId,
          claimant_name: dmcaName,
          claimant_email: dmcaEmail,
          original_work_url: dmcaUrl,
          evidence_summary: dmcaEvidence,
        }),
      });
      onUpdateData(res.bootstrap);
      setDmcaName('');
      setDmcaEmail('');
      setDmcaUrl('');
      setDmcaEvidence('');
      setFeedback({ type: 'ok', text: 'DMCA / IP Takedown notice received and queued for AI-1 review.' });
    } catch (err) {
      setFeedback({ type: 'err', text: err instanceof Error ? err.message : 'DMCA submission failed.' });
    } finally {
      setBusy(false);
    }
  };

  const submitGrievance = async (e: React.FormEvent) => {
    e.preventDefault();
    setBusy(true);
    setFeedback(null);
    try {
      const res = await apiRequest<{ bootstrap: BootstrapPayload }>('/api/legal/grievance', {
        method: 'POST',
        body: JSON.stringify({
          full_name: grvName,
          email: grvEmail,
          category: grvCategory,
          description: grvDesc,
        }),
      });
      onUpdateData(res.bootstrap);
      setGrvName('');
      setGrvEmail('');
      setGrvDesc('');
      setFeedback({ type: 'ok', text: 'Grievance ticket acknowledged. Grievance Officer SLA: within 24 hours.' });
    } catch (err) {
      setFeedback({ type: 'err', text: err instanceof Error ? err.message : 'Grievance submission failed.' });
    } finally {
      setBusy(false);
    }
  };

  const executeWipe = async () => {
    setBusy(true);
    setFeedback(null);
    try {
      const res = await apiRequest<{ bootstrap: BootstrapPayload }>('/api/legal/wipe', {
        method: 'POST',
      });
      onUpdateData(res.bootstrap);
      setConfirmWipe(false);
      setFeedback({ type: 'ok', text: 'All volatile RAM entries wiped and sandbox databases reset to clean baseline.' });
    } catch (err) {
      setFeedback({ type: 'err', text: err instanceof Error ? err.message : 'Wipe failed.' });
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl font-semibold text-slate-900 tracking-tight">
          Privacy Policy, DMCA Takedown &amp; Legal Terms
        </h1>
        <p className="text-sm text-slate-600 mt-1">
          Official Zero-Data Retention policy (AI-4), statutory vault retention disclosures (AI-5 / AI-7), IT Act Section 79 Intermediary Safe-Harbor, and Grievance Officer portal.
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

      {/* Official Policy Sections */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
        <article className="p-6 rounded-xl border border-slate-200 bg-white space-y-3">
          <h2 className="text-base font-semibold text-slate-900">
            1. Zero-Data Retention (AI-4)
          </h2>
          <ul className="text-sm text-slate-600 space-y-2 leading-relaxed">
            <li>
              <strong className="text-slate-900">60-Second Purge:</strong> End-user AI-3 voice calls, chat prompts, search history, OTP codes, and ad logs exist solely in volatile server RAM and are purged within 60 seconds.
            </li>
            <li>
              <strong className="text-slate-900">No Selling or Training:</strong> Prompts and voice audio are never sold to advertisers or used to train external AI models (enforced with Zero Data Retention calls).
            </li>
            <li>
              <strong className="text-slate-900">Contextual-Only Ads:</strong> AI-9 serves ads strictly by app category without behavioral profiling.
            </li>
          </ul>
        </article>

        <article className="p-6 rounded-xl border border-slate-200 bg-white space-y-3">
          <h2 className="text-base font-semibold text-slate-900">
            2. KYC &amp; Vault Exceptions (AI-5 / AI-7)
          </h2>
          <ul className="text-sm text-slate-600 space-y-2 leading-relaxed">
            <li>
              <strong className="text-slate-900">Statutory Tax Retention:</strong> To comply with Indian Banking, Income Tax, and GST rules, only encrypted KYC tokens, masked Aadhaar, PAN hashes, and ₹3,000 / ₹1,500 / ₹500 ledgers persist inside the isolated Vault DB.
            </li>
            <li>
              <strong className="text-slate-900">Raw XML Destruction:</strong> Raw DigiLocker XML/PDF payloads are deleted within 60 seconds immediately after name cross-match.
            </li>
            <li>
              <strong className="text-slate-900">Fraud Evidence Exception:</strong> Confirmed malware or cyber fraud hashes are preserved solely for penalty enforcement and reporting to I4C.
            </li>
          </ul>
        </article>

        <article className="p-6 rounded-xl border border-slate-200 bg-white space-y-3">
          <h2 className="text-base font-semibold text-slate-900">
            3. IT Act Sec 79 &amp; User Rights
          </h2>
          <ul className="text-sm text-slate-600 space-y-2 leading-relaxed">
            <li>
              <strong className="text-slate-900">Intermediary Safe-Harbor:</strong> Proactive AI-1 copyright/clone screening paired with a rapid DMCA / IP Infringement Takedown Portal.
            </li>
            <li>
              <strong className="text-slate-900">24-Hour Grievance SLA:</strong> Designated Grievance Officer in India acknowledges all privacy, payment, or copyright notices within 24 hours.
            </li>
            <li>
              <strong className="text-slate-900">Immediate Wipe Right:</strong> Users can inspect the live 60s timer and trigger an immediate RAM/session wipe below.
            </li>
          </ul>
        </article>
      </div>

      {/* DMCA & Grievance Forms */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <section className="p-6 rounded-xl border border-slate-200 bg-white space-y-4">
          <h2 className="text-base font-semibold text-slate-900">
            DMCA / IP Infringement Takedown Portal
          </h2>
          <form onSubmit={submitDmca} className="space-y-3">
            <select
              value={dmcaAppId}
              onChange={(e) => setDmcaAppId(e.target.value)}
              className="w-full px-3 py-2 text-xs border border-slate-200 rounded-lg bg-white"
            >
              <option value="">Select target app (optional)</option>
              {data.apps.map((a) => (
                <option key={a.app_id} value={a.app_id}>
                  {a.app_name} ({a.package_name})
                </option>
              ))}
            </select>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              <input
                required
                type="text"
                value={dmcaName}
                onChange={(e) => setDmcaName(e.target.value)}
                placeholder="Claimant full name / org"
                className="px-3 py-2 text-xs border border-slate-200 rounded-lg"
              />
              <input
                required
                type="email"
                value={dmcaEmail}
                onChange={(e) => setDmcaEmail(e.target.value)}
                placeholder="Authorized email"
                className="px-3 py-2 text-xs border border-slate-200 rounded-lg"
              />
            </div>
            <input
              type="url"
              value={dmcaUrl}
              onChange={(e) => setDmcaUrl(e.target.value)}
              placeholder="Original work URL (https://...)"
              className="w-full px-3 py-2 text-xs border border-slate-200 rounded-lg"
            />
            <textarea
              required
              rows={3}
              value={dmcaEvidence}
              onChange={(e) => setDmcaEvidence(e.target.value)}
              placeholder="Describe copyright ownership and infringing elements…"
              className="w-full px-3 py-2 text-xs border border-slate-200 rounded-lg"
            />
            <button
              type="submit"
              disabled={busy}
              className="px-4 py-2 rounded-lg bg-slate-900 text-white text-xs font-medium hover:bg-slate-800 disabled:opacity-50 cursor-pointer"
            >
              Submit DMCA Takedown Notice
            </button>
          </form>

          {data.dmca_reports.length > 0 && (
            <div className="pt-3 border-t border-slate-100 space-y-2">
              {data.dmca_reports.slice(0, 3).map((rep) => (
                <div key={rep.report_id} className="text-xs text-slate-600 flex justify-between">
                  <span className="font-mono">{rep.report_id} · {rep.claimant_name}</span>
                  <span>{rep.status}</span>
                </div>
              ))}
            </div>
          )}
        </section>

        <section className="p-6 rounded-xl border border-slate-200 bg-white space-y-4">
          <h2 className="text-base font-semibold text-slate-900">
            Grievance Officer Redressal (24-Hr SLA)
          </h2>
          <form onSubmit={submitGrievance} className="space-y-3">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              <input
                required
                type="text"
                value={grvName}
                onChange={(e) => setGrvName(e.target.value)}
                placeholder="Your full name"
                className="px-3 py-2 text-xs border border-slate-200 rounded-lg"
              />
              <input
                required
                type="email"
                value={grvEmail}
                onChange={(e) => setGrvEmail(e.target.value)}
                placeholder="Contact email"
                className="px-3 py-2 text-xs border border-slate-200 rounded-lg"
              />
            </div>
            <select
              value={grvCategory}
              onChange={(e) =>
                setGrvCategory(
                  e.target.value as 'PRIVACY_WIPE' | 'COPYRIGHT_IP' | 'PAYMENT_ESCROW' | 'FRAUD_REPORT'
                )
              }
              className="w-full px-3 py-2 text-xs border border-slate-200 rounded-lg bg-white"
            >
              <option value="PRIVACY_WIPE">Privacy / Immediate Data Wipe</option>
              <option value="COPYRIGHT_IP">Copyright / IP Dispute</option>
              <option value="PAYMENT_ESCROW">₹5,000 Vault / Escrow Inquiry</option>
              <option value="FRAUD_REPORT">Malware / Fraud Report</option>
            </select>
            <textarea
              required
              rows={3}
              value={grvDesc}
              onChange={(e) => setGrvDesc(e.target.value)}
              placeholder="Explain your concern for our Grievance Officer in India…"
              className="w-full px-3 py-2 text-xs border border-slate-200 rounded-lg"
            />
            <button
              type="submit"
              disabled={busy}
              className="px-4 py-2 rounded-lg bg-teal-700 text-white text-xs font-medium hover:bg-teal-800 disabled:opacity-50 cursor-pointer"
            >
              File Grievance Ticket
            </button>
          </form>

          {data.grievance_tickets.length > 0 && (
            <div className="pt-3 border-t border-slate-100 space-y-2">
              {data.grievance_tickets.slice(0, 3).map((t) => (
                <div key={t.ticket_id} className="text-xs text-slate-600 flex justify-between">
                  <span className="font-mono">{t.ticket_id} · {t.category}</span>
                  <span>SLA {formatDate(t.sla_due_at)}</span>
                </div>
              ))}
            </div>
          )}
        </section>
      </div>

      {/* Immediate Account / State Wipe */}
      <section className="p-6 rounded-xl border border-slate-200 bg-white flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-base font-semibold text-slate-900">
            Immediate Data &amp; Sandbox State Wipe
          </h2>
          <p className="text-xs text-slate-500 mt-0.5">
            Purges all volatile RAM entries immediately and resets local sandbox marketplace and vault databases to a clean baseline.
          </p>
        </div>
        {confirmWipe ? (
          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => setConfirmWipe(false)}
              className="px-3.5 py-2 rounded-lg border border-slate-300 text-xs font-medium text-slate-700 hover:bg-slate-50 cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="button"
              disabled={busy}
              onClick={() => void executeWipe()}
              className="px-3.5 py-2 rounded-lg bg-red-700 text-white text-xs font-medium hover:bg-red-800 cursor-pointer"
            >
              Confirm Wipe
            </button>
          </div>
        ) : (
          <button
            type="button"
            onClick={() => setConfirmWipe(true)}
            className="px-4 py-2 rounded-lg border border-red-300 text-red-700 text-xs font-medium hover:bg-red-50 cursor-pointer whitespace-nowrap shrink-0"
          >
            Request Immediate Wipe
          </button>
        )}
      </section>
    </div>
  );
}
