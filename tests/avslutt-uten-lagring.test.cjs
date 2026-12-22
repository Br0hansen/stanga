const test = require('node:test');
const assert = require('node:assert/strict');
const {fixture} = require('./helpers/app-fixture.cjs');

// Avslutt uten å lagre: økta forsvinner, og loggen og programmet er som før den ble startet.
test('the button is there once the session is started, and asks first', () => {
  const f = fixture();
  assert.match(f.run('vToday()'), /data-a="confirm:discard">Avslutt uten å lagre/);
  f.click('confirm:discard');
  assert.match(f.run('vToday()'), /Avslutte uten å lagre\?[\s\S]*data-a="discard"/);
  f.click('cancel');
  assert.ok(f.state('!!S.draft.go'));
  f.run('delete S.draft.go;');
  assert.doesNotMatch(f.run('vToday()'), /confirm:discard/);
});

test('logged sets, rest and note are gone, and the same session is ready to start', () => {
  const f = fixture();
  f.warm();
  const day = f.state('S.draft.day'), w = f.state('S.draft.ex.map(e => e.sets[0].w)');
  f.click('next:0'); f.click('w:0:1'); f.run(`S.draft.note='trøtt';`);
  assert.ok(f.state('!!ui.rest'));
  f.click('confirm:discard');
  assert.match(f.run('vToday()'), /Settene og notatet fra i dag slettes\./);
  f.click('discard');
  assert.equal(f.state('S.history.length'), 0);
  assert.equal(f.state('ui.rest'), null);
  const h = f.run('vToday()');   // bygger økta på nytt
  assert.match(h, /data-a="startday"/);
  assert.equal(f.state('S.draft.day'), day);
  assert.deepEqual(f.state('S.draft.ex.map(e => e.sets[0].w)'), w);
  assert.ok(f.state('S.draft.ex.every(e => e.sets.every(x => x.d == null))'));
  assert.equal(f.state(`S.draft.note || ''`), '');
});

test('the place and the weights in the program are untouched in every program', () => {
  const ids = fixture().state('PROGRAMS.map(p => p.id)');
  for (const id of ids) {
    const f = fixture(id);
    f.run('S.draft=null; vToday(); S.draft.go=Date.now();');
    const before = f.state('S.active'), ex = f.state('S.draft.ex');
    f.run('S.draft.ex.forEach(e => e.sets.forEach(x => { x.d = x.t; })); vToday();');
    f.click('discard'); f.run('vToday()');
    assert.deepEqual(f.state('S.active'), before, id);
    assert.deepEqual(f.state('S.draft.ex'), ex, id);
    assert.equal(f.state('S.history.length'), 0, id);
  }
});

test('a one-off session keeps its own Avbryt', () => {
  const f = fixture();
  f.click('freelift');
  const h = f.run('vToday()');
  assert.match(h, /confirm:guestquit/); assert.doesNotMatch(h, /confirm:discard/);
});
