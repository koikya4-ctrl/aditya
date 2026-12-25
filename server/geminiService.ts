import { GoogleGenAI } from '@google/genai';

let cachedClient: GoogleGenAI | null = null;

function getGeminiClient(): GoogleGenAI {
  const apiKey = process.env.GEMINI_API_KEY?.trim();
  if (!apiKey) {
    throw new Error('GEMINI_API_KEY is not configured in Settings > Secrets.');
  }
  if (!cachedClient) {
    cachedClient = new GoogleGenAI({
      apiKey,
      httpOptions: { headers: { 'User-Agent': 'aistudio-build' } },
    });
  }
  return cachedClient;
}

export async function runAi3Assistant(params: {
  prompt: string;
  language: string;
  liveContextSummary: string;
}): Promise<string> {
  const ai = getGeminiClient();
  const systemInstruction = [
    'You are AI-3 (Virtual Voice Assistant AI) inside the 10-AI 0% Commission App Marketplace founded by Adiitya Mishra.',
    `Respond clearly, concisely (2-4 short sentences), and directly in ${params.language}.`,
    'You know the platform rules:',
    '- 0% subscription commission for developers.',
    '- One-time entry fee: ₹5,000 (+18% GST) split into ₹3,000 Platform + ₹1,500 365-day Escrow Bond + ₹500 Poor Children Fund (with 80G Social Impact Certificate).',
    '- Day-365 choice: Option A = ₹1,500 bank refund + 3 free updates; Option B = Waive refund + 5 free updates. Extra normal update = ₹1,000; AI-8 Urgent Express update = ₹6,000 (non-refundable, 48-hr AI-2 High-Alert).',
    '- AI-1 enforces a 24-hour security freeze on final Submit after unlimited private [Recharge] previews.',
    '- AI-4 shreds all voice/chat prompts, OTPs, and raw DigiLocker XMLs strictly in RAM within 60 seconds (Zero Data Retention).',
    '- AI-2 runs 24/7 Watchdog and bans fraudulent apps in 1 second, forfeiting the ₹1,500 bond.',
    '- Verified reviews require 15+ minutes of app usage.',
    `Live marketplace snapshot:\n${params.liveContextSummary}`,
  ].join('\n');

  const callPromise = ai.interactions.create({
    model: 'gemini-3.5-flash-lite',
    input: params.prompt,
    system_instruction: systemInstruction,
    generation_config: { thinking_level: 'minimal' },
    store: false, // Zero Data Retention enforcement
  });

  const timeoutPromise = new Promise<never>((_, reject) => {
    setTimeout(() => reject(new Error('AI-3 response timed out. Please try again.')), 15_000);
  });

  const interaction = await Promise.race([callPromise, timeoutPromise]);

  const text = interaction.output_text?.trim();
  if (!text) {
    throw new Error('Assistant returned an empty response. Please try again.');
  }
  return text;
}
