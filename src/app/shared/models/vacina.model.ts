export interface ItemVacina {
  chave: string;
  nome: string;
  descricao: string;
  detalhes: string;
  icone: string;
  corBg: string;
  corTexto: string;
  totalDoses: number | null;
  frequenciaDias: number | null;
  ultimaData: string | null;
  status: 'em_dia' | 'pendente' | 'atrasado';
}
