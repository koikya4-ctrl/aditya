import { CheckCircle2, Copy, Download, Lock, Mail, MessageCircle, Send, Share2, ShieldCheck } from 'lucide-react';
import { useEffect, useMemo, useState } from 'react';
import { apiRequest, formatDate, formatInr } from '../lib/api';
import {
  COMPLIANCE_QUESTIONS,
  type BootstrapPayload,
  type DeveloperRecord,
  type EscrowLedgerRecord,
} from '../types/store';

interface VaultComplianceViewProps {
  data: BootstrapPayload;
  onUpdateData: (next: BootstrapPayload) => void;
  onRefreshEphemeral: () => Promise<void>;
}

function downloadImpactCertificate(entry: EscrowLedgerRecord, developerName: string) {
  const lines = [
    '============================================================',
    '       10-AI 0% COMMISSION APP MARKETPLACE (INDIA)',
    '            SOCIAL IMPACT CERTIFICATE (80G NGO)',
    '============================================================',
    '',
    `Certificate ID   : ${entry.ngo_certificate_id}`,
    `Ledger Reference : ${entry.ledger_id}`,
    `Issued Date      : ${formatDate(entry.created_at)}`,
    `Developer        : ${developerName}`,
    `Application      : ${entry.app_name}`,
    '',
    'CONTRIBUTION SUMMARY',
    '------------------------------------------------------------',
    `Total Entry Fee  : INR ${entry.total_paid.toLocaleString('en-IN')} (+ INR ${entry.gst_paid} GST)`,
    `Platform & 10-AI : INR ${entry.platform_share.toLocaleString('en-IN')} (0% subscription commission)`,
    `365-Day Escrow   : INR ${entry.bond_amount.toLocaleString('en-IN')} (${entry.bond_status})`,
    `NGO Charity Fund : INR ${entry.charity_share.toLocaleString('en-IN')} (Poor Children Education & Welfare)`,
    '------------------------------------------------------------',
    '',
    'Verified under the 10-AI Isolated Payment Vault (AI-5).',
    'Signed by Founder & Owner: Adiitya Mishra',
    'Thank you for funding primary education and digital access.',
    '============================================================',
  ];
  const blob = new Blob([lines.join('\n')], { type: 'text/plain;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `Social_Impact_Certificate_${entry.ngo_certificate_id}.txt`;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}

export function VaultComplianceView({
  data,
  onUpdateData,
  onRefreshEphemeral,
}: VaultComplianceViewProps) {
  // AI-6 Free OTP Ladder state
  const [otpContact, setOtpContact] = useState('');
  const [otpEmail, setOtpEmail] = useState('');
  const [otpSessionId, setOtpSessionId] = useState<string | null>(null);
  const [otpChannel, setOtpChannel] = useState<'WHATSAPP' | 'EMAIL' | 'VOICE'>('WHATSAPP');
  const [otpCode, setOtpCode] = useState('');
  const [otpPreview, setOtpPreview] = useState<string | null>(null);
  const [otpDeliveryMode, setOtpDeliveryMode] = useState<'REAL_WHATSAPP_CLOUD_API' | 'SANDBOX_PREVIEW' | null>(null);
  const [otpSecondsLeft, setOtpSecondsLeft] = useState(0);
  const [otpCopied, setOtpCopied] = useState(false);
  const [otpLadder, setOtpLadder] = useState<Array<{ step: number; channel: string; status: string }>>([]);
  const [otpNotice, setOtpNotice] = useState<{ type: 'ok' | 'err'; text: string } | null>(null);
  const [otpVerified, setOtpVerified] = useState(false);

  // AI-7 DigiLocker + Bank Penny-Drop state
  const [legalName, setLegalName] = useState('');
  const [pan, setPan] = useState('');
  const [aadhaar, setAadhaar] = useState('');
  const [bankAccount, setBankAccount] = useState('');
  const [ifsc, setIfsc] = useState('');
  const [msmeId, setMsmeId] = useState('UDYAM-MH-26-0094812');
  const [kycToken, setKycToken] = useState<string | null>(null);
  const [kycSummary, setKycSummary] = useState<string | null>(null);

  // 10-Item Compliance Form state
  const [answers, setAnswers] = useState<Record<string, 'YES' | 'NO'>>({});
  const [privacyAccepted, setPrivacyAccepted] = useState(false);
  const [registeredDev, setRegisteredDev] = useState<DeveloperRecord | null>(null);

  // AI-5 ₹5,000 Checkout state
  const [entryAppName, setEntryAppName] = useState('');
  const [entryPackage, setEntryPackage] = useState('');
  const [entryCategory, setEntryCategory] = useState('Business');
  const [entryIsPaid, setEntryIsPaid] = useState(false);
  const [entryPrice, setEntryPrice] = useState(100);
  const [latestLedger, setLatestLedger] = useState<EscrowLedgerRecord | null>(null);

  const [feedback, setFeedback] = useState<{ type: 'ok' | 'err'; text: string } | null>(null);
  const [busy, setBusy] = useState(false);

  const complianceValid = useMemo(() => {
    if (!otpVerified || !kycToken || !privacyAccepted) return false;
    for (const q of COMPLIANCE_QUESTIONS) {
      const val = answers[q.id];
      if (q.required && val !== q.required) return false;
      if (q.isPreference && val !== 'YES' && val !== 'NO') return false;
    }
    return true;
  }, [otpVerified, kycToken, privacyAccepted, answers]);

  useEffect(() => {
    if (otpSecondsLeft <= 0) return;
    const timer = setInterval(() => {
      setOtpSecondsLeft((prev) => {
        if (prev <= 1) {
          setOtpPreview(null);
          setOtpDeliveryMode(null);
          setOtpNotice({ type: 'err', text: 'OTP expired after 60 seconds and was auto-shredded by AI-4. Request a new code.' });
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => clearInterval(timer);
  }, [otpSecondsLeft]);

  const otpShareMessage = otpPreview
    ? `Your 10-AI App Store verification OTP is ${otpPreview}. Valid for ${otpSecondsLeft} seconds (auto-shredded in RAM by AI-4).`
    : '';

  const otpDigitsOnly = otpContact.replace(/\D/g, '');
  const isEmailContact = otpContact.includes('@');

  const whatsappHref = otpPreview
    ? otpDigitsOnly.length >= 8 && !isEmailContact
      ? `https://wa.me/${otpDigitsOnly}?text=${encodeURIComponent(otpShareMessage)}`
      : `https://wa.me/?text=${encodeURIComponent(otpShareMessage)}`
    : '#';

  const telegramHref = otpPreview
    ? `https://t.me/share/url?url=${encodeURIComponent('https://9ai-appstore.local')}&text=${encodeURIComponent(otpShareMessage)}`
    : '#';

  const emailHref = otpPreview
    ? `mailto:${isEmailContact ? encodeURIComponent(otpContact.trim()) : ''}?subject=${encodeURIComponent('10-AI App Store Verification OTP')}&body=${encodeURIComponent(otpShareMessage)}`
    : '#';

  const smsHref = otpPreview
    ? `sms:${!isEmailContact && otpDigitsOnly.length >= 8 ? otpDigitsOnly : ''}?body=${encodeURIComponent(otpShareMessage)}`
    : '#';

  const copyOtp = async () => {
    if (!otpPreview) return;
    try {
      await navigator.clipboard.writeText(otpPreview);
      setOtpCopied(true);
      setOtpNotice({ type: 'ok', text: `OTP ${otpPreview} copied to clipboard.` });
      setTimeout(() => setOtpCopied(false), 2000);
    } catch {
      setOtpNotice({ type: 'err', text: 'Clipboard unavailable. Use Auto-fill or copy manually.' });
    }
  };

  const nativeShareOtp = async () => {
    if (!otpPreview || typeof navigator.share !== 'function') return;
    try {
      await navigator.share({
        title: '10-AI App Store OTP',
        text: otpShareMessage,
      });
    } catch {
      // User dismissed share sheet
    }
  };

  const sendOtp = async () => {
    const trimmed = otpContact.trim();
    if (trimmed.length < 5) {
      setOtpNotice({ type: 'err', text: 'Enter a valid mobile number (e.g., +91 98201 44102) or email address first.' });
      return;
    }
    setBusy(true);
    setFeedback(null);
    setOtpNotice(null);
    try {
      const res = await apiRequest<{
        session_id?: string;
        sandbox_otp_preview: string | null;
        delivery_mode?: 'REAL_WHATSAPP_CLOUD_API' | 'SANDBOX_PREVIEW';
        ladder: Array<{ step: number; channel: string; status: string }>;
        message: string;
      }>('/api/ai6/send-otp', {
        method: 'POST',
        body: JSON.stringify({
          contact: trimmed,
          phone: trimmed,
          email: otpEmail.trim(),
          channel: otpChannel,
        }),
      });
      setOtpSessionId(res.session_id || null);
      setOtpPreview(res.sandbox_otp_preview);
      setOtpDeliveryMode(res.delivery_mode || (res.sandbox_otp_preview ? 'SANDBOX_PREVIEW' : 'REAL_WHATSAPP_CLOUD_API'));
      setOtpSecondsLeft(60);
      setOtpCopied(false);
      setOtpLadder(res.ladder || []);
      setOtpVerified(false);
      await onRefreshEphemeral();
      setOtpNotice({ type: 'ok', text: res.message });
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'OTP dispatch failed.';
      setOtpNotice({ type: 'err', text: msg });
      setFeedback({ type: 'err', text: msg });
    } finally {
      setBusy(false);
    }
  };

  const verifyOtp = async () => {
    setBusy(true);
    setFeedback(null);
    setOtpNotice(null);
    try {
      const res = await apiRequest<{ verified: boolean; message: string }>('/api/ai6/verify-otp', {
        method: 'POST',
        body: JSON.stringify({
          session_id: otpSessionId || undefined,
          contact: otpContact.trim(),
          otp: otpCode,
        }),
      });
      setOtpVerified(res.verified);
      setOtpPreview(null);
      setOtpSecondsLeft(0);
      await onRefreshEphemeral();
      setOtpNotice({ type: 'ok', text: res.message });
      setFeedback({ type: 'ok', text: res.message });
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'OTP verification failed.';
      setOtpNotice({ type: 'err', text: msg });
      setFeedback({ type: 'err', text: msg });
    } finally {
      setBusy(false);
    }
  };

  const verifyDigiLocker = async () => {
    setBusy(true);
    setFeedback(null);
    try {
      const res = await apiRequest<{
        kyc_token: string;
        aadhaar_masked: string;
        bank_acc_last4: string;
        name_match_score: number;
        message: string;
      }>('/api/kyc/digilocker', {
        method: 'POST',
        body: JSON.stringify({
          legal_name: legalName,
          pan,
          aadhaar,
          bank_account: bankAccount,
          ifsc,
          msme_id: msmeId,
        }),
      });
      setKycToken(res.kyc_token);
      setKycSummary(
        `Aadhaar ${res.aadhaar_masked} · Bank ••••${res.bank_acc_last4} · Name Match ${res.name_match_score}%`
      );
      await onRefreshEphemeral();
      setFeedback({ type: 'ok', text: res.message });
    } catch (err) {
      setFeedback({ type: 'err', text: err instanceof Error ? err.message : 'DigiLocker KYC failed.' });
    } finally {
      setBusy(false);
    }
  };

  const submitComplianceForm = async () => {
    setBusy(true);
    setFeedback(null);
    try {
      const res = await apiRequest<{
        developer: DeveloperRecord;
        bootstrap: BootstrapPayload;
      }>('/api/compliance/register', {
        method: 'POST',
        body: JSON.stringify({
          kyc_token: kycToken,
          otp_contact: otpContact,
          phone: otpContact,
          email: otpContact.includes('@') ? otpContact : '',
          privacy_policy_accepted: privacyAccepted,
          answers,
        }),
      });
      setRegisteredDev(res.developer);
      onUpdateData(res.bootstrap);
      setFeedback({
        type: 'ok',
        text: 'Compliance saved in isolated AES-256 Vault DB. Proceed to ₹5,000 3-way split payment below.',
      });
    } catch (err) {
      setFeedback({ type: 'err', text: err instanceof Error ? err.message : 'Compliance submission failed.' });
    } finally {
      setBusy(false);
    }
  };

  const executePaymentSplit = async (e: React.FormEvent) => {
    e.preventDefault();
    const targetDevId = registeredDev?.dev_id || data.developers[0]?.dev_id;
    if (!targetDevId) return;
    setBusy(true);
    setFeedback(null);
    try {
      const pref =
        (registeredDev?.bond_preference ??
          (answers.q8_bond_preference === 'NO'
            ? 'WAIVE_REFUND_5_UPDATES'
            : 'REFUND_1500_3_UPDATES'));
      const res = await apiRequest<{
        ledger: EscrowLedgerRecord;
        bootstrap: BootstrapPayload;
      }>('/api/vault/pay-entry', {
        method: 'POST',
        body: JSON.stringify({
          dev_id: targetDevId,
          app_name: entryAppName,
          package_name: entryPackage,
          category: entryCategory,
          is_paid: entryIsPaid,
          price_inr: entryIsPaid ? entryPrice : 0,
          bond_preference: pref,
        }),
      });
      setLatestLedger(res.ledger);
      onUpdateData(res.bootstrap);
      setEntryAppName('');
      setEntryPackage('');
      setFeedback({
        type: 'ok',
        text: '₹5,000 (+₹900 GST) split executed: ₹3,000 Platform · ₹1,500 Escrow · ₹500 Poor Children Fund. Social Impact Certificate ready.',
      });
    } catch (err) {
      setFeedback({ type: 'err', text: err instanceof Error ? err.message : 'Vault payment failed.' });
    } finally {
      setBusy(false);
    }
  };

  const settleEscrow = async (ledgerId: string, action: 'REFUND_1500' | 'CONVERT_5') => {
    setBusy(true);
    setFeedback(null);
    try {
      const res = await apiRequest<{ bootstrap: BootstrapPayload }>('/api/vault/day365-settle', {
        method: 'POST',
        body: JSON.stringify({ ledger_id: ledgerId, action }),
      });
      onUpdateData(res.bootstrap);
      setFeedback({
        type: 'ok',
        text:
          action === 'REFUND_1500'
            ? '₹1,500 IMPS/UPI refund marked for payout (24–48 hr settlement window).'
            : 'Escrow converted to 5 free updates (+2 bonus added).',
      });
    } catch (err) {
      setFeedback({ type: 'err', text: err instanceof Error ? err.message : 'Escrow settlement failed.' });
    } finally {
      setBusy(false);
    }
  };

  const devNameById = (id: string) =>
    data.developers.find((d) => d.dev_id === id)?.legal_name || id;

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl font-semibold text-slate-900 tracking-tight">
          KYC, Compliance &amp; Isolated Payment Vault (AI-5 / AI-6 / AI-7)
        </h1>
        <p className="text-sm text-slate-600 mt-1">
          Complete ₹0 OTP verification, DigiLocker + Bank Penny-Drop KYC, and all 10 mandatory compliance declarations to unlock the ₹5,000 3-way split escrow vault.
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

      {/* Steps 1 & 2 side by side */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* AI-6 Free OTP Ladder */}
        <section className="p-6 rounded-xl border border-slate-200 bg-white space-y-4">
          <div className="flex items-center justify-between gap-2">
            <h2 className="text-base font-semibold text-slate-900">
              01. AI-6 Free OTP Ladder (₹0)
            </h2>
            {otpVerified && (
              <span className="flex items-center gap-1 text-xs font-medium text-emerald-700">
                <CheckCircle2 className="w-3.5 h-3.5" />
                Verified
              </span>
            )}
          </div>
          <p className="text-xs text-slate-500">
            Step 1 WhatsApp/Telegram Bot → Step 2 (10s fallback) Free Email SMTP → Step 3 AI-3 Voice OTP. Stored strictly in volatile RAM for 60s.
          </p>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
            <input
              type="text"
              value={otpContact}
              onChange={(e) => setOtpContact(e.target.value)}
              placeholder="+91 98201 44102 (WhatsApp / TG)"
              className="sm:col-span-2 px-3 py-2 text-sm border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-teal-600"
            />
            <select
              value={otpChannel}
              onChange={(e) => setOtpChannel(e.target.value as 'WHATSAPP' | 'EMAIL' | 'VOICE')}
              className="px-3 py-2 text-xs border border-slate-200 rounded-lg bg-white"
            >
              <option value="WHATSAPP">WhatsApp / TG</option>
              <option value="EMAIL">Email SMTP</option>
              <option value="VOICE">Voice OTP</option>
            </select>
          </div>
          <input
            type="email"
            value={otpEmail}
            onChange={(e) => setOtpEmail(e.target.value)}
            placeholder="Backup email for Gmail SMTP OTP (optional)"
            className="w-full px-3 py-2 text-xs border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-teal-600"
          />
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              disabled={busy}
              onClick={() => void sendOtp()}
              className="px-4 py-2 rounded-lg bg-teal-700 text-white text-xs font-medium hover:bg-teal-800 cursor-pointer disabled:opacity-50"
            >
              Generate &amp; Send OTP (60s RAM TTL)
            </button>
            {otpPreview && (
              <button
                type="button"
                onClick={() => setOtpCode(otpPreview)}
                className="px-3 py-2 rounded-lg border border-slate-300 bg-white text-slate-700 text-xs font-medium hover:bg-slate-50 cursor-pointer"
              >
                Auto-fill Code
              </button>
            )}
          </div>

          {otpNotice && (
            <div
              className={`px-3 py-2.5 rounded-lg text-xs border ${
                otpNotice.type === 'ok'
                  ? 'bg-emerald-50 border-emerald-200 text-emerald-800'
                  : 'bg-red-50 border-red-200 text-red-800'
              }`}
            >
              {otpNotice.text}
            </div>
          )}

          {otpDeliveryMode === 'REAL_WHATSAPP_CLOUD_API' && !otpPreview && otpSecondsLeft > 0 && (
            <div className="p-4 rounded-lg bg-emerald-50 border border-emerald-200 flex items-center justify-between gap-3">
              <div className="text-xs text-emerald-900">
                <strong>OTP Delivered Externally.</strong> Hidden on this website for security — check your WhatsApp, Telegram, or Email and enter the 6-digit code below.
              </div>
              <span className="text-xs font-mono tabular-nums font-semibold text-emerald-800 whitespace-nowrap">
                {otpSecondsLeft}s left
              </span>
            </div>
          )}

          {otpPreview && (
            <div className="p-4 rounded-lg bg-slate-50 border border-slate-200 space-y-3">
              <div className="flex items-center justify-between gap-2">
                <div className="text-xs text-slate-600">
                  Generated 6-digit OTP:{' '}
                  <strong className="text-base font-mono tabular-nums text-slate-900 tracking-widest ml-1">
                    {otpPreview}
                  </strong>
                </div>
                <span className="text-xs font-mono tabular-nums font-medium text-amber-700">
                  {otpSecondsLeft}s left
                </span>
              </div>

              <div className="space-y-1.5">
                <p className="text-[11px] font-medium text-slate-500">
                  Share OTP directly (₹0 free channels):
                </p>
                <div className="flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    onClick={() => void copyOtp()}
                    className="px-2.5 py-1.5 rounded-md border border-slate-300 bg-white text-xs font-medium text-slate-700 hover:bg-slate-100 flex items-center gap-1.5 cursor-pointer"
                  >
                    <Copy className="w-3.5 h-3.5" />
                    <span>{otpCopied ? 'Copied' : 'Copy'}</span>
                  </button>
                  <a
                    href={whatsappHref}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="px-2.5 py-1.5 rounded-md border border-emerald-300 bg-emerald-50 text-xs font-medium text-emerald-800 hover:bg-emerald-100 flex items-center gap-1.5"
                  >
                    <MessageCircle className="w-3.5 h-3.5" />
                    <span>WhatsApp</span>
                  </a>
                  <a
                    href={telegramHref}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="px-2.5 py-1.5 rounded-md border border-sky-300 bg-sky-50 text-xs font-medium text-sky-800 hover:bg-sky-100 flex items-center gap-1.5"
                  >
                    <Send className="w-3.5 h-3.5" />
                    <span>Telegram</span>
                  </a>
                  <a
                    href={emailHref}
                    className="px-2.5 py-1.5 rounded-md border border-slate-300 bg-white text-xs font-medium text-slate-700 hover:bg-slate-100 flex items-center gap-1.5"
                  >
                    <Mail className="w-3.5 h-3.5" />
                    <span>Email</span>
                  </a>
                  <a
                    href={smsHref}
                    className="px-2.5 py-1.5 rounded-md border border-slate-300 bg-white text-xs font-medium text-slate-700 hover:bg-slate-100"
                  >
                    SMS
                  </a>
                  {typeof navigator !== 'undefined' && typeof navigator.share === 'function' && (
                    <button
                      type="button"
                      onClick={() => void nativeShareOtp()}
                      className="px-2.5 py-1.5 rounded-md border border-slate-300 bg-white text-xs font-medium text-slate-700 hover:bg-slate-100 flex items-center gap-1.5 cursor-pointer"
                    >
                      <Share2 className="w-3.5 h-3.5" />
                      <span>Share</span>
                    </button>
                  )}
                </div>
              </div>

              {otpLadder.length > 0 && (
                <div className="pt-2 border-t border-slate-200 space-y-1 text-[11px] text-slate-600">
                  {otpLadder.map((step) => (
                    <div key={step.step} className="flex items-center justify-between gap-2">
                      <span>
                        Step {step.step}: {step.channel}
                      </span>
                      <span
                        className={`font-mono ${
                          step.status === 'DELIVERED' ? 'text-emerald-700 font-medium' : 'text-slate-400'
                        }`}
                      >
                        {step.status}
                      </span>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          <div className="flex items-center gap-2 pt-1">
            <input
              type="text"
              maxLength={6}
              value={otpCode}
              onChange={(e) => setOtpCode(e.target.value.replace(/\D/g, ''))}
              placeholder="Enter 6-digit OTP"
              className="flex-1 px-3 py-2 text-sm font-mono border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-teal-600"
            />
            <button
              type="button"
              disabled={busy || otpCode.length !== 6}
              onClick={() => void verifyOtp()}
              className="px-4 py-2 rounded-lg bg-slate-900 text-white text-xs font-medium hover:bg-slate-800 disabled:opacity-50 cursor-pointer"
            >
              Verify OTP
            </button>
          </div>
        </section>

        {/* AI-7 DigiLocker + Bank Penny-Drop */}
        <section className="p-6 rounded-xl border border-slate-200 bg-white space-y-4">
          <div className="flex items-center justify-between gap-2">
            <h2 className="text-base font-semibold text-slate-900">
              02. AI-7 DigiLocker &amp; Bank Penny-Drop
            </h2>
            {kycToken && (
              <span className="flex items-center gap-1 text-xs font-medium text-emerald-700">
                <ShieldCheck className="w-3.5 h-3.5" />
                Matched
              </span>
            )}
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
            <input
              type="text"
              value={legalName}
              onChange={(e) => setLegalName(e.target.value)}
              placeholder="Legal name (Aadhaar/Bank)"
              className="px-3 py-2 text-xs border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-teal-600"
            />
            <input
              type="text"
              value={pan}
              onChange={(e) => setPan(e.target.value.toUpperCase())}
              placeholder="PAN (e.g., ABCDE1234F)"
              maxLength={10}
              className="px-3 py-2 text-xs font-mono border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-teal-600"
            />
            <input
              type="text"
              value={aadhaar}
              onChange={(e) => setAadhaar(e.target.value)}
              placeholder="Aadhaar last 4+ digits"
              className="px-3 py-2 text-xs font-mono border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-teal-600"
            />
            <input
              type="text"
              value={msmeId}
              onChange={(e) => setMsmeId(e.target.value.toUpperCase())}
              placeholder="MSME / Udyam ID"
              className="px-3 py-2 text-xs font-mono border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-teal-600"
            />
            <input
              type="text"
              value={bankAccount}
              onChange={(e) => setBankAccount(e.target.value)}
              placeholder="Bank account number"
              className="px-3 py-2 text-xs font-mono border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-teal-600"
            />
            <input
              type="text"
              value={ifsc}
              onChange={(e) => setIfsc(e.target.value.toUpperCase())}
              placeholder="IFSC (e.g., HDFC0001204)"
              maxLength={11}
              className="px-3 py-2 text-xs font-mono border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-teal-600"
            />
          </div>
          <div className="flex flex-wrap items-center justify-between gap-2">
            <button
              type="button"
              disabled={busy}
              onClick={() => void verifyDigiLocker()}
              className="px-4 py-2 rounded-lg bg-slate-900 text-white text-xs font-medium hover:bg-slate-800 disabled:opacity-50 cursor-pointer"
            >
              Connect DigiLocker &amp; Match Bank
            </button>
            {kycSummary && <span className="text-xs text-slate-600 font-mono">{kycSummary}</span>}
          </div>
        </section>
      </div>

      {/* Step 3: Mandatory 10-Item Yes/No Compliance Form */}
      <section className="p-6 rounded-xl border border-slate-200 bg-white space-y-5">
        <div>
          <h2 className="text-base font-semibold text-slate-900">
            03. Mandatory 10-Item Yes/No Compliance Form
          </h2>
          <p className="text-xs text-slate-500 mt-0.5">
            Button stays disabled until AI-6 OTP, AI-7 DigiLocker, Privacy Policy checkbox, and all required Yes/No selections are satisfied.
          </p>
        </div>

        <div className="divide-y divide-slate-200 border border-slate-200 rounded-lg">
          {COMPLIANCE_QUESTIONS.map((q) => {
            const val = answers[q.id];
            const isMismatch = q.required && val && val !== q.required;
            return (
              <div
                key={q.id}
                className="p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
              >
                <div className="min-w-0">
                  <p className="text-sm font-medium text-slate-900">
                    {q.number}. {q.title}{' '}
                    {q.required && (
                      <span className="text-xs font-normal text-slate-500">
                        (Required: {q.required})
                      </span>
                    )}
                  </p>
                  <p className="text-xs text-slate-600 mt-0.5">{q.description}</p>
                  {isMismatch && (
                    <p className="text-xs text-red-700 mt-1">
                      Must select {q.required} to proceed to the Payment Vault.
                    </p>
                  )}
                </div>
                <div className="flex items-center gap-1 p-1 bg-slate-100 rounded-lg shrink-0">
                  {(['YES', 'NO'] as const).map((opt) => (
                    <button
                      key={opt}
                      type="button"
                      onClick={() => setAnswers((prev) => ({ ...prev, [q.id]: opt }))}
                      className={`px-3.5 py-1.5 text-xs font-medium rounded-md transition-colors cursor-pointer whitespace-nowrap ${
                        val === opt
                          ? opt === 'YES'
                            ? 'bg-teal-700 text-white'
                            : 'bg-slate-900 text-white'
                          : 'text-slate-600 hover:text-slate-900'
                      }`}
                    >
                      {q.isPreference
                        ? opt === 'YES'
                          ? 'YES · ₹1,500 + 3 Free'
                          : 'NO · 5 Free Updates'
                        : opt}
                    </button>
                  ))}
                </div>
              </div>
            );
          })}
        </div>

        <label className="flex items-start gap-2.5 text-xs text-slate-700 cursor-pointer">
          <input
            type="checkbox"
            checked={privacyAccepted}
            onChange={(e) => setPrivacyAccepted(e.target.checked)}
            className="mt-0.5 accent-teal-700"
          />
          <span>
            I accept the official Privacy Policy, Zero-Data Retention 60-second RAM deletion (AI-4), encrypted Vault KYC storage (AI-5/AI-7), and IT Act Section 79 terms.
          </span>
        </label>

        <div className="flex flex-wrap items-center justify-between gap-3">
          <span className="text-xs text-slate-500">
            {complianceValid
              ? 'All prerequisites verified — ready to save to Vault.'
              : 'Complete OTP, DigiLocker KYC, Privacy checkbox, and required Yes/No checks.'}
          </span>
          <button
            type="button"
            disabled={!complianceValid || busy}
            onClick={() => void submitComplianceForm()}
            className="px-5 py-2.5 rounded-lg bg-teal-700 text-white text-sm font-medium hover:bg-teal-800 disabled:opacity-40 transition-colors cursor-pointer whitespace-nowrap"
          >
            Save &amp; Proceed to ₹5,000 Payment Vault
          </button>
        </div>
      </section>

      {/* Step 4: AI-5 ₹5,000 (+GST) 3-Way Split Checkout */}
      <section className="p-6 rounded-xl border border-slate-200 bg-white space-y-5">
        <div className="flex items-center justify-between gap-4">
          <div>
            <h2 className="text-base font-semibold text-slate-900 flex items-center gap-2">
              <Lock className="w-4 h-4 text-teal-700" />
              <span>04. AI-5 Isolated ₹5,000 (+18% GST) 3-Way Split Checkout</span>
            </h2>
            <p className="text-xs text-slate-500 mt-0.5">
              One-time onboarding fee per new app: lifetime hosting, 10-AI support, 0% subscription commission forever.
            </p>
          </div>
          <span className="text-lg font-mono tabular-nums font-semibold text-slate-900">
            ₹5,900 incl. GST
          </span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 border border-slate-200 rounded-lg divide-y md:divide-y-0 md:divide-x divide-slate-200">
          <div className="p-4">
            <p className="text-xs text-slate-500">Platform &amp; 10-AI Operations</p>
            <p className="text-xl font-mono tabular-nums font-semibold text-slate-900 mt-0.5">
              ₹3,000
            </p>
            <p className="text-xs text-slate-500 mt-1">Non-refundable · 0% commission</p>
          </div>
          <div className="p-4">
            <p className="text-xs text-slate-500">365-Day Escrow Bond</p>
            <p className="text-xl font-mono tabular-nums font-semibold text-slate-900 mt-0.5">
              ₹1,500
            </p>
            <p className="text-xs text-slate-500 mt-1">Refund + 3 free OR waive for 5 free</p>
          </div>
          <div className="p-4">
            <p className="text-xs text-slate-500">Poor Children Education Fund</p>
            <p className="text-xl font-mono tabular-nums font-semibold text-teal-700 mt-0.5">
              ₹500
            </p>
            <p className="text-xs text-slate-500 mt-1">Instant 80G Social Impact Certificate</p>
          </div>
        </div>

        <form onSubmit={executePaymentSplit} className="space-y-4">
          <div className="flex flex-wrap items-center gap-4 text-xs">
            <label className="flex items-center gap-1.5 text-slate-800 cursor-pointer">
              <input
                type="radio"
                name="vaultAppType"
                checked={!entryIsPaid}
                onChange={() => setEntryIsPaid(false)}
                className="accent-teal-700"
              />
              <span>Free App (0% Subscription Commission)</span>
            </label>
            <label className="flex items-center gap-1.5 text-slate-800 cursor-pointer">
              <input
                type="radio"
                name="vaultAppType"
                checked={entryIsPaid}
                onChange={() => setEntryIsPaid(true)}
                className="accent-teal-700"
              />
              <span>Paid App — AI-10 (5% Platform Cut / 95% Developer)</span>
            </label>
            {entryIsPaid && (
              <input
                type="number"
                min={10}
                value={entryPrice}
                onChange={(e) => setEntryPrice(Number(e.target.value) || 0)}
                placeholder="Price (₹)"
                className="w-28 px-2.5 py-1.5 text-xs font-mono border border-slate-200 rounded-md"
              />
            )}
          </div>
          <div className="grid grid-cols-1 md:grid-cols-4 gap-3 items-end">
            <div className="space-y-1">
              <label className="text-xs font-medium text-slate-600">New App Name</label>
              <input
                required
                type="text"
                value={entryAppName}
                onChange={(e) => setEntryAppName(e.target.value)}
                placeholder="e.g., SevaBook Billing"
                className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-teal-600"
              />
            </div>
            <div className="space-y-1">
              <label className="text-xs font-medium text-slate-600">Package Name</label>
              <input
                required
                type="text"
                value={entryPackage}
                onChange={(e) => setEntryPackage(e.target.value)}
                placeholder="in.sevabook.billing"
                className="w-full px-3 py-2 text-sm font-mono border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-teal-600"
              />
            </div>
            <div className="space-y-1">
              <label className="text-xs font-medium text-slate-600">Category</label>
              <select
                value={entryCategory}
                onChange={(e) => setEntryCategory(e.target.value)}
                className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg bg-white"
              >
                {['Business', 'Productivity', 'Utilities', 'Education'].map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
            </div>
            <button
              type="submit"
              disabled={busy}
              className="px-4 py-2 rounded-lg bg-slate-900 text-white text-sm font-medium hover:bg-slate-800 disabled:opacity-50 cursor-pointer whitespace-nowrap"
            >
              Execute ₹5,000 3-Way Split
            </button>
          </div>
        </form>

        {latestLedger && (
          <div className="p-4 rounded-lg bg-emerald-50 border border-emerald-200 flex flex-wrap items-center justify-between gap-3">
            <div className="text-xs text-emerald-900">
              <strong>Social Impact Certificate Issued:</strong> {latestLedger.ngo_certificate_id} · ₹500 transferred to verified 80G Welfare Fund for {latestLedger.app_name}.
            </div>
            <button
              type="button"
              onClick={() =>
                downloadImpactCertificate(latestLedger, devNameById(latestLedger.dev_id))
              }
              className="px-3.5 py-2 rounded-lg bg-emerald-800 text-white text-xs font-medium hover:bg-emerald-900 flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
            >
              <Download className="w-3.5 h-3.5" />
              <span>Download Certificate</span>
            </button>
          </div>
        )}
      </section>

      {/* Isolated Escrow Ledger Table */}
      <section className="space-y-3">
        <h2 className="text-base font-semibold text-slate-900">
          Isolated Vault · Escrow Ledger (`escrow_ledger`)
        </h2>
        <div className="border border-slate-200 rounded-xl bg-white overflow-x-auto">
          <table className="w-full text-xs text-left border-collapse">
            <thead>
              <tr className="border-b border-slate-200 bg-slate-50 text-slate-600">
                <th className="py-3 px-4 font-medium">App / Ledger</th>
                <th className="py-3 px-4 font-medium">Developer</th>
                <th className="py-3 px-4 font-medium text-right">Split (3k / 1.5k / 500)</th>
                <th className="py-3 px-4 font-medium text-right">Free Updates</th>
                <th className="py-3 px-4 font-medium text-right">Ad Credit</th>
                <th className="py-3 px-4 font-medium">Bond Status</th>
                <th className="py-3 px-4 font-medium text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200">
              {data.escrow_ledger.map((row) => (
                <tr key={row.ledger_id} className="hover:bg-slate-50">
                  <td className="py-3 px-4">
                    <div className="font-medium text-slate-900">{row.app_name}</div>
                    <div className="font-mono text-slate-500">{row.ledger_id}</div>
                  </td>
                  <td className="py-3 px-4 text-slate-700">{devNameById(row.dev_id)}</td>
                  <td className="py-3 px-4 text-right font-mono tabular-nums text-slate-700">
                    {formatInr(row.platform_share)} / {formatInr(row.bond_amount)} / {formatInr(row.charity_share)}
                  </td>
                  <td className="py-3 px-4 text-right font-mono tabular-nums text-slate-900">
                    {row.free_updates_remaining}
                  </td>
                  <td className="py-3 px-4 text-right font-mono tabular-nums text-teal-700">
                    {formatInr(row.ad_revenue_credited)}
                  </td>
                  <td className="py-3 px-4 font-mono">
                    <span
                      className={
                        row.bond_status === 'FORFEITED'
                          ? 'text-red-700 font-medium'
                          : row.bond_status === 'REFUNDED'
                            ? 'text-emerald-700 font-medium'
                            : 'text-slate-800'
                      }
                    >
                      {row.bond_status}
                    </span>
                  </td>
                  <td className="py-3 px-4 text-right">
                    <div className="inline-flex items-center gap-1.5">
                      {row.bond_status === 'LOCKED' && (
                        <>
                          <button
                            type="button"
                            disabled={busy}
                            onClick={() => void settleEscrow(row.ledger_id, 'REFUND_1500')}
                            className="px-2.5 py-1 rounded border border-slate-300 text-slate-700 hover:bg-slate-100 cursor-pointer whitespace-nowrap"
                          >
                            Refund ₹1.5k
                          </button>
                          <button
                            type="button"
                            disabled={busy}
                            onClick={() => void settleEscrow(row.ledger_id, 'CONVERT_5')}
                            className="px-2.5 py-1 rounded border border-slate-300 text-slate-700 hover:bg-slate-100 cursor-pointer whitespace-nowrap"
                          >
                            +2 Free
                          </button>
                        </>
                      )}
                      <button
                        type="button"
                        onClick={() => downloadImpactCertificate(row, devNameById(row.dev_id))}
                        className="px-2.5 py-1 rounded border border-slate-300 text-slate-700 hover:bg-slate-100 cursor-pointer whitespace-nowrap"
                      >
                        80G Cert
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      {/* Isolated Developers Vault Table */}
      <section className="space-y-3">
        <h2 className="text-base font-semibold text-slate-900">
          Isolated Vault · Encrypted Developer Records (`developers`)
        </h2>
        <div className="border border-slate-200 rounded-xl bg-white overflow-x-auto">
          <table className="w-full text-xs text-left border-collapse">
            <thead>
              <tr className="border-b border-slate-200 bg-slate-50 text-slate-600">
                <th className="py-3 px-4 font-medium">Developer</th>
                <th className="py-3 px-4 font-medium">Masked Aadhaar</th>
                <th className="py-3 px-4 font-medium">PAN SHA-256</th>
                <th className="py-3 px-4 font-medium">Encrypted Bank (AES-256)</th>
                <th className="py-3 px-4 font-medium">Bond Scheme</th>
                <th className="py-3 px-4 font-medium">KYC State</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200">
              {data.developers.map((dev) => (
                <tr key={dev.dev_id} className="hover:bg-slate-50">
                  <td className="py-3 px-4">
                    <div className="font-medium text-slate-900">{dev.legal_name}</div>
                    <div className="font-mono text-slate-500">{dev.msme_id}</div>
                  </td>
                  <td className="py-3 px-4 font-mono text-slate-700">{dev.aadhaar_masked}</td>
                  <td className="py-3 px-4 font-mono text-slate-500">{dev.pan_hash}</td>
                  <td className="py-3 px-4 font-mono text-slate-500">
                    ••••{dev.bank_acc_last4} ({dev.ifsc})
                  </td>
                  <td className="py-3 px-4 text-slate-700">
                    {dev.bond_preference === 'REFUND_1500_3_UPDATES'
                      ? 'Refund ₹1,500 + 3 Free'
                      : 'Waive + 5 Free'}
                  </td>
                  <td className="py-3 px-4 font-medium">
                    <span className={dev.is_blacklisted ? 'text-red-700' : 'text-emerald-700'}>
                      {dev.is_blacklisted ? 'Blacklisted' : 'Verified'}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}
