import { ChangeDetectorRef, Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { RouterModule } from '@angular/router';
import { Auth, authState } from '@angular/fire/auth';
import { EnfermeiraService, PacienteReal } from '../../core/services/enfermeira.service';
import { DemoService } from '../../core/services/demo.service';
import { filter, take } from 'rxjs';
import { environment } from '../../../environments/environment';

type Aba = 'resumo' | 'pacientes' | 'detalhe' | 'exportar';
type Tela = 'carregando' | 'login' | 'onboarding' | 'painel';
type Risco = 'baixo' | 'moderado' | 'alto' | 'muito_alto';

function ivcfCategoria(score: number): 'baixo' | 'moderado' | 'alto' {
  if (score <= 6) return 'baixo';
  if (score <= 14) return 'moderado';
  return 'alto';
}

function categoriaRisco(p: PacienteReal): Risco {
  const idoso = (p.idade ?? 0) >= 60;
  const temHas = p.hipertenso === 'sim';
  const temDm  = p.diabetico  === 'sim';
  const ivcf   = p.ivcfScore  ?? 0;
  if (idoso) {
    if (ivcf >= 15) return 'muito_alto';
    if (ivcf >= 7 || (temHas && temDm)) return 'alto';
    if (temHas || temDm) return 'moderado';
    return 'baixo';
  }
  if (temHas && temDm) return 'alto';
  if (temHas || temDm) return 'moderado';
  return 'baixo';
}

function prioridade(p: PacienteReal): number {
  const r = categoriaRisco(p);
  if (r === 'muito_alto') return 0;
  if (r === 'alto')       return 1;
  if (r === 'moderado')   return 2;
  return 3;
}

const IVCF_LABELS = {
  baixo:    { label: 'Baixo risco',    cor: 'text-green-700',  bg: 'bg-green-100' },
  moderado: { label: 'Risco moderado', cor: 'text-yellow-700', bg: 'bg-yellow-100' },
  alto:     { label: 'Risco alto',     cor: 'text-red-700',    bg: 'bg-red-100' },
};

const RISCO_LABELS: Record<Risco, { label: string; cor: string; bg: string }> = {
  baixo:      { label: 'Baixo risco',      cor: 'text-green-700',   bg: 'bg-green-100' },
  moderado:   { label: 'Risco moderado',   cor: 'text-yellow-700',  bg: 'bg-yellow-100' },
  alto:       { label: 'Risco alto',       cor: 'text-red-700',     bg: 'bg-red-100' },
  muito_alto: { label: 'Risco muito alto', cor: 'text-red-800',     bg: 'bg-red-200' },
};

const DEMO_PACIENTES: PacienteReal[] = [
  { uid: 'd1',  nome: 'Anderson Costa',   email: '', idade: 28, hipertenso: 'nao',  diabetico: 'nao',  tabagista: 'sim',  sedentario: 'nao',  municipio: 'Caucaia' },
  { uid: 'd2',  nome: 'Rafael Moura',     email: '', idade: 35, hipertenso: 'nao',  diabetico: 'nao',  tabagista: 'nao',  sedentario: 'sim',  municipio: 'Caucaia' },
  { uid: 'd3',  nome: 'Paulo Ferreira',   email: '', idade: 42, hipertenso: 'nao',  diabetico: 'nao',  tabagista: 'nao',  sedentario: 'nao',  municipio: 'Caucaia' },
  { uid: 'd4',  nome: 'Marcos Silva',     email: '', idade: 50, hipertenso: 'nao',  diabetico: 'nao',  tabagista: 'nao',  sedentario: 'sim',  depressaoAnsiedade: 'sim', municipio: 'Caucaia' },
  { uid: 'd5',  nome: 'José Oliveira',    email: '', idade: 55, hipertenso: 'sim',  diabetico: 'nao',  tabagista: 'nao',  sedentario: 'sim',  municipio: 'Caucaia', peso: 88, altura: 170 },
  { uid: 'd6',  nome: 'Carlos Lima',      email: '', idade: 48, hipertenso: 'nao',  diabetico: 'sim',  tabagista: 'nao',  sedentario: 'sim',  municipio: 'Caucaia', peso: 95, altura: 175 },
  { uid: 'd7',  nome: 'Antônio Souza',    email: '', idade: 52, hipertenso: 'sim',  diabetico: 'sim',  tabagista: 'nao',  sedentario: 'sim',  municipio: 'Caucaia', peso: 102, altura: 168 },
  { uid: 'd8',  nome: 'Roberto Nunes',    email: '', idade: 65, hipertenso: 'sim',  diabetico: 'nao',  tabagista: 'nao',  sedentario: 'sim',  municipio: 'Caucaia', ivcfScore: 4,  peso: 78, altura: 165 },
  { uid: 'd9',  nome: 'Benedito Costa',   email: '', idade: 71, hipertenso: 'sim',  diabetico: 'sim',  tabagista: 'nao',  sedentario: 'sim',  municipio: 'Caucaia', ivcfScore: 11, peso: 83, altura: 162 },
  { uid: 'd10', nome: 'Geraldo Pinto',    email: '', idade: 78, hipertenso: 'sim',  diabetico: 'sim',  tabagista: 'sim',  sedentario: 'sim',  depressaoAnsiedade: 'sim', municipio: 'Caucaia', ivcfScore: 19, peso: 72, altura: 160 },
];

@Component({
  standalone: true,
  selector: 'app-painel-enfermeira',
  imports: [CommonModule, FormsModule, RouterModule],
  templateUrl: './painel-enfermeira.html',
})
export class PainelEnfermeiraComponent implements OnInit {

  tela: Tela = 'carregando';
  aba: Aba = 'resumo';
  erroMsg = '';
  readonly dadosReais = environment.dadosReaisPainel;

  // Onboarding
  codigoEquipe    = '';
  nomeEquipe      = '';
  codigoConvite   = '';
  roleSelecionada: 'enfermeira' | 'acs' = 'enfermeira';
  salvandoRole    = false;
  equipeJaExiste  = false;
  verificandoEquipe = false;

  // Geração de convite
  conviteGerado   = '';
  gerandoConvite  = false;

  // Dados do painel
  nomeEquipeAtual = '';
  pacientes: PacienteReal[] = [];
  carregandoPacientes = false;
  pacienteSelecionado: PacienteReal | null = null;
  filtroCondicao = '';
  copiado = false;

  IVCF_LABELS = IVCF_LABELS;
  RISCO_LABELS = RISCO_LABELS;
  ivcfCategoria = ivcfCategoria;
  categoriaRisco = categoriaRisco;

  constructor(
    private auth: Auth,
    private svc: EnfermeiraService,
    private demo: DemoService,
    private cdr: ChangeDetectorRef,
  ) {}

  ngOnInit() {
    if (this.demo.isEnfermeiraDemo) {
      this.nomeEquipeAtual = 'Equipe Azul — UBS Central (demonstração)';
      this.pacientes = [...DEMO_PACIENTES].sort((a, b) => prioridade(a) - prioridade(b));
      this.tela = 'painel';
      this.cdr.detectChanges();
      return;
    }

    authState(this.auth).pipe(filter(u => !!u), take(1)).subscribe(async () => {
      try {
        const { role, equipeId } = await this.svc.getRole();
        if (role === 'enfermeira' || role === 'acs') {
          await this.carregarPainel(equipeId!);
        } else {
          this.tela = 'onboarding';
        }
      } catch {
        this.tela = 'onboarding';
      }
      this.cdr.detectChanges();
    });

    authState(this.auth).pipe(take(1)).subscribe(user => {
      if (!user) { this.tela = 'login'; this.cdr.detectChanges(); }
    });
  }

  async carregarPainel(equipeId: string) {
    this.tela = 'carregando';
    this.carregandoPacientes = true;
    try {
      const equipe = await this.svc.getEquipe(equipeId);
      this.nomeEquipeAtual = equipe?.nome || equipeId;
      this.pacientes = (await this.svc.getPacientes(equipeId))
        .sort((a, b) => prioridade(a) - prioridade(b));
      this.tela = 'painel';
    } catch (e: any) {
      this.erroMsg = e?.message || 'Erro ao carregar pacientes.';
      this.tela = 'painel';
    } finally {
      this.carregandoPacientes = false;
      this.cdr.detectChanges();
    }
  }

  async verificarEquipe() {
    if (!this.codigoEquipe.trim()) return;
    this.verificandoEquipe = true;
    this.cdr.detectChanges();
    try {
      this.equipeJaExiste = await this.svc.equipeExiste(this.codigoEquipe.trim());
    } finally {
      this.verificandoEquipe = false;
      this.cdr.detectChanges();
    }
  }

  async registrar() {
    if (!this.codigoEquipe.trim()) { this.erroMsg = 'Informe o código da equipe.'; return; }
    if (this.equipeJaExiste && !this.codigoConvite.trim()) {
      this.erroMsg = 'Essa equipe já existe. Informe o código de convite.';
      return;
    }
    this.salvandoRole = true;
    this.erroMsg = '';
    try {
      await this.svc.registrarProfissional(
        this.codigoEquipe.trim(),
        this.nomeEquipe.trim(),
        this.roleSelecionada,
        this.codigoConvite.trim() || undefined,
      );
      await this.carregarPainel(this.codigoEquipe.trim());
    } catch (e: any) {
      this.erroMsg = e?.message || 'Erro ao registrar. Tente novamente.';
    } finally {
      this.salvandoRole = false;
      this.cdr.detectChanges();
    }
  }

  async gerarConvite() {
    this.gerandoConvite = true;
    this.conviteGerado  = '';
    this.erroMsg        = '';
    this.cdr.detectChanges();
    try {
      this.conviteGerado = await this.svc.gerarConvite('enfermeira');
    } catch (e: any) {
      this.erroMsg = e?.message || 'Erro ao gerar convite.';
    } finally {
      this.gerandoConvite = false;
      this.cdr.detectChanges();
    }
  }

  copiarConvite() {
    navigator.clipboard.writeText(this.conviteGerado).catch(() => {});
  }

  get pacientesFiltrados(): PacienteReal[] {
    if (!this.filtroCondicao) return this.pacientes;
    return this.pacientes.filter(p => (p as any)[this.filtroCondicao] === 'sim');
  }

  readonly riscoOrdem: Risco[] = ['muito_alto', 'alto', 'moderado', 'baixo'];

  get resumo() {
    const t = this.pacientes;
    return {
      total:      t.length,
      hipertenso: t.filter(p => p.hipertenso === 'sim').length,
      diabetico:  t.filter(p => p.diabetico === 'sim').length,
      idosos:     t.filter(p => (p.idade ?? 0) >= 60).length,
      semIdade:   t.filter(p => p.idade === null).length,
    };
  }

  get resumoPorRisco(): Record<Risco, number> {
    const r: Record<Risco, number> = { muito_alto: 0, alto: 0, moderado: 0, baixo: 0 };
    for (const p of this.pacientes) r[categoriaRisco(p)]++;
    return r;
  }

  countByRisco(r: Risco): number {
    return this.resumoPorRisco[r];
  }

  condicaoLabel(c: string): string {
    const m: Record<string, string> = {
      hipertenso: 'HAS', diabetico: 'DM', tabagista: 'Tabagismo',
      sedentario: 'Sedentarismo', depressaoAnsiedade: 'Saúde mental',
    };
    return m[c] ?? c;
  }

  condicaoCor(c: string): string {
    const m: Record<string, string> = {
      hipertenso: 'bg-red-100 text-red-700',
      diabetico:  'bg-orange-100 text-orange-700',
      tabagista:  'bg-gray-200 text-gray-700',
      sedentario: 'bg-yellow-100 text-yellow-700',
      depressaoAnsiedade: 'bg-purple-100 text-purple-700',
    };
    return m[c] ?? 'bg-blue-100 text-blue-700';
  }

  prioridadeBorda(p: PacienteReal): string {
    const r = categoriaRisco(p);
    if (r === 'muito_alto') return 'border-l-red-600';
    if (r === 'alto')       return 'border-l-red-400';
    if (r === 'moderado')   return 'border-l-yellow-400';
    return 'border-l-gray-200';
  }

  condicoesDoPaciente(p: PacienteReal): string[] {
    return (['hipertenso','diabetico','tabagista','sedentario','depressaoAnsiedade'] as const)
      .filter(c => (p as any)[c] === 'sim');
  }

  abrirDetalhe(p: PacienteReal) {
    this.pacienteSelecionado = p;
    this.aba = 'detalhe';
  }

  textoExportar(): string {
    const data = new Date().toLocaleDateString('pt-BR');
    let txt = `LISTA DE VISITAS — ${data}\n`;
    txt += `Equipe: ${this.nomeEquipeAtual}\n`;
    txt += `Autorrelato para triagem — compartilhamento consentido pelo paciente\n\n`;
    this.pacientesFiltrados.forEach((p, i) => {
      txt += `${i+1}. ${p.nome}`;
      if (p.idade) txt += ` — ${p.idade} anos`;
      if (p.municipio) txt += ` — ${p.municipio}`;
      txt += '\n';
      const conds = this.condicoesDoPaciente(p);
      if (conds.length) txt += `   Condições: ${conds.map(c => this.condicaoLabel(c)).join(', ')}\n`;
      txt += '\n';
    });
    return txt;
  }

  copiarExportar() {
    navigator.clipboard.writeText(this.textoExportar()).catch(() => {});
    this.copiado = true;
    setTimeout(() => { this.copiado = false; this.cdr.detectChanges(); }, 2000);
  }
}
