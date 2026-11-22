# SDD — Previne Homem

**Software Design Document** · v1.0 · Novembro 2026

---

## 1. Visão Geral

**Previne Homem** é um PWA voltado à promoção da saúde masculina na Atenção Primária à Saúde (APS) do Brasil. O app incentiva homens a buscarem cuidados preventivos na UBS por meio de um chatbot de saúde, gamificação e lembretes personalizados por perfil clínico.

**Público-alvo:** homens adultos vinculados às UBS de Caucaia-CE.

**Produção:** https://previne-homem.web.app  
**Repositório:** https://github.com/madjer/previne-homem

---

## 2. Stack Tecnológica

| Camada | Tecnologia |
|--------|-----------|
| Framework | Angular 20 — componentes standalone (sem NgModules) |
| Auth + DB | Firebase Auth + Firestore via `@angular/fire` |
| IA | Gemini 2.5 Flash — `gemini-2.5-flash` |
| Estilo | Tailwind CSS 3 — paleta Novembro Azul |
| Mapas | Leaflet 1.9.4 + OpenStreetMap + Nominatim + ViaCEP |
| Hosting | Firebase Hosting |
| Backend (pendente) | Firebase Functions v2 — proxy para Gemini |

---

## 3. Arquitetura

```
src/app/
├── app.ts                    # root: <router-outlet> + <app-nav-bar *ngIf="showNav">
├── app.routes.ts             # todas as rotas
├── core/
│   └── services/
│       ├── auth.service.ts   # login/cadastro/logout Firebase Auth
│       ├── gamification.ts   # pontos: add(), gastar(), pontos getter
│       ├── perfil.service.ts # Firestore: salvar/obter perfil por UID
│       ├── historico.service.ts # histórico de eventos (localStorage)
│       ├── checkup.service.ts   # salvar/obter checkup (localStorage)
│       └── guards/auth.guard.ts # redireciona /acesso se não autenticado
├── features/                 # uma pasta por tela
├── shared/
│   ├── components/nav-bar/   # bottom navigation bar (5 abas)
│   └── models/               # interfaces TypeScript
└── environments/             # gitignored — ver seção 8
```

### Fluxo de autenticação

```
/acesso (Google | e-mail) → /boas-vindas (1ª vez) → / (home)
                          ↓
               authGuard bloqueia rotas protegidas
               redireciona para /acesso se não autenticado
```

### Nav Bar (5 abas fixas no rodapé)

| Aba | Rota |
|-----|------|
| Início | `/` |
| Alertas | `/lembretes` |
| Lojinha | `/lojinha` |
| Minha UBS | `/minha-ubs` |
| Perfil | `/perfil` |

`app.ts` oculta a nav bar nas rotas públicas: `/login`, `/acesso`, `/boas-vindas`.

---

## 4. Modelos de Dados

### 4.1 Perfil (Firestore: `perfis/{uid}`)

```typescript
interface Perfil {
  uid: string;
  nome: string;
  email?: string;
  dataNascimento: string;        // "YYYY-MM-DD"
  peso?: number;
  altura?: number;
  municipio?: string;
  ubsReferencia?: string;
  temMedicoNaUbs?: boolean;

  // Hábitos de vida
  tabagismo?: 'fumante' | 'exFumante' | 'nuncaFumou';
  alcool?: 'naoConsome' | 'ocasionalmente' | 'frequentemente';
  atividadeFisica?: 'sedentario' | 'ativo';
  alimentacao?: 'saudavel' | 'irregular' | 'naoSabe';

  // Condições de saúde
  hipertenso?: 'sim' | 'nao' | 'naoSei';
  diabetico?: 'sim' | 'nao' | 'naoSei';
  doencaCardiaca?: 'sim' | 'nao' | 'naoSei';
  colesterolElevado?: 'sim' | 'nao' | 'naoSei';
  depressaoAnsiedade?: 'sim' | 'nao' | 'naoSei';
  cancer?: 'sim' | 'nao';
}
```

### 4.2 Histórico (localStorage)

```typescript
interface EntradaHistorico {
  tipo: 'checkup' | 'habito';
  data: string;        // ISO 8601
  descricao: string;
  pontos: number;
  riscos?: { titulo: string; nivel: 'red' | 'yellow' | 'green' }[];
}
```

### 4.3 Checkup (localStorage: `checkup_data`)

```typescript
interface Checkup {
  pressaoConhece: boolean | null;
  pressaoAlta: 'sim' | 'nao' | 'naoSei';
  diabetes: 'sim' | 'nao' | 'naoSei';
  fuma: 'nao' | 'asVezes' | 'todoDia';
  alcool: 'nao' | 'asVezes' | 'quaseTodoDia' | 'todoDia';
  atividadeFisica: string | null;
  sedentario: 'sim' | 'nao' | 'naoSei';
  humor: 'otimo' | 'bem' | 'neutro' | 'ruim' | 'mal';
  peso?: number;
  altura?: number;
  data: Date;
}
```

---

## 5. Serviços Core

### GamificationService

Gerencia pontos armazenados em `localStorage['previne_homem_pontos']`.

```typescript
add(valor: number, descricao: string)    // acumula pontos + registra no histórico
gastar(valor: number, descricao: string) // debita pontos (mínimo 0)
get pontos(): number                     // leitura atual
```

**Eventos e pontos:**

| Evento | Pontos | Chave idempotência |
|--------|--------|--------------------|
| Check-up concluído | +50 | — |
| Interação chatbot (1x/dia) | +5 | `chatbot_pontos_<dateString>` |
| Consulta na UBS (1x/mês) | +30 | `consulta_ubs_<YYYY_M>` |
| Exame preventivo (1x/mês) | +20 | `exame_prev_<YYYY_M>` |
| Alerta confirmado | +10–30 | `alertas_conf_<dateString>` (array de IDs) |
| Sequência 7 dias | +25 | `acesso_<dateString>` (streak calculado no login) |

### PerfilService

Lê e grava o documento `perfis/{uid}` no Firestore. O perfil é carregado na home e no chatbot para personalizar respostas da IA.

### HistoricoService

Mantém um array de `EntradaHistorico` em `localStorage['previne_homem_historico']`, com métodos `registrar()` e `porData()`.

---

## 6. Funcionalidades por Módulo

### Home (`/`)

- Exibe nome do usuário, pontos e frases motivacionais diárias (rotação por `dia % 10`)
- Chatbot Gemini embutido (mesmo componente reutilizado em `/chatbot`)
- Atalhos rápidos para as principais seções

### Chatbot (`/chatbot` e home embutido)

- Histórico de conversa em memória (sem persistência entre sessões)
- System prompt inclui perfil completo do usuário do Firestore
- Acumula +5 pts/dia na 1ª interação
- **API key ausente:** exibe mensagem de indisponibilidade (sem erro)
- `ChangeDetectorRef.detectChanges()` obrigatório no `finally` — o `fetch()` escapa da zona Angular

### Lembretes (`/lembretes`)

Dois tipos de lembretes:

1. **Manuais** — texto livre + horário, persiste em `localStorage['lembretes']`
2. **Alertas automáticos** — gerados pelo perfil do Firestore:

| Condição | Alertas gerados |
|----------|----------------|
| Diabético | Pés, glicemia/HbA1c, consulta (+15–30 pts) |
| Hipertenso | Pressão mensal, consulta (+15–30 pts) |
| Fumante | Programa cessação UBS (+20 pts) |
| 50+ anos | PSA anual (+20 pts) |
| 40+ anos | Colesterol anual (+15 pts) |
| Sedentário | Atividade física (+10 pts) |
| Universal | Pressão, glicemia, consulta anual (+10–30 pts) |

Confirmação de alerta dá pontos e persiste IDs em `alertas_conf_<dateString>`.

### Lojinha (`/lojinha`)

- Registrar consulta (+30 pts, 1x/mês) e exame preventivo (+20 pts, 1x/mês)
- 5 recompensas resgatáveis: institucional, parceria, simbólico
- IDs resgatados persistem em `localStorage['lojinha_resgatadas']`

### Minha UBS (`/minha-ubs`)

- Mapa Leaflet com 30 UBS de Caucaia-CE mapeadas em coordenadas fixas
- Busca por CEP via ViaCEP + Nominatim → encontra UBS mais próxima por distância euclidiana
- UBS selecionada salva em `localStorage['ubs_nome/endereco/coords/maps_url']`
- Coordenada padrão: Caucaia-CE (-3.7329, -38.6534)

### Check-up (`/checkup`)

- Questionário em 5 seções: Dados Básicos, Condições de Saúde, Hábitos, Atividade Física, Bem-estar Mental
- Resultado: checklists personalizados por condição detectada (Diabetes, HAS, Cardiovascular, Tabagismo, Álcool, Sedentarismo, Saúde Mental) + universais (ISTs, Violências, Próstata)
- Estado dos itens marcados persiste em `localStorage['checklist_estado_<YYYY-MM-DD>']` (reset diário)
- Concluir checkup: +50 pontos

### Perfil (`/perfil`)

Formulário que grava o documento `perfis/{uid}` no Firestore. Base para alertas e chatbot.

### Histórico (`/historico`)

Exibe `EntradaHistorico[]` agrupadas por data (leitura do localStorage).

### Prevenção, Hábitos, Saúde Mental, Corpo/Exames, Saúde Sexual

Telas informativas / educativas sem lógica de negócio significativa.

---

## 7. Paleta de Cores (Novembro Azul)

| Uso | Classe Tailwind / Valor |
|-----|------------------------|
| Fundo escuro principal | `bg-blue-900` |
| Fundo escuro secundário | `bg-blue-800` |
| Acento primário | `bg-blue-600`, `text-blue-600` |
| Acento secundário | `bg-blue-700`, `text-blue-700` |
| Gradiente de tela | `linear-gradient(160deg, #0c1a2e 0%, #1e3a5f 60%, #1565c0 100%)` |
| Pontos/gamificação | `bg-yellow-400 text-yellow-900` |
| Erros | `red-*` |
| Alertas/lembretes | `yellow-*`, `orange-*` |
| Recompensas | `emerald-*`, `purple-*`, `amber-*` |

Nav bar ativa: `#1976d2`

---

## 8. Configuração de Ambiente

Os arquivos `environment.ts` e `environment.prod.ts` estão no `.gitignore` e **nunca devem ser commitados** (contêm chave Gemini e config Firebase).

Localização original: `C:/workspace/previne-homem/src/environments/`

Antes de cada build no worktree:

```powershell
cp ../../../src/environments/environment.ts src/environments/
cp ../../../src/environments/environment.prod.ts src/environments/
```

Estrutura esperada:

```typescript
export const environment = {
  production: false,           // true em prod
  geminiApiKey: '',            // vazio = chatbot desabilitado
  firebase: {
    apiKey: "...",
    authDomain: "previne-homem.firebaseapp.com",
    projectId: "previne-homem",
    storageBucket: "previne-homem.firebasestorage.app",
    messagingSenderId: "...",
    appId: "..."
  }
};
```

---

## 9. Segurança — Chave Gemini

**Situação atual:** `geminiApiKey` está vazio nos arquivos de ambiente. O chatbot exibe mensagem de indisponibilidade.

**Histórico:** A chave foi exposta no bundle JS em produção e sofreu uso indevido em 27/06/2026 (~800 req/dia com `gemini-3-flash`, modelo que o app não usa). A chave foi revogada e substituída.

**Solução definitiva implementada (aguardando deploy):** Firebase Functions v2 proxy em `functions/src/index.ts`:

- Cloud Function `chatGemini` com `onCall`, verifica auth Firebase
- Chave armazenada no Secret Manager (`GEMINI_API_KEY`)
- Region: `southamerica-east1`
- **Bloqueio:** requer upgrade do Firebase para plano Blaze

Ver seção 11 para próximos passos.

---

## 10. PWA e Ícones

**Ícones gerados via:** `generate-icons.mjs` (usa `sharp`)

```
public/
├── logo.svg          # uso inline (fundo transparente, viewBox recortado)
├── logo-full.svg     # uso em PWA (fundo azul escuro, 500×500)
├── favicon.png       # 32×32
└── icons/
    icon-72x72.png ... icon-512x512.png
```

Para regenerar ícones após alterar `logo-full.svg`:

```powershell
node generate-icons.mjs
```

**Nota de build:** aviso de orçamento de bundle (> 1 MB) causado pelo Leaflet — não é erro, pode ser ignorado.

---

## 11. Pendências e Próximos Passos

### 11.1 Firebase Functions Proxy (prioridade alta)

Tudo pronto em `functions/`. Aguarda upgrade Firebase → Blaze.

Após upgrade:

```bash
# 1. Registrar secret
echo "<GEMINI_API_KEY>" | firebase functions:secrets:set GEMINI_API_KEY

# 2. Deploy
firebase deploy --only functions

# 3. Atualizar src/main.ts
#    Adicionar: provideFunctions(() => getFunctions())

# 4. Substituir fetch() em home.ts e chatbot.ts
#    por: httpsCallable(functions, 'chatGemini')({ contents, systemPrompt })

# 5. Remover geminiApiKey dos arquivos environment
# 6. Build e deploy hosting
firebase deploy --only hosting
```

### 11.2 Melhorias de UX

- [ ] Persistência do histórico do chatbot entre sessões (Firestore subcollection)
- [ ] Notificações push para lembretes com horário
- [ ] Onboarding: vincular perfil ao check-up para evitar duplicação de formulários
- [ ] Exibir pontuação total e histórico de resgates na lojinha
- [ ] Busca de UBS por geolocalização direta (sem CEP)

### 11.3 Dados de UBS

A lista atual cobre apenas Caucaia-CE (30 unidades). Para expandir:
- Adicionar campo `municipio` ao `RegiaoUbs`
- Filtrar pelo `municipio` do perfil do usuário
- Ou integrar com API do CNES (Cadastro Nacional de Estabelecimentos de Saúde)

### 11.4 Débito técnico

- `calcularIdade()` duplicado em `home.ts`, `chatbot.ts` e `lembretes.ts` → extrair para utilitário em `shared/utils/`
- Alertas confirmados usam chave diária (`alertas_conf_<dateString>`) — reset inadvertido; considerar chave permanente por alerta
- `CheckupComponent` e `HomeComponent` (chatbot) têm código de `buildSystemPrompt()` duplicado

---

## 12. Deploy

```bash
# Build de produção (copiar environments antes)
npx ng build --configuration production

# Deploy hosting
firebase deploy --only hosting
```

URL de produção: https://previne-homem.web.app

---

## 13. Comandos Úteis

```powershell
npm start                          # ng serve em http://localhost:4200
npm run build                      # build de produção
firebase deploy --only hosting     # publica em produção
node generate-icons.mjs            # regenera ícones PWA
```
