# Handoff: Item 1 (Firestore, elevação de privilégio)

Branch: `claude/ajuste-1-firestore-rules-bb6335` (commit `a17d309`). Não foi feito push nem deploy.
Projeto no plano Spark: Cloud Functions não podem ser publicadas; custom claims via Admin SDK rodando localmente funcionam.

## Como trazer para o outro HD
Opção A (git): `git fetch <caminho-do-repo-original> claude/ajuste-1-firestore-rules-bb6335` e `git merge FETCH_HEAD`.
Opção B (manual): copiar estes arquivos para o repo de destino:
- `firestore.rules` (reescrito)
- `scripts/set-claims.js` (novo)
- `tests/firestore.rules.test.js` (novo)
- `firebase.json` (bloco `emulators` adicionado: firestore porta 8080, ui desligada)
- `package.json` (scripts `test:rules` e `claims`; devDeps abaixo)
- `.gitignore` (ignora service accounts e logs de debug do firebase)

Depois: `npm i -D @firebase/rules-unit-testing@^3 firebase-tools firebase-admin mocha`
(usar a v3 do rules-unit-testing: a v4+ exige firebase 11/12, o projeto usa o 10). Requer JDK para o emulador.

## O que as regras fazem
- `isProfissional()` = `request.auth.token.role in ['enfermeira','acs']`; equipe = `request.auth.token.equipeId`. Nenhuma leitura do doc do usuário para papel.
- `usuarios/{uid}`: dono lê/apaga; create sem `role`/`equipeId`; update sem `affectedKeys().hasAny(['role','equipeId'])`. Profissional lê paciente com `consentimento.ativo == true` e `consentimento.equipeId` igual à claim.
- `equipes/{id}`: create só por profissional da própria equipe; update por paciente só com `hasOnly(['pacientesUids'])` e diferença simétrica == `[request.auth.uid]`.
- Auditoria, convites, subcoleções do dono e "negar tudo" preservados.

## Testes
`npm run test:rules` (emulador + mocha): 21 casos passando, cobrindo os 5 do documento de ajustes e mais.

## O que quebra no cliente (não alterado nesta branch)
- `enfermeira.service.ts` `registrarProfissional()`: o setDoc de `equipes/..` (equipe nova) e o setDoc de `usuarios/{uid}` com `{role, equipeId}` passam a ser negados.
- `getRole()` lê role/equipeId do documento; deve passar a ler `getIdTokenResult().claims` (senão o painel nega todos após a limpeza).
- `gerarConvite()` depende de `getRole()`.
- Linha ~219: consentimento cria `equipes/{id}` se não existir, agora negado (se a equipe já existe, o `arrayUnion` do próprio uid funciona).
- Substituto administrativo: `node scripts/set-claims.js set <uid> <enfermeira|acs> <equipeId>`, criar a equipe via console/Admin SDK, e o usuário faz logout/login (ou `getIdToken(true)`).

## Deploy seguro (ordem obrigatória)
1. Service account do Console Firebase (Contas de serviço), guardada FORA do repo. PowerShell: `$env:GOOGLE_APPLICATION_CREDENTIALS = "C:\segredos\sa.json"`.
2. `node scripts/set-claims.js clean-docs --dry-run` para listar quem tem `role`/`equipeId` gravados.
3. Para cada profissional legítimo: `set <uid> <role> <equipeId>`; conferir com `show <uid>`.
4. Garantir que as equipes existentes estão no Firestore.
5. `node scripts/set-claims.js clean-docs` (remove role/equipeId de nível raiz; mantém `consentimento.equipeId`).
6. Cliente lendo claims (item 2) pronto, então `firebase deploy --only firestore`.
7. Profissionais fazem logout/login.

Nunca commitar a service account.
