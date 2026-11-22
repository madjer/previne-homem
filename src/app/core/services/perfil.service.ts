import { Injectable } from '@angular/core';
import { Auth } from '@angular/fire/auth';
import { Firestore, doc, getDoc, setDoc } from '@angular/fire/firestore';
import { Perfil } from '../../shared/models/perfil.model';
import { DemoService } from './demo.service';

@Injectable({ providedIn: 'root' })
export class PerfilService {

  constructor(private auth: Auth, private fs: Firestore, private demo: DemoService) {}

  async salvar(perfil: Omit<Perfil, 'uid' | 'nome' | 'email'>) {
    if (this.demo.isDemoMode) return;
    const user = this.auth.currentUser;
    if (!user) throw new Error('Usuário não autenticado');

    const ref = doc(this.fs, `usuarios/${user.uid}`);
    await setDoc(ref, {
      uid: user.uid,
      nome: user.displayName,
      email: user.email,
      ...perfil
    }, { merge: true });
  }

  async obterPorUid(uid: string) {
    if (this.demo.isDemoMode) return this.demo.perfil as any;
    if (!uid) return null;
    const ref = doc(this.fs, `usuarios/${uid}`);
    const snap = await getDoc(ref);
    return snap.exists() ? snap.data() : null;
  }
}
