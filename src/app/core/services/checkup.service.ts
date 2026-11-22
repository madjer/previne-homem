import { Injectable } from '@angular/core';
import { Auth } from '@angular/fire/auth';
import { Firestore, doc, getDoc, setDoc } from '@angular/fire/firestore';
import { Checkup } from '../../shared/models/checkup.model';
import { DemoService } from './demo.service';

@Injectable({ providedIn: 'root' })
export class CheckupService {

  constructor(private auth: Auth, private fs: Firestore, private demo: DemoService) {}

  async salvar(checkup: Checkup): Promise<void> {
    if (this.demo.isDemoMode) return;
    const user = this.auth.currentUser;
    if (!user) return;
    const ref = doc(this.fs, `usuarios/${user.uid}/checkup/ultimo`);
    const data = checkup.data instanceof Date ? checkup.data.toISOString() : checkup.data;
    await setDoc(ref, { ...checkup, data });
  }

  async obter(): Promise<Checkup | null> {
    if (this.demo.isDemoMode) return this.demo.checkup;
    const user = this.auth.currentUser;
    if (!user) return null;
    const ref = doc(this.fs, `usuarios/${user.uid}/checkup/ultimo`);
    const snap = await getDoc(ref);
    if (!snap.exists()) return null;
    const raw = snap.data();
    return { ...raw, data: new Date(raw['data']) } as Checkup;
  }
}
