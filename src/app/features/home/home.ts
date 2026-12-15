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
  iconPaths: string[];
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
    {
      rota: '/chat', destaque: true, label: 'Chico IA',
      iconPaths: ['M12 20.25c4.97 0 9-3.694 9-8.25s-4.03-8.25-9-8.25S3 7.444 3 12c0 2.104.859 4.023 2.273 5.48.432.447.74 1.04.586 1.641a4.483 4.483 0 0 1-.923 1.785A5.969 5.969 0 0 0 6 21c1.282 0 2.47-.402 3.445-1.087.81.22 1.668.337 2.555.337Z'],
    },
    {
      rota: '/acompanhamento', label: 'Meu Acomp.',
      iconPaths: ['M9 12h3.75M9 15h3.75M9 18h3.75m3 .75H18a2.25 2.25 0 0 0 2.25-2.25V6.108c0-1.135-.845-2.098-1.976-2.192a48.424 48.424 0 0 0-1.123-.08m-5.801 0c-.065.21-.1.433-.1.664 0 .414.336.75.75.75h4.5a.75.75 0 0 0 .75-.75 2.25 2.25 0 0 0-.1-.664m-5.8 0A2.251 2.251 0 0 1 13.5 2.25H15c1.012 0 1.867.668 2.15 1.586m-5.8 0c-.376.023-.75.05-1.124.08C9.095 4.01 8.25 4.973 8.25 6.108V8.25m0 0H4.875c-.621 0-1.125.504-1.125 1.125v11.25c0 .621.504 1.125 1.125 1.125h9.75c.621 0 1.125-.504 1.125-1.125V9.375c0-.621-.504-1.125-1.125-1.125H8.25Z'],
    },
    {
      rota: '/vacinas', label: 'Vacinas',
      iconPaths: ['M9 12.75 11.25 15 15 9.75m-3-7.036A11.959 11.959 0 0 1 3.598 6 11.99 11.99 0 0 0 3 9.749c0 5.592 3.824 10.29 9 11.623 5.176-1.332 9-6.03 9-11.622 0-1.31-.21-2.571-.598-3.751h-.152c-3.196 0-6.1-1.248-8.25-3.285Z'],
    },
    {
      rota: '/resultado-checkup', label: 'Resultados',
      iconPaths: ['M3 13.125C3 12.504 3.504 12 4.125 12h2.25c.621 0 1.125.504 1.125 1.125v6.75C7.5 20.496 6.996 21 6.375 21h-2.25A1.125 1.125 0 0 1 3 19.875v-6.75ZM9.75 8.625c0-.621.504-1.125 1.125-1.125h2.25c.621 0 1.125.504 1.125 1.125v11.25c0 .621-.504 1.125-1.125 1.125h-2.25a1.125 1.125 0 0 1-1.125-1.125V8.625ZM16.5 4.125c0-.621.504-1.125 1.125-1.125h2.25C20.496 3 21 3.504 21 4.125v15.75c0 .621-.504 1.125-1.125 1.125h-2.25a1.125 1.125 0 0 1-1.125-1.125V4.125Z'],
    },
    {
      rota: '/conteudo', label: 'Conteúdo',
      iconPaths: ['M12 6.042A8.967 8.967 0 0 0 6 3.75c-1.052 0-2.062.18-3 .512v14.25A8.987 8.987 0 0 1 6 18c2.305 0 4.408.867 6 2.292m0-14.25a8.966 8.966 0 0 1 6-2.292c1.052 0 2.062.18 3 .512v14.25A8.987 8.987 0 0 0 18 18a8.967 8.967 0 0 0-6 2.292m0-14.25v14.25'],
    },
    {
      rota: '/papo', label: 'Papo de Homem',
      iconPaths: ['M19.114 5.636a9 9 0 0 1 0 12.728M16.463 8.288a5.25 5.25 0 0 1 0 7.424M6.75 8.25l4.72-4.72a.75.75 0 0 1 1.28.53v15.88a.75.75 0 0 1-1.28.53l-4.72-4.72H4.51c-.88 0-1.704-.507-1.938-1.354A9.009 9.009 0 0 1 2.25 12c0-.83.112-1.633.322-2.396C2.806 8.756 3.63 8.25 4.51 8.25H6.75Z'],
    },
    {
      rota: '/minha-ubs', label: 'Minha UBS',
      iconPaths: [
        'M15 10.5a3 3 0 1 1-6 0 3 3 0 0 1 6 0Z',
        'M19.5 10.5c0 7.142-7.5 11.25-7.5 11.25S4.5 17.642 4.5 10.5a7.5 7.5 0 1 1 15 0Z',
      ],
    },
    {
      rota: '/lojinha', label: 'Lojinha',
      iconPaths: ['M11.48 3.499a.562.562 0 0 1 1.04 0l2.125 5.111a.563.563 0 0 0 .475.345l5.518.442c.499.04.701.663.321.988l-4.204 3.602a.563.563 0 0 0-.182.557l1.285 5.385a.562.562 0 0 1-.84.61l-4.725-2.885a.562.562 0 0 0-.586 0L6.982 20.54a.562.562 0 0 1-.84-.61l1.285-5.386a.562.562 0 0 0-.182-.557l-4.204-3.602a.562.562 0 0 1 .321-.988l5.518-.442a.563.563 0 0 0 .475-.345L11.48 3.5Z'],
    },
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
