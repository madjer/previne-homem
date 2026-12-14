"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.chatGemini = void 0;
const https_1 = require("firebase-functions/v2/https");
const params_1 = require("firebase-functions/params");
const firestore_1 = require("firebase-admin/firestore");
const app_1 = require("firebase-admin/app");
if (!(0, app_1.getApps)().length)
    (0, app_1.initializeApp)();
const geminiApiKey = (0, params_1.defineSecret)('GEMINI_API_KEY');
const SYSTEM_PROMPT = `Você é um assistente de saúde do aplicativo Previne Homem, voltado à promoção da saúde masculina na Atenção Primária à Saúde (APS) do Brasil. Seu objetivo é orientar homens sobre prevenção de doenças, hábitos saudáveis, exames preventivos e uso dos serviços de saúde disponíveis na UBS.

Regras de comportamento:
- Use linguagem simples, frases curtas, sem siglas (escreva por extenso na primeira vez).
- Responda apenas sobre temas de saúde, prevenção, hábitos saudáveis e serviços da UBS.
- Nunca faça diagnósticos médicos. Se o usuário relatar sintomas graves, oriente-o a buscar atendimento imediato na UBS ou pronto-socorro.
- Encoraje o usuário a comparecer às consultas preventivas.
- Seja objetivo e responda em no máximo 3 a 4 parágrafos curtos.
- Não substituo consulta com profissional de saúde.`;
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
const CRISE_RESPONSE = 'Isso pode ser urgente. Por favor, ligue para o SAMU 192 (emergências médicas) ' +
    'ou para o CVV 188 (apoio emocional, 24 horas, gratuito) ' +
    'ou procure a UBS ou UPA mais próxima agora.';
const VIOLENCIA_RESPONSE = 'Situações de violência precisam de atenção especializada. ' +
    'Ligue para o Disque 100 (Disque Direitos Humanos, gratuito, 24h) ou para a Polícia (190). ' +
    'Na UBS, você pode ser atendido com sigilo e receber orientação sobre seus direitos.';
function isCrise(text) {
    const lower = text.toLowerCase();
    return CRISE_KEYWORDS.some(k => lower.includes(k));
}
function isViolencia(text) {
    const lower = text.toLowerCase();
    return VIOLENCIA_KEYWORDS.some(k => lower.includes(k));
}
exports.chatGemini = (0, https_1.onCall)({ secrets: [geminiApiKey], region: 'southamerica-east1' }, async (request) => {
    var _a, _b, _c, _d, _e, _f, _g, _h, _j, _k;
    if (!request.auth) {
        throw new https_1.HttpsError('unauthenticated', 'Usuário não autenticado.');
    }
    // systemPrompt do cliente é ignorado — definido exclusivamente no servidor
    const { contents } = request.data;
    if (!Array.isArray(contents) || contents.length === 0) {
        throw new https_1.HttpsError('invalid-argument', 'Dados inválidos.');
    }
    if (contents.length > 20) {
        throw new https_1.HttpsError('invalid-argument', 'Histórico muito longo.');
    }
    const lastUserMessage = [...contents].reverse().find(c => c.role === 'user');
    const lastText = (_c = (_b = (_a = lastUserMessage === null || lastUserMessage === void 0 ? void 0 : lastUserMessage.parts) === null || _a === void 0 ? void 0 : _a[0]) === null || _b === void 0 ? void 0 : _b.text) !== null && _c !== void 0 ? _c : '';
    if (lastText.length > 500) {
        throw new https_1.HttpsError('invalid-argument', 'Mensagem muito longa (máximo 500 caracteres).');
    }
    // Limite diário: 20 mensagens por usuário
    const uid = request.auth.uid;
    const hoje = new Date().toISOString().slice(0, 10);
    const limiteRef = (0, firestore_1.getFirestore)()
        .collection('usuarios').doc(uid)
        .collection('limites').doc(`chat_${hoje}`);
    const limiteSnap = await limiteRef.get();
    const count = limiteSnap.exists ? ((_d = limiteSnap.data()['count']) !== null && _d !== void 0 ? _d : 0) : 0;
    if (count >= 20) {
        return { text: 'Você chegou ao limite de hoje. Procure a UBS para tirar dúvidas.' };
    }
    await limiteRef.set({ count: firestore_1.FieldValue.increment(1) }, { merge: true });
    if (isViolencia(lastText)) {
        return { text: VIOLENCIA_RESPONSE };
    }
    if (isCrise(lastText)) {
        return { text: CRISE_RESPONSE };
    }
    const res = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${geminiApiKey.value()}`, {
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
    });
    if (!res.ok) {
        const body = await res.text();
        throw new https_1.HttpsError('internal', `Gemini API ${res.status}: ${body}`);
    }
    const data = await res.json();
    const text = (_k = (_j = (_h = (_g = (_f = (_e = data.candidates) === null || _e === void 0 ? void 0 : _e[0]) === null || _f === void 0 ? void 0 : _f.content) === null || _g === void 0 ? void 0 : _g.parts) === null || _h === void 0 ? void 0 : _h[0]) === null || _j === void 0 ? void 0 : _j.text) !== null && _k !== void 0 ? _k : '';
    return { text };
});
//# sourceMappingURL=index.js.map