import { Component } from '@angular/core';
import { RouterModule } from '@angular/router';

@Component({
  standalone: true,
  selector: 'app-acompanhamento',
  imports: [RouterModule],
  template: `
  <div class="min-h-screen bg-gray-50">
    <!-- Header -->
    <div class="bg-blue-700 text-white px-5 pt-12 pb-6">
      <h1 class="text-xl font-bold">Meu Acompanhamento</h1>
      <p class="text-blue-200 text-sm mt-1">Monitore sua saúde ao longo do tempo</p>
    </div>

    <div class="px-4 py-5 space-y-3 pb-24">

      <a routerLink="/resultado-checkup"
        class="flex items-center gap-4 bg-white rounded-2xl p-4 shadow-sm border border-gray-100 active:scale-98 transition">
        <div class="w-12 h-12 bg-blue-50 rounded-xl flex items-center justify-center text-2xl flex-shrink-0">📊</div>
        <div>
          <p class="font-semibold text-gray-800">Medições e Resultados</p>
          <p class="text-xs text-gray-500 mt-0.5">Pressão, peso, glicemia e humor</p>
        </div>
        <svg class="w-5 h-5 text-gray-300 ml-auto flex-shrink-0" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24">
          <path stroke-linecap="round" stroke-linejoin="round" d="m8.25 4.5 7.5 7.5-7.5 7.5"/>
        </svg>
      </a>

      <a routerLink="/checkup"
        class="flex items-center gap-4 bg-white rounded-2xl p-4 shadow-sm border border-gray-100 active:scale-98 transition">
        <div class="w-12 h-12 bg-green-50 rounded-xl flex items-center justify-center text-2xl flex-shrink-0">✅</div>
        <div>
          <p class="font-semibold text-gray-800">Check-up de Saúde</p>
          <p class="text-xs text-gray-500 mt-0.5">Responda ao questionário de saúde</p>
        </div>
        <svg class="w-5 h-5 text-gray-300 ml-auto flex-shrink-0" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24">
          <path stroke-linecap="round" stroke-linejoin="round" d="m8.25 4.5 7.5 7.5-7.5 7.5"/>
        </svg>
      </a>

      <a routerLink="/lembretes"
        class="flex items-center gap-4 bg-white rounded-2xl p-4 shadow-sm border border-gray-100 active:scale-98 transition">
        <div class="w-12 h-12 bg-yellow-50 rounded-xl flex items-center justify-center text-2xl flex-shrink-0">🔔</div>
        <div>
          <p class="font-semibold text-gray-800">Alertas de Saúde</p>
          <p class="text-xs text-gray-500 mt-0.5">Exames e consultas recomendadas</p>
        </div>
        <svg class="w-5 h-5 text-gray-300 ml-auto flex-shrink-0" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24">
          <path stroke-linecap="round" stroke-linejoin="round" d="m8.25 4.5 7.5 7.5-7.5 7.5"/>
        </svg>
      </a>

      <a routerLink="/historico"
        class="flex items-center gap-4 bg-white rounded-2xl p-4 shadow-sm border border-gray-100 active:scale-98 transition">
        <div class="w-12 h-12 bg-blue-50 rounded-xl flex items-center justify-center text-2xl flex-shrink-0">📋</div>
        <div>
          <p class="font-semibold text-gray-800">Histórico de Atividades</p>
          <p class="text-xs text-gray-500 mt-0.5">Seus registros de saúde</p>
        </div>
        <svg class="w-5 h-5 text-gray-300 ml-auto flex-shrink-0" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24">
          <path stroke-linecap="round" stroke-linejoin="round" d="m8.25 4.5 7.5 7.5-7.5 7.5"/>
        </svg>
      </a>

      <a routerLink="/lojinha"
        class="flex items-center gap-4 bg-white rounded-2xl p-4 shadow-sm border border-gray-100 active:scale-98 transition">
        <div class="w-12 h-12 bg-amber-50 rounded-xl flex items-center justify-center text-2xl flex-shrink-0">⭐</div>
        <div>
          <p class="font-semibold text-gray-800">Pontos e Recompensas</p>
          <p class="text-xs text-gray-500 mt-0.5">Registre atividades e resgate prêmios</p>
        </div>
        <svg class="w-5 h-5 text-gray-300 ml-auto flex-shrink-0" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24">
          <path stroke-linecap="round" stroke-linejoin="round" d="m8.25 4.5 7.5 7.5-7.5 7.5"/>
        </svg>
      </a>

    </div>
  </div>
  `,
})
export class AcompanhamentoComponent {}
