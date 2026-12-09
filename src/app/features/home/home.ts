import { ChangeDetectorRef, Component, OnInit, OnDestroy, ViewChild, ElementRef, AfterViewChecked } from '@angular/core';
import { RouterModule } from '@angular/router';
import { Auth, onAuthStateChanged } from '@angular/fire/auth';
import { Functions, httpsCallable } from '@angular/fire/functions';
import { AuthService } from '../../core/services/auth.service';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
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

interface Mensagem {
  role: 'user' | 'model';
  texto: string;
}

const SYSTEM_PROMPT = `Você é um assistente de saúde do aplicativo Previne Homem, voltado à promoção da saúde masculina na Atenção Primária à Saúde (APS) do Brasil. Seu objetivo é orientar homens sobre prevenção de doenças, hábitos saudáveis, exames preventivos e uso dos serviços de saúde disponíveis na UBS.

Regras de comportamento:
- Use linguagem formal, porém clara e acessível. Evite termos técnicos sem explicação.
- Sempre personalize a resposta com base no perfil de saúde do usuário fornecido abaixo.
- Responda apenas sobre temas de saúde, prevenção, hábitos saudáveis e serviços da UBS.
- Nunca faça diagnósticos médicos. Se o usuário relatar sintomas graves, oriente-o a buscar atendimento imediato na UBS ou pronto-socorro.
- Encoraje o usuário a comparecer às consultas preventivas e a manter seu perfil atualizado no aplicativo.
- Seja objetivo e responda em no máximo 3 a 4 parágrafos curtos.`;

const CRISE_KEYWORDS = [
  'suicídio', 'suicidio', 'me matar', 'quero morrer', 'não aguento mais',
  'nao aguento mais', 'acabar com tudo', 'sem saída', 'sem saida',
  'dor no peito', 'falta de ar', 'desmaio', 'fraqueza de um lado',
  'fala enrolada', 'me cortar', 'quero sumir',
];

const VIOLENCIA_KEYWORDS = [
  'violência', 'violencia', 'me bate', 'me agride', 'estou sendo agredido',
  'estou sendo agredida', 'meu pai me bate', 'parceiro me bate', 'parceira me bate',
];

const CRISE_RESPONSE =
  'Isso pode ser urgente. Por favor, ligue para o SAMU 192 (emergências médicas) ' +
  'ou para o CVV 188 (apoio emocional, 24 horas, gratuito) ' +
  'ou procure a UBS ou UPA mais próxima agora.';

const VIOLENCIA_RESPONSE =
  'Situações de violência precisam de atenção especializada. ' +
  'Ligue para o Disque 100 (gratuito, 24h) ou para a Polícia (190). ' +
  'Na UBS, você pode ser atendido com sigilo.';

@Component({
  standalone: true,
  selector: 'app-home',
  imports: [RouterModule, CommonModule, FormsModule],
  templateUrl: './home.html',
})
export class HomeComponent implements OnInit, OnDestroy, AfterViewChecked {
  @ViewChild('chatFim') chatFim!: ElementRef;

  nomeUsuario = '';
  fotoUsuario = '';
  pontos = 0;
  isLoading = true;
  perfilPreenchido = false;
  itensAtrasados = 0;

  mensagens: Mensagem[] = [];
  inputTexto = '';
  carregando = false;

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

  private perfil: any = null;
  private deveRolar = false;
  private unsubscribeAuth?: () => void;

  private readonly frasesMotivaionais = [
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
    const idx = new Date().getDate() % this.frasesMotivaionais.length;
    return this.frasesMotivaionais[idx];
  })();

  constructor(
    private authService: AuthService,
    private auth: Auth,
    private functions: Functions,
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
          this.perfil = data || null;
          this.perfilPreenchido = !!this.perfil;
          if (this.perfilPreenchido && this.mensagens.length === 0) {
            this.enviarBoasVindas();
          }
          if (this.perfil) {
            this.acompanhamentoService.contarAtrasados(user.uid, this.perfil).then(n => {
              this.itensAtrasados = n;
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

  ngAfterViewChecked() {
    if (this.deveRolar) {
      this.chatFim?.nativeElement?.scrollIntoView({ behavior: 'smooth' });
      this.deveRolar = false;
    }
  }

  ngOnDestroy() {
    this.unsubscribeAuth?.();
  }

  async enviar() {
    const texto = this.inputTexto.trim();
    if (!texto || this.carregando) return;
    this.inputTexto = '';
    this.mensagens.push({ role: 'user', texto });
    this.deveRolar = true;
    this.carregando = true;

    const hoje = new Date().toISOString().slice(0, 10);
    this.game.add('chatbot_' + hoje, 5, 'Interação com assistente de saúde');

    try {
      const resposta = await this.chamarChat(texto);
      this.mensagens.push({ role: 'model', texto: resposta });
    } catch {
      this.mensagens.push({ role: 'model', texto: 'Desculpe, ocorreu um erro ao contatar o assistente. Tente novamente.' });
    } finally {
      this.carregando = false;
      this.deveRolar = true;
      this.cdr.detectChanges();
    }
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

  private enviarBoasVindas() {
    const nome = this.nomeUsuario || 'usuário';
    this.mensagens.push({
      role: 'model',
      texto: `Olá, ${nome}! Sou o assistente de saúde do Previne Homem. Estou aqui para orientar você sobre prevenção de doenças, hábitos saudáveis, exames preventivos e serviços da sua UBS. Como posso ajudá-lo hoje?`,
    });
    this.deveRolar = true;
  }

  private buildSystemPrompt(): string {
    const faixaEtaria = this.calcularFaixaEtaria(this.perfil?.dataNascimento);

    const condicoes: string[] = [];
    if (this.perfil?.hipertenso === 'sim') condicoes.push('Hipertensão arterial');
    if (this.perfil?.diabetico === 'sim') condicoes.push('Diabetes mellitus');
    if (this.perfil?.doencaCardiaca === 'sim') condicoes.push('Doença cardíaca');
    if (this.perfil?.colesterolElevado === 'sim') condicoes.push('Colesterol elevado');
    if (this.perfil?.depressaoAnsiedade === 'sim') condicoes.push('Depressão ou ansiedade');
    if (this.perfil?.cancer === 'sim') condicoes.push('Histórico de câncer');

    const habitos: string[] = [];
    const tab: Record<string, string> = { fumante: 'Fumante', exFumante: 'Ex-fumante', nuncaFumou: 'Nunca fumou' };
    const alc: Record<string, string> = { naoConsome: 'Não consome', ocasionalmente: 'Consome ocasionalmente', frequentemente: 'Consome frequentemente' };
    if (this.perfil?.tabagismo) habitos.push('Tabagismo: ' + (tab[this.perfil.tabagismo] || this.perfil.tabagismo));
    if (this.perfil?.alcool) habitos.push('Álcool: ' + (alc[this.perfil.alcool] || this.perfil.alcool));
    if (this.perfil?.atividadeFisica === 'sedentario') habitos.push('Sedentário');
    else if (this.perfil?.atividadeFisica === 'ativo') habitos.push('Ativo fisicamente');
    if (this.perfil?.alimentacao === 'saudavel') habitos.push('Alimentação saudável');
    else if (this.perfil?.alimentacao === 'irregular') habitos.push('Alimentação irregular');

    const ubs = this.perfil?.ubsReferencia || localStorage.getItem('ubs_nome') || 'não informada';

    return `${SYSTEM_PROMPT}

Perfil do usuário:
- Faixa etária: ${faixaEtaria}
- Condições de saúde: ${condicoes.length > 0 ? condicoes.join(', ') : 'nenhuma condição informada'}
- Hábitos de vida: ${habitos.length > 0 ? habitos.join('; ') : 'não informados'}
- UBS de referência: ${ubs}`;
  }

  private async chamarChat(textoUsuario: string): Promise<string> {
    const lower = textoUsuario.toLowerCase();
    if (VIOLENCIA_KEYWORDS.some(k => lower.includes(k))) return VIOLENCIA_RESPONSE;
    if (CRISE_KEYWORDS.some(k => lower.includes(k))) return CRISE_RESPONSE;

    const firstUser = this.mensagens.findIndex(m => m.role === 'user');
    const contents = this.mensagens.slice(firstUser).map(m => ({
      role: m.role,
      parts: [{ text: m.texto }],
    }));

    try {
      const fn = httpsCallable<{ contents: any[] }, { text: string }>(
        this.functions, 'chatGemini'
      );
      const result = await fn({ contents });
      return result.data.text || 'Não foi possível obter uma resposta.';
    } catch {
      return 'O assistente de saúde está temporariamente indisponível. Em breve voltará a funcionar. Enquanto isso, utilize as outras seções do app: Alertas, Check-up e Minha UBS.';
    }
  }

  private calcularFaixaEtaria(dataNascimento: string): string {
    if (!dataNascimento) return 'não informada';
    const parts = dataNascimento.split('-').map(Number);
    if (parts.length !== 3) return 'não informada';
    const birth = new Date(parts[0], parts[1] - 1, parts[2]);
    const hoje = new Date();
    let age = hoje.getFullYear() - birth.getFullYear();
    const m = hoje.getMonth() - birth.getMonth();
    if (m < 0 || (m === 0 && hoje.getDate() < birth.getDate())) age--;
    if (age < 18) return 'menos de 18 anos';
    if (age < 30) return '18 a 29 anos';
    if (age < 40) return '30 a 39 anos';
    if (age < 50) return '40 a 49 anos';
    if (age < 60) return '50 a 59 anos';
    return '60 anos ou mais';
  }
}
