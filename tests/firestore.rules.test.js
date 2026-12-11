// Testes das regras do Firestore (emulador). Rodar: npm run test:rules
const { initializeTestEnvironment, assertFails, assertSucceeds } = require('@firebase/rules-unit-testing');
const { doc, collection, getDocs, getDoc, setDoc, updateDoc, arrayUnion, arrayRemove } = require('firebase/firestore');
const fs = require('fs');
const path = require('path');

let env;

before(async () => {
  env = await initializeTestEnvironment({
    projectId: 'previne-homem-rules-test',
    firestore: { rules: fs.readFileSync(path.join(__dirname, '..', 'firestore.rules'), 'utf8') },
  });
});
after(() => env.cleanup());
beforeEach(async () => {
  await env.clearFirestore();
  await env.withSecurityRulesDisabled(async (ctx) => {
    const db = ctx.firestore();
    await setDoc(doc(db, 'usuarios/comum'), { dataNascimento: '1990-01-01' });
    await setDoc(doc(db, 'usuarios/outro'), { dataNascimento: '1985-01-01' });
    await setDoc(doc(db, 'usuarios/pacConsent'), {
      consentimento: { ativo: true, equipeId: 'x' },
    });
    await setDoc(doc(db, 'usuarios/pacSem'), {
      consentimento: { ativo: false, equipeId: 'x' },
    });
    await setDoc(doc(db, 'usuarios/pacOutraEquipe'), {
      consentimento: { ativo: true, equipeId: 'y' },
    });
    await setDoc(doc(db, 'equipes/x'), { nome: 'X', pacientesUids: ['outro'] });
  });
});

const comum = () => env.authenticatedContext('comum').firestore();
const prof = (equipeId = 'x', role = 'enfermeira') =>
  env.authenticatedContext('prof', { role, equipeId }).firestore();

describe('usuarios/{uid}', () => {
  it('comum grava role no próprio doc → negado', async () => {
    await assertFails(setDoc(doc(comum(), 'usuarios/comum'), { role: 'enfermeira' }, { merge: true }));
    await assertFails(updateDoc(doc(comum(), 'usuarios/comum'), { equipeId: 'x' }));
  });
  it('comum cria doc já com role → negado', async () => {
    const db = env.authenticatedContext('novo').firestore();
    await assertFails(setDoc(doc(db, 'usuarios/novo'), { role: 'acs' }));
  });
  it('comum grava campos normais e consentimento no próprio doc → permitido', async () => {
    await assertSucceeds(setDoc(doc(comum(), 'usuarios/comum'), {
      consentimento: { ativo: true, equipeId: 'x' },
    }, { merge: true }));
  });
  it('comum lê outro usuarios/{uid} → negado', async () => {
    await assertFails(getDoc(doc(comum(), 'usuarios/outro')));
  });
  it('profissional com claim lê paciente com consentimento ativo da mesma equipe → permitido', async () => {
    await assertSucceeds(getDoc(doc(prof(), 'usuarios/pacConsent')));
    await assertSucceeds(getDoc(doc(prof('x', 'acs'), 'usuarios/pacConsent')));
  });
  it('profissional lê paciente sem consentimento → negado', async () => {
    await assertFails(getDoc(doc(prof(), 'usuarios/pacSem')));
    await assertFails(getDoc(doc(prof(), 'usuarios/comum')));
  });
  it('profissional lê paciente de outra equipe → negado', async () => {
    await assertFails(getDoc(doc(prof(), 'usuarios/pacOutraEquipe')));
  });
  it('role/equipeId gravados no doc NÃO dão privilégio (só claim vale)', async () => {
    await env.withSecurityRulesDisabled(async (ctx) => {
      await setDoc(doc(ctx.firestore(), 'usuarios/falso'), { role: 'enfermeira', equipeId: 'x' });
    });
    const db = env.authenticatedContext('falso').firestore();
    await assertFails(getDoc(doc(db, 'usuarios/pacConsent')));
  });
});

describe('equipes/{equipeId}', () => {
  it('comum cria equipe → negado', async () => {
    await assertFails(setDoc(doc(comum(), 'equipes/nova'), { nome: 'N', pacientesUids: [] }));
  });
  it('profissional cria a própria equipe → permitido; de outra equipe → negado', async () => {
    await assertSucceeds(setDoc(doc(prof('nova'), 'equipes/nova'), { nome: 'N', pacientesUids: [] }));
    await assertFails(setDoc(doc(prof('x'), 'equipes/outra'), { nome: 'O', pacientesUids: [] }));
  });
  it('comum adiciona OUTRO uid em pacientesUids → negado', async () => {
    await assertFails(updateDoc(doc(comum(), 'equipes/x'), { pacientesUids: arrayUnion('vitima') }));
  });
  it('comum adiciona a si e a outro ao mesmo tempo → negado', async () => {
    await assertFails(updateDoc(doc(comum(), 'equipes/x'), { pacientesUids: arrayUnion('comum', 'vitima') }));
  });
  it('comum remove outro uid → negado', async () => {
    await assertFails(updateDoc(doc(comum(), 'equipes/x'), { pacientesUids: arrayRemove('outro') }));
  });
  it('comum altera outro campo da equipe → negado', async () => {
    await assertFails(updateDoc(doc(comum(), 'equipes/x'), { nome: 'hack' }));
    await assertFails(updateDoc(doc(comum(), 'equipes/x'), { nome: 'hack', pacientesUids: arrayUnion('comum') }));
  });
  it('paciente adiciona o próprio uid → permitido; remove o próprio → permitido', async () => {
    await assertSucceeds(updateDoc(doc(comum(), 'equipes/x'), { pacientesUids: arrayUnion('comum') }));
    await assertSucceeds(updateDoc(doc(comum(), 'equipes/x'), { pacientesUids: arrayRemove('comum') }));
  });
  it('profissional da equipe lê; comum não lê', async () => {
    await assertSucceeds(getDoc(doc(prof(), 'equipes/x')));
    await assertFails(getDoc(doc(comum(), 'equipes/x')));
    await assertFails(getDoc(doc(prof('y'), 'equipes/x')));
  });
});

describe('auditoria e convites', () => {
  it('profissional da equipe grava auditoria; comum não', async () => {
    await assertSucceeds(setDoc(doc(prof(), 'equipes/x/auditoria/a1'), { acao: 'listagem' }));
    await assertFails(setDoc(doc(comum(), 'equipes/x/auditoria/a1'), { acao: 'x' }));
  });
  it('só profissional cria convite da própria equipe', async () => {
    const c = { equipeId: 'x', criadoPor: 'prof', usado: false };
    await assertSucceeds(setDoc(doc(prof(), 'convites/ABC'), c));
    await assertFails(setDoc(doc(comum(), 'convites/DEF'), { ...c, criadoPor: 'comum' }));
    await assertFails(setDoc(doc(prof('y'), 'convites/GHI'), c));
  });
  it('comum lê um convite pelo código (get) → permitido; lista convites → negado', async () => {
    await env.withSecurityRulesDisabled(async (ctx) => {
      await setDoc(doc(ctx.firestore(), 'convites/ABC'), { equipeId: 'x', criadoPor: 'prof', usado: false });
    });
    await assertSucceeds(getDoc(doc(comum(), 'convites/ABC')));
    await assertFails(getDocs(collection(comum(), 'convites')));
    await assertFails(getDocs(collection(prof(), 'convites')));
  });
  it('autenticado marca convite como usado', async () => {
    await env.withSecurityRulesDisabled(async (ctx) => {
      await setDoc(doc(ctx.firestore(), 'convites/ABC'), { equipeId: 'x', criadoPor: 'prof', usado: false });
    });
    await assertSucceeds(updateDoc(doc(comum(), 'convites/ABC'), { usado: true, usadoPor: 'comum', usadoEm: 'hoje' }));
  });
});

describe('subcoleções e regra final', () => {
  it('dono acessa suas subcoleções; outro não', async () => {
    await assertSucceeds(setDoc(doc(comum(), 'usuarios/comum/historico/h1'), { a: 1 }));
    await assertFails(getDoc(doc(env.authenticatedContext('outro').firestore(), 'usuarios/comum/historico/h1')));
  });
  it('coleção desconhecida → negado', async () => {
    await assertFails(setDoc(doc(comum(), 'qualquer/coisa'), { a: 1 }));
  });
});
