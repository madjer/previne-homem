import { Component } from '@angular/core';
import { RouterModule } from '@angular/router';
import { DemoService } from '../../../core/services/demo.service';
import { AuthService } from '../../../core/services/auth.service';

@Component({
  standalone: true,
  selector: 'app-demo-banner',
  imports: [RouterModule],
  template: `
    <div class="fixed top-0 left-0 right-0 z-[2000] bg-yellow-400 text-yellow-900 flex items-center justify-between px-4 py-2 text-sm font-semibold shadow-md">
      <div class="flex items-center gap-2">
        <svg class="w-4 h-4 flex-shrink-0" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24" aria-hidden="true">
          <path stroke-linecap="round" stroke-linejoin="round" d="M12 9v3.75m-9.303 3.376c-.866 1.5.217 3.374 1.948 3.374h14.71c1.73 0 2.813-1.874 1.948-3.374L13.949 3.378c-.866-1.5-3.032-1.5-3.898 0L2.697 16.126ZM12 15.75h.007v.008H12v-.008Z"/>
        </svg>
        Modo demonstração &mdash; dados fictícios
      </div>
      <button (click)="sair()"
        class="text-yellow-800 underline underline-offset-2 text-xs font-bold active:opacity-70 transition">
        Sair
      </button>
    </div>
  `,
})
export class DemoBannerComponent {
  constructor(private demo: DemoService, private auth: AuthService) {}

  async sair() {
    this.demo.sair();
    await this.auth.logout();
  }
}
