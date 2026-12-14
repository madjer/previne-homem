import { ChangeDetectorRef, Component, OnInit, OnDestroy } from '@angular/core';
import { RouterModule } from '@angular/router';
import { Auth, onAuthStateChanged } from '@angular/fire/auth';
import { AuthService } from '../../core/services/auth.service';
import { CommonModule } from '@angular/common';
import { GamificationService } from '../../core/services/gamification';
import { PerfilService } from '../../core/services/perfil.service';
import { AcompanhamentoService } from '../../core/services/acompanhamento.service';
import QUIZ_DATA from '../../shared/data/quiz.json';

interface QuizPergunta {
  id: number;
  eixo: string;
  afirmacao: string;
  verdadeiro: boolean;
  explicacao: string;
  fonte: string;
}

interface MenuItem {
  rota: string;
  icone: string;
  label: string;
  destaque?: boolean;
}

@Component({
  standalone: true,
  selector: 'app-home',
  imports: [RouterModule, CommonModule],
  templateUrl: './home.html',
})
export class HomeComponent implements OnInit, OnDestroy {
  nomeUsuario = '';
  fotoUsuario = '';
  pontos = 0;
  isLoading = true;
  perfilPreenchido = false;
  itensAtrasados = 0;

  quizRespostaHoje: boolean | null = null;
  quizAcertou = false;

  get quizJaRespondeuHoje(): boolean {
    return !!localStorage.getItem(`quiz_dia_${new Date().toISOString().slice(0, 10)}`);
  }

  get quizPerguntaDia(): QuizPergunta {
    const perguntas = QUIZ_DATA.perguntas as QuizPergunta[];
    const idx = Math.floor(Date.now() / 86400000) % perguntas.length;
    return perguntas[idx];
  }

  readonly menuItems: MenuItem[] = [
    { rota: '/chat',              icone: '💬', label: 'Chico (IA)',   destaque: true },
    { rota: '/acompanhamento',    icone: '📋', label: 'Meu Acomp.' },
    { rota: '/vacinas',           icone: '💉', label: 'Vacinas' },
    { rota: '/resultado-checkup', icone: '📊', label: 'Resultados' },
    { rota: '/conteudo',          icone: '📚', label: 'Conteúdo' },
    { rota: '/papo',              icone: '🎧', label: 'Papo' },
    { rota: '/minha-ubs',         icone: '🏥', label: 'Minha UBS' },
    { rota: '/lojinha',           icone: '🏆', label: 'Lojinha' },
  ];

  private unsubscribeAuth?: () => void;

  private readonly frasesMotivacionais = [
    'Homem que se cuida é homem forte! 💪',
    'Sua saúde é sua maior riqueza. 🏆',
    'Prevenir é o melhor remédio. ✅',
    'Cuidar de si é cuidar de quem você ama. ❤️',
    'Um check-up pode mudar tudo. 🩺',
    'Força começa por dentro. 🌟',
    'Homem saudável, família tranquila. 🏡',
    'Seu corpo merece atenção e respeito. 💡',
    'Não espere adoecer para se cuidar. 🛡️',
    'Cada consulta é um passo à frente. 👣',
  ];

  readonly fraseDiaria: string = (() => {
    const idx = new Date().getDate() % this.frasesMotivacionais.length;
    return this.frasesMotivacionais[idx];
  })();

  constructor(
    private authService: AuthService,
    private auth: Auth,
    private game: GamificationService,
    private perfilService: PerfilService,
    private acompanhamentoService: AcompanhamentoService,
    private cdr: ChangeDetectorRef,
  ) {}

  ngOnInit() {
    this.registrarAcessoDiario();
    this.unsubscribeAuth = onAuthStateChanged(this.auth, async user => {
      try {
        this.pontos = this.game.pontos;
        if (user) {
          this.nomeUsuario = user.displayName?.split(' ')[0] || '';
          this.fotoUsuario = user.photoURL || '';
          const data = await this.perfilService.obterPorUid(user.uid);
          this.perfilPreenchido = !!data;
          if (data) {
            this.acompanhamentoService.obter(data).then(itens => {
              this.itensAtrasados = itens.filter(i => i.status !== 'em_dia').length;
              this.cdr.detectChanges();
            });
          }
        }
      } finally {
        this.isLoading = false;
        this.cdr.detectChanges();
      }
    });
  }

  ngOnDestroy() {
    this.unsubscribeAuth?.();
  }

  responderQuizDia(resposta: boolean) {
    if (this.quizRespostaHoje !== null || this.quizJaRespondeuHoje) return;
    const p = this.quizPerguntaDia;
    this.quizRespostaHoje = resposta;
    this.quizAcertou = resposta === p.verdadeiro;
    const hoje = new Date().toISOString().slice(0, 10);
    if (this.quizAcertou) {
      this.game.add(`quiz_dia_${hoje}`, 10, 'Pergunta do dia — acertou!');
    } else {
      this.game.add(`quiz_dia_${hoje}_part`, 3, 'Pergunta do dia — participou');
    }
    localStorage.setItem(`quiz_dia_${hoje}`, '1');
    this.pontos = this.game.pontos;
    this.cdr.detectChanges();
  }

  logout() {
    this.authService.logout();
  }

  private registrarAcessoDiario() {
    const hoje = new Date().toDateString();
    if (localStorage.getItem(`acesso_${hoje}`)) return;
    localStorage.setItem(`acesso_${hoje}`, '1');
    let streak = 0;
    const d = new Date();
    for (let i = 0; i < 7; i++) {
      const chave = `acesso_${d.toDateString()}`;
      if (i > 0 && !localStorage.getItem(chave)) break;
      if (i > 0) streak++;
      d.setDate(d.getDate() - 1);
    }
    if (streak >= 6) {
      this.game.add('streak_7dias_' + new Date().toISOString().slice(0, 10), 25, 'Sequência de 7 dias de acesso');
    }
  }
}
