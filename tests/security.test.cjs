const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const test = require('node:test');
const vm = require('node:vm');

function appContext() {
  const source = fs.readFileSync(path.join(__dirname, '..', 'app.js'), 'utf8');
  const start = source.indexOf('/* ---------- Démarrage ---------- */');
  assert.notEqual(start, -1);
  const friendsCard = { innerHTML: '' };
  const context = vm.createContext({
    console,
    document: { querySelector: selector => selector === '#friendsCard' ? friendsCard : null },
    localStorage: { getItem: () => null },
    location: { hash: '' },
    navigator: {},
    window: {}
  });
  vm.runInContext(source.slice(0, start), context, { filename: 'app.js' });
  return { context, friendsCard };
}

test('migration du journal et restauration de la récupération sans changer le programme A/B', () => {
  const { context } = appContext();
  const result = vm.runInContext(`
    S = migrate({log: {'2026-12-01': [{id: 'old', kcal: 123}]}});
    S.plus.wellness = {'2026-12-01': {water: 250}};
    const docs = localDocs();
    delete S.plus.wellness;
    applyDoc('studio:wellness', docs['studio:wellness']);
    S.workouts = [{date: '2026-12-01', type: 'A'}, {date: '2026-12-02', type: 'Lab'}];
    [S.plus.level, S.log['2026-12-01'][0].kcal, S.plus.wellness['2026-12-01'].water, suggestedType()]
  `, context);
  assert.deepEqual(Array.from(result), ['regular', 123, 250, 'B']);
});

test('seuls ChatGPT et Grok sont proposés, y compris après restauration', () => {
  const { context } = appContext();
  for (const [model, expected] of [['grok', 'https://grok.com/'], ['chatgpt', 'https://chatgpt.com/'], ['ancien', 'https://chatgpt.com/']]) {
    context.model = model;
    assert.equal(vm.runInContext('S.ai.model = model; assistant().url', context), expected);
  }
});

test('Frigo accepte une réponse JSON après correction sans requête réseau', () => {
  const { context } = appContext();
  const elements = {};
  context.document.querySelector = selector => elements[selector] ||= { scrollIntoView() {} };
  context.localStorage.setItem = () => {};
  vm.runInContext('FR.extra = "riz"; frigoDetect()', context);
  assert.match(elements['#requestText'].value, /riz/);
  context.document.querySelector('#assistantReply').value = '{}';
  elements['#readReply'].onclick();
  assert.match(elements['#replyError'].textContent, /incompatible/);
  elements['#assistantReply'].value = '{"ingredients":[{"nom":"Riz"}]}';
  context.document.querySelectorAll = () => [];
  elements['#readReply'].onclick();
  assert.equal(vm.runInContext('FR.ings[0].nom', context), 'Riz');
  assert.equal(elements['#sheetBackdrop'].hidden, true);
});

test('photo avec Grok ou saisie locale sans envoi automatique', () => {
  const { context } = appContext();
  const elements = {};
  context.document.querySelector = selector => elements[selector] ||= { addEventListener() {} };
  vm.runInContext('S.ai.model = "grok"; runAnalysis({thumb:"photo", precision:"riz"})', context);
  assert.match(elements['#sheetBody'].innerHTML, /https:\/\/grok.com\//);
  assert.match(elements['#requestText'].value, /riz/);
  context.document.querySelector('#assistantReply').value = '{"aliments":[{"nom":"Riz","grammes":100,"kcal":130}]}';
  elements['#readReply'].onclick();
  assert.match(elements['#aiItems'].innerHTML, /Riz/);
  assert.match(elements['#aiTotal'].innerHTML, /130/);
  vm.runInContext('runAnalysis({thumb:"photo"})', context);
  elements['#withoutAI'].onclick();
  assert.match(elements['#sheetBody'].innerHTML, /Ajouter au journal/);
});

test('carte partagée invalide refusée', () => {
  const { context } = appContext();
  context.payload = { overall: 80, attrs: { PEC: '<img src=x onerror=alert(1)>', DOS: 70, JAM: 70, EPA: 70, BRAS: 70, REG: 70 } };
  assert.equal(vm.runInContext('safeSharedCard(payload)', context), null);
});

test('carte partagée valide normalise le rang', () => {
  const { context } = appContext();
  context.payload = { overall: 70, attrs: { PEC: 70, DOS: 70, JAM: 70, EPA: 70, BRAS: 70, REG: 70 }, rank: { unexpected: true } };
  const card = vm.runInContext('safeSharedCard(payload)', context);
  assert.equal(card.rank, '[object Object]');
  assert.doesNotThrow(() => vm.runInContext('futCardHtml(safeSharedCard(payload), "Ami")', context));
});

test('carte distante ne crée pas de balise hostile', () => {
  const { context, friendsCard } = appContext();
  context.payload = { user_id: 'friend-id', pseudo: 'Ami', card: { overall: '<img src=x onerror=alert(1)>', attrs: {} }, last_session: { name: 'Séance A', date: '<img src=x onerror=alert(1)>' } };
  vm.runInContext('sbSession = { user: { id: "me" } }; friendsCache.list = [payload]; renderFriends()', context);
  assert.doesNotMatch(friendsCard.innerHTML, /<img src=x onerror=/);
  assert.match(friendsCard.innerHTML, /Carte en attente/);
  assert.match(friendsCard.innerHTML, /&lt;img src=x onerror=/);
});

test('rendu carte échappe toutes les notes', () => {
  const { context } = appContext();
  context.payload = { overall: '<img src=x onerror=alert(1)>', attrs: { PEC: '<img src=x onerror=alert(1)>' }, rank: 'Test' };
  const html = vm.runInContext('futCardHtml(payload, "Ami")', context);
  assert.doesNotMatch(html, /<img src=x onerror=/);
  assert.match(html, /&lt;img src=x onerror=/);
});

test('effacement privé vide photos et instantanés', async () => {
  const { context } = appContext();
  const cleared = [];
  context.fakeDb = {
    transaction(names, mode) {
      assert.deepEqual(Array.from(names), ['photos', 'snaps']);
      assert.equal(mode, 'readwrite');
      const transaction = {
        objectStore(name) {
          return {
            clear() {
              cleared.push(name);
              if (cleared.length === 2) queueMicrotask(() => transaction.oncomplete());
            }
          };
        }
      };
      return transaction;
    }
  };
  await vm.runInContext('idbP = Promise.resolve(fakeDb); clearPrivateStorage()', context);
  assert.deepEqual(cleared, ['photos', 'snaps']);
});
