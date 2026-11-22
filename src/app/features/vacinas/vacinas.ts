import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { Auth, authState } from '@angular/fire/auth';
import { PerfilService } from '../../core/services/perfil.service';
import { VacinasService } from '../../core/services/vacinas.service';
import { ItemVacina } from '../../shared/models/vacina.model';
import { take } from 'rxjs';

@Component({
  standalone: true,
  selector: 'app-vacinas',
  imports: [CommonModule, RouterModule],
  templateUrl: './vacinas.html',
})
export class VacinasComponent implements OnInit {
  items: ItemVacina[] = [];
  inputAberto: string | null = null;
  dataRegistro = '';
  salvando = false;
  mensagem = '';
  isLoading = true;

  constructor(
    private auth: Auth,
    private perfilService: PerfilService,
    public vacinasService: VacinasService,
  ) {}

  ngOnInit() {
    authState(this.auth).pipe(take(1)).subscribe(async user => {
      if (!user) { this.isLoading = false; return; }
      const perfil = await this.perfilService.obterPorUid(user.uid);
      this.items = await this.vacinasService.obter(perfil);
      this.isLoading = false;
    });
  }

  get atrasadas(): ItemVacina[] { return this.items.filter(i => i.status === 'atrasado'); }
  get pendentes():  ItemVacina[] { return this.items.filter(i => i.status === 'pendente'); }
  get emDia():      ItemVacina[] { return this.items.filter(i => i.status === 'em_dia'); }

  get hoje(): string { return new Date().toISOString().slice(0, 10); }

  toggleInput(chave: string) {
    this.inputAberto = this.inputAberto === chave ? null : chave;
    this.dataRegistro = '';
  }

  async confirmar(item: ItemVacina) {
    if (!this.dataRegistro || this.salvando) return;
    this.salvando = true;
    await this.vacinasService.registrar(item.chave, this.dataRegistro);
    item.ultimaData = this.dataRegistro;
    item.status = this.calcularStatus(this.dataRegistro, item.frequenciaDias);
    this.inputAberto = null;
    this.dataRegistro = '';
    this.salvando = false;
    this.mensagem = `✓ Registrado em ${new Date(this.dataRegistro + 'T12:00:00').toLocaleDateString('pt-BR')}`;
    setTimeout(() => { this.mensagem = ''; }, 3000);
  }

  formatarData(data: string | null): string {
    if (!data) return 'Nunca registrado';
    return new Date(data + 'T12:00:00').toLocaleDateString('pt-BR');
  }

  labelStatus(status: string): string {
    if (status === 'em_dia') return 'Em dia';
    if (status === 'pendente') return 'Pendente';
    return 'Atrasado';
  }

  private calcularStatus(ultimaData: string, frequenciaDias: number | null): 'em_dia' | 'pendente' | 'atrasado' {
    if (!frequenciaDias) return 'em_dia';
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
