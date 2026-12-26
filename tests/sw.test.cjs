const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const test = require('node:test');
const vm = require('node:vm');

test('activation conserve caches des autres applications', async () => {
  const handlers = {};
  const deleted = [];
  const context = {
    self: {
      addEventListener: (name, handler) => { handlers[name] = handler; },
      clients: { claim: async () => {} }
    },
    caches: {
      keys: async () => ['coach-killian-v19', context.currentCache, 'autre-app-v1'],
      delete: async key => { deleted.push(key); return true; }
    }
  };
  const source = fs.readFileSync(path.join(__dirname, '..', 'sw.js'), 'utf8');
  context.currentCache = vm.runInNewContext(source + '\nCACHE', context, { filename: 'sw.js' });
  let activation;
  handlers.activate({ waitUntil: promise => { activation = promise; } });
  await activation;
  assert.deepEqual(deleted, ['coach-killian-v19']);
});
