# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Commands

```bash
# Desenvolvimento
npm start                          # ng serve (http://localhost:4200)
npx ng build --configuration production
firebase deploy --only hosting     # publica em https://previne-homem.web.app

# Regras do Firestore
firebase deploy --only firestore   # publica firestore.rules

# Arquivos de ambiente (gitignored — copiar manualmente antes do build no worktree)
# Fonte: C:/workspace/previne-homem/src/environments/
cp ../../../src/environments/environment.ts src/environments/
cp ../../../src/environments/environment.prod.ts src/environments/
```

> No worktree (`.claude/worktrees/vigorous-mccarthy`), os arquivos `environment.ts` e `environment.prod.ts` estão em `.gitignore` e precisam ser copiados antes de cada build. No checkout principal (`C:\workspace\previne-homem`) eles já estão no lugar certo.

## Arquitetura

### Stack
- **Angular 20** — componentes standalone (sem NgModules), signals ainda não usados
- **Firebase** (Auth + Firestore) via `@angular/fire` — offline persistence habilitada (`persistentLocalCache`)
- **Firebase Functions** — `chatGemini` (region: `southamerica-east1`); aguarda upgrade para Blaze para funcionar em produção
- **Gemini AI** (`gemini-2.5-flash`) — chamado server-side via Cloud Function (nunca exposto no frontend); fallback: "temporariamente indisponível"
- **Tailwind CSS 3** — utilitários inline; paleta Novembro Azul (blue/gray)
- **localStorage** — apenas pontos de gamificação e idempotência de eventos (Fase 3 vai migrar para Firestore)

### Firestore — estrutura de dados

```
usuarios/{uid}                    # perfil do usuário (PerfilService)
usuarios/{uid}/historico/{id}     # entradas de histórico (HistoricoService)
usuarios/{uid}/checkup/ultimo     # último checkup (CheckupService)
```

Regras em `firestore.rules`: cada usuário acessa apenas o próprio documento e subcoleções.

### Estrutura de pastas
```
src/app/
  app.ts              # root: <router-outlet> + <app-nav-bar *ngIf="showNav">
  app.routes.ts       # todas as rotas com authGuard nas protegidas
  core/
    services/
      auth.service.ts         # login/cadastro/logout Firebase Auth; sendPasswordReset
      gamification.ts         # pontos em localStorage: add(), gastar(), pontos getter
      perfil.service.ts       # Firestore usuarios/{uid}: salvar(merge)/obterPorUid
      historico.service.ts    # Firestore usuarios/{uid}/historico: registrar/porData (async)
      checkup.service.ts      # Firestore usuarios/{uid}/checkup/ultimo: salvar/obter (async)
      guards/auth.guard.ts    # redireciona /acesso se não autenticado
  features/
    acesso/           # tela de entrada (login/cadastro via Google ou e-mail)
    login/            # formulário e-mail+senha (modos: login | cadastro | recuperar)
    boas-vindas/      # onboarding inicial
    home/             # chatbot Gemini + header com pontos
    acompanhamento/   # hub: checkup, vacinas, alertas, medições, histórico
    conteudo/         # hub: corpo-exames, saude-sexual, habitos, mente, prevencao, /chat
    termos/           # termos de uso e privacidade (LGPD)
    perfil/           # formulário de perfil de saúde (Firestore) + dados sociodemográficos
    lembretes/        # alertas automáticos gerados pelo perfil
    lojinha/          # resgatar recompensas com pontos + registrar atividades
    minha-ubs/        # mapa + informações da UBS (rota: /minha-ubs)
    checkup/          # questionário de saúde
    resultado-checkup/
    habitos/
    mente-emocoes/
    historico/
    prevencao/
    chatbot/          # chatbot standalone (rota: /chat)
  shared/
    components/
      nav-bar/        # bottom navigation bar (5 abas)
    models/
      perfil.model.ts    # interface Perfil (inclui campos sociodemográficos opcionais)
      historico.model.ts
      checkup.model.ts
  functions/          # Cloud Functions (Node 20)
    src/index.ts      # chatGemini: onCall, crise detection, proxy Gemini via Secret Manager
```

### Navegação e Nav Bar

`app.ts` escuta `NavigationEnd` e exibe `<app-nav-bar>` somente em rotas autenticadas.
`PUBLIC_ROUTES = ['/login', '/acesso', '/boas-vindas', '/termos', '/demo']`

`nav-bar.ts` — 5 abas:
- **Início** → `/`
- **Acompanhamento** → `/acompanhamento`
- **Conteúdo** → `/conteudo`
- **Minha UBS** → `/minha-ubs`
- **Perfil** → `/perfil`

### Chatbot / home.ts

Usa `httpsCallable(functions, 'chatGemini')` — nunca `fetch()` com chave de API.
Detecção de crise **client-side** (antes da chamada) e **server-side** (na Function).
Privacidade: system prompt envia só faixa etária, condições, hábitos — NUNCA nome ou e-mail.
`ChangeDetectorRef.detectChanges()` no `finally` — necessário porque `httpsCallable` escapa da zona Angular.

```typescript
const CRISE_KEYWORDS = ['suicídio', 'me matar', 'quero morrer', 'dor no peito', ...];
const CRISE_RESPONSE = 'Isso pode ser urgente. Ligue para o SAMU 192 ou CVV 188...';
```

### Perfil (perfil.model.ts + perfil.service.ts)

Campos obrigatórios: `uid`, `dataNascimento`. Todos os outros são opcionais.
Campos sociodemográficos (todos com opção "prefiro não informar"):
`identidade`, `corRaca`, `povoIndigena`, `trabalhadorSaude`, `ocupacao`, `paiParceiroGestante`, `codigoEquipe`

### Gamificação (GamificationService)

- `add(valor, descricao)` — adiciona pontos e chama `historico.registrar()` (fire-and-forget)
- `gastar(valor, descricao)` — subtrai pontos
- `pontos` — getter que lê `localStorage['previne_homem_pontos']`

Pontos ainda em localStorage (Fase 3 vai migrar para Firestore com idempotência).

### Alertas (lembretes.ts)

PSA de rotina **removido** (Fase 2 — Nota Técnica nº 9/2023-COSAH/SAPS/MS).
Alertas atuais: diabético, hipertenso, fumante, sedentário + universais (check-up, vacinação, saúde mental).

### Paleta de cores

Paleta **Novembro Azul**:
- Fundos escuros: `bg-blue-900`, `bg-blue-800`
- Acentos: `bg-blue-600`, `text-blue-600`
- Gradientes inline: `linear-gradient(160deg, #0c1a2e 0%, #1e3a5f 60%, #1565c0 100%)`
- Pontos/conquistas: `bg-yellow-400 text-yellow-900`

### Observações importantes

- `environment.ts` e `environment.prod.ts` **nunca commitados** (`.gitignore`). Contêm `geminiApiKey` e config Firebase.
- A chave Gemini **nunca aparece no bundle JS** — usar apenas server-side via Secret Manager.
- O worktree está no branch `claude/vigorous-mccarthy`; o branch principal é `main`.
- Build gera aviso de budget (bundle > 1 MB) por causa do Leaflet — não é erro.
- `firebase deploy --only functions` requer upgrade do projeto para o plano Blaze.
