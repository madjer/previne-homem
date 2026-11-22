import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { GamificationService } from '../../core/services/gamification';

interface Recompensa {
  id: string;
  titulo: string;
  descricao: string;
  icone: string;
  custo: number;
  tipo: 'parceria' | 'simbolico';
  corBg: string;
  corIcone: string;
  resgatada?: boolean;
}

@Component({
  standalone: true,
  selector: 'app-lojinha',
  imports: [CommonModule, RouterModule],
  templateUrl: './lojinha.html',
})
export class LojinhaComponent implements OnInit {

  pontos = 0;
  mensagem = '';
  mensagemTipo: 'sucesso' | 'erro' = 'sucesso';
  dataConsulta = '';
  dataExame = '';

  recompensas: Recompensa[] = [
    {
      id: 'desconto_parceiro',
      titulo: 'Desconto em parceiros',
      descricao: 'Desconto em padarias e farmácias parceiras (recompensa ilustrativa)',
      icone: '🛒',
      custo: 80,
      tipo: 'parceria',
      corBg: 'bg-blue-50',
      corIcone: 'text-blue-500',
    },
    {
      id: 'desconto_academia',
      titulo: 'Desconto em academia',
      descricao: 'Cupom de desconto em academias parceiras (recompensa ilustrativa)',
      icone: '💪',
      custo: 120,
      tipo: 'parceria',
      corBg: 'bg-orange-50',
      corIcone: 'text-orange-600',
    },
    {
      id: 'vale_alimentacao',
      titulo: 'Vale-alimentação saudável',
      descricao: 'Vale para mercado parceiro — produtos saudáveis (recompensa ilustrativa)',
      icone: '🥗',
      custo: 150,
      tipo: 'parceria',
      corBg: 'bg-emerald-50',
      corIcone: 'text-emerald-600',
    },
    {
      id: 'certificado',
      titulo: 'Certificado de Saúde',
      descricao: 'Certificado digital de compromisso com a sua saúde',
      icone: '🎓',
      custo: 200,
      tipo: 'simbolico',
      corBg: 'bg-purple-50',
      corIcone: 'text-purple-600',
    },
  ];

  constructor(private game: GamificationService) {}

  ngOnInit() {
    this.pontos = this.game.pontos;
    const resgatadas: string[] = JSON.parse(localStorage.getItem('lojinha_resgatadas') || '[]');
    for (const r of this.recompensas) {
      r.resgatada = resgatadas.includes(r.id);
    }
  }

  get consultaRegistradaEsseMes(): boolean {
    return this.game.jaFoi('consulta_ubs_' + this.mesAtual());
  }

  get exameRegistradoEsseMes(): boolean {
    return this.game.jaFoi('exame_prev_' + this.mesAtual());
  }

  get hoje(): string {
    return new Date().toISOString().slice(0, 10);
  }

  async registrarConsulta() {
    if (this.consultaRegistradaEsseMes || !this.dataConsulta) return;
    await this.game.add('consulta_ubs_' + this.mesAtual(), 30, 'Consulta na UBS registrada');
    this.dataConsulta = '';
    this.pontos = this.game.pontos;
    this.mensagem = '🏥 Consulta registrada! +30 pontos adicionados.';
    this.mensagemTipo = 'sucesso';
    setTimeout(() => { this.mensagem = ''; }, 3000);
  }

  async registrarExame() {
    if (this.exameRegistradoEsseMes || !this.dataExame) return;
    await this.game.add('exame_prev_' + this.mesAtual(), 20, 'Exame preventivo registrado');
    this.dataExame = '';
    this.pontos = this.game.pontos;
    this.mensagem = '🔬 Exame registrado! +20 pontos adicionados.';
    this.mensagemTipo = 'sucesso';
    setTimeout(() => { this.mensagem = ''; }, 3000);
  }

  private mesAtual(): string {
    return new Date().toISOString().slice(0, 7);
  }

  async resgatar(r: Recompensa) {
    if (r.resgatada || this.pontos < r.custo) return;

    await this.game.gastar(r.custo, r.titulo);
    this.pontos = this.game.pontos;
    r.resgatada = true;

    const resgatadas: string[] = JSON.parse(localStorage.getItem('lojinha_resgatadas') || '[]');
    resgatadas.push(r.id);
    localStorage.setItem('lojinha_resgatadas', JSON.stringify(resgatadas));

    this.mensagem = r.tipo === 'simbolico'
      ? `🎓 "${r.titulo}" conquistado! Parabéns pelo compromisso com a sua saúde.`
      : `"${r.titulo}" resgatado! Esta é uma recompensa ilustrativa — disponível em implantações reais do programa.`;
    this.mensagemTipo = 'sucesso';
    setTimeout(() => { this.mensagem = ''; }, 5000);
  }

  podeComprar(custo: number): boolean {
    return this.pontos >= custo;
  }

  labelTipo(tipo: string): string {
    if (tipo === 'parceria') return 'Parceiro (protótipo)';
    return 'Simbólico';
  }
}
