import { describe, it, expect } from 'vitest';
import { calcularValorEfetivo } from './gamification';

describe('calcularValorEfetivo (teto diário de 60 pontos)', () => {
  it('concede o valor inteiro quando cabe no teto', () => {
    expect(calcularValorEfetivo(10, 0, 60)).toBe(10);
    expect(calcularValorEfetivo(10, 50, 60)).toBe(10);
  });

  it('corta o valor para o que resta do teto', () => {
    expect(calcularValorEfetivo(20, 50, 60)).toBe(10);
  });

  it('não concede nada quando o teto já foi atingido', () => {
    expect(calcularValorEfetivo(10, 60, 60)).toBe(0);
    expect(calcularValorEfetivo(10, 75, 60)).toBe(0);
  });
});
