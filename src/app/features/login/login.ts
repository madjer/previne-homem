import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { RouterModule, ActivatedRoute } from '@angular/router';
import { AuthService } from '../../core/services/auth.service';

@Component({
  standalone: true,
  selector: 'app-login',
  imports: [CommonModule, FormsModule, RouterModule],
  templateUrl: './login.html',
})
export class LoginComponent implements OnInit {
  email = '';
  password = '';
  name = '';
  isLoading = false;
  errorMessage = '';
  successMessage = '';
  isIOS = false;
  isAndroid = false;
  isDesktop = false;
  modo: 'login' | 'cadastro' | 'recuperar' = 'login';
  showPassword = false;

  constructor(private auth: AuthService, private route: ActivatedRoute) {}

  ngOnInit() {
    const ua = navigator.userAgent || '';
    this.isIOS = /iPad|iPhone|iPod/.test(ua);
    this.isAndroid = /Android/.test(ua);
    this.isDesktop = !this.isIOS && !this.isAndroid;

    const m = this.route.snapshot.queryParamMap.get('modo');
    if (m === 'cadastro') this.modo = 'cadastro';
  }

  loginWithEmailPassword() {
    if (!this.email || !this.password) {
      this.errorMessage = 'Informe e-mail e senha.';
      return;
    }
    this.errorMessage = '';
    this.isLoading = true;
    this.auth.loginEmailPassword(this.email, this.password)
      .catch(() => {
        this.errorMessage = 'E-mail ou senha inválidos.';
      })
      .finally(() => {
        this.isLoading = false;
      });
  }

  registerWithEmailPassword() {
    if (!this.email || !this.password) {
      this.errorMessage = 'Informe e-mail e senha.';
      return;
    }
    if (this.password.length < 8) {
      this.errorMessage = 'A senha deve ter pelo menos 8 caracteres.';
      return;
    }
    this.errorMessage = '';
    this.isLoading = true;
    this.auth.registerEmailPassword(this.email, this.password, this.name || undefined)
      .catch(() => {
        this.errorMessage = 'Não foi possível criar a conta. Verifique o e-mail informado.';
      })
      .finally(() => {
        this.isLoading = false;
      });
  }

  enviarRecuperacao() {
    if (!this.email) {
      this.errorMessage = 'Informe o seu e-mail.';
      return;
    }
    this.errorMessage = '';
    this.isLoading = true;
    this.auth.sendPasswordReset(this.email)
      .then(() => {
        this.successMessage = 'E-mail de recuperação enviado. Verifique sua caixa de entrada.';
      })
      .catch(() => {
        this.errorMessage = 'Não foi possível enviar o e-mail. Verifique o endereço informado.';
      })
      .finally(() => {
        this.isLoading = false;
      });
  }

  loginGoogle() { this.auth.loginGoogle(); }
}
