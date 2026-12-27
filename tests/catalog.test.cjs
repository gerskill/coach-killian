const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');

const root = path.join(__dirname, '..');
const read = f => fs.readFileSync(path.join(root, f), 'utf8');

function loadCatalog() {
  const app = read('app.js');
  const start = app.indexOf('const DEFAULT_PRESETS');
  const end = app.indexOf('const recipeById');
  const src = app.slice(start, end) + `
    const S = { presets: DEFAULT_PRESETS.map(p => ({ ...p })), myRecipes: [] };
    const recipeById = id => RECIPES.find(r => r.id === id) || (S.myRecipes || []).find(r => r.id === id);
  `;
  const ctx = {};
  vm.createContext(ctx);
  vm.runInContext(src + '\nthis.RECIPES = RECIPES; this.DEFAULT_PRESETS = DEFAULT_PRESETS; this.RECIPE_CATS = RECIPE_CATS; this.PRESETS_REV = PRESETS_REV; this.PRESETS_ADDED = PRESETS_ADDED;', ctx);
  return ctx;
}

const ADDED = {
  entree: ['entree-salade-avocat-thon-mais','entree-tartines-avocat-oeuf-feta','entree-salade-pates-pesto-mozza','entree-veloute-potimarron','entree-houmous-pita','entree-oeufs-mayo-pain'],
  plat: ['plat-risotto-poulet','plat-wraps-boeuf','plat-gnocchis-poulet','plat-saumon-teriyaki','plat-nouilles-poulet','plat-boulettes-boeuf','plat-poulet-basquaise'],
  dessert: ['dessert-mug-cake','dessert-bowl-fb','dessert-riz-au-lait','dessert-tiramisu','dessert-banane-choco','dessert-creme-choco'],
  shaker: ['shaker-choco-banane-pb','shaker-fraise-avoine','shaker-cafe-glace','shaker-mangue-coco','shaker-speculoos','shaker-fruits-rouges']
};

test('filtres Entrées et Desserts présents, Jus et maman conservés', () => {
  const html = read('index.html');
  for (const rc of ['all','entree','plat','dessert','petit-dej','shaker','jus','maman','mine']) {
    assert.match(html, new RegExp('data-rc="' + rc + '"'));
  }
  const { RECIPE_CATS } = loadCatalog();
  assert.equal(RECIPE_CATS.entree, 'Entrées');
  assert.equal(RECIPE_CATS.dessert, 'Desserts');
  assert.equal(RECIPE_CATS.jus, 'Jus');
  assert.equal(RECIPE_CATS.maman, 'Recettes de maman');
});

test('25 nouvelles recettes, sans doublon, macros cohérentes et ingrédients présents', () => {
  const { RECIPES, DEFAULT_PRESETS } = loadCatalog();
  const ids = RECIPES.map(r => r.id);
  assert.equal(ids.length, new Set(ids).size);
  assert.equal(RECIPES.length, 71);
  const names = RECIPES.map(r => (r.name || DEFAULT_PRESETS.find(p => p.id === r.id)?.name || '').toLowerCase());
  assert.equal(names.length, new Set(names).size);
  for (const [cat, list] of Object.entries(ADDED)) {
    for (const id of list) {
      const r = RECIPES.find(x => x.id === id);
      assert.ok(r, id);
      assert.equal(r.cat, cat);
      assert.ok(r.ing.length >= 3, id + ' ingrédients');
      assert.ok(r.steps.length >= 2, id + ' étapes');
      assert.ok(r.time, id + ' temps');
      const p = DEFAULT_PRESETS.find(x => x.id === id);
      assert.ok(p, 'preset ' + id);
      assert.equal(p.cat, cat);
      const est = 4 * p.p + 4 * p.g + 9 * p.l;
      assert.ok(Math.abs(est - p.kcal) <= 2, `${id} kcal ${p.kcal} vs ${est}`);
      if (cat === 'plat') {
        assert.ok(p.kcal >= 700 && p.kcal <= 850, id + ' kcal plat ' + p.kcal);
        assert.ok(p.p >= 40 && p.p <= 50, id + ' prot ' + p.p);
      }
      if (cat === 'dessert') assert.ok(p.kcal >= 300 && p.kcal <= 500, id + ' kcal dessert ' + p.kcal);
      if (cat === 'shaker') assert.ok(p.kcal >= 500 && p.kcal <= 700, id + ' kcal shaker ' + p.kcal);
    }
  }
  assert.equal(RECIPES.filter(r => r.cat === 'maman').length, 17);
  assert.ok(RECIPES.some(r => r.id === 'jus-carotte-betterave'));
  assert.ok(RECIPES.some(r => r.id === 'shaker'));
  assert.ok(RECIPES.some(r => r.id === 'chili'));
});

test('migration ajoute les nouveaux repas rapides une seule fois', () => {
  const app = read('app.js');
  const a = app.indexOf('const DEFAULT_PRESETS');
  const b = app.indexOf('// aliments de base');
  const migStart = app.indexOf('function migrate');
  const migEnd = app.indexOf('function save', migStart);
  const fresh = `function freshState(){ return { presetsRev: PRESETS_REV, presets: DEFAULT_PRESETS.map(p => ({...p})), plus: {} }; }\n`;
  const ctx = {};
  vm.createContext(ctx);
  vm.runInContext(app.slice(a, b) + fresh + app.slice(migStart, migEnd) + `
    const previous = { presetsRev: 3, presets: DEFAULT_PRESETS.filter(p => !(PRESETS_ADDED[4]||[]).includes(p.id)).concat([{ id:'u-perso', name:'Perso' }]), log: { '2026-12-25': [{ id:'old' }] } };
    const upgraded = migrate(previous);
    const again = migrate(upgraded);
    this.out = {
      added: (PRESETS_ADDED[4]||[]).every(id => again.presets.filter(p => p.id === id).length === 1),
      perso: again.presets.some(p => p.id === 'u-perso'),
      juice: again.presets.some(p => p.id === 'jus-carotte-betterave'),
      log: again.log['2026-12-25'][0].id,
      rev: again.presetsRev
    };
  `, ctx);
  assert.equal(ctx.out.added, true);
  assert.equal(ctx.out.perso, true);
  assert.equal(ctx.out.juice, true);
  assert.equal(ctx.out.log, 'old');
  assert.equal(ctx.out.rev, 6);
});

test('5 shakers avoine ajoutés, macros cohérentes, anciens shakers recalculés', () => {
  const { RECIPES, DEFAULT_PRESETS, PRESETS_REV, PRESETS_ADDED } = loadCatalog();
  assert.equal(PRESETS_REV, 6);
  const added = ['shaker-avoine-banane-cannelle','shaker-gainer-avoine-choco-noisette','shaker-avoine-pomme-pb','shaker-avoine-vanille-amandes','shaker-avoine-dattes-cacao'];
  assert.deepEqual(Array.from(PRESETS_ADDED[5]), added);
  const expected = {
    'shaker-avoine-banane-cannelle': [697, 30, 97, 21, 70],
    'shaker-gainer-avoine-choco-noisette': [765, 49, 68, 33, 80],
    'shaker-avoine-pomme-pb': [700, 34, 78, 28, 60],
    'shaker-avoine-vanille-amandes': [691, 41, 71, 27, 70],
    'shaker-avoine-dattes-cacao': [794, 28, 85, 38, 60]
  };
  for (const id of added) {
    const r = RECIPES.find(x => x.id === id);
    const p = DEFAULT_PRESETS.find(x => x.id === id);
    assert.ok(r && p, id);
    assert.equal(r.cat, 'shaker');
    assert.equal(p.cat, 'shaker');
    const [kcal, prot, gluc, lip, oats] = expected[id];
    assert.equal(p.kcal, kcal);
    assert.equal(p.p, prot);
    assert.equal(p.g, gluc);
    assert.equal(p.l, lip);
    assert.equal(4 * p.p + 4 * p.g + 9 * p.l, p.kcal);
    const oat = r.ing.find(i => String(i[2]).includes('Flocons'));
    assert.ok(oat && oat[0] >= 60 && oat[0] <= 80, id + ' flocons');
    assert.equal(oat[0], oats);
    assert.ok(r.steps.length >= 2);
  }
  const corrected = {
    shaker: [609, 30, 66, 25],
    'shaker-choco-banane-pb': [679, 42, 58, 31],
    'shaker-fraise-avoine': [672, 31, 74, 28],
    'shaker-cafe-glace': [648, 44, 64, 24],
    'shaker-mangue-coco': [676, 19, 78, 32],
    'shaker-speculoos': [524, 22, 73, 16],
    'shaker-fruits-rouges': [557, 20, 54, 29]
  };
  for (const [id, vals] of Object.entries(corrected)) {
    const p = DEFAULT_PRESETS.find(x => x.id === id);
    assert.deepEqual([p.kcal, p.p, p.g, p.l], vals, id);
    assert.equal(4 * p.p + 4 * p.g + 9 * p.l, p.kcal);
  }
  assert.equal(RECIPES.filter(r => r.cat === 'shaker').length, 12);
});

test('7 plats viande hors poulet, macros cohérentes', () => {
  const { RECIPES, DEFAULT_PRESETS, PRESETS_REV } = loadCatalog();
  assert.equal(PRESETS_REV, 6);
  const ids = ['plat-steak-puree','plat-boeuf-carottes','plat-stroganoff','plat-porc-curry-coco','plat-cotes-porc','plat-veau-champignons','plat-porc-lentilles'];
  for (const id of ids) {
    const r = RECIPES.find(x => x.id === id);
    const p = DEFAULT_PRESETS.find(x => x.id === id);
    assert.ok(r && p, id);
    assert.equal(r.cat, 'plat');
    assert.equal(4 * p.p + 4 * p.g + 9 * p.l, p.kcal);
    assert.ok(p.kcal >= 700 && p.kcal <= 850, id + ' kcal ' + p.kcal);
    assert.ok(p.p >= 40 && p.p <= 55, id + ' prot ' + p.p);
    const blob = (p.name + ' ' + r.ing.map(i => i[2]).join(' ')).toLowerCase();
    assert.ok(!blob.includes('poulet'), id + ' contient du poulet');
    assert.ok(/bœuf|boeuf|porc|veau|steak/.test(blob), id + ' viande');
  }
  assert.equal(RECIPES.filter(r => r.cat === 'plat').length, 24);
});
