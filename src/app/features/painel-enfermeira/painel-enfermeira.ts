import { ChangeDetectorRef, Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { RouterModule } from '@angular/router';
import { Auth, authState } from '@angular/fire/auth';
import { EnfermeiraService, PacienteReal } from '../../core/services/enfermeira.service';
import { filter, take } from 'rxjs';
import { environment } from '../../../environments/environment';

type Aba = 'resumo' | 'pacientes' | 'detalhe' | 'exportar';
type Tela = 'carregando' | 'login' | 'onboarding' | 'painel';

function ivcfCategoria(score: number): 'baixo' | 'moderado' | 'alto' {
  if (score <= 6) return 'baixo';
  if (score <= 14) return 'moderado';
  return 'alto';
}

function prioridade(p: PacienteReal): number {
  const temHas = p.hipertenso === 'sim';
  const temDm  = p.diabetico === 'sim';
  const idoso  = (p.idade ?? 0) >= 60;
  if (idoso) return 0;
  if (temHas && temDm) return 1;
  if (temHas || temDm) return 2;
  return 3;
}

const IVCF_LABELS = {
  baixo:    { label: 'Baixo risco',    cor: 'text-green-700',  bg: 'bg-green-100' },
  moderado: { label: 'Risco moderado', cor: 'text-yellow-700', bg: 'bg-yellow-100' },
  alto:     { label: 'Risco alto',     cor: 'text-red-700',    bg: 'bg-red-100' },
};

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
  ivcfCategoria = ivcfCategoria;

  constructor(
    private auth: Auth,
    private svc: EnfermeiraService,
    private cdr: ChangeDetectorRef,
  ) {}

  ngOnInit() {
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
    const pr = prioridade(p);
    if (pr === 0) return 'border-l-orange-400';
    if (pr === 1) return 'border-l-red-400';
    if (pr === 2) return 'border-l-yellow-400';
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
