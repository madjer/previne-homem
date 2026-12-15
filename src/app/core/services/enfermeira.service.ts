import { Injectable } from '@angular/core';
import { Auth } from '@angular/fire/auth';
import {
  Firestore, doc, getDoc, setDoc, addDoc, collection,
  arrayUnion, arrayRemove,
} from '@angular/fire/firestore';
import { environment } from '../../../environments/environment';
import { DEMO_PERFIS } from './demo.service';

export interface Convite {
  codigo: string;
  equipeId: string;
  role: 'enfermeira' | 'acs';
  usado: boolean;
  criadoPor: string;
  criadoEm: string;
  usadoPor?: string;
  usadoEm?: string;
}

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
  ivcfScore?: number;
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

  /** Verifica se a equipe já existe (exige convite) ou é nova (auto-cadastro). */
  async equipeExiste(codigoEquipe: string): Promise<boolean> {
    const snap = await getDoc(doc(this.fs, `equipes/${codigoEquipe}`));
    return snap.exists();
  }

  async registrarProfissional(
    codigoEquipe: string,
    nomeEquipe: string,
    role: 'enfermeira' | 'acs',
    codigoConvite?: string,
  ): Promise<void> {
    const user = this.auth.currentUser;
    if (!user) throw new Error('Não autenticado');

    const equipeRef  = doc(this.fs, `equipes/${codigoEquipe}`);
    const equipeSnap = await getDoc(equipeRef);

    if (equipeSnap.exists()) {
      // Equipe já existe → obrigatório convite válido
      if (!codigoConvite?.trim()) throw new Error('Essa equipe já existe. Informe um código de convite.');
      await this.validarEUsarConvite(codigoConvite.trim(), codigoEquipe);
    } else {
      // Equipe nova → primeiro profissional, sem convite
      await setDoc(equipeRef, {
        nome: nomeEquipe || `Equipe ${codigoEquipe}`,
        criadaEm: new Date().toISOString(),
        criadoPor: user.uid,
        pacientesUids: [],
      });
    }

    await setDoc(doc(this.fs, `usuarios/${user.uid}`), {
      role,
      equipeId: codigoEquipe,
    }, { merge: true });
  }

  private async validarEUsarConvite(codigo: string, equipeId: string): Promise<void> {
    const user = this.auth.currentUser!;
    const ref  = doc(this.fs, `convites/${codigo}`);
    const snap = await getDoc(ref);

    if (!snap.exists())          throw new Error('Código de convite inválido.');
    const c = snap.data() as Convite;
    if (c.usado)                 throw new Error('Esse convite já foi utilizado.');
    if (c.equipeId !== equipeId) throw new Error('Este convite pertence a outra equipe.');

    await setDoc(ref, {
      usado: true,
      usadoPor: user.uid,
      usadoEm: new Date().toISOString(),
    }, { merge: true });
  }

  async gerarConvite(role: 'enfermeira' | 'acs' = 'enfermeira'): Promise<string> {
    const user = this.auth.currentUser;
    if (!user) throw new Error('Não autenticado');
    const { equipeId } = await this.getRole();
    if (!equipeId) throw new Error('Profissional sem equipe registrada.');

    const codigo = this.gerarCodigo();
    await setDoc(doc(this.fs, `convites/${codigo}`), {
      codigo,
      equipeId,
      role,
      usado: false,
      criadoPor: user.uid,
      criadoEm: new Date().toISOString(),
    });
    return codigo;
  }

  private gerarCodigo(): string {
    const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
    return Array.from({ length: 8 }, () => chars[Math.floor(Math.random() * chars.length)]).join('');
  }

  async getEquipe(equipeId: string): Promise<Equipe | null> {
    const snap = await getDoc(doc(this.fs, `equipes/${equipeId}`));
    if (!snap.exists()) return null;
    return { id: equipeId, ...snap.data() } as Equipe;
  }

  async getPacientes(equipeId: string): Promise<PacienteReal[]> {
    if (!environment.dadosReaisPainel) {
      return this.demoPacientes();
    }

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

  private demoPacientes(): PacienteReal[] {
    return DEMO_PERFIS.map(dp => {
      const p = dp.perfil;
      const idade = this.calcularIdade(p.dataNascimento);
      return {
        uid: p.uid,
        nome: dp.nome + ' (demonstração)',
        email: '',
        idade,
        dataNascimento: p.dataNascimento,
        hipertenso: p.hipertenso,
        diabetico: p.diabetico,
        tabagista: p.tabagismo === 'fumante' ? 'sim' : 'nao',
        sedentario: p.atividadeFisica === 'sedentario' ? 'sim' : 'nao',
        depressaoAnsiedade: undefined,
        peso: undefined,
        altura: undefined,
        municipio: p.municipio,
        consentimento: { equipeId: 'demo', ativo: true, dataConsentimento: new Date().toISOString() },
      };
    });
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
