import { onCall, HttpsError } from 'firebase-functions/v2/https';
import { defineSecret } from 'firebase-functions/params';

const geminiApiKey = defineSecret('GEMINI_API_KEY');

const CRISE_KEYWORDS = [
  'suicídio', 'suicidio', 'me matar', 'quero morrer', 'não aguento mais',
  'nao aguento mais', 'acabar com tudo', 'sem saída', 'sem saida',
  'dor no peito', 'falta de ar', 'desmaio', 'fraqueza de um lado',
  'fala enrolada',
];

const CRISE_RESPONSE =
  'Isso pode ser urgente. Por favor, ligue para o SAMU 192 (emergências médicas) ' +
  'ou para o CVV 188 (apoio emocional, 24 horas, gratuito) ' +
  'ou procure a UBS ou UPA mais próxima agora.';

function isCrise(text: string): boolean {
  const lower = text.toLowerCase();
  return CRISE_KEYWORDS.some(k => lower.includes(k));
}

export const chatGemini = onCall(
  { secrets: [geminiApiKey], region: 'southamerica-east1' },
  async (request) => {
    if (!request.auth) {
      throw new HttpsError('unauthenticated', 'Usuário não autenticado.');
    }

    const { contents, systemPrompt } = request.data as {
      contents: { role: string; parts: { text: string }[] }[];
      systemPrompt: string;
    };

    if (!contents?.length || !systemPrompt) {
      throw new HttpsError('invalid-argument', 'Dados inválidos.');
    }

    const lastUserMessage = [...contents].reverse().find(c => c.role === 'user');
    const lastText = lastUserMessage?.parts?.[0]?.text ?? '';
    if (isCrise(lastText)) {
      return { text: CRISE_RESPONSE };
    }

    const res = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${geminiApiKey.value()}`,
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          systemInstruction: { parts: [{ text: systemPrompt }] },
          generationConfig: {
            maxOutputTokens: 1024,
            temperature: 0.7,
            thinkingConfig: { thinkingBudget: 0 },
          },
          contents,
        }),
      }
    );

    if (!res.ok) {
      const body = await res.text();
      throw new HttpsError('internal', `Gemini API ${res.status}: ${body}`);
    }

    const data = await res.json() as any;
    const text: string = data.candidates?.[0]?.content?.parts?.[0]?.text ?? '';
    return { text };
  }
);
