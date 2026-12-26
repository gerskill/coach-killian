const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const test = require('node:test');
const vm = require('node:vm');

function setup() {
  const read = file => fs.readFileSync(path.join(__dirname, '..', file), 'utf8');
  const nodes = {};
  const querySelector = selector => nodes[selector] ||= { querySelector };
  const context = vm.createContext({
    window: {}, document: { querySelector }, navigator: {}, location: { hash: '' },
    localStorage: { getItem: () => null }, saves: 0
  });
  vm.runInContext(read('app.js').split('/* ---------- Démarrage ---------- */')[0], context);
  vm.runInContext(`
    todayKey = () => '2026-01-04';
    save = () => saves++;
    S.plus = { level: 'advanced' };
    S.workouts = ['2025-12-29', '2026-01-04', '2026-01-04', '2026-01-05'].map(date => ({ date }));
    S.log = { '2026-01-04': [{ name: 'secret', photo: 'secret', kcal: 1860, p: 82 }] };
  `, context);
  vm.runInContext(read('coach.js'), context);
  context.window.renderCoach();
  return { context, nodes, root: nodes['#coachLab'] };
}

test('XP par jour distinct, semaine à cheval sur deux années, futur exclu', () => {
  const { context, root } = setup();
  context.window.renderCoach();
  assert.match(root.innerHTML, /70 XP/);
  assert.match(root.innerHTML, /aria-label="Musculation" max="3" value="2"/);
  assert.match(root.innerHTML, /aria-label="Entraînement · jours" max="8" value="1"/);
  assert.equal(context.saves, 0);
});

test('huit demandes, chiffres facultatifs, copie du seul texte modifié', async () => {
  const { context, nodes, root } = setup();
  const prompts = new Set();
  for (let index = 0; index < 8; index++) {
    root.onclick({ target: { closest: () => ({
      hasAttribute: name => name === 'data-prompt', dataset: { prompt: String(index) }
    }) } });
    const field = nodes['#ckText'];
    prompts.add(field.value);
    assert.doesNotMatch(field.value, /secret|1860|Niveau :/);
    nodes['#ckContext'].onclick({ currentTarget: {} });
    assert.match(field.value, /Niveau : avancé/);
    assert.doesNotMatch(field.value, /secret/);
  }
  assert.equal(prompts.size, 8);
  assert.match(nodes['#ckText'].value, /1860 kcal/);
  assert.deepEqual([...nodes['#sheetBody'].innerHTML.matchAll(/href="([^"]+)"/g)].map(match => match[1]),
    ['https://chatgpt.com/', 'https://grok.com/']);
  let copied;
  context.navigator.clipboard = { writeText: text => { copied = text; } };
  nodes['#ckText'].value = 'Demande modifiée';
  await nodes['#ckCopy'].onclick();
  assert.equal(copied, 'Demande modifiée');
});

test('duo : validation, sauvegarde unique et nouvelle semaine', () => {
  const { context, root } = setup();
  context.window.renderCoach();
  const submit = mine => root.onsubmit({
    preventDefault() {},
    target: { dataset: { week: '2025-12-29' }, elements: {
      mine: { valueAsNumber: mine }, friend: { valueAsNumber: 4 }
    } }
  });
  submit(8);
  submit(2.5);
  submit(5);
  assert.equal(context.saves, 1);
  context.window.renderCoach();
  assert.match(root.innerHTML, /Moi : 5\/7 · Ami : 4\/7. Défi réussi/);
  vm.runInContext("todayKey = () => '2026-01-05'", context);
  context.window.renderCoach();
  assert.doesNotMatch(root.innerHTML, /Moi : 5\/7/);
});
