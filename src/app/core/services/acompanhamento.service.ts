import { Injectable } from '@angular/core';
import { Auth } from '@angular/fire/auth';
import { Firestore, collection, getDocs, doc, setDoc } from '@angular/fire/firestore';
import { ItemAcompanhamento } from '../../shared/models/acompanhamento.model';
import { filtrarRegras } from '../../shared/data/regras-clinicas';
import { DemoService } from './demo.service';

@Injectable({ providedIn: 'root' })
export class AcompanhamentoService {
  constructor(private auth: Auth, private fs: Firestore, private demo: DemoService) {}

  async obter(perfil: any): Promise<ItemAcompanhamento[]> {
    if (!this.auth.currentUser) return [];
    const regras = filtrarRegras(perfil);
    const registros = this.demo.isDemoMode
      ? this.demo.acompanhamentoRegistros
      : await this.carregarRegistros(this.auth.currentUser.uid);
    return regras.map(r => {
      const ultimaData = registros[r.chave] ?? null;
      return {
        chave: r.chave,
        texto: r.texto,
        detalhe: r.detalhe,
        icone: r.icone,
        corBg: r.corBg,
        corTexto: r.corTexto,
        ultimaData,
        frequenciaDias: r.frequenciaDias,
        proximaData: calcularProximaData(ultimaData, r.frequenciaDias),
        status: computarStatus(ultimaData, r.frequenciaDias),
      };
    });
  }

  async registrar(chave: string, data: string): Promise<void> {
    if (this.demo.isDemoMode) return;
    const user = this.auth.currentUser;
    if (!user) return;
    const ref = doc(this.fs, `usuarios/${user.uid}/acompanhamento/${chave}`);
    await setDoc(ref, { ultimaData: data, atualizadoEm: new Date().toISOString() });
  }

  async contarAtrasados(uid: string, perfil: any): Promise<number> {
    const regras = filtrarRegras(perfil);
    const registros = this.demo.isDemoMode
      ? this.demo.acompanhamentoRegistros
      : await this.carregarRegistros(uid);
    return regras.filter(r => computarStatus(registros[r.chave] ?? null, r.frequenciaDias) === 'atrasado').length;
  }

  private async carregarRegistros(uid: string): Promise<Record<string, string>> {
    const col = collection(this.fs, `usuarios/${uid}/acompanhamento`);
    const snap = await getDocs(col);
    const result: Record<string, string> = {};
    for (const d of snap.docs) {
      const data = d.data();
      if (data['ultimaData']) result[d.id] = data['ultimaData'];
    }
    return result;
  }
}

function calcularProximaData(ultimaData: string | null, frequenciaDias: number | null): string | null {
  if (!ultimaData || !frequenciaDias) return null;
  const d = new Date(ultimaData);
  d.setDate(d.getDate() + frequenciaDias);
  return d.toISOString().slice(0, 10);
}

export function computarStatus(ultimaData: string | null, frequenciaDias: number | null): 'em_dia' | 'pendente' | 'atrasado' {
  if (!ultimaData || !frequenciaDias) return 'pendente';
  const proxima = new Date(ultimaData);
  proxima.setDate(proxima.getDate() + frequenciaDias);
  const hoje = new Date();
  hoje.setHours(0, 0, 0, 0);
  const diff = Math.floor((proxima.getTime() - hoje.getTime()) / (1000 * 60 * 60 * 24));
  if (diff > 30) return 'em_dia';
  if (diff >= 0) return 'pendente';
  return 'atrasado';
}
