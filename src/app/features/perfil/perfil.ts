import { ChangeDetectorRef, Component, OnDestroy, OnInit } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { CommonModule } from '@angular/common';
import { RouterModule, Router } from '@angular/router';
import { PerfilService } from '../../core/services/perfil.service';
import { GamificationService } from '../../core/services/gamification';
import { EnfermeiraService } from '../../core/services/enfermeira.service';
import { Auth, authState, updateProfile, User } from '@angular/fire/auth';
import { Subject, takeUntil, take, filter } from 'rxjs';

@Component({
  standalone: true,
  selector: 'app-perfil',
  imports: [CommonModule, FormsModule, RouterModule],
  templateUrl: './perfil.html',
})
export class PerfilComponent implements OnInit, OnDestroy {

  perfil: any = {};
  userName = '';
  userEmail = '';
  isLoginGoogle = false;
  isLoading = true;
  isSaving = false;
  successMessage = '';
  errorMessage = '';
  consentimentoAtivo = false;
  erroConsentimento = '';
  private primeiroSalvamento = false;
  private currentUser: User | null = null;
  private destroy$ = new Subject<void>();

  condicoesSaude = [
    { campo: 'hipertenso',        label: 'Hipertensão arterial',      opcoes: [{v:'sim',l:'Sim'},{v:'nao',l:'Não'},{v:'naoSei',l:'Não sei'}] },
    { campo: 'diabetico',         label: 'Diabetes mellitus',         opcoes: [{v:'sim',l:'Sim'},{v:'nao',l:'Não'},{v:'naoSei',l:'Não sei'}] },
    { campo: 'doencaCardiaca',    label: 'Doença cardíaca',           opcoes: [{v:'sim',l:'Sim'},{v:'nao',l:'Não'},{v:'naoSei',l:'Não sei'}] },
    { campo: 'colesterolElevado', label: 'Colesterol elevado',        opcoes: [{v:'sim',l:'Sim'},{v:'nao',l:'Não'},{v:'naoSei',l:'Não sei'}] },
    { campo: 'depressaoAnsiedade',label: 'Depressão ou ansiedade',    opcoes: [{v:'sim',l:'Sim'},{v:'nao',l:'Não'},{v:'naoSei',l:'Não sei'}] },
    { campo: 'cancer',            label: 'Histórico de câncer',       opcoes: [{v:'sim',l:'Sim'},{v:'nao',l:'Não'}] },
  ];

  constructor(
    private service: PerfilService,
    private game: GamificationService,
    private enfermeiraService: EnfermeiraService,
    private router: Router,
    private auth: Auth,
    private cdr: ChangeDetectorRef,
  ) {}

  ngOnInit() {
    authState(this.auth).pipe(filter(u => !!u), take(1), takeUntil(this.destroy$)).subscribe(async user => {
      if (!user) { this.isLoading = false; this.cdr.detectChanges(); return; }
      this.currentUser = user;
      this.isLoginGoogle = user.providerData.some(p => p.providerId === 'google.com');
      this.userName = user.displayName || '';
      this.userEmail = user.email || '';
      this.isLoading = true;
      try {
        const data: any = await this.service.obterPorUid(user.uid);
        this.primeiroSalvamento = !data;
        this.perfil = data
          ? { ...data, dataNascimento: this.normalizeDateInput(data.dataNascimento) }
          : { dataNascimento: '', peso: null, altura: null };
        this.consentimentoAtivo = data?.consentimento?.ativo === true;
      } finally {
        this.isLoading = false;
        this.cdr.detectChanges();
      }
    });
  }

  ngOnDestroy() {
    this.destroy$.next();
    this.destroy$.complete();
  }

  get idadeTexto(): string {
    const idade = this.calcularIdade(this.perfil?.dataNascimento);
    if (idade === null) return '';
    if (idade >= 60) return `${idade} anos — Idoso`;
    return `${idade} anos`;
  }

  async salvar() {
    if (this.isSaving) return;
    this.isSaving = true;
    this.errorMessage = '';
    this.cdr.detectChanges();
    try {
      const user = this.currentUser ?? this.auth.currentUser;
      if (!user) {
        this.errorMessage = 'Sessão expirada. Faça login novamente.';
        return;
      }
      if (!this.isLoginGoogle && this.userName !== (user.displayName || '')) {
        await updateProfile(user, { displayName: this.userName });
      }
      await this.service.salvar({ ...this.perfil, nome: this.userName });
      const mesAtual = new Date().toISOString().slice(0, 7);
      const chave = this.primeiroSalvamento ? 'perfil_primeira_vez' : 'perfil_update_' + mesAtual;
      const pontos = this.primeiroSalvamento ? 50 : 10;
      await this.game.add(chave, pontos, this.primeiroSalvamento ? 'Perfil de saúde preenchido pela primeira vez' : 'Perfil de saúde atualizado');
      this.primeiroSalvamento = false;
      this.successMessage = 'Perfil salvo com sucesso!';
      setTimeout(() => {
        this.successMessage = '';
        this.cdr.detectChanges();
        this.router.navigate(['/']);
      }, 2000);
    } catch (err: any) {
      this.errorMessage = this.traduzirErro(err);
    } finally {
      this.isSaving = false;
      this.cdr.detectChanges();
    }
  }

  private traduzirErro(err: any): string {
    const msg: string = err?.message || err?.code || '';
    if (msg.includes('permission') || msg.includes('insufficient')) {
      return 'Sem permissão para salvar. Tente sair e entrar novamente.';
    }
    if (msg.includes('network') || msg.includes('unavailable')) {
      return 'Sem conexão. Verifique sua internet e tente novamente.';
    }
    if (msg.includes('not-found') || msg.includes('unauthenticated')) {
      return 'Sessão expirada. Faça login novamente.';
    }
    return 'Erro ao salvar perfil. Tente novamente.';
  }

  async toggleConsentimento() {
    this.erroConsentimento = '';
    const novoEstado = !this.consentimentoAtivo;
    try {
      await this.enfermeiraService.consentir(novoEstado);
      this.consentimentoAtivo = novoEstado;
    } catch (e: any) {
      this.erroConsentimento = e?.message || 'Erro ao atualizar consentimento.';
    }
    this.cdr.detectChanges();
  }

  private calcularIdade(dataNascimento: string): number | null {
    if (!dataNascimento || typeof dataNascimento !== 'string') return null;
    const parts = dataNascimento.split('-').map(Number);
    if (parts.length !== 3 || parts.some(n => Number.isNaN(n))) return null;
    const birth = new Date(Date.UTC(parts[0], parts[1] - 1, parts[2]));
    const hoje = new Date();
    const todayUtc = new Date(Date.UTC(hoje.getUTCFullYear(), hoje.getUTCMonth(), hoje.getUTCDate()));
    let age = todayUtc.getUTCFullYear() - birth.getUTCFullYear();
    const m = todayUtc.getUTCMonth() - birth.getUTCMonth();
    if (m < 0 || (m === 0 && todayUtc.getUTCDate() < birth.getUTCDate())) age--;
    return age >= 0 ? age : null;
  }

  private normalizeDateInput(value: any): string {
    if (!value) return '';
    if (typeof value === 'string') return value;
    if (value instanceof Date) return value.toISOString().slice(0, 10);
    if (typeof value?.toDate === 'function') {
      const d = value.toDate();
      return d instanceof Date ? d.toISOString().slice(0, 10) : '';
    }
    return '';
  }
}
