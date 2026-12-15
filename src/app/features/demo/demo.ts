import { Component } from '@angular/core';
import { Router, RouterModule } from '@angular/router';
import { CommonModule } from '@angular/common';
import { DemoService, DEMO_PERFIS, DemoPerfil } from '../../core/services/demo.service';
import { AuthService } from '../../core/services/auth.service';

@Component({
  standalone: true,
  selector: 'app-demo',
  imports: [CommonModule, RouterModule],
  templateUrl: './demo.html',
})
export class DemoComponent {
  perfis = DEMO_PERFIS;
  carregando = false;
  erro = '';

  constructor(
    private demo: DemoService,
    private auth: AuthService,
    private router: Router,
  ) {}

  async entrar(perfil: DemoPerfil, index: number) {
    this.carregando = true;
    this.erro = '';
    try {
      this.demo.ativar((index + 1) as 1 | 2 | 3 | 4);
      await this.auth.loginAnonimamente();
      if (index === 3) {
        this.router.navigate(['/painel-enfermeira']);
      }
      // For others, onAuthStateChanged in AuthService navigates to '/'
    } catch {
      this.erro = 'Não foi possível entrar no modo demo. Verifique sua conexão.';
      this.demo.sair();
      this.carregando = false;
    }
  }
}
