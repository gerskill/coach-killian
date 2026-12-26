const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const test = require('node:test');
const vm = require('node:vm');

const read = file => fs.readFileSync(path.join(__dirname, '..', file), 'utf8');
function setup() {
  const nodes = {};
  const querySelector = selector => nodes[selector] ||= { querySelector };
  const stored = new Map();
  const context = vm.createContext({
    console, window: {}, document: { querySelector, querySelectorAll: () => [] }, navigator: {}, location: { hash: '' },
    localStorage: { getItem: key => stored.get(key) || null, setItem: (key, value) => stored.set(key, value), removeItem: key => stored.delete(key) },
    confirm: () => true
  });
  vm.runInContext(read('app.js').split('/* ---------- Démarrage ---------- */')[0], context);
  vm.runInContext("todayKey = () => '2026-12-26'; curDate = todayKey();", context);
  vm.runInContext(read('coach.js'), context);
  return { context, nodes, stored };
}

test('jus enregistré, ingrédients et liste de courses multipliables', () => {
  const { context } = setup();
  const result = vm.runInContext(
    "shopSave = renderShop = () => {}; C = shopFresh(); const juice = recipeById('jus-carotte-betterave'); " +
    "addRecipeToShop(juice, 3); [juice.cat, recipeMacros(juice).kcal, recipeHasMacros(juice), C.items.find(i => i.k === 'carottes').qty, C.items.find(i => i.k === 'betterave').qty, C.items.find(i => i.k === 'gingembre-frais').qty, C.items.find(i => i.k === 'curcuma').qty, C.items.find(i => i.k === 'citron').qty, BASE_FOODS.some(f => f.name === 'Gingembre en poudre')]", context);
  assert.deepEqual(Array.from(result), ['jus', 103, true, '450 g', '300 g', '24 g', '6 g', '2 citrons', true]);
  assert.match(read('index.html'), /data-rc="jus"/);
  assert.match(read('sw.js'), /coach-killian-v25/);
});

test('migration ajoute le jus une fois et préserve les repas existants', () => {
  const { context } = setup();
  const result = vm.runInContext("const previous = { presetsRev: 2, presets: [{ id:'u-perso', name:'Perso' }], log:{'2026-12-25':[{id:'old'}]} }; const upgraded = migrate(previous); const again = migrate(upgraded); [again.presets.filter(p => p.id === 'jus-carotte-betterave').length, again.presets[0].name, again.log['2026-12-25'][0].id]", context);
  assert.deepEqual(Array.from(result), [1, 'Perso', 'old']);
});

test('bilan personnel non partagé et compte seulement les jours déclarés', () => {
  const { context, nodes, stored } = setup();
  context.window.renderCoach();
  const root = nodes['#coachLab'];
  const submit = (tobacco, cannabis, mood, craving) => root.onsubmit({ preventDefault() {}, target: { dataset: { personal: 'checkin' }, elements: Object.fromEntries(Object.entries({ tobacco, cannabis, mood, craving }).map(([key, value]) => [key, { value }])) } });
  submit('none', 'unknown', '4', '7');
  assert.match(root.innerHTML, /<strong>1<\/strong><span>Jours sans tabac/);
  assert.match(root.innerHTML, /<strong>0<\/strong><span>Jours sans cannabis/);
  assert.match(nodes['#ckPersonalStatus'].textContent, /enregistré/);
  assert.equal(JSON.parse(stored.get('coachKillian.personal.v1'))['2026-12-26'].craving, '7');
  assert.doesNotMatch(vm.runInContext('JSON.stringify(localDocs())', context), /craving|tobacco|cannabis/);
  submit('none', 'none', '9', '99');
  assert.equal(JSON.parse(stored.get('coachKillian.personal.v1'))['2026-12-26'].cannabis, 'unknown');
  root.onclick({target: { closest: () => ({ hasAttribute: name => name === 'data-personal-clear' }) }});
  assert.equal(stored.has('coachKillian.personal.v1'), false);
  assert.match(root.innerHTML, /Aucun bilan enregistré/);
});
