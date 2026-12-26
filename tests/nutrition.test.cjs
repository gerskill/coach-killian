const test = require('node:test');
const assert = require('node:assert/strict');
const vm = require('node:vm');
const fs = require('node:fs');
const path = require('node:path');

function setup() {
  const read = file => fs.readFileSync(path.join(__dirname, '..', file), 'utf8');
  const app = read('app.js');
  const root = { classList: { add() {} } };
  const log = [];
  const context = {
    window: {}, document: { getElementById: () => root },
    S: { goals: { kcal: 2000, p: 120, g: 230, l: 70 }, plus: {} },
    curDate: '2026-12-21', weekStart: day => day, dateLabel: String, esc: String,
    addDays: (day, offset) => '2026-12-' + (21 + offset),
    remainingToday: () => ({ kcal: 192, p: 20.88, g: 24, l: 0.64 }),
    entries: () => log, portionLabel: String, save() {}, toast() {},
    addEntry(item) {
      const entry = { name: item.name, kcal: item.kcal };
      log.push(entry);
      return entry;
    }
  };
  vm.createContext(context);
  vm.runInContext(app.slice(app.indexOf('const BASE_FOODS ='), app.indexOf('const WORKOUTS =')), context);
  vm.runInContext(read('nutrition.js'), context);
  context.window.renderNutrition();
  const click = nl => root.onclick({ target: { closest: () => ({ dataset: { nl } }) } });
  return { root, log, click, api: context.window };
}

test('Exact macro match leads ranking and logs once after rerenders', () => {
  const { root, log, click, api } = setup();
  api.renderNutrition();
  assert.match(root.innerHTML, /<h3>Skyr à la banane<\/h3>/);
  const action = root.innerHTML.match(/data-nl="(log:[^"]+)"/)[1];
  assert.equal(action, 'log:5:1');
  click(action);
  assert.equal(log.length, 1);
  assert.equal(log[0].kcal, 192);
  assert.match(api.nutritionSummary(), /Calcium : 244 mg/);
  log.length = 0;
  assert.match(api.nutritionSummary(), /Calcium : —/);
});

test('Plan aggregates weights, recalculates cost and reflects removal', () => {
  const { root, click } = setup();
  click('plan:5:1');
  click('plan:5:0.5');
  assert.match(root.innerHTML, /300 g · 2,10 CHF/);
  assert.match(root.innerHTML, /2,46 CHF/);
  root.onchange({ target: { dataset: { field: 'budget' }, reportValidity: () => true, valueAsNumber: 2 } });
  assert.match(root.innerHTML, /Dépassement : 0,46 CHF/);
  click('remove:2026-12-21:0');
  assert.match(root.innerHTML, /100 g · 0,70 CHF/);
});

test('Open Food Facts preserves zeros, ignores unknowns and converts grams to mg', () => {
  const { api } = setup();
  const values = api.nutritionFromOFF({ salt_100g: 0, calcium_100g: 0.12, fiber_100g: null }, 1.5);
  assert.equal(values.salt, 0);
  assert.equal(values.calcium, 180);
  assert.equal(values.fiber, undefined);
});

test('Changing cooked weight recomputes raw weight with custom ratio', () => {
  const { root, click } = setup();
  click('tab:3');
  const raw = {};
  const ratio = { validity: { valid: true }, valueAsNumber: 2.5 };
  root.querySelector = selector => selector.includes('ratio') ? ratio : raw;
  root.oninput({ currentTarget: root, target: { dataset: { field: 'cooked' }, validity: { valid: true }, valueAsNumber: 200 } });
  assert.equal(raw.value, 80);
});
