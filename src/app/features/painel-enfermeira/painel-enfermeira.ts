import { Component, computed, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { RouterModule } from '@angular/router';

export interface Paciente {
  id: string;
  nome: string;
  idade: number;
  sexo: string;
  microarea: string;
  condicoes: string[];
  ultimoCheckup: string | null;
  ivcf20: number | null;
  observacao: string;
}

const IVCF_LABELS: Record<string, { label: string; cor: string; bg: string }> = {
  baixo:    { label: 'Baixo risco',    cor: 'text-green-700',  bg: 'bg-green-100' },
  moderado: { label: 'Risco moderado', cor: 'text-yellow-700', bg: 'bg-yellow-100' },
  alto:     { label: 'Risco alto',     cor: 'text-red-700',    bg: 'bg-red-100' },
};

function ivcfCategoria(score: number): 'baixo' | 'moderado' | 'alto' {
  if (score <= 6) return 'baixo';
  if (score <= 14) return 'moderado';
  return 'alto';
}

function prioridade(p: Paciente): number {
  if (p.ivcf20 !== null && ivcfCategoria(p.ivcf20) === 'alto') return 0;
  if (p.ivcf20 !== null && ivcfCategoria(p.ivcf20) === 'moderado') return 1;
  if (p.condicoes.includes('hipertenso') && p.condicoes.includes('diabetico')) return 2;
  if (p.condicoes.includes('hipertenso') || p.condicoes.includes('diabetico')) return 3;
  return 4;
}

const PACIENTES_DEMO: Paciente[] = [
  { id: '1',  nome: 'José Aparecido S.',   idade: 72, sexo: 'M', microarea: '1', condicoes: ['hipertenso', 'diabetico'],  ultimoCheckup: '2024-03-10', ivcf20: 18, observacao: 'Dificuldade para caminhar. Mora sozinho.' },
  { id: '2',  nome: 'Manuel F. Lima',       idade: 68, sexo: 'M', microarea: '2', condicoes: ['hipertenso'],               ultimoCheckup: '2024-09-05', ivcf20: 9,  observacao: 'Boa adesão à medicação.' },
  { id: '3',  nome: 'Antônio C. Rocha',     idade: 45, sexo: 'M', microarea: '1', condicoes: ['diabetico', 'tabagista'],   ultimoCheckup: '2024-11-01', ivcf20: null, observacao: 'Tabagista há 20 anos. Encaminhar CAPS.' },
  { id: '4',  nome: 'Francisco J. Melo',    idade: 63, sexo: 'M', microarea: '3', condicoes: ['hipertenso'],               ultimoCheckup: null,          ivcf20: 5,  observacao: 'Sem check-up nos últimos 12 meses.' },
  { id: '5',  nome: 'Carlos E. Pinto',      idade: 38, sexo: 'M', microarea: '2', condicoes: ['sedentario'],               ultimoCheckup: '2024-10-20', ivcf20: null, observacao: 'IMC elevado. Encaminhar NASF.' },
  { id: '6',  nome: 'Paulo S. Ferreira',    idade: 55, sexo: 'M', microarea: '4', condicoes: ['hipertenso', 'tabagista'],  ultimoCheckup: '2024-08-14', ivcf20: null, observacao: 'Pressão descompensada em última consulta.' },
  { id: '7',  nome: 'João B. Nunes',         idade: 79, sexo: 'M', microarea: '3', condicoes: ['hipertenso', 'diabetico'],  ultimoCheckup: '2024-02-28', ivcf20: 22, observacao: 'Queda há 2 meses. Familiar acompanha.' },
  { id: '8',  nome: 'Raimundo A. Costa',    idade: 61, sexo: 'M', microarea: '1', condicoes: ['diabetico'],               ultimoCheckup: '2024-07-11', ivcf20: 4,  observacao: 'Glicemia controlada. Aderente.' },
  { id: '9',  nome: 'Marcos V. Almeida',    idade: 42, sexo: 'M', microarea: '4', condicoes: [],                          ultimoCheckup: '2024-11-10', ivcf20: null, observacao: 'Sem condições crônicas. Check-up em dia.' },
  { id: '10', nome: 'Pedro H. Carvalho',    idade: 50, sexo: 'M', microarea: '2', condicoes: ['hipertenso'],               ultimoCheckup: '2024-05-22', ivcf20: null, observacao: 'Irregular nas consultas.' },
  { id: '11', nome: 'Luís A. Barbosa',      idade: 74, sexo: 'M', microarea: '4', condicoes: ['hipertenso', 'diabetico'],  ultimoCheckup: '2024-10-01', ivcf20: 11, observacao: 'Risco moderado. Visita domiciliar pendente.' },
  { id: '12', nome: 'Roberto C. Dias',      idade: 33, sexo: 'M', microarea: '3', condicoes: ['tabagista', 'sedentario'], ultimoCheckup: null,          ivcf20: null, observacao: 'Jovem com hábitos de risco. Sem check-up.' },
];

@Component({
  standalone: true,
  selector: 'app-painel-enfermeira',
  imports: [CommonModule, FormsModule, RouterModule],
  templateUrl: './painel-enfermeira.html',
})
export class PainelEnfermeiraComponent {

  readonly microareas = ['Todas', '1', '2', '3', '4'];
  readonly condicoesFiltro = [
    { campo: 'hipertenso',  label: 'Hipertensão' },
    { campo: 'diabetico',   label: 'Diabetes' },
    { campo: 'tabagista',   label: 'Tabagismo' },
    { campo: 'sedentario',  label: 'Sedentarismo' },
  ];

  filtroMicroarea = signal('Todas');
  filtroCondicao  = signal('');
  abaAtiva        = signal<'resumo' | 'pacientes' | 'detalhe' | 'exportar'>('resumo');
  pacienteSelecionado = signal<Paciente | null>(null);

  readonly pacientesFiltrados = computed(() => {
    let lista = [...PACIENTES_DEMO].sort((a, b) => prioridade(a) - prioridade(b));
    if (this.filtroMicroarea() !== 'Todas') {
      lista = lista.filter(p => p.microarea === this.filtroMicroarea());
    }
    if (this.filtroCondicao()) {
      lista = lista.filter(p => p.condicoes.includes(this.filtroCondicao()));
    }
    return lista;
  });

  readonly resumo = computed(() => {
    const todos = PACIENTES_DEMO;
    return {
      total:      todos.length,
      hipertenso: todos.filter(p => p.condicoes.includes('hipertenso')).length,
      diabetico:  todos.filter(p => p.condicoes.includes('diabetico')).length,
      ivcfAlto:   todos.filter(p => p.ivcf20 !== null && ivcfCategoria(p.ivcf20) === 'alto').length,
      ivcfMod:    todos.filter(p => p.ivcf20 !== null && ivcfCategoria(p.ivcf20) === 'moderado').length,
      semCheckup: todos.filter(p => !p.ultimoCheckup).length,
    };
  });

  ivcfCategoria = ivcfCategoria;
  IVCF_LABELS   = IVCF_LABELS;

  condicaoLabel(c: string): string {
    const map: Record<string, string> = {
      hipertenso: 'Hipertensão', diabetico: 'Diabetes',
      tabagista: 'Tabagismo', sedentario: 'Sedentarismo',
    };
    return map[c] ?? c;
  }

  condicaoCor(c: string): string {
    const map: Record<string, string> = {
      hipertenso: 'bg-red-100 text-red-700',
      diabetico:  'bg-orange-100 text-orange-700',
      tabagista:  'bg-gray-200 text-gray-700',
      sedentario: 'bg-yellow-100 text-yellow-700',
    };
    return map[c] ?? 'bg-blue-100 text-blue-700';
  }

  prioridadeCor(p: Paciente): string {
    const pr = prioridade(p);
    if (pr <= 1) return 'border-l-red-500';
    if (pr === 2) return 'border-l-orange-400';
    if (pr === 3) return 'border-l-yellow-400';
    return 'border-l-gray-200';
  }

  abrirDetalhe(p: Paciente) {
    this.pacienteSelecionado.set(p);
    this.abaAtiva.set('detalhe');
  }

  textoExportar(): string {
    const lista = this.pacientesFiltrados();
    const data = new Date().toLocaleDateString('pt-BR');
    let txt = `LISTA DE VISITAS — ${data}\n`;
    txt += `Dados fictícios para demonstração — autorrelato para triagem\n`;
    txt += `Microárea: ${this.filtroMicroarea()} | Filtro: ${this.filtroCondicao() || 'nenhum'}\n\n`;
    lista.forEach((p, i) => {
      txt += `${i + 1}. ${p.nome} — ${p.idade} anos — Microárea ${p.microarea}\n`;
      if (p.condicoes.length) txt += `   Condições: ${p.condicoes.map(c => this.condicaoLabel(c)).join(', ')}\n`;
      if (p.ivcf20 !== null) txt += `   IVCF-20: ${p.ivcf20} pts (${IVCF_LABELS[ivcfCategoria(p.ivcf20)].label})\n`;
      if (p.observacao) txt += `   Obs: ${p.observacao}\n`;
      txt += '\n';
    });
    return txt;
  }

  copiarExportar() {
    navigator.clipboard.writeText(this.textoExportar()).catch(() => {});
    this.copiado = true;
    setTimeout(() => { this.copiado = false; }, 2000);
  }

  copiado = false;
}
