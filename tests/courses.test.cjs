const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');

const read = f => fs.readFileSync(path.join(__dirname, '..', f), 'utf8');

function setup(courses) {
  const nodes = {};
  const querySelector = selector => nodes[selector] ||= { querySelector, addEventListener() {}, classList: { toggle() {} }, hidden: false };
  const stored = new Map();
  if (courses) stored.set('coachKillian.courses', JSON.stringify(courses));
  const context = vm.createContext({
    stored,
    console, window: {}, document: { querySelector, querySelectorAll: () => [], addEventListener() {} }, navigator: {}, location: { hash: '' },
    localStorage: { getItem: key => stored.get(key) || null, setItem: (key, value) => stored.set(key, value), removeItem: key => stored.delete(key) },
    confirm: () => true
  });
  vm.runInContext(read('app.js').split('/* ---------- Démarrage ---------- */')[0], context);
  return { context, stored };
}

test('la liste de courses suit les recettes ajoutées et sait les retirer', () => {
  const { context, stored } = setup();
  const out = vm.runInContext(`
    renderShop = () => {}; renderShopBadge = () => {}; scheduleSync = () => {};
    C = shopFresh();
    const a = recipeById('plat-steak-puree');
    const b = recipeById('plat-boeuf-carottes');
    addRecipeToShop(a, 1);
    addRecipeToShop(b, 1);
    const menusAfterAdd = C.menus.map(m => m.recipeId);
    const steak = C.items.find(i => /steak/i.test(i.name));
    const steakQty = steak && steak.qty;
    removeShopMenu(C.menus.find(m => m.recipeId === 'plat-steak-puree').id);
    const menusAfterRemove = C.menus.map(m => m.recipeId);
    const steakGone = !C.items.some(i => /steak hach/i.test(i.name) && i.qty);
    const beefStill = C.items.some(i => /boeuf|bœuf/i.test(i.name));
    const item = C.items.find(i => i.qty);
    const itemId = item && item.id;
    if (itemId) removeShopItem(itemId);
    const itemGone = itemId ? !C.items.some(i => i.id === itemId) : false;
    clearShopAll();
    const saved = JSON.parse(localStorage.getItem('coachKillian.courses'));
    ({ menusAfterAdd, steakQty, menusAfterRemove, steakGone, beefStill, itemGone, items: C.items.length, menus: C.menus.length, savedItems: saved.items.length, savedMenus: (saved.menus || []).length });
  `, context);
  assert.deepEqual(Array.from(out.menusAfterAdd), ['plat-steak-puree', 'plat-boeuf-carottes']);
  assert.ok(out.steakQty, 'quantité steak enregistrée');
  assert.deepEqual(Array.from(out.menusAfterRemove), ['plat-boeuf-carottes']);
  assert.equal(out.steakGone, true);
  assert.equal(out.beefStill, true);
  assert.equal(out.itemGone, true);
  assert.equal(out.items, 0);
  assert.equal(out.menus, 0);
  assert.equal(out.savedItems, 0);
  assert.equal(out.savedMenus, 0);
});

test('une ancienne liste sans menus reste supprimable article par article', () => {
  const legacy = { version: 1, cats: [{ id: 'viande', e: '🥩', name: 'Viandes' }, { id: 'autre', e: '🛒', name: 'Autre' }],
    items: [{ id: 'legacy-1', name: 'Skyr', cat: 'autre', qty: '500 g', done: false }, { id: 'd-riz', k: 'riz', name: 'Riz', cat: 'autre', qty: '1 kg', done: false }] };
  const { context } = setup(legacy);
  const out = vm.runInContext(`
    renderShop = () => {}; scheduleSync = () => {};
    const before = C.items.map(i => i.id);
    const menus = (C.menus || []).length;
    removeShopItem('legacy-1');
    ({ before, menus, after: C.items.map(i => i.id) });
  `, context);
  assert.ok(Array.from(out.before).includes('legacy-1'));
  assert.equal(out.menus, 0);
  assert.deepEqual(Array.from(out.after), ['d-riz']);
});
