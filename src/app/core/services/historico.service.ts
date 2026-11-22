import { Injectable } from '@angular/core';
import { Auth } from '@angular/fire/auth';
import { Firestore, collection, addDoc, getDocs, query, orderBy, limit } from '@angular/fire/firestore';
import { EntradaHistorico } from '../../shared/models/historico.model';
import { DemoService } from './demo.service';

@Injectable({ providedIn: 'root' })
export class HistoricoService {

  constructor(private auth: Auth, private fs: Firestore, private demo: DemoService) {}

  async registrar(entrada: Omit<EntradaHistorico, 'data'>): Promise<void> {
    if (this.demo.isDemoMode) return;
    const user = this.auth.currentUser;
    if (!user) return;
    const col = collection(this.fs, `usuarios/${user.uid}/historico`);
    await addDoc(col, { ...entrada, data: new Date().toISOString() });
  }

  async porData(): Promise<{ data: string; entradas: EntradaHistorico[] }[]> {
    const user = this.auth.currentUser;
    if (!user) return [];
    const col = collection(this.fs, `usuarios/${user.uid}/historico`);
    const q = query(col, orderBy('data', 'desc'), limit(100));
    const snap = await getDocs(q);
    const entradas: EntradaHistorico[] = snap.docs.map(d => d.data() as EntradaHistorico);

    const grupos: Record<string, EntradaHistorico[]> = {};
    for (const e of entradas) {
      const chave = new Date(e.data).toLocaleDateString('pt-BR');
      grupos[chave] = grupos[chave] || [];
      grupos[chave].push(e);
    }
    return Object.entries(grupos).map(([data, itens]) => ({ data, entradas: itens }));
  }
}
