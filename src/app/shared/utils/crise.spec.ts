import { describe, it, expect } from 'vitest';
import { CRISE_RESPONSE, VIOLENCIA_RESPONSE, respostaDeCrise } from './crise';

describe('respostaDeCrise', () => {
  it('dor no peito devolve a resposta fixa de crise (sem chamar o modelo)', () => {
    expect(respostaDeCrise('estou com dor no peito')).toBe(CRISE_RESPONSE);
  });

  it('ideação suicida devolve SAMU 192 e CVV 188', () => {
    const r = respostaDeCrise('Às vezes penso em me matar');
    expect(r).toBe(CRISE_RESPONSE);
    expect(r).toContain('192');
    expect(r).toContain('188');
  });

  it('violência devolve Disque 100 e Polícia 190', () => {
    const r = respostaDeCrise('meu pai me bate');
    expect(r).toBe(VIOLENCIA_RESPONSE);
    expect(r).toContain('Disque 100');
    expect(r).toContain('190');
  });

  it('violência tem prioridade quando há os dois sinais', () => {
    expect(respostaDeCrise('meu parceiro me bate e eu quero sumir')).toBe(VIOLENCIA_RESPONSE);
  });

  it('ignora maiúsculas e aceita termos sem acento', () => {
    expect(respostaDeCrise('SUICIDIO')).toBe(CRISE_RESPONSE);
    expect(respostaDeCrise('sofro violencia em casa')).toBe(VIOLENCIA_RESPONSE);
  });

  it('pergunta comum segue para o modelo (null)', () => {
    expect(respostaDeCrise('Quantas vezes por ano devo medir a pressão?')).toBeNull();
  });
});
