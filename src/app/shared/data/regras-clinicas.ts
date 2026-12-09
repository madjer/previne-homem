export interface RegraClinica {
  chave: string;
  condicao: 'hipertensao' | 'diabetes' | 'todos' | 'idoso' | 'fumante';
  texto: string;
  detalhe: string;
  frequenciaDias: number | null;
  pontos: number;
  icone: string;
  corBg: string;
  corTexto: string;
}

/** Fonte: Cadernos de Atenção Básica MS, revisado em 2025. */
export const REGRAS_CLINICAS: RegraClinica[] = [
  { chave: 'hip_consulta',  condicao: 'hipertensao', texto: 'Consulta com médico ou enfermeiro',              detalhe: 'a cada 6 meses', frequenciaDias: 180, pontos: 30, icone: '💓', corBg: 'bg-red-50',    corTexto: 'text-red-700'    },
  { chave: 'hip_pressao',   condicao: 'hipertensao', texto: 'Aferição da pressão na UBS',                     detalhe: 'a cada 6 meses', frequenciaDias: 180, pontos: 15, icone: '💓', corBg: 'bg-red-50',    corTexto: 'text-red-700'    },
  { chave: 'diab_consulta', condicao: 'diabetes',    texto: 'Consulta com médico ou enfermeiro',              detalhe: 'a cada 6 meses', frequenciaDias: 180, pontos: 30, icone: '🩸', corBg: 'bg-blue-50',   corTexto: 'text-blue-700'   },
  { chave: 'diab_hbglic',   condicao: 'diabetes',    texto: 'Exame de açúcar dos últimos 3 meses (hemoglobina glicada)', detalhe: '1 vez por ano', frequenciaDias: 365, pontos: 15, icone: '🩸', corBg: 'bg-blue-50', corTexto: 'text-blue-700' },
  { chave: 'diab_pes',      condicao: 'diabetes',    texto: 'Avaliação dos pés',                              detalhe: '1 vez por ano',  frequenciaDias: 365, pontos: 15, icone: '🩸', corBg: 'bg-blue-50',   corTexto: 'text-blue-700'   },
  { chave: 'hip_peso',      condicao: 'hipertensao', texto: 'Verificar peso e altura na UBS',                detalhe: '1 vez por ano',  frequenciaDias: 365, pontos: 10, icone: '💓', corBg: 'bg-red-50',    corTexto: 'text-red-700'    },
  { chave: 'diab_pressao', condicao: 'diabetes',    texto: 'Aferição da pressão na UBS',                     detalhe: 'a cada 6 meses', frequenciaDias: 180, pontos: 15, icone: '🩸', corBg: 'bg-blue-50',   corTexto: 'text-blue-700'   },
  { chave: 'diab_peso',    condicao: 'diabetes',    texto: 'Verificar peso e altura na UBS',                 detalhe: '1 vez por ano',  frequenciaDias: 365, pontos: 10, icone: '🩸', corBg: 'bg-blue-50',   corTexto: 'text-blue-700'   },
  { chave: 'todos_pressao', condicao: 'todos',       texto: 'Verificar pressão arterial',                    detalhe: '1 vez por ano',  frequenciaDias: 365, pontos: 10, icone: '🩺', corBg: 'bg-gray-50',   corTexto: 'text-gray-700'   },
  { chave: 'idoso_ivcf',    condicao: 'idoso',       texto: 'Avaliação de fragilidade na UBS (IVCF-20)',     detalhe: 'a cada 6 meses', frequenciaDias: 180, pontos: 15, icone: '👴', corBg: 'bg-orange-50', corTexto: 'text-orange-700' },
  { chave: 'fum_apoio',     condicao: 'fumante',     texto: 'Participar do programa de cessação do tabagismo', detalhe: 'ao seu tempo', frequenciaDias: null, pontos: 20, icone: '🚬', corBg: 'bg-gray-50',  corTexto: 'text-gray-700'   },
];

export function filtrarRegras(perfil: any): RegraClinica[] {
  if (!perfil) return [];
  const idade = calcularIdade(perfil.dataNascimento);
  return REGRAS_CLINICAS.filter(r => {
    switch (r.condicao) {
      case 'hipertensao': return perfil.hipertenso === 'sim';
      case 'diabetes':    return perfil.diabetico  === 'sim';
      case 'idoso':       return idade !== null && idade >= 60;
      case 'fumante':     return perfil.tabagismo  === 'fumante';
      case 'todos':       return true;
      default:            return false;
    }
  });
}

export function calcularIdadeAnos(dataNascimento: string | undefined): number | null {
  if (!dataNascimento) return null;
  const parts = dataNascimento.split('-').map(Number);
  if (parts.length !== 3) return null;
  const birth = new Date(Date.UTC(parts[0], parts[1] - 1, parts[2]));
  const hoje = new Date();
  const utc = new Date(Date.UTC(hoje.getFullYear(), hoje.getMonth(), hoje.getDate()));
  let age = utc.getFullYear() - birth.getFullYear();
  if (utc.getMonth() < birth.getMonth() || (utc.getMonth() === birth.getMonth() && utc.getDate() < birth.getDate())) age--;
  return age;
}

function calcularIdade(dataNascimento: string | undefined): number | null {
  return calcularIdadeAnos(dataNascimento);
}
