import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { GamificationService } from '../../core/services/gamification';
import CARDS_DATA from '../../shared/data/cards.json';

interface CardSerie {
  chave: string;
  titulo: string;
  eixo: string;
  icone: string;
  corHeader: string;
  corBg: string;
  pontos: number;
  cards: { id: number; texto: string }[];
  fonte: string;
}

@Component({
  standalone: true,
  selector: 'app-cards',
  imports: [CommonModule, RouterModule],
  templateUrl: './cards.html',
})
export class CardsComponent implements OnInit {
  readonly series: CardSerie[] = CARDS_DATA.series as CardSerie[];
  readonly revisadoEm = CARDS_DATA.revisadoEm;

  serieAtual: CardSerie | null = null;
  cardAtual = 0;
  concluidas = new Set<string>();

  constructor(private game: GamificationService) {}

  ngOnInit() {
    this.series.forEach(s => {
      if (localStorage.getItem(`cards_${s.chave}`)) {
        this.concluidas.add(s.chave);
      }
    });
  }

  abrirSerie(serie: CardSerie) {
    this.serieAtual = serie;
    this.cardAtual = 0;
  }

  fechar() {
    this.serieAtual = null;
    this.cardAtual = 0;
  }

  anterior() {
    if (this.cardAtual > 0) this.cardAtual--;
  }

  proximo() {
    if (!this.serieAtual) return;
    if (this.cardAtual < this.serieAtual.cards.length - 1) {
      this.cardAtual++;
    } else {
      this.concluirSerie();
    }
  }

  concluirSerie() {
    if (!this.serieAtual) return;
    const chave = this.serieAtual.chave;
    if (!this.concluidas.has(chave)) {
      this.game.add(`cards_${chave}`, this.serieAtual.pontos, `Série de cards: ${this.serieAtual.titulo}`);
      this.concluidas.add(chave);
      localStorage.setItem(`cards_${chave}`, '1');
    }
    this.fechar();
  }

  get progresso(): number {
    if (!this.serieAtual) return 0;
    return Math.round(((this.cardAtual + 1) / this.serieAtual.cards.length) * 100);
  }
}
