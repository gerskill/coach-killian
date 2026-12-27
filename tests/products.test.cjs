const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');

const read = f => fs.readFileSync(path.join(__dirname, '..', f), 'utf8');

function setup(seed = {}) {
  const nodes = {};
  const querySelector = selector => nodes[selector] ||= { querySelector, addEventListener() {}, classList: { toggle() {}, contains() { return false; } }, hidden: false, appendChild() {} };
  const stored = new Map(Object.entries(seed));
  const context = vm.createContext({
    console, window: {}, document: { querySelector, querySelectorAll: () => [], addEventListener() {}, createElement: () => ({ className: '', textContent: '' }) },
    navigator: {}, location: { hash: '' },
    localStorage: { getItem: key => stored.get(key) || null, setItem: (key, value) => stored.set(key, String(value)), removeItem: key => stored.delete(key) },
    confirm: () => true, clearTimeout() {}, setTimeout() { return 0; }, history: { replaceState() {} }
  });
  vm.runInContext(read('app.js').split('/* ---------- Démarrage ---------- */')[0], context);
  vm.runInContext(read('products.js'), context);
  vm.runInContext('renderProducts = () => {}; renderShop = () => {}; renderShopBadge = () => {}; renderToday = () => {}; renderRecipes = () => {}; scheduleSync = () => {}; toast = () => {};', context);
  return { context, stored, run: code => vm.runInContext(code, context) };
}

const sample = `
  const ailes = saveProduct({ name: 'Ailes de poulet marinées', store: 'Coop', price: 5.95, packQty: 500, unit: 'g', kcal100: 200, p100: 18, g100: 2, l100: 13 });
  const riz = saveProduct({ name: 'Riz basmati', store: 'Migros', price: 2.50, packQty: 1000, unit: 'g', kcal100: 350, p100: 8, g100: 77, l100: 1 });
  const huile = saveProduct({ name: 'Huile d’olive', store: 'Lidl', price: null, packQty: 1000, unit: 'ml', kcal100: 824, p100: 0, g100: 0, l100: 91.6 });
`;

test('produits : liste vide au départ, aucun prix inventé', () => {
  const { run } = setup();
  assert.equal(run('DEFAULT_PRODUCTS.length'), 0);
  assert.equal(run('PR.items.length'), 0);
});

test('produits : ajout, modification, suppression et persistance', () => {
  const { run, stored } = setup();
  const out = run(`
    ${sample}
    const before = PR.items.length;
    saveProduct({ name: 'Riz basmati', store: 'Migros', price: '2,80', packQty: 1000, unit: 'g', kcal100: 350, p100: 8, g100: 77, l100: 1 }, riz.id);
    const edited = productById(riz.id);
    deleteProduct(huile.id);
    const saved = JSON.parse(localStorage.getItem('coachKillian.produits'));
    ({ before, price: edited.price, count: PR.items.length, saved: saved.items.length, stores: PR.items.map(p => p.store) });
  `);
  assert.equal(out.before, 3);
  assert.equal(out.price, 2.8);
  assert.equal(out.count, 2);
  assert.equal(out.saved, 2);
  assert.deepEqual(Array.from(out.stores), ['Coop', 'Migros']);
  assert.ok(stored.get('coachKillian.produits'));
});

test('produits : filtre par magasin, recherche, prix pour 100 g', () => {
  const { run } = setup();
  const out = run(`
    ${sample}
    productStore = 'Migros';
    const migros = PR.items.filter(p => productStore === 'all' || p.store === productStore).map(p => p.name);
    productStore = 'all'; productQuery = 'ailes';
    const q = shopNorm(productQuery);
    const found = PR.items.filter(p => shopNorm(p.name + ' ' + p.store + ' ' + p.notes).includes(q)).map(p => p.name);
    ({ migros, found, per100: productPer100(ailes), riz100: productPer100(riz), huile: productPer100(huile), cost250: productCost(ailes, 250) });
  `);
  assert.deepEqual(Array.from(out.migros), ['Riz basmati']);
  assert.deepEqual(Array.from(out.found), ['Ailes de poulet marinées']);
  assert.ok(Math.abs(out.per100 - 1.19) < 1e-9);
  assert.ok(Math.abs(out.riz100 - 0.25) < 1e-9);
  assert.equal(out.huile, null);
  assert.ok(Math.abs(out.cost250 - 2.975) < 1e-9);
});

test('compositeur : macros et coût en direct, 1 portion et plusieurs portions', () => {
  const { run } = setup();
  const out = run(`
    ${sample}
    COMP = composeFresh();
    composeAdd(ailes.id, 250);
    composeAdd(riz.id, 150);
    composeAdd(huile.id, 15);
    const one = composeTotals();
    COMP.portions = 2;
    const two = composeTotals();
    ({ one, two });
  `);
  // 250 g ailes : 500 kcal, P45 G5 L32.5 ; 150 g riz : 525 kcal, P12 G115.5 L1.5 ; 15 ml huile : 123.6 kcal, L13.74
  assert.ok(Math.abs(out.one.kcal - (500 + 525 + 123.6)) < 1e-6);
  assert.ok(Math.abs(out.one.p - 57) < 1e-6);
  assert.ok(Math.abs(out.one.g - 120.5) < 1e-6);
  assert.ok(Math.abs(out.one.l - (32.5 + 1.5 + 13.74)) < 1e-6);
  // coût : 5.95*250/500 + 2.50*150/1000 = 2.975 + 0.375 ; huile sans prix
  assert.ok(Math.abs(out.one.cost - 3.35) < 1e-9);
  assert.equal(out.one.unpriced, 1);
  assert.equal(out.two.portions, 2);
  assert.ok(Math.abs(out.two.per.kcal - out.one.kcal / 2) < 1e-6);
  assert.ok(Math.abs(out.two.per.cost - 3.35 / 2) < 1e-9);
});

test('compositeur : journal, Mes recettes et liste de courses', () => {
  const { run } = setup();
  const out = run(`
    ${sample}
    COMP = { name: 'Ailes riz', portions: 2, lines: [{ productId: ailes.id, qty: 250 }, { productId: riz.id, qty: 150 }] };
    C = shopFresh();
    const entry = composeToJournal();
    const recipe = composeToRecipes();
    const n = composeToShop();
    const menu = C.menus.at(-1);
    const shopAiles = C.items.find(i => i.name === 'Ailes de poulet marinées');
    const shopQty = shopAiles && shopAiles.qty;
    removeShopMenu(menu.id);
    ({ entry, recipe, n, menuName: menu.name, parts: menu.parts.length, shopQty,
       menuGone: !C.menus.some(m => m.id === menu.id), ailesGone: !C.items.some(i => i.name === 'Ailes de poulet marinées'),
       mine: (S.myRecipes || []).some(r => r.id === recipe.id), log: S.log[todayKey()].map(e => e.name) });
  `);
  // total 1025 kcal / 2 portions
  assert.equal(out.entry.kcal, 513);
  assert.equal(out.entry.name, 'Ailes riz');
  assert.ok(out.log.includes('Ailes riz'));
  assert.equal(out.recipe.mine, true);
  assert.equal(out.recipe.kcal, 513);
  assert.equal(out.recipe.ing[0][0], 125);
  assert.match(out.recipe.note, /Coût estimé/);
  assert.equal(out.mine, true);
  assert.equal(out.n, 2);
  assert.equal(out.menuName, 'Ailes riz');
  assert.equal(out.parts, 2);
  assert.equal(out.shopQty, '250 g');
  assert.equal(out.menuGone, true);
  assert.equal(out.ailesGone, true);
});

test('courses : prix estimé et budget depuis Mes produits', () => {
  const { run } = setup();
  const out = run(`
    ${sample}
    C = shopFresh();
    C.items = [
      { id: '1', name: 'Ailes de poulet marinées', cat: 'viande', qty: '250 g', done: false },
      { id: '2', name: 'Riz', cat: 'feculents', qty: '1 kg', done: false },
      { id: '3', name: 'Huile d’olive', cat: 'epicerie', qty: '', done: false },
      { id: '4', name: 'Skyr', cat: 'laitiers', qty: '', done: false }
    ];
    ({ a: shopItemEstimate(C.items[0]), b: shopItemEstimate(C.items[1]), c: shopItemEstimate(C.items[2]), d: shopItemEstimate(C.items[3]), budget: shopBudget() });
  `);
  assert.ok(Math.abs(out.a.cost - 2.975) < 1e-9);
  assert.equal(out.a.kind, 'qty');
  assert.ok(Math.abs(out.b.cost - 2.5) < 1e-9);
  assert.equal(out.c, null); // huile sans prix
  assert.equal(out.d, null);
  assert.equal(out.budget.n, 2);
  assert.ok(Math.abs(out.budget.total - 5.475) < 1e-9);
});

test('synchro et sauvegarde : clé products fusionnée par id', () => {
  const { run } = setup();
  const out = run(`
    ${sample}
    ({ coll: SYNC_COLL.products, docs: localDocs().products.length, backup: backupPayload(null).produits.items.length });
  `);
  assert.equal(out.coll, 'id');
  assert.equal(out.docs, 3);
  assert.equal(out.backup, 3);
  const html = read('index.html');
  assert.match(html, /data-rm="produits"/);
  assert.match(html, /products\.js/);
  assert.match(read('sw.js'), /products\.js/);
});
