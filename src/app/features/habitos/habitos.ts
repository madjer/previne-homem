import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { GamificationService } from '../../core/services/gamification';

interface Desafio {
  label: string;
  pontos: number;
  concluido: boolean;
  categoria: string;
}

interface InfoHabito {
  id: string;
  titulo: string;
  icone: string;
  cor: string;
  corBg: string;
  corBorda: string;
  sabiaQue: string;
  dicas: string[];
  lembre: string;
  aberto: boolean;
}

@Component({
  standalone: true,
  selector: 'app-habitos',
  imports: [CommonModule, RouterModule],
  templateUrl: './habitos.html',
})
export class HabitosComponent {

  pontos = 0;
  successMessage = '';

  desafios: Desafio[] = [
    { label: 'Caminhar por 15 minutos',      pontos: 20, concluido: false, categoria: 'movimento' },
    { label: 'Beber água ao longo do dia',    pontos: 15, concluido: false, categoria: 'alimentacao' },
    { label: 'Dormir pelo menos 7h',          pontos: 15, concluido: false, categoria: 'sono' },
    { label: 'Evitar bebida alcoólica hoje',  pontos: 25, concluido: false, categoria: 'alcool' },
    { label: 'Não fumar hoje',                pontos: 30, concluido: false, categoria: 'tabaco' },
  ];

  infoHabitos: InfoHabito[] = [
    {
      id: 'alimentacao',
      titulo: 'Alimentação Saudável',
      icone: '🥗',
      cor: 'text-green-700',
      corBg: 'bg-green-50',
      corBorda: 'border-green-200',
      sabiaQue: 'A base da alimentação deve ser comida de verdade: alimentos naturais ou pouco processados, como frutas, verduras, legumes, arroz e feijão. Sal, óleo e açúcar entram em pequenas quantidades. (Fonte: Guia Alimentar para a População Brasileira, Ministério da Saúde)',
      dicas: [
        'Faça de alimentos naturais ou pouco processados a base da sua alimentação',
        'Coloque frutas, verduras e legumes nas refeições do dia',
        'No almoço e no jantar, deixe o arroz com feijão sempre presente',
        'Evite produtos prontos e ultraprocessados, como refrigerantes, biscoitos recheados e salgadinhos',
        'Use sal, óleo e açúcar em pequenas quantidades',
        'Prefira água a refrigerantes e sucos de caixinha',
      ],
      lembre: 'Cozinhar e comer comida de verdade é um passo simples para cuidar da saúde.',
      aberto: false,
    },
    {
      id: 'tabagismo',
      titulo: 'Tabagismo (Fumar)',
      icone: '🚬',
      cor: 'text-gray-700',
      corBg: 'bg-gray-50',
      corBorda: 'border-gray-300',
      sabiaQue: 'O cigarro causa cerca de 50 doenças, entre elas vários tipos de câncer, infarto, AVC e doenças do pulmão. Parar é possível e o SUS oferece tratamento gratuito. Procure a UBS. (Fonte: INCA)',
      dicas: [
        'Em 20 minutos após parar: a pressão arterial e os batimentos do coração diminuem',
        'Em 12 a 24 horas: os pulmões já funcionam melhor',
        'Em 1 ano: o risco de morte por infarto cai pela metade',
        'Entre 5 e 10 anos: o risco de câncer de pulmão diminui bastante',
        'Procure o posto: existe programa gratuito para parar de fumar',
        'Há medicamentos disponíveis pelo SUS que diminuem a vontade de fumar',
        'Identifique seus gatilhos (estresse, café, álcool) e planeje alternativas',
      ],
      lembre: 'Cada cigarro que você não fuma é um presente para o seu coração, seus pulmões e sua família.',
      aberto: false,
    },
    {
      id: 'alcool',
      titulo: 'Uso Abusivo de Álcool',
      icone: '🍺',
      cor: 'text-amber-700',
      corBg: 'bg-amber-50',
      corBorda: 'border-amber-200',
      sabiaQue: 'Não existe quantidade de álcool sem risco para a saúde. Quanto menos, melhor. O álcool em excesso causa doenças no fígado, coração, pâncreas, aumenta o risco de câncer, prejudica a saúde mental e está associado a acidentes e violência. (Nota Técnica Conjunta MS nº 263/2024)',
      dicas: [
        'Não existe quantidade de álcool sem risco para a saúde — quanto menos, melhor',
        'Uma dose-padrão corresponde a 10 g de álcool puro',
        'Beber para lidar com problemas emocionais é sinal de alerta',
        'Converse com o profissional da sua UBS — há tratamento disponível no SUS',
        'O CAPS AD (Centro de Atenção Psicossocial Álcool e Drogas) oferece apoio especializado gratuito',
      ],
      lembre: 'Pedir ajuda para parar de beber é um dos atos mais corajosos que um homem pode ter.',
      aberto: false,
    },
    {
      id: 'sedentarismo',
      titulo: 'Sedentarismo',
      icone: '🏃',
      cor: 'text-blue-500',
      corBg: 'bg-blue-50',
      corBorda: 'border-blue-100',
      sabiaQue: 'A falta de atividade física aumenta o risco de várias doenças. Movimentar o corpo ajuda a prevenir diabetes, hipertensão, obesidade e depressão.',
      dicas: [
        'Meta: 150 a 300 minutos por semana de atividade moderada, ou 75 a 150 minutos de atividade intensa',
        'Inclua exercícios de força pelo menos 2 vezes por semana',
        'Exemplos moderados: caminhada rápida, ciclismo, natação',
        'Exemplos intensos: corrida, futebol, musculação',
        'Comece com 10 a 15 minutos por dia e aumente aos poucos',
        'Prefira escadas ao elevador; vá a pé quando possível',
        'Consulte o médico antes de iniciar se tiver doenças crônicas',
      ],
      lembre: 'Não precisa de academia. Uma caminhada por dia já muda sua saúde.',
      aberto: false,
    },
  ];

  constructor(private game: GamificationService) {
    this.pontos = this.game.pontos;
  }

  toggleInfo(info: InfoHabito) {
    info.aberto = !info.aberto;
  }

  async concluir(desafio: Desafio) {
    if (desafio.concluido) return;
    desafio.concluido = true;
    const hoje = new Date().toISOString().slice(0, 10);
    const chave = 'desafio_' + desafio.categoria.replace(/[^a-zA-Z0-9]/g, '') + '_' + hoje;
    await this.game.add(chave, desafio.pontos, desafio.label);
    this.pontos = this.game.pontos;
    this.successMessage = `+${desafio.pontos} pontos! "${desafio.label}" concluído!`;
    setTimeout(() => { this.successMessage = ''; }, 2500);
  }
}
