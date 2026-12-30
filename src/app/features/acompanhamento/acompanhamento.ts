import { ChangeDetectorRef, Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { Auth, authState } from '@angular/fire/auth';
import { PerfilService } from '../../core/services/perfil.service';
import { AcompanhamentoService } from '../../core/services/acompanhamento.service';
import { ItemAcompanhamento } from '../../shared/models/acompanhamento.model';
import { take } from 'rxjs';

@Component({
  standalone: true,
  selector: 'app-acompanhamento',
  imports: [CommonModule, RouterModule],
  templateUrl: './acompanhamento.html',
})
export class AcompanhamentoComponent implements OnInit {

  items: ItemAcompanhamento[] = [];
  inputAberto: string | null = null;
  dataRegistro = '';
  salvando = false;
  mensagem = '';
  isLoading = true;

  constructor(
    private auth: Auth,
    private perfilService: PerfilService,
    private acompanhamentoService: AcompanhamentoService,
    private cdr: ChangeDetectorRef,
  ) {}

  ngOnInit() {
    authState(this.auth).pipe(take(1)).subscribe(async user => {
      try {
        if (!user) return;
        const perfil = await this.perfilService.obterPorUid(user.uid);
        this.items = await this.acompanhamentoService.obter(perfil);
      } finally {
        this.isLoading = false;
        this.cdr.detectChanges();
      }
    });
  }

  get atrasados(): ItemAcompanhamento[] { return this.items.filter(i => i.status === 'atrasado'); }
  get pendentes():  ItemAcompanhamento[] { return this.items.filter(i => i.status === 'pendente'); }
  get emDia():      ItemAcompanhamento[] { return this.items.filter(i => i.status === 'em_dia'); }

  get hoje(): string {
    return new Date().toISOString().slice(0, 10);
  }

  toggleInput(chave: string) {
    this.inputAberto = this.inputAberto === chave ? null : chave;
    this.dataRegistro = '';
  }

  async confirmar(item: ItemAcompanhamento) {
    if (!this.dataRegistro || this.salvando) return;
    this.salvando = true;
    await this.acompanhamentoService.registrar(item.chave, this.dataRegistro);
    item.ultimaData = this.dataRegistro;
    item.proximaData = this.calcularProxima(this.dataRegistro, item.frequenciaDias);
    item.status = this.calcularStatus(this.dataRegistro, item.frequenciaDias);
    const dataRegistrada = this.dataRegistro;
    this.inputAberto = null;
    this.dataRegistro = '';
    this.salvando = false;
    this.mensagem = `✓ Registrado em ${new Date(dataRegistrada + 'T12:00:00').toLocaleDateString('pt-BR')}`;
    this.cdr.detectChanges();
    setTimeout(() => { this.mensagem = ''; this.cdr.detectChanges(); }, 3000);
  }

  formatarData(data: string | null): string {
    if (!data) return 'Nunca registrado';
    return new Date(data + 'T12:00:00').toLocaleDateString('pt-BR');
  }

  formatarProxima(item: ItemAcompanhamento): string {
    if (!item.proximaData) return '';
    const d = new Date(item.proximaData + 'T12:00:00');
    const hoje = new Date();
    hoje.setHours(0, 0, 0, 0);
    const diff = Math.floor((d.getTime() - hoje.getTime()) / (1000 * 60 * 60 * 24));
    if (diff < 0) return `atrasado há ${Math.abs(diff)} dia${Math.abs(diff) === 1 ? '' : 's'}`;
    if (diff === 0) return 'vence hoje';
    if (diff <= 30) return `próximo em ${diff} dia${diff === 1 ? '' : 's'}`;
    return `próximo em ${d.toLocaleDateString('pt-BR')}`;
  }

  labelStatus(status: string): string {
    if (status === 'em_dia') return 'Em dia';
    if (status === 'pendente') return 'Pendente';
    return 'Atrasado';
  }

  private calcularProxima(ultimaData: string, frequenciaDias: number | null): string | null {
    if (!frequenciaDias) return null;
    const d = new Date(ultimaData);
    d.setDate(d.getDate() + frequenciaDias);
    return d.toISOString().slice(0, 10);
  }

  private calcularStatus(ultimaData: string, frequenciaDias: number | null): 'em_dia' | 'pendente' | 'atrasado' {
    if (!frequenciaDias) return 'pendente';
    const proxima = new Date(ultimaData);
    proxima.setDate(proxima.getDate() + frequenciaDias);
    const hoje = new Date();
    hoje.setHours(0, 0, 0, 0);
    const diff = Math.floor((proxima.getTime() - hoje.getTime()) / (1000 * 60 * 60 * 24));
    if (diff > 30) return 'em_dia';
    if (diff >= 0) return 'pendente';
    return 'atrasado';
  }
}
