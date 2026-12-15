import { Injectable } from '@angular/core';
import { Perfil } from '../../shared/models/perfil.model';
import { Checkup } from '../../shared/models/checkup.model';

function daysAgo(n: number): string {
  const d = new Date();
  d.setDate(d.getDate() - n);
  return d.toISOString().slice(0, 10);
}

export interface DemoPerfil {
  nome: string;
  descricao: string;
  idade: number;
  tags: string[];
  perfil: Perfil;
  pontos: number;
  acompanhamentoRegistros: Record<string, string>;
  vacinasRegistros: Record<string, string>;
  checkup: Checkup | null;
}

export const DEMO_PERFIS: DemoPerfil[] = [
  {
    nome: 'João',
    descricao: '58 anos · Hipertenso · Ex-fumante',
    idade: 58,
    tags: ['Hipertensão', 'Ex-fumante', 'Sedentário'],
    perfil: {
      uid: 'demo-1',
      nome: 'João (demonstração)',
      dataNascimento: '1966-05-10',
      hipertenso: 'sim',
      diabetico: 'nao',
      tabagismo: 'exFumante',
      alcool: 'ocasionalmente',
      atividadeFisica: 'sedentario',
      alimentacao: 'irregular',
      municipio: 'Caucaia',
    },
    pontos: 150,
    acompanhamentoRegistros: {
      hip_consulta:  daysAgo(240),
      hip_pressao:   daysAgo(240),
      todos_pressao: daysAgo(400),
    },
    vacinasRegistros: {
      dt_adulto:    daysAgo(1800),
      febre_amarela: daysAgo(500),
    },
    checkup: {
      pressaoConhece: true,
      pressaoStatus: 'alta',
      pressaoAlta: 'sim',
      diabetes: 'nao',
      fuma: 'nao',
      alcool: 'asVezes',
      atividadeFisica: false,
      sedentario: 'sim',
      humor: 'neutro',
      peso: 85,
      altura: 172,
      data: new Date(Date.now() - 365 * 2 * 24 * 60 * 60 * 1000),
    },
  },
  {
    nome: 'Carlos',
    descricao: '32 anos · Sem condições crônicas',
    idade: 32,
    tags: ['Ativo', 'Sem condições crônicas'],
    perfil: {
      uid: 'demo-2',
      nome: 'Carlos (demonstração)',
      dataNascimento: '1992-03-15',
      hipertenso: 'nao',
      diabetico: 'nao',
      tabagismo: 'nuncaFumou',
      alcool: 'ocasionalmente',
      atividadeFisica: 'ativo',
      alimentacao: 'saudavel',
      municipio: 'Caucaia',
    },
    pontos: 80,
    acompanhamentoRegistros: {
      todos_pressao: daysAgo(345),
    },
    vacinasRegistros: {
      hepatite_b:    daysAgo(1000),
      dt_adulto:     daysAgo(1500),
      febre_amarela: daysAgo(800),
      triplice_viral: daysAgo(1200),
    },
    checkup: null,
  },
  {
    nome: 'Miguel',
    descricao: '67 anos · Diabético · Hipertenso',
    idade: 67,
    tags: ['Diabetes', 'Hipertensão', 'Idoso', 'Sedentário'],
    perfil: {
      uid: 'demo-3',
      nome: 'Miguel (demonstração)',
      dataNascimento: '1957-08-20',
      hipertenso: 'sim',
      diabetico: 'sim',
      tabagismo: 'nuncaFumou',
      alcool: 'naoConsome',
      atividadeFisica: 'sedentario',
      alimentacao: 'irregular',
      municipio: 'Caucaia',
    },
    pontos: 230,
    acompanhamentoRegistros: {
      hip_consulta:  daysAgo(220),
      hip_pressao:   daysAgo(100),
      diab_consulta: daysAgo(220),
      diab_hbglic:   daysAgo(400),
      idoso_ivcf:    daysAgo(220),
    },
    vacinasRegistros: {
      hepatite_b:   daysAgo(500),
      dt_adulto:    daysAgo(1800),
      influenza:    daysAgo(400),
      covid_19:     daysAgo(200),
    },
    checkup: {
      pressaoConhece: true,
      pressaoStatus: 'alta',
      pressaoAlta: 'sim',
      diabetes: 'sim',
      fuma: 'nao',
      alcool: 'nao',
      atividadeFisica: false,
      sedentario: 'sim',
      humor: 'ruim',
      peso: 92,
      altura: 165,
      data: new Date(Date.now() - 365 * 24 * 60 * 60 * 1000),
    },
  },
  {
    nome: 'Enfermeira',
    descricao: 'Painel da equipe · 10 pacientes fictícios',
    idade: 35,
    tags: ['Profissional de saúde', 'Visualiza o painel'],
    perfil: { uid: 'demo-enf', nome: 'Enfermeira (demonstração)', dataNascimento: '1989-07-15' },
    pontos: 0,
    acompanhamentoRegistros: {},
    vacinasRegistros: {},
    checkup: null,
  },
];

@Injectable({ providedIn: 'root' })
export class DemoService {
  private readonly DEMO_KEY = 'demo_mode';
  private readonly DEMO_PROFILE_KEY = 'demo_profile';
  private readonly PONTOS_KEY = 'previne_homem_pontos';

  get isDemoMode(): boolean {
    return localStorage.getItem(this.DEMO_KEY) === '1';
  }

  get perfilIndex(): number {
    return Number(localStorage.getItem(this.DEMO_PROFILE_KEY) || '1');
  }

  get demoPerfil(): DemoPerfil {
    const idx = Math.max(1, Math.min(4, this.perfilIndex));
    return DEMO_PERFIS[idx - 1];
  }

  get isEnfermeiraDemo(): boolean {
    return this.isDemoMode && this.perfilIndex === 4;
  }

  get perfil(): Perfil {
    return this.demoPerfil.perfil;
  }

  get acompanhamentoRegistros(): Record<string, string> {
    return this.demoPerfil.acompanhamentoRegistros;
  }

  get vacinasRegistros(): Record<string, string> {
    return this.demoPerfil.vacinasRegistros;
  }

  get checkup(): Checkup | null {
    return this.demoPerfil.checkup;
  }

  ativar(index: 1 | 2 | 3 | 4): void {
    localStorage.setItem(this.DEMO_KEY, '1');
    localStorage.setItem(this.DEMO_PROFILE_KEY, String(index));
    if (index <= 3) {
      localStorage.setItem(this.PONTOS_KEY, String(DEMO_PERFIS[index - 1].pontos));
    }
  }

  sair(): void {
    localStorage.removeItem(this.DEMO_KEY);
    localStorage.removeItem(this.DEMO_PROFILE_KEY);
    localStorage.removeItem(this.PONTOS_KEY);
  }
}
