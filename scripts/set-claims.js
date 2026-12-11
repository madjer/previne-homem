#!/usr/bin/env node
/**
 * Administração de custom claims (role / equipeId) e limpeza de campos legados.
 * Roda LOCALMENTE pelo administrador com service account (Admin SDK) — não exige
 * plano Blaze (Blaze só é exigido para publicar Cloud Functions).
 *
 * CREDENCIAL: baixe a chave da service account no Console Firebase
 * (Configurações > Contas de serviço) e guarde FORA do repositório. NUNCA commitar.
 *   PowerShell:  $env:GOOGLE_APPLICATION_CREDENTIALS = "C:\segredos\previne-homem-sa.json"
 *   (alternativa: $env:FIREBASE_SERVICE_ACCOUNT = <caminho do .json>)
 *
 * USO:
 *   node scripts/set-claims.js set <uid> <enfermeira|acs> <equipeId>   # define claims
 *   node scripts/set-claims.js remove <uid>                            # remove claims (role/equipeId)
 *   node scripts/set-claims.js show <uid>                              # mostra claims atuais
 *   node scripts/set-claims.js clean-docs [--dry-run]                  # apaga role/equipeId gravados
 *                                                                      #   pelo cliente em usuarios/{uid}
 *   Acrescente --dry-run em qualquer comando que altera algo para só simular.
 *
 * Depois de definir claims, o usuário precisa fazer logout/login (ou o app chamar
 * auth.currentUser.getIdToken(true)) para o token novo passar a valer.
 *
 * ORDEM SEGURA: 1) `set` para cada profissional existente; 2) `clean-docs`;
 * 3) só então `firebase deploy --only firestore`.
 * Nota: `clean-docs` remove apenas os campos role/equipeId de nível raiz; o objeto
 * `consentimento.equipeId` (do paciente) é mantido.
 */
const admin = require('firebase-admin');
const fs = require('fs');

const ROLES = ['enfermeira', 'acs'];
const args = process.argv.slice(2);
const dry = args.includes('--dry-run');
const [cmd, ...rest] = args.filter((a) => a !== '--dry-run');

function init() {
  const p = process.env.GOOGLE_APPLICATION_CREDENTIALS || process.env.FIREBASE_SERVICE_ACCOUNT;
  if (!p || !fs.existsSync(p)) {
    console.error('Defina GOOGLE_APPLICATION_CREDENTIALS com o caminho do JSON da service account (fora do repo).');
    process.exit(1);
  }
  admin.initializeApp({ credential: admin.credential.cert(JSON.parse(fs.readFileSync(p, 'utf8'))) });
}

function usage() {
  console.error('Uso: set <uid> <enfermeira|acs> <equipeId> | remove <uid> | show <uid> | clean-docs [--dry-run]');
  process.exit(1);
}

async function main() {
  if (!cmd) usage();
  init();
  const auth = admin.auth();

  if (cmd === 'set') {
    const [uid, role, equipeId] = rest;
    if (!uid || !ROLES.includes(role) || !equipeId) usage();
    const user = await auth.getUser(uid);
    const claims = { ...(user.customClaims || {}), role, equipeId };
    console.log(`${dry ? '[dry-run] ' : ''}set ${uid}:`, claims);
    if (!dry) await auth.setCustomUserClaims(uid, claims);
  } else if (cmd === 'remove') {
    const [uid] = rest;
    if (!uid) usage();
    const { role, equipeId, ...outras } = (await auth.getUser(uid)).customClaims || {};
    console.log(`${dry ? '[dry-run] ' : ''}remove claims de ${uid}`);
    if (!dry) await auth.setCustomUserClaims(uid, Object.keys(outras).length ? outras : null);
  } else if (cmd === 'show') {
    const [uid] = rest;
    if (!uid) usage();
    console.log((await auth.getUser(uid)).customClaims || {});
  } else if (cmd === 'clean-docs') {
    const db = admin.firestore();
    const snap = await db.collection('usuarios').get();
    let n = 0;
    for (const d of snap.docs) {
      const data = d.data();
      if ('role' in data || 'equipeId' in data) {
        n++;
        console.log(`${dry ? '[dry-run] ' : ''}${d.id}: role=${data.role} equipeId=${data.equipeId}  <- ATENÇÃO: confirme que as claims desse uid já foram definidas`);
        if (!dry) await d.ref.update({
          role: admin.firestore.FieldValue.delete(),
          equipeId: admin.firestore.FieldValue.delete(),
        });
      }
    }
    console.log(`${n} documento(s) ${dry ? 'seriam limpos' : 'limpos'}.`);
  } else usage();
}

main().catch((e) => { console.error(e.message); process.exit(1); });
