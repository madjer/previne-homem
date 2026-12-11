import { Injectable } from '@angular/core';
import { Auth } from '@angular/fire/auth';
import { Firestore, doc, getDoc, setDoc, collection, getDocs } from '@angular/fire/firestore';
import { HistoricoService } from './historico.service';
import { DemoService } from './demo.service';

/** Pontos que ainda cabem no teto diário. */
export function calcularValorEfetivo(valor: number, capHoje: number, tetoDiario: number): number {
  return Math.max(0, Math.min(valor, tetoDiario - capHoje));
}

@Injectable({ providedIn: 'root' })
export class GamificationService {
  private readonly KEY = 'previne_homem_pontos';
  private readonly CAP_PREFIX = 'previne_cap_';
  private readonly EV_PREFIX = 'previne_ev_';
  private readonly DAILY_CAP = 60;

  constructor(
    private auth: Auth,
    private fs: Firestore,
    private historico: HistoricoService,
    private demo: DemoService,
  ) {
    this.auth.onAuthStateChanged(user => {
      if (user && !this.demo.isDemoMode) this.sincronizar(user.uid);
    });
  }

  get pontos(): number {
    return Number(localStorage.getItem(this.KEY) || 0);
  }

  jaFoi(chave: string): boolean {
    return !!localStorage.getItem(this.EV_PREFIX + chave);
  }

  async add(chave: string, valor: number, descricao: string): Promise<void> {
    if (this.demo.isDemoMode || this.jaFoi(chave)) return;

    const user = this.auth.currentUser;
    if (!user) return;

    const today = new Date().toISOString().slice(0, 10);
    const capKey = this.CAP_PREFIX + today;
    const capHoje = Number(localStorage.getItem(capKey) || 0);
    if (capHoje >= this.DAILY_CAP) return;

    const eventoRef = doc(this.fs, `usuarios/${user.uid}/gamificacao/${chave}`);
    const snap = await getDoc(eventoRef);
    if (snap.exists()) {
      localStorage.setItem(this.EV_PREFIX + chave, '1');
      return;
    }

    const valorEfetivo = calcularValorEfetivo(valor, capHoje, this.DAILY_CAP);
    const novoTotal = this.pontos + valorEfetivo;

    localStorage.setItem(this.KEY, String(novoTotal));
    localStorage.setItem(capKey, String(capHoje + valorEfetivo));
    localStorage.setItem(this.EV_PREFIX + chave, '1');

    await setDoc(eventoRef, { valor: valorEfetivo, descricao, data: new Date().toISOString() });
    await setDoc(doc(this.fs, `usuarios/${user.uid}`), { pontosTotal: novoTotal }, { merge: true });
    this.historico.registrar({ tipo: 'habito', descricao, pontos: valorEfetivo });
  }

  async gastar(valor: number, descricao: string): Promise<void> {
    if (this.demo.isDemoMode) return;
    const total = Math.max(0, this.pontos - valor);
    localStorage.setItem(this.KEY, String(total));

    const user = this.auth.currentUser;
    if (user) {
      await setDoc(doc(this.fs, `usuarios/${user.uid}`), { pontosTotal: total }, { merge: true });
    }
    this.historico.registrar({ tipo: 'habito', descricao: `Resgate: ${descricao}`, pontos: -valor });
  }

  private async sincronizar(uid: string): Promise<void> {
    const col = collection(this.fs, `usuarios/${uid}/gamificacao`);
    const snap = await getDocs(col);
    for (const d of snap.docs) {
      localStorage.setItem(this.EV_PREFIX + d.id, '1');
    }

    const ref = doc(this.fs, `usuarios/${uid}`);
    const userSnap = await getDoc(ref);
    if (userSnap.exists()) {
      const data = userSnap.data();
      if (typeof data['pontosTotal'] === 'number') {
        localStorage.setItem(this.KEY, String(data['pontosTotal']));
      }
    }
  }
}
