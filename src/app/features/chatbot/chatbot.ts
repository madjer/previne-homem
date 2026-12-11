import { ChangeDetectorRef, Component, OnInit, OnDestroy, ViewChild, ElementRef, AfterViewChecked } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { RouterModule } from '@angular/router';
import { Auth, authState } from '@angular/fire/auth';
import { Functions, httpsCallable } from '@angular/fire/functions';
import { PerfilService } from '../../core/services/perfil.service';
import { GamificationService } from '../../core/services/gamification';
import { Subject, takeUntil, take } from 'rxjs';
import { respostaDeCrise } from '../../shared/utils/crise';

interface Mensagem {
  role: 'user' | 'model';
  texto: string;
}

@Component({
  standalone: true,
  selector: 'app-chatbot',
  imports: [CommonModule, FormsModule, RouterModule],
  templateUrl: './chatbot.html',
})
export class ChatbotComponent implements OnInit, OnDestroy, AfterViewChecked {
  @ViewChild('chatFim') chatFim!: ElementRef;

  mensagens: Mensagem[] = [];
  inputTexto = '';
  carregando = false;
  private perfil: any = null;
  private destroy$ = new Subject<void>();
  private deveRolar = false;

  constructor(
    private auth: Auth,
    private functions: Functions,
    private perfilService: PerfilService,
    private game: GamificationService,
    private cdr: ChangeDetectorRef,
  ) {}

  ngOnInit() {
    authState(this.auth).pipe(take(1), takeUntil(this.destroy$)).subscribe(async user => {
      if (!user) return;
      const data = await this.perfilService.obterPorUid(user.uid);
      if (data) this.perfil = data;
      this.enviarBoasVindas();
    });
  }

  ngAfterViewChecked() {
    if (this.deveRolar) {
      this.chatFim?.nativeElement?.scrollIntoView({ behavior: 'smooth' });
      this.deveRolar = false;
    }
  }

  ngOnDestroy() {
    this.destroy$.next();
    this.destroy$.complete();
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

  private enviarBoasVindas() {
    this.mensagens.push({
      role: 'model',
      texto: `Olá! Sou o assistente de saúde do Previne Homem. Estou aqui para orientar você sobre prevenção de doenças, hábitos saudáveis, exames preventivos e serviços da sua UBS. Como posso ajudá-lo hoje?`,
    });
    this.deveRolar = true;
  }

  private async chamarChat(textoUsuario: string): Promise<string> {
    const crise = respostaDeCrise(textoUsuario);
    if (crise) return crise;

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

}
