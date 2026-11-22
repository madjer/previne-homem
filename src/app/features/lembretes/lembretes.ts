import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { Auth, authState } from '@angular/fire/auth';
import { PerfilService } from '../../core/services/perfil.service';
import { GamificationService } from '../../core/services/gamification';
import { filtrarRegras } from '../../shared/data/regras-clinicas';
import { take } from 'rxjs';

interface Lembrete {
  texto: string;
  horario: string;
  ativo: boolean;
}

interface AlertaAuto {
  id: string;
  texto: string;
  condicao: string;
  pontos: number;
  confirmado: boolean;
  corBg: string;
  corTexto: string;
  icone: string;
}

@Component({
  standalone: true,
  selector: 'app-lembretes',
  imports: [CommonModule, RouterModule, FormsModule],
  templateUrl: './lembretes.html',
})
export class LembretesComponent implements OnInit {

  novoTexto = '';
  novoHorario = '';
  successMessage = '';
  alertasAuto: AlertaAuto[] = [];

  lembretes: Lembrete[] = [];

  constructor(
    private auth: Auth,
    private perfilService: PerfilService,
    private game: GamificationService,
  ) {}

  ngOnInit() {
    this.carregarLembretes();
    authState(this.auth).pipe(take(1)).subscribe(async user => {
      if (!user) return;
      const perfil: any = await this.perfilService.obterPorUid(user.uid);
      if (perfil) this.alertasAuto = this.gerarAlertas(perfil);
      this.carregarConfirmacoes();
    });
  }

  adicionar() {
    if (!this.novoTexto.trim()) return;
    this.lembretes.push({ texto: this.novoTexto.trim(), horario: this.novoHorario, ativo: true });
    this.novoTexto = '';
    this.novoHorario = '';
    this.salvarLembretes();
    this.successMessage = 'Lembrete adicionado!';
    setTimeout(() => { this.successMessage = ''; }, 2000);
  }

  remover(i: number) {
    this.lembretes.splice(i, 1);
    this.salvarLembretes();
  }

  async confirmarAlerta(alerta: AlertaAuto) {
    if (alerta.confirmado) return;
    alerta.confirmado = true;
    const mesAtual = new Date().toISOString().slice(0, 7);
    await this.game.add('alerta_' + alerta.id + '_' + mesAtual, alerta.pontos, `Alerta confirmado: ${alerta.texto}`);
    this.successMessage = `+${alerta.pontos} pontos! Parabéns por cuidar da sua saúde.`;
    setTimeout(() => { this.successMessage = ''; }, 3000);
  }

  get alertasPendentes(): AlertaAuto[] {
    return this.alertasAuto.filter(a => !a.confirmado);
  }

  get alertasConfirmados(): AlertaAuto[] {
    return this.alertasAuto.filter(a => a.confirmado);
  }

  private gerarAlertas(perfil: any): AlertaAuto[] {
    const condicaoLabel: Record<string, string> = {
      hipertensao: 'Hipertensão', diabetes: 'Diabetes',
      todos: 'Prevenção', idoso: '60+ anos', fumante: 'Tabagismo',
    };
    return filtrarRegras(perfil).map(r => ({
      id: r.chave,
      texto: r.texto,
      condicao: condicaoLabel[r.condicao] || r.condicao,
      pontos: r.pontos,
      confirmado: false,
      corBg: r.corBg,
      corTexto: r.corTexto,
      icone: r.icone,
    }));
  }

  private carregarLembretes() {
    try {
      this.lembretes = JSON.parse(localStorage.getItem('lembretes') || '[]');
    } catch { this.lembretes = []; }
  }

  private salvarLembretes() {
    localStorage.setItem('lembretes', JSON.stringify(this.lembretes));
  }

  private carregarConfirmacoes() {
    const mesAtual = new Date().toISOString().slice(0, 7);
    for (const alerta of this.alertasAuto) {
      alerta.confirmado = this.game.jaFoi('alerta_' + alerta.id + '_' + mesAtual);
    }
  }
}
