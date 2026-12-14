import { Injectable } from '@angular/core';
import { Auth } from '@angular/fire/auth';
import { Firestore, doc, getDoc, setDoc } from '@angular/fire/firestore';
import { ItemVacina } from '../../shared/models/vacina.model';
import VACINAS_DATA from '../../shared/data/vacinas.json';
import { DemoService } from './demo.service';

function calcularIdadeAnos(dataNascimento: string): number {
  if (!dataNascimento) return 0;
  const [y, m, d] = dataNascimento.split('-').map(Number);
  const nasc = new Date(y, m - 1, d);
  const hoje = new Date();
  let age = hoje.getFullYear() - nasc.getFullYear();
  if (hoje.getMonth() < nasc.getMonth() || (hoje.getMonth() === nasc.getMonth() && hoje.getDate() < nasc.getDate())) age--;
  return age;
}

function filtrarVacinas(perfil: any): typeof VACINAS_DATA.vacinas {
  const idade = calcularIdadeAnos(perfil?.dataNascimento);
  const isTrabSaude = perfil?.trabalhadorSaude === 'sim';
  const isIdoso = idade >= 60;
  const isIndigena = perfil?.corRaca === 'indigena';
  const isGrupoPrioritarioHPV = perfil?.grupoPrioritarioHPV === 'sim';
  const isAcamado = perfil?.acamadoInstitucionalizado === 'sim';

  return VACINAS_DATA.vacinas.filter(v => {
    switch (v.paraQuem) {
      case 'todos':                        return true;
      case 'todos_ate_59':                 return idade < 60;
      case 'idoso':                        return isIdoso;
      case 'trabalhador_saude':            return isTrabSaude;
      case 'hpv_indicado':                 return (idade >= 9 && idade <= 19) || isGrupoPrioritarioHPV;
      case 'febre_amarela_idoso_indicado': return isIdoso;
      case 'pneumo_vpc20_indicado':        return idade >= 85 || (idade >= 60 && idade <= 84 && isAcamado);
      case 'pneumo_vpp23_indicado':        return isIndigena || isTrabSaude;
      case 'varicela_adulto_indicado':     return idade >= 25 && idade <= 59 && (isIndigena || isTrabSaude);
      case 'varicela_idoso_indicado':      return isIdoso;
      default:                             return false;
    }
  });
}

function computarStatus(ultimaData: string | null, frequenciaDias: number | null): 'em_dia' | 'pendente' | 'atrasado' {
  if (!ultimaData) return 'pendente';
  if (!frequenciaDias) return 'em_dia';
  const proxima = new Date(ultimaData);
  proxima.setDate(proxima.getDate() + frequenciaDias);
  const hoje = new Date();
  hoje.setHours(0, 0, 0, 0);
  const diff = Math.floor((proxima.getTime() - hoje.getTime()) / (1000 * 60 * 60 * 24));
  if (diff > 30) return 'em_dia';
  if (diff >= 0) return 'pendente';
  return 'atrasado';
}

@Injectable({ providedIn: 'root' })
export class VacinasService {
  readonly calendario = VACINAS_DATA.calendario;
  readonly revisadoEm = VACINAS_DATA.revisadoEm;

  constructor(private auth: Auth, private fs: Firestore, private demo: DemoService) {}

  async obter(perfil: any): Promise<ItemVacina[]> {
    const user = this.auth.currentUser;
    const vacinas = filtrarVacinas(perfil);
    const items: ItemVacina[] = [];
    const demoRegs = this.demo.isDemoMode ? this.demo.vacinasRegistros : null;

    for (const v of vacinas) {
      let ultimaData: string | null = null;
      if (demoRegs) {
        ultimaData = demoRegs[v.chave] ?? null;
      } else if (user) {
        const ref = doc(this.fs, `usuarios/${user.uid}/vacinas/${v.chave}`);
        const snap = await getDoc(ref);
        if (snap.exists()) ultimaData = snap.data()['ultimaData'] ?? null;
      }
      items.push({
        chave: v.chave,
        nome: v.nome,
        descricao: v.descricao,
        detalhes: v.detalhes,
        icone: v.icone,
        corBg: v.corBg,
        corTexto: v.corTexto,
        totalDoses: (v as any).totalDoses ?? null,
        frequenciaDias: (v as any).frequenciaDias ?? null,
        ultimaData,
        status: computarStatus(ultimaData, (v as any).frequenciaDias ?? null),
      });
    }
    return items;
  }

  async registrar(chave: string, data: string): Promise<void> {
    if (this.demo.isDemoMode) return;
    const user = this.auth.currentUser;
    if (!user) return;
    const ref = doc(this.fs, `usuarios/${user.uid}/vacinas/${chave}`);
    await setDoc(ref, { ultimaData: data, atualizadoEm: new Date().toISOString() }, { merge: true });
  }

  async contarAtrasadas(uid: string, perfil: any): Promise<number> {
    const vacinas = filtrarVacinas(perfil);
    const demoRegs = this.demo.isDemoMode ? this.demo.vacinasRegistros : null;
    let count = 0;
    for (const v of vacinas) {
      let ultimaData: string | null = null;
      if (demoRegs) {
        ultimaData = demoRegs[v.chave] ?? null;
      } else {
        const ref = doc(this.fs, `usuarios/${uid}/vacinas/${v.chave}`);
        const snap = await getDoc(ref);
        ultimaData = snap.exists() ? snap.data()['ultimaData'] ?? null : null;
      }
      if (computarStatus(ultimaData, (v as any).frequenciaDias ?? null) === 'atrasado') count++;
    }
    return count;
  }
}
