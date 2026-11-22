import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { GamificationService } from '../../core/services/gamification';
import QUIZ_DATA from '../../shared/data/quiz.json';

interface Pergunta {
  id: number;
  eixo: string;
  afirmacao: string;
  verdadeiro: boolean;
  explicacao: string;
  fonte: string;
}

type Modo = 'menu' | 'dia' | 'treinar';

@Component({
  standalone: true,
  selector: 'app-quiz',
  imports: [CommonModule, RouterModule],
  templateUrl: './quiz.html',
})
export class QuizComponent implements OnInit {
  private readonly perguntas: Pergunta[] = QUIZ_DATA.perguntas as Pergunta[];

  modo: Modo = 'menu';
  perguntaAtual: Pergunta | null = null;
  respostaUsuario: boolean | null = null;
  acertou = false;
  indiceAtual = 0;
  sequencia: Pergunta[] = [];

  jaRespondeuHoje = false;
  respostasDiaCount = 0;

  constructor(private game: GamificationService) {}

  ngOnInit() {
    const hoje = new Date().toISOString().slice(0, 10);
    this.jaRespondeuHoje = !!localStorage.getItem(`quiz_dia_${hoje}`);
  }

  get perguntaDia(): Pergunta {
    const dia = new Date();
    const idx = (Math.floor(dia.getTime() / 86400000)) % this.perguntas.length;
    return this.perguntas[idx];
  }

  iniciarDia() {
    this.modo = 'dia';
    this.perguntaAtual = this.perguntaDia;
    this.respostaUsuario = null;
    this.acertou = false;
  }

  iniciarTreinar() {
    this.modo = 'treinar';
    this.sequencia = [...this.perguntas].sort(() => Math.random() - 0.5);
    this.indiceAtual = 0;
    this.perguntaAtual = this.sequencia[0];
    this.respostaUsuario = null;
    this.acertou = false;
  }

  responder(resposta: boolean) {
    if (this.respostaUsuario !== null || !this.perguntaAtual) return;
    this.respostaUsuario = resposta;
    this.acertou = resposta === this.perguntaAtual.verdadeiro;

    if (this.modo === 'dia') {
      const hoje = new Date().toISOString().slice(0, 10);
      if (!localStorage.getItem(`quiz_dia_${hoje}`)) {
        if (this.acertou) {
          this.game.add(`quiz_dia_${hoje}`, 10, 'Pergunta do dia — acertou!');
        } else {
          this.game.add(`quiz_dia_${hoje}_part`, 3, 'Pergunta do dia — participou');
        }
        localStorage.setItem(`quiz_dia_${hoje}`, '1');
        this.jaRespondeuHoje = true;
      }
    } else {
      if (this.acertou) {
        const chave = `quiz_treino_${this.perguntaAtual.id}_${new Date().toISOString().slice(0, 10)}`;
        this.game.add(chave, 5, `Quiz: acertou "${this.perguntaAtual.afirmacao.slice(0, 30)}..."`);
      }
    }
  }

  proximaTreinar() {
    if (this.indiceAtual < this.sequencia.length - 1) {
      this.indiceAtual++;
      this.perguntaAtual = this.sequencia[this.indiceAtual];
      this.respostaUsuario = null;
      this.acertou = false;
    } else {
      this.modo = 'menu';
    }
  }

  voltarMenu() {
    this.modo = 'menu';
    this.perguntaAtual = null;
    this.respostaUsuario = null;
  }

  get totalPerguntas(): number {
    return this.perguntas.length;
  }
}
