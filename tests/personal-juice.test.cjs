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
  const version = read('index.html').match(/Coach Killian · (v\d+)/)[1];
  assert.ok(read('sw.js').includes('coach-killian-' + version));
});

test('migration ajoute le jus une fois et préserve les repas existants', () => {
  const { context } = setup();
  const result = vm.runInContext("const previous = { presetsRev: 2, presets: [{ id:'u-perso', name:'Perso' }], log:{'2026-12-25':[{id:'old'}]} }; const upgraded = migrate(previous); const again = migrate(upgraded); [again.presets.filter(p => p.id === 'jus-carotte-betterave').length, again.presets[0].name, again.log['2026-12-25'][0].id]", context);
  assert.deepEqual(Array.from(result), [1, 'Perso', 'old']);
});

const key = 'coachKillian.personal.v1';
const day = '2026-12-26';
const sensitive = /cannabis|tabac|fum[eé]|sevrage|craving|tobacco|data-private-help/i;
const press = (root, attr, dataset) => root.onclick({ target: { closest: () => ({
  hasAttribute: name => name === attr, dataset
}) } });

test('Coach ne révèle pas le suivi privé, même avec des bilans antérieurs', () => {
  const { context, nodes, stored } = setup();
  const previous = { tobacco: 'yes', cannabis: 'none', craving: '8', mood: '4' };
  stored.set(key, JSON.stringify({ [day]: previous }));
  context.window.renderCoach();
  const root = nodes['#coachLab'];
  assert.doesNotMatch(root.innerHTML, sensitive);
  assert.match(root.innerHTML, /Mon humeur · Bien/);
  assert.match(root.innerHTML, /data-juice/);
  assert.doesNotMatch(read('index.html'), sensitive);
  assert.equal(nodes['#sheetBody'], undefined);
  for (const match of root.innerHTML.matchAll(/data-prompt="(\d+)"/g)) {
    press(root, 'data-prompt', { prompt: match[1] });
    assert.doesNotMatch(nodes['#ckText'].value, sensitive);
  }
  press(root, 'data-mood', { mood: '2' });
  assert.deepEqual(JSON.parse(stored.get(key))[day], { ...previous, mood: '2' });
  assert.doesNotMatch(root.innerHTML, sensitive);
  assert.match(root.innerHTML, /Prends quelques minutes/);
  press(root, 'data-mood', { mood: '' });
  assert.deepEqual(JSON.parse(stored.get(key))[day], { ...previous, mood: '' });
  assert.doesNotMatch(vm.runInContext('JSON.stringify(localDocs())', context), sensitive);
});

test('suivi privé uniquement à la demande, validation et effacement local', () => {
  const { context, nodes, stored } = setup();
  vm.runInContext('toast = () => {}', context);
  context.window.renderCoach();
  const open = () => nodes['#openPrivate'].onclick();
  const submit = (tobacco, cannabis, mood, craving) => nodes['#ckPrivate'].onsubmit({
    preventDefault() {}, target: { elements: Object.fromEntries(Object.entries({ tobacco, cannabis, mood, craving }).map(([key, value]) => [key, { value }])) }
  });
  open();
  submit('none', 'unknown', '4', '7');
  assert.equal(nodes['#sheetBody'].innerHTML, '');
  assert.equal(JSON.parse(stored.get(key))[day].craving, '7');
  open();
  assert.match(nodes['#sheetBody'].innerHTML, /<strong>1<\/strong><span>Jours sans tabac/);
  assert.match(nodes['#sheetBody'].innerHTML, /<strong>0<\/strong><span>Jours sans cannabis/);
  assert.doesNotMatch(vm.runInContext('JSON.stringify(localDocs())', context), sensitive);
  submit('none', 'none', '9', '99');
  assert.equal(JSON.parse(stored.get(key))[day].cannabis, 'unknown');
  nodes['[data-personal-clear]'].onclick();
  assert.equal(stored.has(key), false);
  assert.equal(nodes['#sheetBody'].innerHTML, '');
  context.window.renderCoach();
  assert.doesNotMatch(nodes['#coachLab'].innerHTML, sensitive);
});
