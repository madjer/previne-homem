/**
 * Camada de crise do chat (client-side, antes de qualquer chamada ao modelo).
 * A Cloud Function repete a checagem no servidor.
 */
export const CRISE_KEYWORDS = [
  'suicídio', 'suicidio', 'me matar', 'quero morrer', 'não aguento mais',
  'nao aguento mais', 'acabar com tudo', 'sem saída', 'sem saida',
  'dor no peito', 'falta de ar', 'desmaio', 'fraqueza de um lado',
  'fala enrolada', 'me cortar', 'quero sumir',
];

export const VIOLENCIA_KEYWORDS = [
  'violência', 'violencia', 'me bate', 'me agride', 'estou sendo agredido',
  'estou sendo agredida', 'meu pai me bate', 'parceiro me bate', 'parceira me bate',
];

export const CRISE_RESPONSE =
  'Isso pode ser urgente. Por favor, ligue para o SAMU 192 (emergências médicas) ' +
  'ou para o CVV 188 (apoio emocional, 24 horas, gratuito) ' +
  'ou procure a UBS ou UPA mais próxima agora.';

export const VIOLENCIA_RESPONSE =
  'Situações de violência precisam de atenção especializada. ' +
  'Ligue para o Disque 100 (gratuito, 24h) ou para a Polícia (190). ' +
  'Na UBS, você pode ser atendido com sigilo.';

/** Resposta fixa se o texto indicar violência ou crise; `null` se puder seguir para o modelo. */
export function respostaDeCrise(texto: string): string | null {
  const lower = texto.toLowerCase();
  if (VIOLENCIA_KEYWORDS.some(k => lower.includes(k))) return VIOLENCIA_RESPONSE;
  if (CRISE_KEYWORDS.some(k => lower.includes(k))) return CRISE_RESPONSE;
  return null;
}
