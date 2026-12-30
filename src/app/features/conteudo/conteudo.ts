import { Component } from '@angular/core';
import { RouterModule } from '@angular/router';
import cardsData from '../../shared/data/cards.json';

@Component({
  standalone: true,
  selector: 'app-conteudo',
  imports: [RouterModule],
  template: `
  <div class="min-h-screen bg-gray-50">
    <!-- Header -->
    <div class="bg-blue-700 text-white px-5 pt-12 pb-6">
      <h1 class="text-xl font-bold">Conteúdo de Saúde</h1>
      <p class="text-blue-200 text-sm mt-1">Informação de qualidade para cuidar de você</p>
    </div>

    <div class="px-4 py-5 space-y-3 pb-24">

      <a routerLink="/corpo-exames"
        class="flex items-center gap-4 bg-white rounded-2xl p-4 shadow-sm border border-gray-100 active:scale-98 transition">
        <div class="w-12 h-12 bg-blue-50 rounded-xl flex items-center justify-center text-2xl flex-shrink-0">🩺</div>
        <div>
          <p class="font-semibold text-gray-800">Corpo e Exames</p>
          <p class="text-sm text-gray-500 mt-0.5">Doenças prevalentes e exames preventivos</p>
        </div>
        <svg class="w-5 h-5 text-gray-300 ml-auto flex-shrink-0" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24" aria-hidden="true">
          <path stroke-linecap="round" stroke-linejoin="round" d="m8.25 4.5 7.5 7.5-7.5 7.5"/>
        </svg>
      </a>

      <a routerLink="/saude-sexual"
        class="flex items-center gap-4 bg-white rounded-2xl p-4 shadow-sm border border-gray-100 active:scale-98 transition">
        <div class="w-12 h-12 bg-purple-50 rounded-xl flex items-center justify-center text-2xl flex-shrink-0">🎗️</div>
        <div>
          <p class="font-semibold text-gray-800">Saúde Sexual</p>
          <p class="text-sm text-gray-500 mt-0.5">ISTs, PrEP, PEP e proteção</p>
        </div>
        <svg class="w-5 h-5 text-gray-300 ml-auto flex-shrink-0" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24" aria-hidden="true">
          <path stroke-linecap="round" stroke-linejoin="round" d="m8.25 4.5 7.5 7.5-7.5 7.5"/>
        </svg>
      </a>

      <a routerLink="/habitos"
        class="flex items-center gap-4 bg-white rounded-2xl p-4 shadow-sm border border-gray-100 active:scale-98 transition">
        <div class="w-12 h-12 bg-green-50 rounded-xl flex items-center justify-center text-2xl flex-shrink-0">🏃</div>
        <div>
          <p class="font-semibold text-gray-800">Hábitos Saudáveis</p>
          <p class="text-sm text-gray-500 mt-0.5">Tabagismo, álcool, atividade física</p>
        </div>
        <svg class="w-5 h-5 text-gray-300 ml-auto flex-shrink-0" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24" aria-hidden="true">
          <path stroke-linecap="round" stroke-linejoin="round" d="m8.25 4.5 7.5 7.5-7.5 7.5"/>
        </svg>
      </a>

      <a routerLink="/mente"
        class="flex items-center gap-4 bg-white rounded-2xl p-4 shadow-sm border border-gray-100 active:scale-98 transition">
        <div class="w-12 h-12 bg-rose-50 rounded-xl flex items-center justify-center text-2xl flex-shrink-0">🧠</div>
        <div>
          <p class="font-semibold text-gray-800">Mente e Emoções</p>
          <p class="text-sm text-gray-500 mt-0.5">Saúde mental, estresse e bem-estar</p>
        </div>
        <svg class="w-5 h-5 text-gray-300 ml-auto flex-shrink-0" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24" aria-hidden="true">
          <path stroke-linecap="round" stroke-linejoin="round" d="m8.25 4.5 7.5 7.5-7.5 7.5"/>
        </svg>
      </a>

      <a routerLink="/prevencao"
        class="flex items-center gap-4 bg-white rounded-2xl p-4 shadow-sm border border-gray-100 active:scale-98 transition">
        <div class="w-12 h-12 bg-orange-50 rounded-xl flex items-center justify-center text-2xl flex-shrink-0">🛡️</div>
        <div>
          <p class="font-semibold text-gray-800">Prevenção de Violências</p>
          <p class="text-sm text-gray-500 mt-0.5">Trânsito, trabalho, comunidade e ISTs</p>
        </div>
        <svg class="w-5 h-5 text-gray-300 ml-auto flex-shrink-0" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24" aria-hidden="true">
          <path stroke-linecap="round" stroke-linejoin="round" d="m8.25 4.5 7.5 7.5-7.5 7.5"/>
        </svg>
      </a>

      <a routerLink="/cards"
        class="flex items-center gap-4 bg-white rounded-2xl p-4 shadow-sm border border-gray-100 active:scale-98 transition">
        <div class="w-12 h-12 bg-indigo-50 rounded-xl flex items-center justify-center text-2xl flex-shrink-0">🃏</div>
        <div>
          <p class="font-semibold text-gray-800">Cards de Saúde</p>
          <p class="text-sm text-gray-500 mt-0.5">{{ totalSeries }} séries · aprenda em pequenas doses</p>
        </div>
        <svg class="w-5 h-5 text-gray-300 ml-auto flex-shrink-0" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24" aria-hidden="true">
          <path stroke-linecap="round" stroke-linejoin="round" d="m8.25 4.5 7.5 7.5-7.5 7.5"/>
        </svg>
      </a>

      <a routerLink="/quiz"
        class="flex items-center gap-4 bg-white rounded-2xl p-4 shadow-sm border border-gray-100 active:scale-98 transition">
        <div class="w-12 h-12 bg-yellow-50 rounded-xl flex items-center justify-center text-2xl flex-shrink-0">⭐</div>
        <div>
          <p class="font-semibold text-gray-800">Quiz de Saúde</p>
          <p class="text-sm text-gray-500 mt-0.5">Pergunta do dia + modo treinar</p>
        </div>
        <svg class="w-5 h-5 text-gray-300 ml-auto flex-shrink-0" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24" aria-hidden="true">
          <path stroke-linecap="round" stroke-linejoin="round" d="m8.25 4.5 7.5 7.5-7.5 7.5"/>
        </svg>
      </a>

      <a routerLink="/papo"
        class="flex items-center gap-4 bg-white rounded-2xl p-4 shadow-sm border border-gray-100 active:scale-98 transition">
        <div class="w-12 h-12 bg-teal-50 rounded-xl flex items-center justify-center text-2xl flex-shrink-0">🎙️</div>
        <div>
          <p class="font-semibold text-gray-800">Papo de Homem</p>
          <p class="text-sm text-gray-500 mt-0.5">8 episódios curtos com transcrição</p>
        </div>
        <svg class="w-5 h-5 text-gray-300 ml-auto flex-shrink-0" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24" aria-hidden="true">
          <path stroke-linecap="round" stroke-linejoin="round" d="m8.25 4.5 7.5 7.5-7.5 7.5"/>
        </svg>
      </a>

      <a routerLink="/chat"
        class="flex items-center gap-4 bg-blue-600 text-white rounded-2xl p-4 shadow-sm active:scale-98 transition">
        <div class="w-12 h-12 bg-blue-500 rounded-xl flex items-center justify-center text-2xl flex-shrink-0">💬</div>
        <div>
          <p class="font-semibold">Assistente de Saúde</p>
          <p class="text-blue-200 text-sm mt-0.5">Tire dúvidas com o Chico</p>
        </div>
        <svg class="w-5 h-5 text-blue-300 ml-auto flex-shrink-0" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24" aria-hidden="true">
          <path stroke-linecap="round" stroke-linejoin="round" d="m8.25 4.5 7.5 7.5-7.5 7.5"/>
        </svg>
      </a>

    </div>
  </div>
  `,
})
export class ConteudoComponent {
  readonly totalSeries = cardsData.series.length;
}
