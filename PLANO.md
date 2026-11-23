# Plano de Implementação — Previne Homem

Baseado na análise do PDF de requisitos (revisão clínica) e no estado atual do repositório (commit eb4c8b3, branch main). 13 fases priorizadas por risco, dependência e impacto.

## Estado atual

Referência do PDF: commit 809c844. O repositório está 2 commits à frente. Já resolvido:

- Chave do Gemini removida do frontend (Fase 8 parcialmente feita)
- Firebase Functions proxy implementado em `functions/` — aguarda deploy (Blaze)
- Frases motivacionais na home implementadas
- SDD.md criado com arquitetura completa

## Regras globais

- Linguagem do paciente: sem siglas. HbA1c → "Exame de açúcar no sangue dos últimos 3 meses (hemoglobina glicada)"; PSA → exame de próstata (PSA); IST → infecção sexualmente transmissível (IST); UBS → Unidade Básica de Saúde (UBS)
- Todo conteúdo tem eixo (Acesso e Acolhimento · Saúde Sexual e Reprodutiva · Paternidade e Cuidado · Doenças Prevalentes · Prevenção de Violências e Acidentes), fonte e mês/ano de revisão
- Dados em JSON: `{eixo, titulo, texto, fontes[], revisadoEm}`
- Não inventar número, prazo ou regra clínica
- Validação: só dados fictícios (Fase 12)

## Progresso

| Fase | Status |
|------|--------|
| Fase 2 — Correções clínicas | ✅ Concluída |
| Fase 1 — Navegação e rotas | ✅ Concluída |
| Fase 8 — Segurança/chat/privacidade | ✅ Concluída |
| Fase 4 — Perfil único Firestore | ✅ Concluída |
| Fase 3 — Gamificação Firestore | ✅ Concluída |
| Fase 5 — Acompanhamento com status | ✅ Concluída |
| Fase 9 — PWA e desempenho | ✅ Concluída |
| Fase 7 — Vacinação | ✅ Concluída |
| Fase 10 — Acessibilidade | ✅ Concluída |
| Fase 11 — Minha UBS verificada | ✅ Concluída |
| Fase 12 — Modo de demonstração | ✅ Concluída |
| Fase 6 — Cards, Quiz e Papo de Homem | ✅ Concluída |
| Fase 13 — Painel da Enfermeira | ✅ Concluída (dados fictícios; aguarda comitê de ética para dados reais) |

## Ordem de execução recomendada

1. **Fase 2** — Correções clínicas (risco de dano, sem dependência técnica)
2. **Fase 1** — Navegação e rotas
3. **Fase 8** — Segurança: proxy + crise + privacidade + login
4. **Fase 4** — Perfil único no Firestore (desbloqueia Fases 5, 7 e 13)
5. **Fase 3** — Gamificação no Firestore
6. **Fase 5** — Acompanhamento com status
7. **Fase 9** — PWA e desempenho
8. **Fase 7** — Vacinação
9. **Fase 10** — Acessibilidade
10. **Fase 11** — Minha UBS verificada
11. **Fase 6** — Cards, Quiz e Papo de Homem
12. **Fase 12** — Modo de demonstração
13. **Fase 13** — Painel da Enfermeira (só após comitê de ética)

---

## FASE 1 — Navegação e rotas

Um PR. Fundação: sem isso, nenhuma outra fase encaixa.

### Nav Bar — trocar 5 abas

Atual: Início · Alertas · Lojinha · Minha UBS · Perfil

Novo:

- Início → `/`
- Meu Acompanhamento → `/acompanhamento`
- Conteúdo → `/conteudo`
- Minha UBS → `/minha-ubs`
- Perfil → `/perfil`

### Rotas — reescrever app.routes.ts

- Remover rotas órfãs: `/duvidas`, `/minha-saude`, `/chatbot`
- Adicionar `/chat` (componente unificado), `/acompanhamento`, `/conteudo`, `/termos`, `/demo`
- Manter `PUBLIC_ROUTES` em `app.ts` (incluir `/termos` e `/demo`)

### Reorganização de features

- `home.ts`: remover array `atalhos` e `SYSTEM_PROMPT` duplicado
- `home.html`: saudação + alertas do dia (até 3) + card "Converse com o Chico" (3 perguntas sugeridas) + atalho para `/chat`
- Unificar `features/chatbot/*` e chat da home em `features/chat/` (rota `/chat`)
- Excluir `src/app/app.html` (não usado)
- `boas-vindas/*`: converter em onboarding de 3 telas ou excluir
- Cabeçalho azul padrão em TODAS as telas
- `index.html`: `lang="pt-BR"`, `theme-color` azul (`#1565c0`)

### Conteúdo de cada aba

| Aba | Conteúdo |
|-----|----------|
| Início | Saudação, alertas do dia, card do Chico, frase do dia |
| Meu Acompanhamento | Check-up, Vacinas, Alertas, Medições, Histórico |
| Conteúdo | Filtro por eixo; Papo de Homem, Quiz, Cards, Guias |
| Minha UBS | Mapa, UBS de referência, "Como usar a UBS" |
| Perfil | Dados, saúde, pontos e conquistas, privacidade, instalar o app, sair |

**Aceite:** toda tela abre por alguma aba; nenhuma rota órfã; `app.html` removido; cabeçalho igual em todas.

---

## FASE 2 — Correções de conteúdo clínico

Prioridade ALTA (risco de dano clínico). Substituições exatas. Um PR.

### 2.1 Próstata (lembretes.ts, checkup.ts, corpo-exames.ts)

- REMOVER: alerta "Realizar exame de PSA (1x ao ano)" — `lembretes.ts` linha 107
- REMOVER: checklist "Câncer de Próstata" com itens PSA e toque retal — `checkup.ts` linhas 304–318
- APAGAR de `corpo-exames.ts`: "O toque retal é fundamental", "rastreamento regular salva vidas", "até 95% de chance de cura"
- TEXTO NOVO (Nota Técnica nº 9/2023-COSAH/SAPS/MS): MS não recomenda PSA de rotina; decisão compartilhada
- ÚNICO ALERTA PERMITIDO: "Converse com o profissional da UBS sobre próstata se tiver sintomas urinários."

### 2.2 Pressão arterial — `classificarPressao()` em resultado-checkup.ts

Classificar pelo MAIOR nível entre sistólica e diastólica:

| Valor (mmHg) | Texto na tela |
|---|---|
| < 120 E < 80 | Normal |
| 120–139 OU 80–89 | Pré-hipertensão (atenção) |
| 140–159 OU 90–99 | Hipertensão estágio 1 (valor alto) |
| 160–179 OU 100–109 | Hipertensão estágio 2 (valor alto) |
| ≥ 180 OU ≥ 110 | Muito alta: procure atendimento hoje. Dor no peito, falta de ar, dor de cabeça forte, fraqueza de um lado do corpo ou fala enrolada → ligue 192. |

- REMOVER rótulo "Elevada" e condição `s < 140 \|\| d < 90`
- SEMPRE mostrar: "Uma medida isolada não faz diagnóstico. Leve seus registros à UBS."
- Fonte: Diretriz Brasileira de Hipertensão Arterial 2025
- Testes (Vitest): 119/79, 120/80, 139/89, 140/90, 150/85, 160/100, 180/110

### 2.3 Glicemia (classificarGlicemia)

- Perguntar antes: "Foi em jejum?"
- NÃO escrever "Pré-diabetes" nem classificar como diabético
- Resultados: "Valor dentro do esperado" ou "Valor acima do esperado: converse com a UBS"
- Valor baixo: "Se estiver com tremor, suor frio ou confusão, trate e procure atendimento."
- REMOVER "Não fique sem comer mais de 4 horas" → "Siga o plano alimentar orientado pela sua equipe de saúde."

### 2.4 Hemoglobina glicada

- NOME NA TELA: "Exame de açúcar no sangue dos últimos 3 meses (hemoglobina glicada)". NUNCA escrever HbA1c
- REGRA: em dia = registro nos últimos 12 meses; pendente = falta 1 mês; atrasado = passou de 12 meses
- META: trocar "meta abaixo de 7%" por "A meta é definida para cada pessoa pelo profissional de saúde."

### 2.5 Vacinas — HPV

Trocar "Vacine-se contra HPV e hepatite B (SUS)" por texto completo sobre elegibilidade conforme Instrução Normativa 2026 (grupos prioritários, faixas etárias).

### 2.6 Álcool (habitos.ts)

- APAGAR: "máximo 2 doses por dia", "pelo menos 2 dias por semana sem beber", "1 dose = lata de 350 ml..."
- TEXTO NOVO (MS Nota Técnica Conjunta nº 263/2024): não existe quantidade sem risco; quanto menos, melhor.

### 2.7 Tabagismo (habitos.ts, corpo-exames.ts)

- Trocar "mais de 40 tipos de câncer" por "cerca de 50 doenças, entre elas vários tipos de câncer, infarto, AVC e doenças do pulmão"
- Incluir: "O SUS oferece tratamento gratuito para parar de fumar. Procure a UBS."
- Fonte: INCA

### 2.8 Atividade física (habitos.ts)

Trocar "150 min" por "150 a 300 minutos por semana de atividade moderada (ou 75 a 150 de atividade intensa), com exercícios de força 2 vezes por semana". Fonte: Guia de Atividade Física para a População Brasileira (MS, 2021).

### 2.9 Violências e acidentes (prevencao.ts)

- Trocar "4 vezes mais vítimas" por "Cerca de 9 em cada 10 pessoas assassinadas no Brasil são homens (Atlas da Violência, Ipea)."
- Trocar "80%" por "Cerca de 8 em cada 10 pessoas que morrem no trânsito no Brasil são homens (SIM/MS, 2023)."
- Canais: CVV 188 · SAMU 192 · Polícia 190 · Bombeiros 193 · Disque 100. NÃO usar Ligue 180 (é só para mulheres).

### 2.10 Saúde sexual (saude-sexual.html)

- PEP: "de preferência nas primeiras 2 horas e no máximo em até 72 horas; o tratamento dura 28 dias"
- Acrescentar testes rápidos: "HIV, sífilis e hepatites B e C: gratuitos no SUS, na UBS."
- Disfunção erétil: "Pode ser sinal de problema nos vasos do coração. Procure a UBS. Não use remédio sem receita."

**Aceite da fase 2:** busca no código não encontra mais: "PSA" em alerta/checklist, "HbA1c" em tela, "4 vezes", "80%", "40 tipos", "Elevada", "2 doses/dia", "Ligue 180". Testes de pressão passam.

---

## FASE 3 — Pontuação e lojinha

Prioridade ALTA (gamificação atual tem falhas graves de idempotência).

| Arquivo | O que fazer |
|---|---|
| `gamification.ts` | Pontos no Firestore; chave única `uid_acao_AAAA-MM-DD`; teto diário de 60 pontos |
| `habitos.ts` | Gravar por dia e por desafio; pontuar 1 vez por dia |
| `perfil.ts` | Pontuar só no primeiro preenchimento e 1 vez por mês nas atualizações |
| `checkup.ts` | Remover "+50 por conclusão" e "+10 por visualizar" |
| `lembretes.ts` | Guardar `ultimaData`; só reexibir quando a frequência vencer |
| `lojinha.ts` | Remover recompensas inexistentes e frase "A UBS ou parceiro será notificado". Trocar por conquistas e níveis (selos, sequência de semanas, Certificado de Saúde com nome e data). Rotular parcerias como "protótipo: recompensas ilustrativas". Pedir data real em "Fui à consulta" e "Realizei exame". |

PONTUAM: medição com valor real; consulta/exame/vacina com data; completar série de cards; responder quiz; ouvir episódio até o fim; atualizar perfil (1x/mês).

NÃO PONTUAM: visualizar check-up, "check-up diário", salvar perfil repetido.

**Aceite:** nenhuma ação pontua duas vezes no mesmo período (teste automatizado); pontos no Firestore.

---

## FASE 4 — Perfil único e Firestore

Prioridade ALTA (base para Fases 5, 7 e 13).

- Um só perfil em `usuarios/{uid}/perfil`, usado por alertas, acompanhamento, vacinas, chat e painel
- Remover coleta duplicada do Check-up
- Migrar `historico.service.ts` e `checkup.service.ts` de localStorage para Firestore com persistência offline
- Campos novos (todos opcionais, "prefiro não informar"): identidade (cis/trans), cor/raça, povo indígena, trabalhador de saúde, ocupação, pai/parceiro de gestante, município e UBS, código da equipe
- `firestore.rules`: cada usuário lê e grava só o próprio documento

**Aceite:** dados aparecem em outro aparelho; app funciona sem internet.

---

## FASE 5 — Acompanhamento com status

Depende da Fase 4.

- Coleção `usuarios/{uid}/acompanhamento/{itemId}` com: tipo, chave, ultimaData, frequenciaDias, proximaData, status
- Status: **em_dia** (próxima > 30 dias) · **pendente** (vence em 30 dias ou nunca registrado) · **atrasado** (passou da data)
- Usuário registra "Fiz" com data real (não "hoje" por padrão)
- Banner na Início: "Você tem X itens atrasados"
- UMA ÚNICA tabela de regras clínicas (arquivo versionado), usada por alertas, check-up e chat

| Condição | Item | Frequência |
|---|---|---|
| Hipertensão | Consulta com médico ou enfermeiro | a cada 6 meses |
| Hipertensão | Aferição da pressão na UBS | a cada 6 meses |
| Diabetes | Consulta com médico ou enfermeiro | a cada 6 meses |
| Diabetes | Exame de açúcar dos últimos 3 meses (hemoglobina glicada) | 1 vez a cada 12 meses |
| Diabetes | Avaliação dos pés | a cada 12 meses |
| Todos (pressão normal) | Reavaliar a pressão | 1 vez por ano |
| Idoso (60+) | Avaliação de fragilidade (IVCF-20) | a cada 6 meses se pontuação > 6 |
| Fumante | Apoio para parar de fumar | oferecer sempre, sem prazo |

NÃO criar alerta automático de colesterol nem glicemia para todos. Mostrar apenas: "Peça na UBS a avaliação do seu risco."

Notificação push (Firebase Cloud Messaging) só com consentimento explícito.

**Aceite:** banner de itens atrasados aparece na Home; tabela de regras é o único arquivo com as frequências.

---

## FASE 6 — Cards, Quiz e Papo de Homem

Maior esforço de produção de conteúdo.

### Cards (stories)

Carrossel deslizável, 1 ideia por card (≤ 25 palavras), barra de progresso, Salvar, Compartilhar, fazer o Quiz do tema, pontos 1 vez por série. 8 séries:

1. Pré-Natal do Parceiro
2. Vasectomia e planejamento familiar
3. Teste rápido: onde e como
4. PEP e PrEP
5. Álcool e direção
6. Segurança no trabalho
7. Violência também atinge homens
8. Primeira ida à UBS

### Quiz "Você Sabia?"

Verdadeiro ou falso, 1 pergunta por tela, resposta com explicação e fonte; pergunta do dia na Início (1 por dia); modo Treinar. As 20 perguntas estão no Anexo 1 do PDF (5 eixos).

### Papo de Homem (podcast)

Lista de episódios (título, duração, eixo, play), player (play/pausa, ±15s, 1x e 1,25x), transcrição abaixo, áudio até 3 minutos (64 kbps mono) com cache offline. 16 temas no Anexo 2 do PDF. Mínimo para esta fase: 8 episódios.

**Aceite:** 8 séries, 20 perguntas, 8 episódios; cada item com eixo, fonte e mês/ano de revisão.

---

## FASE 7 — Vacinação

Depende da Fase 4. Tela "Vacinas" em Meu Acompanhamento.

Regras em JSON versionado. Mostrar "Calendário Nacional de Vacinação 2026 (revisado em mês/ano)".

| Vacina | Regra | Para quem |
|---|---|---|
| Hepatite B | 3 doses | todos |
| dT (dupla adulto) | reforço a cada 10 anos | todos |
| Febre amarela | 1 dose se nunca vacinado | todos |
| Tríplice viral (SCR) | até 29 anos: 2 doses; 30–59 anos: 1 dose | profissionais de saúde: 2 doses |
| HPV | seguir Instrução Normativa 2026 | só grupos prioritários |
| Influenza | 1 dose por ano | idosos (60+) |
| Covid-19 | 1 dose a cada 6 meses | idosos (60+) |

HPV: copiar lista de grupos prioritários da Instrução Normativa 2026. Só mostrar para quem se encaixa.

**Aceite:** cada perfil vê só as vacinas da tabela; mês/ano do calendário aparece na tela.

---

## FASE 8 — Segurança, chat e privacidade

### Já feito

- Chave do Gemini removida do bundle
- Firebase Functions proxy implementado (`functions/`) — aguarda Blaze

### Falta

- Upgrade Firebase → Blaze e deploy da Cloud Function chat
- CAMADA DE SEGURANÇA obrigatória antes do modelo: mensagens com "suicídio", "não aguento mais", dor no peito, falta de ar, desmaio, fraqueza de um lado do corpo, violência → resposta fixa: "Isso pode ser urgente. Ligue para o SAMU 192 ou para o CVV 188 (apoio emocional, 24 horas) ou procure a UBS ou UPA mais próxima." Teste automatizado OBRIGATÓRIO.
- Privacidade: enviar ao modelo só faixa etária, condições e hábitos. NUNCA nome nem e-mail. Não registrar conversas.
- `acesso.html`: APAGAR "Criptografia de ponta a ponta". Novo texto: "Seus dados ficam protegidos por login e por regras de acesso."
- Criar `features/termos`: termos de uso e privacidade (LGPD, dado de saúde é sensível). Checkbox antes de criar conta.
- `login.ts`: gravar nome (`updateProfile`), acentos, "Esqueci a senha" (`sendPasswordResetEmail`), senha mínimo 8 caracteres. `signInWithRedirect` como fallback no iPhone.

**Aceite:** nenhuma chave no front-end; teste da camada de crise passa; "Criptografia de ponta a ponta" removida.

---

## FASE 9 — PWA e desempenho

- Registrar service worker: unificar providers (`provideServiceWorker` está em `appConfig` mas `main.ts` não usa `appConfig`)
- `ngsw-config.json`: incluir JSON e áudios em `assetGroups` para uso offline
- `public/manifest.webmanifest`: `theme_color` e `background_color` azuis (hoje estão com verde `#15803d` e `#f0fdf4`); ícones `any` e `maskable` separados; excluir `src/manifest.webmanifest`
- Reduzir `seuchico*.png`, `mascote.png`, `app_logo.png` para ≤ 800px e converter para WebP (< 150 KB cada)
- `.gitignore`: incluir `.firebase/`

**Aceite:** instala no Android e iPhone; abre sem internet com conteúdo básico; Lighthouse PWA verde.

---

## FASE 10 — Acessibilidade e visual

- Texto base 16px (mínimo 14px); campos de formulário 16px; alvos de toque ≥ 44px (hoje há 99 usos de `text-xs`)
- `aria-label` em todos os ícones (hoje há 0)
- Contraste AA; trocar emojis-ícone por SVG

**Aceite:** nenhum texto abaixo de 14px; todo ícone com `aria-label`.

---

## FASE 11 — Minha UBS verificada

- Trocar lista fixa de 30 UBS por dados do CNES (nome, endereço, telefone, horário e serviços reais) com data da verificação
- Avisar quando CEP não for localizado (hoje cai no centro de Caucaia sem aviso) e quando pessoa estiver fora de Caucaia
- `duvidas-ubs.ts`: habilitar `attributionControl` (hoje está `false`, violando termos do OpenStreetMap)
- Criar "Como usar a UBS" em cartões curtos: como agendar, o que levar (documento, Cartão SUS, caderneta de vacinação, exames anteriores), quem atende, urgência (UPA e SAMU)
- Botões: ligar (se houver telefone), abrir rota, "definir como minha UBS"

**Aceite:** dados com data; "Como usar a UBS" visível; atribuição do mapa visível.

---

## FASE 12 — Modo de demonstração

Pré-requisito: Fases 4 e 5.

- Botão em `acesso.html`: "Entrar no modo de demonstração"
- Conta anônima com 3 perfis fictícios: (1) homem 58 anos, hipertenso, ex-fumante; (2) homem 32 anos sem condições; (3) homem 67 anos, diabético. Cada um com itens atrasados e histórico fictício.
- Faixa fixa no topo: "Modo demonstração: dados fictícios"
- Criar roteiro de teste com 10 tarefas

**Aceite:** os 3 perfis abrem; a faixa aparece em todas as telas; nenhum dado real é salvo.

---

## FASE 13 — Painel da Enfermeira (só com dados fictícios)

Só após autorização do comitê de ética para dados reais.

- Perfis usuario e enfermeira por custom claims do Firebase
- Coleções `equipes/{equipeId}` e `convites/{codigo}`
- Consentimento explícito para compartilhar dados com a equipe (revogável)
- Estratificação: hipertensão e diabetes por regras configuráveis; idosos (60+) pelo IVCF-20 (baixo 0–6, moderado 7–14, alto 15–40)
- Telas: resumo por categoria, lista priorizada, filtro por microárea, detalhe do usuário, exportar lista da visita
- Regras Firestore por equipe + auditoria de acesso
- Rótulo da resposta do usuário: "autorrelato para triagem"

**Aceite:** só dados fictícios; regras por equipe; consentimento; IVCF-20 oficial.

---

## Checklist de entrega final

- [ ] Todas as telas abrem pelas 5 abas?
- [ ] Nenhuma tela mostra "HbA1c", "PSA" em alerta, "4 vezes", "80%"?
- [ ] A pressão 150/85 aparece como "estágio 1"? E 180/110 como "Muito alta"?
- [ ] Cada conteúdo mostra eixo, fonte e mês/ano?
- [ ] Cada ação pontua uma única vez no período?
- [ ] A chave do Gemini saiu do front-end?
- [ ] O service worker registra e o app abre sem internet?
- [ ] O modo de demonstração está ativo e não salva dado real?
- [ ] O texto "Criptografia de ponta a ponta" sumiu?
- [ ] Os 3 perfis de demonstração abrem e a faixa aparece?
