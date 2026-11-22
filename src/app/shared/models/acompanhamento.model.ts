export interface ItemAcompanhamento {
  chave: string;
  texto: string;
  detalhe: string;
  icone: string;
  corBg: string;
  corTexto: string;
  ultimaData: string | null;
  proximaData: string | null;
  frequenciaDias: number | null;
  status: 'em_dia' | 'pendente' | 'atrasado';
}
