import { MessageSquare, Trash2 } from 'lucide-react';
import { apiRequest, formatDate } from '../lib/api';
import {
  AI_SUPPORTERS,
  type BootstrapPayload,
  type EphemeralEntrySummary,
} from '../types/store';

interface SupportersConsoleViewProps {
  data: BootstrapPayload;
  ephemeralEntries: EphemeralEntrySummary[];
  shreddedCount: number;
  onShredComplete: (entries: EphemeralEntrySummary[], count: number) => void;
  onOpenAi3: () => void;
}

export function SupportersConsoleView({
  data,
  ephemeralEntries,
  shreddedCount,
  onShredComplete,
  onOpenAi3,
}: SupportersConsoleViewProps) {
  const shredNow = async (id?: string) => {
    const res = await apiRequest<{
      entries: EphemeralEntrySummary[];
      shredded_count: number;
    }>('/api/ephemeral/shred-now', {
      method: 'POST',
      body: JSON.stringify(id ? { id } : {}),
    });
    onShredComplete(res.entries, res.shredded_count);
  };

  return (
    <div className="space-y-8">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-semibold text-slate-900 tracking-tight">
            The 10 AI Supporters Console
          </h1>
          <p className="text-sm text-slate-600 mt-1">
            Automated security gatekeeping, 24/7 watchdog monitoring, multilingual voice support, 60-second RAM privacy shredding, isolated escrow accounting, and AI-10 paid app licensing.
          </p>
        </div>
        <button
          type="button"
          onClick={onOpenAi3}
          className="px-4 py-2 rounded-lg bg-teal-700 text-white text-sm font-medium hover:bg-teal-800 flex items-center gap-1.5 cursor-pointer whitespace-nowrap shrink-0"
        >
          <MessageSquare className="w-4 h-4" />
          <span>Talk to AI-3 Helpline</span>
        </button>
      </div>

      {/* Live AI-4 60-Second RAM Privacy Shredder */}
      <section className="p-6 rounded-xl border border-slate-200 bg-white space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-base font-semibold text-slate-900">
              AI-4 Live 60-Second Privacy Shredder (Volatile RAM Store)
            </h2>
            <p className="text-xs text-slate-500 mt-0.5 font-mono tabular-nums">
              Active RAM entries: {ephemeralEntries.length} · Total auto-shredded: {shreddedCount} · Strict TTL = 60s
            </p>
          </div>
          <button
            type="button"
            disabled={ephemeralEntries.length === 0}
            onClick={() => void shredNow()}
            className="px-3.5 py-2 rounded-lg border border-slate-300 text-xs font-medium text-slate-700 hover:bg-slate-50 disabled:opacity-40 flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
          >
            <Trash2 className="w-3.5 h-3.5" />
            <span>Shred All Now</span>
          </button>
        </div>

        {ephemeralEntries.length === 0 ? (
          <div className="p-5 rounded-lg bg-slate-50 border border-slate-200 text-xs text-slate-500">
            Volatile RAM store is empty (0 retained personal records). Trigger an AI-6 OTP, AI-7 DigiLocker fetch, AI-9 ad impression, or AI-3 chat prompt to inspect the live 60-second countdown here.
          </div>
        ) : (
          <div className="space-y-2.5">
            {ephemeralEntries.map((item) => {
              const pct = Math.max(0, Math.min(100, (item.remaining_sec / 60) * 100));
              return (
                <div
                  key={item.id}
                  className="p-3.5 rounded-lg border border-slate-200 bg-slate-50 flex flex-col sm:flex-row sm:items-center gap-3"
                >
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center justify-between gap-2 text-xs">
                      <span className="font-medium text-slate-900 truncate">{item.label}</span>
                      <span className="font-mono tabular-nums text-amber-700 font-semibold whitespace-nowrap">
                        {item.remaining_sec}s left
                      </span>
                    </div>
                    <div className="h-1.5 w-full bg-slate-200 rounded-full overflow-hidden mt-2">
                      <div
                        className="h-full bg-teal-700 transition-[width] duration-1000 ease-linear"
                        style={{ width: `${pct}%` }}
                      />
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => void shredNow(item.id)}
                    className="px-2.5 py-1.5 rounded border border-slate-300 bg-white text-xs text-slate-700 hover:bg-slate-100 cursor-pointer shrink-0"
                  >
                    Shred
                  </button>
                </div>
              );
            })}
          </div>
        )}
      </section>

      {/* All 10 AI Supporters Directory */}
      <section className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
        {AI_SUPPORTERS.map((ai) => (
          <div
            key={ai.id}
            className="p-5 rounded-xl border border-slate-200 bg-white flex flex-col justify-between gap-3"
          >
            <div className="space-y-1.5">
              <div className="flex items-center justify-between text-xs text-slate-500 font-mono">
                <span className="font-semibold text-teal-700">{ai.id}</span>
                <span>{ai.cadence}</span>
              </div>
              <h3 className="text-base font-semibold text-slate-900">{ai.name}</h3>
              <p className="text-sm text-slate-600 leading-relaxed">{ai.summary}</p>
            </div>
            {ai.id === 'AI-3' && (
              <button
                type="button"
                onClick={onOpenAi3}
                className="self-start text-xs font-medium text-teal-700 hover:underline cursor-pointer"
              >
                Open Live Multilingual Helpline →
              </button>
            )}
          </div>
        ))}
      </section>

      {/* AI-2 24/7 Watchdog Event Log */}
      <section className="space-y-3">
        <h2 className="text-base font-semibold text-slate-900">
          AI-2 24/7 Watchdog Event Log
        </h2>
        <div className="border border-slate-200 rounded-xl bg-white overflow-x-auto">
          <table className="w-full text-xs text-left border-collapse">
            <thead>
              <tr className="border-b border-slate-200 bg-slate-50 text-slate-600">
                <th className="py-3 px-4 font-medium">App</th>
                <th className="py-3 px-4 font-medium">Severity</th>
                <th className="py-3 px-4 font-medium">Trigger Reason</th>
                <th className="py-3 px-4 font-medium">Automated Action</th>
                <th className="py-3 px-4 font-medium text-right">Date</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200">
              {data.watchdog_alerts.map((alert) => (
                <tr key={alert.alert_id} className="hover:bg-slate-50">
                  <td className="py-3 px-4 font-medium text-slate-900">{alert.app_name}</td>
                  <td className="py-3 px-4 font-mono">
                    <span
                      className={
                        alert.severity === 'CRITICAL_BAN'
                          ? 'text-red-700 font-semibold'
                          : alert.severity === 'HIGH_ALERT'
                            ? 'text-amber-700 font-medium'
                            : 'text-slate-600'
                      }
                    >
                      {alert.severity}
                    </span>
                  </td>
                  <td className="py-3 px-4 text-slate-700">{alert.reason}</td>
                  <td className="py-3 px-4 text-slate-600">{alert.action_taken}</td>
                  <td className="py-3 px-4 text-right font-mono text-slate-500 whitespace-nowrap">
                    {formatDate(alert.created_at)}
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
