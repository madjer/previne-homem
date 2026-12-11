import { describe, it, expect } from 'vitest';
import { computarStatus } from './acompanhamento.service';

/** Data (AAAA-MM-DD) deslocada `dias` a partir de hoje. */
function dia(dias: number): string {
  const d = new Date();
  d.setHours(12, 0, 0, 0);
  d.setDate(d.getDate() + dias);
  return d.toISOString().slice(0, 10);
}

describe('computarStatus', () => {
  it('sem registro anterior fica pendente', () => {
    expect(computarStatus(null, 180)).toBe('pendente');
  });

  it('sem frequência definida fica pendente', () => {
    expect(computarStatus(dia(-10), null)).toBe('pendente');
  });

  it('feito há pouco, com próxima data distante, está em dia', () => {
    expect(computarStatus(dia(-10), 180)).toBe('em_dia');
  });

  it('próxima data dentro de 30 dias fica pendente', () => {
    // frequência 180: feito há 160 dias => faltam ~20
    expect(computarStatus(dia(-160), 180)).toBe('pendente');
  });

  it('próxima data vencida fica atrasado', () => {
    expect(computarStatus(dia(-200), 180)).toBe('atrasado');
  });
});
