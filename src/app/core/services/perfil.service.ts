import { Injectable } from '@angular/core';
import { Auth } from '@angular/fire/auth';
import { Firestore, doc, getDoc, setDoc } from '@angular/fire/firestore';
import { Perfil } from '../../shared/models/perfil.model';

@Injectable({ providedIn: 'root' })
export class PerfilService {

  constructor(private auth: Auth, private fs: Firestore) {}

  async salvar(perfil: Omit<Perfil, 'uid' | 'nome' | 'email'>) {
    const user = this.auth.currentUser;
    if (!user) return;

    const ref = doc(this.fs, `usuarios/${user.uid}`);
    await setDoc(ref, {
      uid: user.uid,
      nome: user.displayName,
      email: user.email,
      ...perfil
    }, { merge: true });
  }

  async obterPorUid(uid: string) {
    if (!uid) return null;
    const ref = doc(this.fs, `usuarios/${uid}`);
    const snap = await getDoc(ref);
    return snap.exists() ? snap.data() : null;
  }
}
