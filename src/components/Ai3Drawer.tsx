import { Mic, MicOff, Send, Shield, X } from 'lucide-react';
import { useState } from 'react';
import { apiRequest } from '../lib/api';
import { SUPPORTED_LANGUAGES, type EphemeralEntrySummary } from '../types/store';

interface ChatMessage {
  role: 'user' | 'assistant' | 'error';
  text: string;
  language: string;
}

interface Ai3DrawerProps {
  open: boolean;
  onClose: () => void;
  onEphemeralUpdate: (entries: EphemeralEntrySummary[], shreddedCount: number) => void;
}

const SUGGESTED_PROMPTS = [
  'How does the ₹5,000 3-way split work?',
  'Explain the 24-hour freeze and [Recharge] preview.',
  'How fast does AI-4 delete my voice and chat data?',
];

export function Ai3Drawer({ open, onClose, onEphemeralUpdate }: Ai3DrawerProps) {
  const [language, setLanguage] = useState<string>(SUPPORTED_LANGUAGES[0]);
  const [prompt, setPrompt] = useState('');
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [loading, setLoading] = useState(false);
  const [listening, setListening] = useState(false);

  if (!open) return null;

  const sendMessage = async (customText?: string) => {
    const query = (customText ?? prompt).trim();
    if (!query || loading) return;

    setMessages((prev) => [...prev, { role: 'user', text: query, language }]);
    setPrompt('');
    setLoading(true);

    try {
      const data = await apiRequest<{
        reply: string;
        language: string;
        ephemeral: { entries: EphemeralEntrySummary[]; shredded_count: number };
      }>('/api/ai3/assist', {
        method: 'POST',
        body: JSON.stringify({ prompt: query, language }),
      });

      setMessages((prev) => [
        ...prev,
        { role: 'assistant', text: data.reply, language: data.language },
      ]);
      onEphemeralUpdate(data.ephemeral.entries, data.ephemeral.shredded_count);
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Unable to reach AI-3 helpline.';
      setMessages((prev) => [...prev, { role: 'error', text: msg, language }]);
    } finally {
      setLoading(false);
    }
  };

  const handleVoiceToggle = () => {
    const speechWindow = window as unknown as {
      SpeechRecognition?: new () => {
        lang: string;
        interimResults: boolean;
        onresult: (event: { results: ArrayLike<ArrayLike<{ transcript: string }>> }) => void;
        onerror: () => void;
        onend: () => void;
        start: () => void;
      };
      webkitSpeechRecognition?: new () => {
        lang: string;
        interimResults: boolean;
        onresult: (event: { results: ArrayLike<ArrayLike<{ transcript: string }>> }) => void;
        onerror: () => void;
        onend: () => void;
        start: () => void;
      };
    };

    const Recognition = speechWindow.SpeechRecognition || speechWindow.webkitSpeechRecognition;
    if (!Recognition) {
      setMessages((prev) => [
        ...prev,
        {
          role: 'error',
          text: 'Voice capture is not supported in this browser. Type your question below.',
          language,
        },
      ]);
      return;
    }

    try {
      const rec = new Recognition();
      rec.lang = language.startsWith('Hindi') ? 'hi-IN' : 'en-IN';
      rec.interimResults = false;
      setListening(true);
      rec.onresult = (event) => {
        const transcript = event.results?.[0]?.[0]?.transcript || '';
        if (transcript) setPrompt(transcript);
      };
      rec.onerror = () => setListening(false);
      rec.onend = () => setListening(false);
      rec.start();
    } catch {
      setListening(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex justify-end bg-slate-900/30">
      <div
        className="w-full max-w-md bg-white border-l border-slate-200 h-full flex flex-col"
        role="dialog"
        aria-label="AI-3 Virtual Voice Assistant"
      >
        <div className="flex items-center justify-between gap-4 px-5 py-4 border-b border-slate-200">
          <div className="min-w-0">
            <h2 className="text-base font-semibold text-slate-900 truncate">
              AI-3 Voice Helpline
            </h2>
            <p className="text-xs text-slate-500 mt-0.5">
              Zero Data Retention · Auto-shredded in 60s
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-2 rounded-lg text-slate-500 hover:text-slate-900 hover:bg-slate-100 transition-colors cursor-pointer"
            aria-label="Close helpline drawer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="px-5 py-3 border-b border-slate-200 bg-slate-50 flex items-center justify-between gap-3">
          <label htmlFor="ai3-lang" className="text-xs font-medium text-slate-600 whitespace-nowrap">
            Language (1,000+ supported)
          </label>
          <select
            id="ai3-lang"
            value={language}
            onChange={(e) => setLanguage(e.target.value)}
            className="text-xs bg-white border border-slate-200 rounded-md px-2.5 py-1.5 text-slate-800 focus:outline-none focus:ring-2 focus:ring-teal-600"
          >
            {SUPPORTED_LANGUAGES.map((lang) => (
              <option key={lang} value={lang}>
                {lang}
              </option>
            ))}
          </select>
        </div>

        <div className="flex-1 overflow-y-auto px-5 py-4 space-y-4">
          {messages.length === 0 ? (
            <div className="space-y-4">
              <div className="p-4 rounded-lg bg-slate-50 border border-slate-200 text-sm text-slate-600 leading-relaxed">
                <div className="flex items-center gap-2 font-medium text-slate-900 mb-1.5">
                  <Shield className="w-4 h-4 text-teal-700" />
                  <span>Volatile RAM Session</span>
                </div>
                Ask about live app status, ₹5,000 escrow rules, DigiLocker KYC, or urgent updates in any Indian or global language. Every message enters AI-4&apos;s 60-second deletion timer.
              </div>
              <div className="space-y-2">
                <p className="text-xs font-medium text-slate-500">Quick questions</p>
                {SUGGESTED_PROMPTS.map((item) => (
                  <button
                    key={item}
                    type="button"
                    onClick={() => void sendMessage(item)}
                    className="w-full text-left px-3.5 py-2.5 rounded-lg border border-slate-200 text-xs text-slate-700 hover:bg-slate-50 hover:border-slate-300 transition-colors cursor-pointer"
                  >
                    {item}
                  </button>
                ))}
              </div>
            </div>
          ) : (
            messages.map((m, idx) => (
              <div
                key={idx}
                className={`flex flex-col ${m.role === 'user' ? 'items-end' : 'items-start'}`}
              >
                <span className="text-[11px] text-slate-500 mb-1">
                  {m.role === 'user' ? `You · ${m.language}` : m.role === 'error' ? 'System Notice' : `AI-3 · ${m.language}`}
                </span>
                <div
                  className={`max-w-[88%] px-3.5 py-2.5 rounded-lg text-sm leading-relaxed ${
                    m.role === 'user'
                      ? 'bg-teal-700 text-white'
                      : m.role === 'error'
                        ? 'bg-red-50 border border-red-200 text-red-800'
                        : 'bg-slate-100 text-slate-900'
                  }`}
                >
                  {m.text}
                </div>
              </div>
            ))
          )}
          {loading && (
            <div className="text-xs text-slate-500">Generating reply with Zero Data Retention…</div>
          )}
        </div>

        <form
          onSubmit={(e) => {
            e.preventDefault();
            void sendMessage();
          }}
          className="p-4 border-t border-slate-200 bg-white flex items-center gap-2"
        >
          <button
            type="button"
            onClick={handleVoiceToggle}
            className={`p-2.5 rounded-lg border transition-colors cursor-pointer shrink-0 ${
              listening
                ? 'border-red-300 bg-red-50 text-red-700'
                : 'border-slate-200 text-slate-600 hover:bg-slate-50'
            }`}
            aria-label="Speak prompt"
          >
            {listening ? <MicOff className="w-4 h-4" /> : <Mic className="w-4 h-4" />}
          </button>
          <input
            type="text"
            value={prompt}
            onChange={(e) => setPrompt(e.target.value)}
            placeholder="Ask AI-3 in your language…"
            className="flex-1 min-w-0 px-3 py-2 text-sm border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-teal-600"
          />
          <button
            type="submit"
            disabled={loading || !prompt.trim()}
            className="px-3.5 py-2 rounded-lg bg-teal-700 text-white text-sm font-medium hover:bg-teal-800 disabled:opacity-50 transition-colors cursor-pointer shrink-0 flex items-center gap-1.5"
          >
            <Send className="w-3.5 h-3.5" />
            <span>Send</span>
          </button>
        </form>
      </div>
    </div>
  );
}
