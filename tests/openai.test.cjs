const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');

const read = f => fs.readFileSync(path.join(__dirname, '..', f), 'utf8');

function setup(seed = {}, fetchImpl) {
  const nodes = {};
  const querySelector = selector => nodes[selector] ||= { querySelector, addEventListener() {}, classList: { toggle() {}, contains() { return false; } }, hidden: false, appendChild() {}, value: '' };
  const stored = new Map(Object.entries(seed));
  const calls = [];
  const context = vm.createContext({
    console, window: {}, document: { querySelector, querySelectorAll: () => [], addEventListener() {}, createElement: () => ({ className: '', textContent: '' }) },
    navigator: {}, location: { hash: '' },
    localStorage: { getItem: key => stored.has(key) ? stored.get(key) : null, setItem: (key, value) => stored.set(key, String(value)), removeItem: key => stored.delete(key) },
    confirm: () => true, clearTimeout() {}, setTimeout() { return 0; }, history: { replaceState() {} },
    fetch: async (url, opts) => { calls.push({ url, opts }); return fetchImpl(url, opts); },
    CSS: { escape: s => s }
  });
  vm.runInContext(read('app.js').split('/* ---------- Démarrage ---------- */')[0], context);
  vm.runInContext(read('products.js'), context);
  vm.runInContext('renderProducts = () => {}; renderShop = () => {}; renderShopBadge = () => {}; renderToday = () => {}; renderRecipes = () => {}; scheduleSync = () => {}; toast = () => {};', context);
  return { context, stored, calls, run: code => vm.runInContext(code, context) };
}

function okResponse(content) {
  return { ok: true, status: 200, json: async () => ({ choices: [{ message: { content } }] }) };
}

test('clé OpenAI locale, absente de la synchro et de la sauvegarde', () => {
  const { run, stored } = setup({ 'coachKillian.openaiKey': 'sk-test-secret', 'coachKillian.openaiModel': 'gpt-4o' });
  assert.equal(run('openaiKey()'), 'sk-test-secret');
  assert.equal(run('openaiModel()'), 'gpt-4o');
  const docs = JSON.stringify(run('localDocs()'));
  const backup = JSON.stringify(run('backupPayload(null)'));
  assert.equal(docs.includes('sk-test-secret'), false);
  assert.equal(backup.includes('sk-test-secret'), false);
  assert.equal(docs.includes('openaiKey'), false);
  assert.equal(stored.get('coachKillian.openaiKey'), 'sk-test-secret');
});

test('callOpenAI envoie la clé et les images, et traduit les erreurs', async () => {
  const { run, calls } = setup({ 'coachKillian.openaiKey': 'sk-abc' }, async () => okResponse('{"aliments":[]}'));
  const text = await run(`callOpenAI({ prompt: 'lis', images: ['data:image/jpeg;base64,abc'], maxTokens: 40 })`);
  assert.equal(text, '{"aliments":[]}');
  assert.equal(calls[0].url, 'https://api.openai.com/v1/chat/completions');
  assert.equal(calls[0].opts.headers.authorization, 'Bearer sk-abc');
  const body = JSON.parse(calls[0].opts.body);
  assert.equal(body.model, 'gpt-4o-mini');
  assert.equal(body.messages[0].content[1].image_url.url, 'data:image/jpeg;base64,abc');

  const denied = setup({ 'coachKillian.openaiKey': 'sk-bad' }, async () => ({ ok: false, status: 401, json: async () => ({}) }));
  await assert.rejects(() => denied.run(`callOpenAI({ prompt: 'x' })`), /refusée/);
  const quota = setup({ 'coachKillian.openaiKey': 'sk-bad' }, async () => ({ ok: false, status: 429, json: async () => ({}) }));
  await assert.rejects(() => quota.run(`callOpenAI({ prompt: 'x' })`), /Quota/);
  const net = setup({ 'coachKillian.openaiKey': 'sk-bad' }, async () => { throw new Error('offline'); });
  await assert.rejects(() => net.run(`callOpenAI({ prompt: 'x' })`), /Connexion impossible/);
  const none = setup({}, async () => okResponse('{}'));
  await assert.rejects(() => none.run(`callOpenAI({ prompt: 'x' })`), /Réglages/);
});

test('scan étiquette : pré-remplit depuis la réponse OpenAI', async () => {
  const payload = JSON.stringify({ name: 'Chocolat noir 90 %', store: 'Lidl', price: 2.49, packQty: 125, unit: 'g', kcal100: 562, p100: 11.5, g100: 16.6, l100: 50 });
  const { run } = setup({ 'coachKillian.openaiKey': 'sk-abc' }, async () => okResponse(payload));
  const data = await run(`scanLabel('data:image/jpeg;base64,xx')`);
  assert.equal(data.name, 'Chocolat noir 90 %');
  assert.equal(data.price, 2.49);
  assert.equal(data.store, 'Lidl');
});

test('prix rapide : enregistre, persiste, et la migration ne l’écrase pas', () => {
  const { run, stored } = setup();
  const out = run(`(() => {
    const p = updateProductPrice('dp-lidl-chocolat-90', '2,59');
    const saved = JSON.parse(localStorage.getItem('coachKillian.produits'));
    const again = productsMigrate(saved);
    const choco = again.items.find(x => x.id === 'dp-lidl-chocolat-90');
    return { price: p.price, edited: p.userEdited, stored: saved.items.find(x => x.id === 'dp-lidl-chocolat-90').price, migrated: choco.price, flag: choco.userEdited, per: productPer100(choco) };
  })()`);
  assert.equal(out.price, 2.59);
  assert.equal(out.edited, true);
  assert.equal(out.stored, 2.59);
  assert.equal(out.migrated, 2.59);
  assert.equal(out.flag, true);
  assert.ok(Math.abs(out.per - 2.59 / 125 * 100) < 1e-9);
  assert.ok(stored.get('coachKillian.produits').includes('2.59'));
});
