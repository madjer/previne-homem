import { Injectable } from '@angular/core';
import { Auth } from '@angular/fire/auth';
import {
  Firestore, doc, getDoc, setDoc, addDoc, collection,
  arrayUnion, arrayRemove,
} from '@angular/fire/firestore';

export interface PacienteReal {
  uid: string;
  nome: string;
  email: string;
  idade: number | null;
  dataNascimento?: string;
  hipertenso?: string;
  diabetico?: string;
  tabagista?: string;
  sedentario?: string;
  depressaoAnsiedade?: string;
  peso?: number | null;
  altura?: number | null;
  municipio?: string;
  consentimento?: { equipeId: string; ativo: boolean; dataConsentimento: string };
}

export interface Equipe {
  id: string;
  nome: string;
  criadaEm: string;
  pacientesUids: string[];
}

@Injectable({ providedIn: 'root' })
export class EnfermeiraService {

  constructor(private auth: Auth, private fs: Firestore) {}

  async getRole(): Promise<{ role: string; equipeId: string | null }> {
    const user = this.auth.currentUser;
    if (!user) return { role: 'anonimo', equipeId: null };
    const snap = await getDoc(doc(this.fs, `usuarios/${user.uid}`));
    if (!snap.exists()) return { role: 'usuario', equipeId: null };
    const d = snap.data();
    return { role: d['role'] || 'usuario', equipeId: d['equipeId'] || null };
  }

  async registrarProfissional(codigoEquipe: string, nomeEquipe: string, role: 'enfermeira' | 'acs'): Promise<void> {
    const user = this.auth.currentUser;
    if (!user) throw new Error('Não autenticado');

    const equipeRef = doc(this.fs, `equipes/${codigoEquipe}`);
    const equipeSnap = await getDoc(equipeRef);
    if (!equipeSnap.exists()) {
      await setDoc(equipeRef, {
        nome: nomeEquipe,
        criadaEm: new Date().toISOString(),
        pacientesUids: [],
      });
    }

    await setDoc(doc(this.fs, `usuarios/${user.uid}`), {
      role,
      equipeId: codigoEquipe,
    }, { merge: true });
  }

  async getEquipe(equipeId: string): Promise<Equipe | null> {
    const snap = await getDoc(doc(this.fs, `equipes/${equipeId}`));
    if (!snap.exists()) return null;
    return { id: equipeId, ...snap.data() } as Equipe;
  }

  async getPacientes(equipeId: string): Promise<PacienteReal[]> {
    const equipe = await this.getEquipe(equipeId);
    if (!equipe || !equipe.pacientesUids?.length) return [];

    const pacientes: PacienteReal[] = [];
    for (const uid of equipe.pacientesUids) {
      const snap = await getDoc(doc(this.fs, `usuarios/${uid}`));
      if (!snap.exists()) continue;
      const d = snap.data();
      if (d['consentimento']?.ativo !== true) continue;
      const idade = this.calcularIdade(d['dataNascimento']);
      pacientes.push({
        uid,
        nome: d['nome'] || d['email'] || 'Sem nome',
        email: d['email'] || '',
        idade,
        dataNascimento: d['dataNascimento'],
        hipertenso: d['hipertenso'],
        diabetico: d['diabetico'],
        tabagista: d['tabagista'],
        sedentario: d['sedentario'],
        depressaoAnsiedade: d['depressaoAnsiedade'],
        peso: d['peso'],
        altura: d['altura'],
        municipio: d['municipio'],
        consentimento: d['consentimento'],
      });
    }

    await this.registrarAuditoria(equipeId, 'listagem_pacientes', pacientes.length);
    return pacientes;
  }

  async consentir(ativo: boolean): Promise<void> {
    const user = this.auth.currentUser;
    if (!user) throw new Error('Não autenticado');

    const snap = await getDoc(doc(this.fs, `usuarios/${user.uid}`));
    if (!snap.exists()) throw new Error('Perfil não encontrado');
    const equipeId: string = snap.data()['codigoEquipe'];
    if (!equipeId) throw new Error('Preencha o código da equipe no perfil antes de consentir.');

    await setDoc(doc(this.fs, `usuarios/${user.uid}`), {
      consentimento: { equipeId, ativo, dataConsentimento: new Date().toISOString() },
    }, { merge: true });

    const equipeRef = doc(this.fs, `equipes/${equipeId}`);
    const equipeSnap = await getDoc(equipeRef);
    if (!equipeSnap.exists()) {
      await setDoc(equipeRef, { nome: `Equipe ${equipeId}`, criadaEm: new Date().toISOString(), pacientesUids: [] });
    }
    if (ativo) {
      await setDoc(equipeRef, { pacientesUids: arrayUnion(user.uid) }, { merge: true });
    } else {
      await setDoc(equipeRef, { pacientesUids: arrayRemove(user.uid) }, { merge: true });
    }
  }

  private async registrarAuditoria(equipeId: string, acao: string, qtd?: number): Promise<void> {
    const user = this.auth.currentUser;
    if (!user) return;
    try {
      await addDoc(collection(this.fs, `equipes/${equipeId}/auditoria`), {
        profissionalUid: user.uid,
        profissionalEmail: user.email,
        acao,
        timestamp: new Date().toISOString(),
        ...(qtd !== undefined ? { qtdPacientes: qtd } : {}),
      });
    } catch { /* audit failure should not break the main flow */ }
  }

  private calcularIdade(dataNascimento: string | undefined): number | null {
    if (!dataNascimento) return null;
    const parts = dataNascimento.split('-').map(Number);
    if (parts.length !== 3) return null;
    const birth = new Date(Date.UTC(parts[0], parts[1] - 1, parts[2]));
    const hoje = new Date();
    let age = hoje.getUTCFullYear() - birth.getUTCFullYear();
    const m = hoje.getUTCMonth() - birth.getUTCMonth();
    if (m < 0 || (m === 0 && hoje.getUTCDate() < birth.getUTCDate())) age--;
    return age >= 0 ? age : null;
  }
}
