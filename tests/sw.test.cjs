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

test('actualisation depuis une ancienne version, sans effacement ni redirection avant activation', async () => {
  const page = fs.readFileSync(path.join(__dirname, '..', 'actualiser.html'), 'utf8');
  const script = page.split('<script>')[1].split('</script>')[0];
  const sent = [], redirects = [];
  let onChange;
  const worker = {
    state: 'installing', postMessage: message => sent.push(message),
    addEventListener: (_, fn) => { onChange = fn; }, removeEventListener() {}
  };
  const elements = {};
  const context = {
    navigator: { serviceWorker: { register: async () => ({ installing: worker }) } },
    location: { replace: value => redirects.push(value) },
    document: { querySelector: id => elements[id] ||= {} },
    setTimeout: () => 1, clearTimeout() {}
  };
  const finish = vm.runInNewContext(script, context);
  await new Promise(resolve => setImmediate(resolve));
  assert.deepEqual(redirects, []);
  worker.state = 'installed';
  onChange();
  assert.deepEqual(sent, ['install-release']);
  assert.deepEqual(redirects, []);
  worker.state = 'activated';
  onChange();
  await finish;
  assert.deepEqual(redirects, ['./#coach']);
});
