import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';

interface QA {
  pergunta: string;
  resposta: string;
}

interface Doenca {
  id: string;
  titulo: string;
  icone: string;
  cor: string;
  corBg: string;
  corBorda: string;
  intro: string;
  qa: QA[];
  aberto: boolean;
}

interface Secao {
  titulo: string;
  doencas: Doenca[];
}

@Component({
  standalone: true,
  selector: 'app-corpo-exames',
  imports: [CommonModule, RouterModule],
  templateUrl: './corpo-exames.html',
})
export class CorpoExamesComponent {

  secoes: Secao[] = [
    {
      titulo: 'Doenças Crônicas',
      doencas: [
        {
          id: 'diabetes',
          titulo: 'Diabetes',
          icone: '🩸',
          cor: 'text-blue-500',
          corBg: 'bg-blue-50',
          corBorda: 'border-blue-100',
          intro: 'O diabetes é silencioso. Muitos homens só descobrem quando já há complicações. Com acompanhamento, é possível viver bem.',
          qa: [
            { pergunta: 'O que é o diabetes?', resposta: 'O diabetes ocorre quando o corpo não consegue controlar adequadamente o açúcar no sangue. O Tipo 2 é o mais comum entre homens adultos — está ligado ao sobrepeso, sedentarismo e histórico familiar.' },
            { pergunta: 'Por que é perigoso se não tratado?', resposta: 'Com o tempo, o excesso de açúcar danifica vasos sanguíneos e nervos, podendo causar cegueira, insuficiência renal, amputações, infarto, AVC e disfunção erétil.' },
            { pergunta: 'O que é o exame de açúcar dos últimos 3 meses?', resposta: 'É o exame de açúcar no sangue dos últimos 3 meses (hemoglobina glicada). Mostra como o açúcar esteve nos meses anteriores — é o melhor indicador do controle do diabetes a longo prazo. A meta é definida para cada pessoa pelo profissional de saúde.' },
            { pergunta: 'Diabetes afeta a vida sexual?', resposta: 'Sim. O diabetes não controlado afeta a circulação e os nervos, sendo uma das principais causas de disfunção erétil. O bom controle glicêmico protege essa função.' },
          ],
          aberto: false,
        },
        {
          id: 'hipertensao',
          titulo: 'Hipertensão (Pressão Alta)',
          icone: '💓',
          cor: 'text-red-700',
          corBg: 'bg-red-50',
          corBorda: 'border-red-200',
          intro: 'A pressão alta raramente dá sintomas. É chamada de "assassina silenciosa". Controlar é a melhor forma de evitar AVC e infarto.',
          qa: [
            { pergunta: 'O que é a pressão arterial?', resposta: 'É a força que o sangue exerce contra as paredes das artérias. Tem dois valores: o maior (sistólica) e o menor (diastólica). Exemplo: 120/80.' },
            { pergunta: 'Por que não dá sintomas?', resposta: 'A maioria das pessoas descobre a pressão alta somente em consulta de rotina — ou após um infarto ou AVC. Por isso o monitoramento regular é essencial.' },
            { pergunta: 'O que a pressão alta faz com o corpo?', resposta: 'Com o tempo, danifica as artérias e força o coração a trabalhar mais. As consequências incluem infarto, AVC, insuficiência do coração, insuficiência renal, problemas de visão e, em alguns casos, perda de memória (demência). Controlar a pressão reduz esses riscos.' },
            { pergunta: 'Por que não posso parar o remédio?', resposta: 'Porque a pressão está controlada graças ao medicamento. Ao parar, ela sobe novamente. A sensação de bem-estar não significa que a pressão está normal sem o remédio.' },
            { pergunta: 'O que faz a pressão subir?', resposta: 'Os principais fatores são o excesso de sal, a alimentação pouco saudável, o estresse, o cigarro, a bebida alcoólica, o excesso de peso e a falta de atividade física. Cuidar desses pontos ajuda a controlar a pressão. Quando necessário, o tratamento inclui também remédio.' },
            { pergunta: 'Como tomar o remédio do jeito certo?', resposta: 'Tome na dose e no horário combinados com o médico ou o enfermeiro. Se tiver dúvida, notar algum efeito ruim ou esquecer doses com frequência, converse com a equipe da UBS. Não pare nem troque o remédio por conta própria. O cuidado é feito em conjunto: você e a equipe de saúde.' },
          ],
          aberto: false,
        },
        {
          id: 'cardiovascular',
          titulo: 'Doenças Cardiovasculares',
          icone: '❤️',
          cor: 'text-pink-700',
          corBg: 'bg-pink-50',
          corBorda: 'border-pink-200',
          intro: 'Doenças do coração são a principal causa de morte entre homens no Brasil. A maioria pode ser evitada com hábitos saudáveis.',
          qa: [
            { pergunta: 'Como o coração adoece?', resposta: 'As artérias que irrigam o coração podem acumular gordura por dentro (aterosclerose), estreitando o canal de passagem. Quando uma artéria entope completamente, ocorre o infarto.' },
            { pergunta: 'O que é o risco cardiovascular?', resposta: 'É um cálculo feito pelo profissional de saúde que estima a chance de sofrer um evento cardíaco nos próximos 10 anos, considerando pressão, colesterol, tabagismo, diabetes e idade.' },
            { pergunta: 'Homens têm mais risco que mulheres?', resposta: 'Sim. Hormônios femininos protegem o coração das mulheres até a menopausa. Os homens não têm essa proteção, aumentando o risco de infarto especialmente a partir dos 45 anos.' },
            { pergunta: 'O que é infarto silencioso?', resposta: 'Alguns infartos ocorrem sem dor intensa — apenas com cansaço, mal-estar ou dor leve. Por isso o acompanhamento regular é fundamental mesmo sem sintomas.' },
          ],
          aberto: false,
        },
        {
          id: 'avc',
          titulo: 'AVC (Derrame)',
          icone: '🩺',
          cor: 'text-red-700',
          corBg: 'bg-red-50',
          corBorda: 'border-red-200',
          intro: 'O AVC acontece quando o sangue deixa de chegar a uma parte do cérebro, porque uma artéria entupiu ou arrebentou. É uma emergência. A pressão alta é o principal fator de risco, e ser homem também aumenta o risco.',
          qa: [
            { pergunta: 'Quais são os sinais de AVC?', resposta: 'Fraqueza ou formigamento em um lado do corpo (rosto, braço ou perna), fala alterada ou dificuldade de entender, confusão mental, alteração na visão em um ou nos dois olhos, dor de cabeça forte e de repente sem causa aparente, e tontura, perda de equilíbrio ou dificuldade para andar. Basta um desses sinais.' },
            { pergunta: 'O que fazer se aparecer algum sinal?', resposta: 'Ligue 192 (SAMU) ou 193 (Bombeiros) na hora, ou leve a pessoa imediatamente a um hospital.' },
            { pergunta: 'O AVC deixa sequelas?', resposta: 'Pode deixar, de leves a graves. Quanto mais rápido o atendimento, menor o risco de sequelas.' },
            { pergunta: 'Como evitar o AVC?', resposta: 'Não fume, evite a bebida alcoólica, mantenha uma alimentação saudável, cuide do peso, beba água ao longo do dia, mexa o corpo e mantenha a pressão e o açúcar no sangue sob controle.' },
          ],
          aberto: false,
        },
        {
          id: 'dislipidemia',
          titulo: 'Dislipidemia (Colesterol Alto)',
          icone: '🔬',
          cor: 'text-orange-700',
          corBg: 'bg-orange-50',
          corBorda: 'border-orange-200',
          intro: 'O colesterol alto não dói, não dá sintomas — mas entope as artérias por dentro. É um dos principais fatores para infarto e AVC.',
          qa: [
            { pergunta: 'O que é colesterol?', resposta: 'O colesterol é uma gordura produzida pelo fígado e ingerida pelos alimentos. Em quantidades certas, é necessário ao organismo. Em excesso, entope as artérias.' },
            { pergunta: 'LDL e HDL: qual a diferença?', resposta: 'LDL ("o ruim"): deposita gordura nas artérias — quanto menor, melhor. HDL ("o bom"): remove gordura das artérias — quanto maior, melhor.' },
            { pergunta: 'O que eleva os triglicérides?', resposta: 'Principalmente o consumo excessivo de açúcar, carboidratos refinados e álcool — não apenas gorduras.' },
            { pergunta: 'A alimentação resolve sozinha?', resposta: 'Para muitos pacientes, mudanças na dieta e exercício são suficientes. Em outros casos, o médico pode indicar medicação (estatinas), segura e eficaz quando usada corretamente.' },
          ],
          aberto: false,
        },
        {
          id: 'obesidade',
          titulo: 'Obesidade (Acima do Peso)',
          icone: '⚖️',
          cor: 'text-yellow-700',
          corBg: 'bg-yellow-50',
          corBorda: 'border-yellow-200',
          intro: 'Estar acima do peso aumenta o risco de diabetes, hipertensão, doenças do coração e alguns tipos de câncer. Tratar é cuidar da saúde.',
          qa: [
            { pergunta: 'Por que a gordura abdominal é mais perigosa?', resposta: 'A gordura na barriga (visceral) envolve os órgãos internos e libera substâncias inflamatórias que aumentam o risco de diabetes, doenças cardíacas e câncer.' },
            { pergunta: 'O que é o IMC?', resposta: 'O Índice de Massa Corporal divide o peso (kg) pela altura ao quadrado (m). É uma referência útil, mas não avalia a composição corporal — por isso a circunferência abdominal também é importante.' },
            { pergunta: 'Existe cirurgia pelo SUS?', resposta: 'Sim. A cirurgia bariátrica está disponível pelo SUS para obesidade grave (IMC acima de 40, ou acima de 35 com doenças associadas) que não respondeu ao tratamento clínico.' },
            { pergunta: 'Obesidade é doença?', resposta: 'Sim. É reconhecida pela OMS como doença crônica. Não é falta de força de vontade — envolve fatores genéticos, hormonais, ambientais e psicológicos.' },
          ],
          aberto: false,
        },
        {
          id: 'prostata',
          titulo: 'Próstata',
          icone: '🎗️',
          cor: 'text-indigo-700',
          corBg: 'bg-indigo-50',
          corBorda: 'border-indigo-200',
          intro: 'A próstata pode causar sintomas urinários com o envelhecimento. Se tiver dificuldade para urinar, jato fraco ou urgência, converse com o profissional da UBS.',
          qa: [
            { pergunta: 'O que é a próstata?', resposta: 'É uma glândula do sistema reprodutor masculino, do tamanho de uma noz, localizada abaixo da bexiga. Sua função é produzir parte do líquido seminal.' },
            { pergunta: 'O exame de próstata (PSA) é obrigatório?', resposta: 'Não. O Ministério da Saúde, com base na Nota Técnica nº 9/2023-COSAH/SAPS/MS, não recomenda o exame de PSA como rastreamento de rotina para todos os homens. A decisão deve ser tomada em conjunto com o profissional de saúde, considerando os riscos e benefícios para cada caso.' },
            { pergunta: 'Quando devo procurar a UBS?', resposta: 'Se você tiver sintomas urinários — dificuldade para urinar, jato de urina fraco, necessidade de urinar com frequência ou urgência, especialmente à noite — procure o profissional da sua UBS para avaliação.' },
            { pergunta: 'Histórico familiar importa?', resposta: 'Sim. Ter pai ou irmão com câncer de próstata aumenta o risco. Se tiver histórico familiar, converse com o profissional de saúde sobre o que faz sentido para o seu caso.' },
          ],
          aberto: false,
        },
      ],
    },
    {
      titulo: 'Saúde Comportamental',
      doencas: [
        {
          id: 'tabagismo',
          titulo: 'Tabagismo (Fumar)',
          icone: '🚬',
          cor: 'text-gray-700',
          corBg: 'bg-gray-50',
          corBorda: 'border-gray-300',
          intro: 'O cigarro causa cerca de 50 doenças, entre elas vários tipos de câncer, infarto, AVC e doenças do pulmão. Parar é possível e o SUS oferece apoio gratuito.',
          qa: [
            { pergunta: 'Por que o cigarro vicia?', resposta: 'A nicotina ativa o sistema de recompensa do cérebro, causando sensação de prazer e alívio. Com o tempo, o cérebro passa a depender dessa substância — por isso parar sem apoio é difícil.' },
            { pergunta: 'O cigarro light é menos prejudicial?', resposta: 'Não. O fumante de cigarro light tende a inalar mais profundamente para obter a mesma nicotina, expondo os pulmões a igual ou maior dano.' },
            { pergunta: 'O que acontece quando se para de fumar?', resposta: '20 minutos: pressão arterial e frequência cardíaca diminuem. 12 horas: o monóxido de carbono no sangue normaliza. 2 dias: o olfato e o paladar melhoram. 3 semanas: a circulação e a função pulmonar melhoram. 1 ano: o risco de morte por infarto cai pela metade. 5 a 10 anos: o risco de câncer de pulmão reduz significativamente. (Fonte: INCA)' },
            { pergunta: 'O SUS tem tratamento gratuito?', resposta: 'Sim. O SUS oferece tratamento gratuito para parar de fumar, incluindo consultas, grupos de apoio e medicamentos como bupropiona e vareniclina. Procure a UBS.' },
          ],
          aberto: false,
        },
        {
          id: 'alcool',
          titulo: 'Uso Abusivo de Álcool',
          icone: '🍺',
          cor: 'text-amber-700',
          corBg: 'bg-amber-50',
          corBorda: 'border-amber-200',
          intro: 'O álcool em excesso causa doenças no fígado, coração, pâncreas, prejudica a saúde mental e está associado a acidentes e violência.',
          qa: [
            { pergunta: 'O que é uso abusivo de álcool?', resposta: 'É o consumo que causa problemas repetidos na saúde, no trabalho, nas relações ou na lei. Não depende da quantidade — depende do impacto na vida.' },
            { pergunta: 'O álcool afeta a saúde masculina de forma específica?', resposta: 'Sim. O consumo abusivo reduz a testosterona, causa disfunção erétil, aumenta o risco de cânceres e está associado a violência e acidentes.' },
            { pergunta: 'Beber para relaxar é um problema?', resposta: 'Usar o álcool como principal estratégia para lidar com estresse ou ansiedade é um sinal de alerta. Existem formas mais saudáveis e eficazes de gerenciar o estresse.' },
            { pergunta: 'Onde buscar ajuda?', resposta: 'UBS (ponto de partida sempre disponível), CAPS AD (Centro de Atenção Psicossocial Álcool e Drogas) e AA (Alcoólicos Anônimos — grupos gratuitos em todo o Brasil).' },
          ],
          aberto: false,
        },
        {
          id: 'sedentarismo',
          titulo: 'Sedentarismo',
          icone: '🏃',
          cor: 'text-blue-500',
          corBg: 'bg-blue-50',
          corBorda: 'border-blue-100',
          intro: 'A falta de atividade física aumenta o risco de várias doenças. Movimentar o corpo ajuda a prevenir diabetes, hipertensão e depressão.',
          qa: [
            { pergunta: 'Por que sentar muito é perigoso?', resposta: 'Ficar sentado por muitas horas reduz o metabolismo e aumenta o risco de trombose, diabetes e doenças cardiovasculares — mesmo em pessoas que se exercitam. Levantar a cada hora já faz diferença.' },
            { pergunta: 'Qual a diferença entre atividade física e exercício?', resposta: 'Atividade física é qualquer movimento (caminhar, subir escadas). Exercício é atividade planejada (academia, futebol, natação). Ambos são benéficos — o importante é sair do sedentarismo.' },
            { pergunta: 'Exercício melhora o quê?', resposta: 'A atividade física regular melhora o humor, o sono, a disposição e a saúde do coração. Exercícios de força também fortalecem músculos e ossos.' },
            { pergunta: 'Preciso de academia?', resposta: 'Não. Caminhada rápida, subir escadas, ciclismo, dançar, futebol, natação — qualquer atividade que eleve levemente o coração e a respiração já traz benefícios.' },
          ],
          aberto: false,
        },
      ],
    },
    {
      titulo: 'Saúde Mental',
      doencas: [
        {
          id: 'saudeMental',
          titulo: 'Ansiedade, Depressão, Estresse e Insônia',
          icone: '🧠',
          cor: 'text-rose-700',
          corBg: 'bg-rose-50',
          corBorda: 'border-rose-200',
          intro: 'Homens também adoecem emocionalmente, mas pedem menos ajuda. Isso faz com que muitos cheguem ao limite sem apoio.',
          qa: [
            { pergunta: 'Por que homens pedem menos ajuda?', resposta: 'Desde cedo, muitos homens aprendem que demonstrar vulnerabilidade é sinal de fraqueza. Essa crença cultural faz com que adiem a busca por apoio, muitas vezes usando o álcool como "válvula de escape".' },
            { pergunta: 'Depressão em homens: como se manifesta diferente?', resposta: 'Enquanto mulheres costumam demonstrar tristeza, homens com depressão frequentemente apresentam irritabilidade, agressividade, isolamento e queda no desempenho profissional — sintomas menos reconhecidos como depressão.' },
            { pergunta: 'O que é a ansiedade?', resposta: 'É uma resposta normal ao perigo. Torna-se transtorno quando é excessiva, desproporcional e interfere no dia a dia. Tem tratamento eficaz com psicoterapia e, quando necessário, medicação.' },
            { pergunta: 'Insônia e saúde masculina', resposta: 'A privação de sono está associada a aumento de peso, piora da pressão arterial, redução da testosterona, queda no rendimento profissional e maior risco de acidentes.' },
            { pergunta: 'Onde buscar ajuda?', resposta: 'UBS (médico e enfermeiro da equipe), CAPS (casos mais graves) e CVV — Centro de Valorização da Vida: ligue 188 (24h, gratuito).' },
          ],
          aberto: false,
        },
      ],
    },
    {
      titulo: 'Paternidade e Planejamento',
      doencas: [
        {
          id: 'vasectomia',
          titulo: 'Vasectomia',
          icone: '👨‍👧',
          cor: 'text-blue-500',
          corBg: 'bg-blue-50',
          corBorda: 'border-blue-100',
          intro: 'A vasectomia é simples, segura e eficiente (mais de 99%). Não afeta o desempenho sexual.',
          qa: [
            { pergunta: 'Como funciona a vasectomia?', resposta: 'É um procedimento cirúrgico simples, com anestesia local, que corta e fecha os dois canais deferentes — os tubos que conduzem os espermatozoides. Sem espermatozoides no sêmen, a gravidez não ocorre.' },
            { pergunta: 'Como é a recuperação?', resposta: 'A recuperação é de 2 a 3 dias com repouso relativo. A dor é leve e controlada com analgésico comum.' },
            { pergunta: 'Quando começa a fazer efeito?', resposta: 'A esterilização não é imediata. É necessário espermograma após 3 meses ou 20 ejaculações para confirmar a ausência de espermatozoides. Nesse período, use preservativo.' },
            { pergunta: 'Afeta a vida sexual?', resposta: 'Não. A produção de testosterona, a libido, a ereção e a ejaculação continuam normais. A única diferença é que o sêmen não contém mais espermatozoides.' },
            { pergunta: 'Quem pode fazer a vasectomia pelo SUS?', resposta: 'Homens com 21 anos ou mais, ou que já têm pelo menos 2 filhos vivos. Não é preciso a autorização da esposa ou companheira. Há um prazo mínimo de 60 dias entre a decisão e a cirurgia, com orientação da equipe de saúde.' },
          ],
          aberto: false,
        },
      ],
    },
    {
      titulo: 'Prevenção',
      doencas: [
        {
          id: 'ist',
          titulo: 'ISTs e HIV',
          icone: '❤️‍🔥',
          cor: 'text-purple-700',
          corBg: 'bg-purple-50',
          corBorda: 'border-purple-200',
          intro: 'As ISTs muitas vezes não dão sintomas, mas podem causar complicações graves e ser transmitidas sem que o portador saiba.',
          qa: [
            { pergunta: 'Quais são as ISTs mais comuns entre homens?', resposta: 'Sífilis, gonorreia, clamídia, herpes genital, HPV e HIV. Muitas não apresentam sintomas, mas podem causar complicações sérias.' },
            { pergunta: 'Como o HIV se transmite?', resposta: 'Por relações sexuais sem preservativo, compartilhamento de seringas e, mais raramente, de mãe para filho. Não se transmite por abraço, aperto de mão ou utensílios.' },
            { pergunta: 'O que é a PrEP?', resposta: 'Profilaxia Pré-Exposição: medicamento tomado todos os dias por pessoas com risco de exposição ao HIV. Protege, mas não 100%, então a camisinha continua importante. É gratuita no SUS. Procure a UBS ou o CTA para avaliar se é indicada para você.' },
            { pergunta: 'O que é a PEP?', resposta: 'Profilaxia Pós-Exposição: tratamento de emergência iniciado em até 72 horas após situação de risco. Disponível em UBS e UPAs, gratuitamente.' },
            { pergunta: 'HPV afeta homens?', resposta: 'Sim. O HPV pode causar verrugas genitais e está associado a cânceres de pênis, ânus e orofaringe. A vacina HPV é oferecida pelo SUS para grupos específicos. Pergunte na UBS se você pode tomar.' },
          ],
          aberto: false,
        },
        {
          id: 'violencias',
          titulo: 'Prevenção de Violências e Acidentes',
          icone: '🛡️',
          cor: 'text-blue-500',
          corBg: 'bg-blue-50',
          corBorda: 'border-blue-100',
          intro: 'A grande maioria das pessoas assassinadas no Brasil são homens. Cerca de 8 em cada 10 mortes no trânsito também são de homens (SIM/MS, 2023). A maior parte é evitável.',
          qa: [
            { pergunta: 'Por que homens morrem mais por causas externas?', resposta: 'Fatores culturais como impulsividade, subestimação do risco, consumo de álcool e necessidade de "provar coragem" contribuem para maior exposição de homens a situações de risco.' },
            { pergunta: 'Violência doméstica: homens também são vítimas?', resposta: 'Sim. Embora em menor proporção, homens também sofrem violência física, psicológica e patrimonial. Procurar ajuda não é fraqueza — é direito.' },
            { pergunta: 'O que fazer em situação de violência?', resposta: 'Procure a UBS, o CRAS ou a delegacia mais próxima. Em caso de risco imediato: ligue 190 (Polícia) ou 192 (SAMU).' },
            { pergunta: 'Acidentes de trabalho: como prevenir?', resposta: 'Use sempre os EPIs fornecidos. Comunique condições inseguras ao responsável. Não trabalhe com cansaço extremo em atividades de risco. Acidentes de trabalho têm cobertura pelo INSS.' },
          ],
          aberto: false,
        },
      ],
    },
  ];

  toggleDoenca(doenca: Doenca) {
    doenca.aberto = !doenca.aberto;
  }
}
