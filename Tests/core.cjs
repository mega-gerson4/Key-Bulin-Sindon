const assert = require('node:assert/strict'),
  fs = require('node:fs');
const K = require('../Source/Shared/core.js');
assert.equal(new Set(K.samples).size, 4);
for (const [i, k] of K.samples.entries()) {
  assert.match(k, /^([A-Z0-9]{4}\/){4}[A-Z0-9]{4}$/);
  assert.equal(K.check(k), 'ok');
  assert.equal(K.format(K.raw(k)), k);
  const file = 'Demo-Keys/Demo0' + (i + 1) + '.key';
  assert.equal(K.decode(file, fs.readFileSync(file, 'utf8')).key, k);
  assert.deepEqual(K.decode(file, K.encode(k, 'A&B 🌊')), {
    type: 'KBS-DEMO',
    key: k,
    version: 1,
    user: 'A&B 🌊',
  });
  const a = K.analyze(k);
  assert.equal(a.numbers + a.letters, 20);
  assert.equal(a.groups.length, 5);
  assert.equal(a.total, 24);
  for (let n = 0; n < 20; n++) assert.equal(K.check(K.format(K.raw(k).slice(0, n))), 'short');
}
for (const [k, r] of [
  ['#', 'chars'],
  ['Á', 'chars'],
  ['1234/', 'bars'],
  ['12/34', 'bars'],
  ['A'.repeat(21), 'long'],
  [K.format('A'.repeat(20)), 'unknown'],
])
  assert.equal(K.check(k), r);
const good = K.encode(K.samples[0]);
for (const s of [
  '',
  '{}',
  'null',
  'X'.repeat(8300),
  good.replace('KBS-DEMO', 'DEMO'),
  good.replace('KBS1', 'ZZZZ'),
  good.replace(': 1,', ': 2,'),
])
  assert.throws(() => K.decode('Demo.key', s));
assert.throws(() => K.decode('demo.txt', good));
assert.throws(() => K.encode('1234'));
assert.equal(K.score(1, 4), 500);
assert.equal(K.score(12, 0), 20);
console.log('Core OK');
