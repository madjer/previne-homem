import { Injectable } from '@angular/core';
import {
  Auth, GoogleAuthProvider,
  createUserWithEmailAndPassword, signInWithEmailAndPassword,
  signInWithPopup, signOut, onAuthStateChanged,
  sendPasswordResetEmail, updateProfile, signInAnonymously,
} from '@angular/fire/auth';
import { Router } from '@angular/router';

@Injectable({ providedIn: 'root' })
export class AuthService {

  constructor(private auth: Auth, private router: Router) {
    onAuthStateChanged(this.auth, user => {
      if (user) {
        this.router.navigateByUrl('/');
      }
    });
  }

  loginGoogle() {
    return signInWithPopup(this.auth, new GoogleAuthProvider());
  }

  loginEmailPassword(email: string, password: string) {
    return signInWithEmailAndPassword(this.auth, email, password);
  }

  async registerEmailPassword(email: string, password: string, name?: string) {
    const cred = await createUserWithEmailAndPassword(this.auth, email, password);
    if (name && cred.user) {
      await updateProfile(cred.user, { displayName: name });
    }
    return cred;
  }

  sendPasswordReset(email: string) {
    return sendPasswordResetEmail(this.auth, email);
  }

  loginAnonimamente() {
    return signInAnonymously(this.auth);
  }

  logout() {
    return signOut(this.auth).then(() => this.router.navigateByUrl('/acesso'));
  }
}
