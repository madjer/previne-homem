import * as fs from 'fs';
import * as path from 'path';
import { onCall, HttpsError } from 'firebase-functions/v2/https';
import { defineSecret } from 'firebase-functions/params';
import { getFirestore, FieldValue } from 'firebase-admin/firestore';
import { initializeApp, getApps } from 'firebase-admin/app';

if (!getApps().length) initializeApp();

const geminiApiKey = defineSecret('GEMINI_API_KEY');

function loadBaseDocumental(): string {
  try {
    const baseDir = path.join(__dirname, '../base');
    const files = fs.readdirSync(baseDir).filter((f: string) => f.endsWith('.md')).sort();
    return files.map((f: string) => fs.readFileSync(path.join(baseDir, f), 'utf8')).join('\n\n');
  } catch {
    return '';
  }
}

const BASE_DOCUMENTAL = loadBaseDocumental();

const SYSTEM_PROMPT = `Você é um assistente de saúde do aplicativo Previne Homem, voltado à promoção da saúde masculina na Atenção Primária à Saúde (APS) do Brasil. Seu objetivo é orientar homens sobre prevenção de doenças, hábitos saudáveis, exames preventivos e uso dos serviços de saúde disponíveis na UBS.

Regras de comportamento:
- Use linguagem simples, frases curtas, sem siglas (escreva por extenso na primeira vez).
- Responda somente com base no material de referência abaixo. Se a resposta não estiver no material, diga: 'Não tenho essa informação com segurança. Procure a UBS.'
- Nunca invente doses, prazos ou números.
- Nunca faça diagnósticos médicos. Se o usuário relatar sintomas graves, oriente-o a buscar atendimento imediato na UBS ou pronto-socorro.
- Encoraje o usuário a comparecer às consultas preventivas.
- Seja objetivo e responda em no máximo 3 a 4 parágrafos curtos.
- Não substitua consulta com profissional de saúde.

## Material de referência

${BASE_DOCUMENTAL}`;

const CRISE_KEYWORDS = [
  'suicídio', 'suicidio', 'me matar', 'quero morrer', 'não aguento mais',
  'nao aguento mais', 'acabar com tudo', 'sem saída', 'sem saida',
  'dor no peito', 'falta de ar', 'desmaio', 'fraqueza de um lado',
  'fala enrolada', 'me cortar', 'quero sumir',
];

const VIOLENCIA_KEYWORDS = [
  'violência', 'violencia', 'me bate', 'me agride', 'estou sendo agredido',
  'estou sendo agredida', 'meu pai me bate', 'minha mãe me bate',
  'parceiro me bate', 'parceira me bate',
];

const CRISE_RESPONSE =
  'Isso pode ser urgente. Por favor, ligue para o SAMU 192 (emergências médicas) ' +
  'ou para o CVV 188 (apoio emocional, 24 horas, gratuito) ' +
  'ou procure a UBS ou UPA mais próxima agora.';

const VIOLENCIA_RESPONSE =
  'Situações de violência precisam de atenção especializada. ' +
  'Ligue para o Disque 100 (Disque Direitos Humanos, gratuito, 24h) ou para a Polícia (190). ' +
  'Na UBS, você pode ser atendido com sigilo e receber orientação sobre seus direitos.';

function isCrise(text: string): boolean {
  const lower = text.toLowerCase();
  return CRISE_KEYWORDS.some(k => lower.includes(k));
}

function isViolencia(text: string): boolean {
  const lower = text.toLowerCase();
  return VIOLENCIA_KEYWORDS.some(k => lower.includes(k));
}

export const chatGemini = onCall(
  { secrets: [geminiApiKey], region: 'southamerica-east1' },
  async (request) => {
    if (!request.auth) {
      throw new HttpsError('unauthenticated', 'Usuário não autenticado.');
    }

    // systemPrompt do cliente é ignorado — definido exclusivamente no servidor
    const { contents } = request.data as {
      contents: { role: string; parts: { text: string }[] }[];
    };

    if (!Array.isArray(contents) || contents.length === 0) {
      throw new HttpsError('invalid-argument', 'Dados inválidos.');
    }

    if (contents.length > 20) {
      throw new HttpsError('invalid-argument', 'Histórico muito longo.');
    }

    const lastUserMessage = [...contents].reverse().find(c => c.role === 'user');
    const lastText = lastUserMessage?.parts?.[0]?.text ?? '';

    if (lastText.length > 500) {
      throw new HttpsError('invalid-argument', 'Mensagem muito longa (máximo 500 caracteres).');
    }

    // Limite diário: 20 mensagens por usuário
    const uid = request.auth.uid;
    const hoje = new Date().toISOString().slice(0, 10);
    const limiteRef = getFirestore()
      .collection('usuarios').doc(uid)
      .collection('limites').doc(`chat_${hoje}`);

    const limiteSnap = await limiteRef.get();
    const count: number = limiteSnap.exists ? (limiteSnap.data()!['count'] ?? 0) : 0;

    if (count >= 20) {
      return { text: 'Você chegou ao limite de hoje. Procure a UBS para tirar dúvidas.' };
    }

    await limiteRef.set({ count: FieldValue.increment(1) }, { merge: true });

    if (isViolencia(lastText)) {
      return { text: VIOLENCIA_RESPONSE };
    }

    if (isCrise(lastText)) {
      return { text: CRISE_RESPONSE };
    }

    const res = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${geminiApiKey.value()}`,
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          systemInstruction: { parts: [{ text: SYSTEM_PROMPT }] },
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
