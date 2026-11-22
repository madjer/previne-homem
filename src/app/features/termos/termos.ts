import { Component } from '@angular/core';
import { RouterModule } from '@angular/router';

@Component({
  standalone: true,
  selector: 'app-termos',
  imports: [RouterModule],
  template: `
  <div class="min-h-screen bg-gray-50">
    <div class="bg-blue-700 text-white px-5 pt-12 pb-6">
      <a routerLink="/acesso" class="flex items-center gap-1.5 text-blue-200 text-sm mb-3 active:opacity-70 transition w-fit">
        <svg class="w-4 h-4" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24" aria-hidden="true">
          <path stroke-linecap="round" stroke-linejoin="round" d="M15.75 19.5 8.25 12l7.5-7.5"/>
        </svg>
        Voltar
      </a>
      <h1 class="text-xl font-bold">Termos de Uso e Privacidade</h1>
      <p class="text-blue-200 text-sm mt-1">Revisado em novembro de 2026</p>
    </div>

    <div class="px-4 py-5 space-y-5 pb-10 max-w-2xl mx-auto text-sm text-gray-700 leading-relaxed">

      <section class="bg-white rounded-2xl p-4 shadow-sm border border-gray-100 space-y-2">
        <h2 class="font-bold text-gray-800">O que é o Previne Homem</h2>
        <p>O Previne Homem é um aplicativo de promoção da saúde masculina voltado à Atenção Primária à Saúde (APS) no Brasil. Não substitui consultas médicas, diagnósticos ou prescrições.</p>
      </section>

      <section class="bg-white rounded-2xl p-4 shadow-sm border border-gray-100 space-y-2">
        <h2 class="font-bold text-gray-800">Dados que coletamos</h2>
        <p>Coletamos apenas o necessário para personalizar o serviço:</p>
        <ul class="list-disc pl-4 space-y-1 text-gray-600">
          <li>E-mail e nome (para autenticação)</li>
          <li>Dados de saúde informados no perfil (condições crônicas, hábitos)</li>
          <li>Registros de medições e check-ups salvos no app</li>
        </ul>
        <p class="mt-2 text-orange-700 bg-orange-50 rounded-xl px-3 py-2">
          <strong>Dado de saúde é dado sensível</strong> (Lei Geral de Proteção de Dados — LGPD, Art. 11). Ele só é usado para personalizar as orientações dentro do próprio aplicativo. Não vendemos nem compartilhamos com terceiros.
        </p>
      </section>

      <section class="bg-white rounded-2xl p-4 shadow-sm border border-gray-100 space-y-2">
        <h2 class="font-bold text-gray-800">Assistente de saúde (IA)</h2>
        <p>As conversas com o assistente são processadas por um modelo de inteligência artificial. Enviamos apenas sua faixa etária, condições de saúde e hábitos — <strong>nunca</strong> seu nome ou e-mail. As conversas não são armazenadas em nossos servidores.</p>
      </section>

      <section class="bg-white rounded-2xl p-4 shadow-sm border border-gray-100 space-y-2">
        <h2 class="font-bold text-gray-800">Como protegemos seus dados</h2>
        <ul class="list-disc pl-4 space-y-1 text-gray-600">
          <li>Login com autenticação segura (Firebase Auth)</li>
          <li>Cada usuário acessa somente seus próprios dados</li>
          <li>Dados trafegam criptografados (HTTPS)</li>
        </ul>
      </section>

      <section class="bg-white rounded-2xl p-4 shadow-sm border border-gray-100 space-y-2">
        <h2 class="font-bold text-gray-800">Seus direitos (LGPD)</h2>
        <p>Você pode a qualquer momento:</p>
        <ul class="list-disc pl-4 space-y-1 text-gray-600">
          <li>Acessar os dados que temos sobre você</li>
          <li>Corrigir informações incorretas</li>
          <li>Excluir sua conta e todos os seus dados</li>
          <li>Revogar o consentimento</li>
        </ul>
        <p class="mt-2">Para exercer esses direitos, acesse a seção Perfil ou entre em contato pelo e-mail do aplicativo.</p>
      </section>

      <section class="bg-white rounded-2xl p-4 shadow-sm border border-gray-100 space-y-2">
        <h2 class="font-bold text-gray-800">Responsabilidade</h2>
        <p>O conteúdo do Previne Homem é baseado em diretrizes do Ministério da Saúde e do SUS, mas não substitui orientação médica individualizada. Em caso de emergência, ligue 192 (SAMU) ou procure a UPA mais próxima.</p>
      </section>

      <a routerLink="/acesso"
        class="block w-full bg-blue-600 text-white py-4 rounded-2xl font-semibold text-center active:scale-95 transition shadow-md">
        Entendido — voltar ao início
      </a>

    </div>
  </div>
  `,
})
export class TermosComponent {}
