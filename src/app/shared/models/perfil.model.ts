export interface Perfil {
  uid: string;
  nome: string;
  email?: string;
  dataNascimento: string;
  peso?: number;
  altura?: number;
  municipio?: string;
  ubsReferencia?: string;
  codigoEquipe?: string;
  temMedicoNaUbs?: boolean;
  // Hábitos de vida
  tabagismo?: 'fumante' | 'exFumante' | 'nuncaFumou';
  alcool?: 'naoConsome' | 'ocasionalmente' | 'frequentemente';
  atividadeFisica?: 'sedentario' | 'ativo';
  alimentacao?: 'saudavel' | 'irregular' | 'naoSabe';
  // Condições de saúde
  hipertenso?: 'sim' | 'nao' | 'naoSei';
  diabetico?: 'sim' | 'nao' | 'naoSei';
  doencaCardiaca?: 'sim' | 'nao' | 'naoSei';
  colesterolElevado?: 'sim' | 'nao' | 'naoSei';
  depressaoAnsiedade?: 'sim' | 'nao' | 'naoSei';
  cancer?: 'sim' | 'nao';
  // Dados sociodemográficos (todos opcionais)
  identidade?: 'cis' | 'trans' | 'nao_binario' | 'prefNaoInformar';
  corRaca?: 'branca' | 'preta' | 'parda' | 'amarela' | 'indigena' | 'prefNaoInformar';
  povoIndigena?: string;
  trabalhadorSaude?: 'sim' | 'nao' | 'prefNaoInformar';
  ocupacao?: string;
  paiParceiroGestante?: 'sim' | 'nao' | 'prefNaoInformar';
  grupoPrioritarioHPV?: 'sim' | 'nao' | 'prefNaoInformar';
  acamadoInstitucionalizado?: 'sim' | 'nao' | 'prefNaoInformar';
}
