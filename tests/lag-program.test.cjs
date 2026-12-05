const test = require('node:test');
const assert = require('node:assert/strict');
const {fixture} = require('./helpers/app-fixture.cjs');

// Lag eget program: den åpne øvelsen viser sett, reps og pause. Resten kommer når du ber om det.
const open = () => { const f = fixture(); f.run(`peAct(['new']);ui.pe.d.days[0].ex.push(peDefaults('squat'),peDefaults('bench'));ui.pe.add=null;`); return f; };

test('a new program starts with one session', () => {
  const f = open();
  assert.equal(f.state('ui.pe.d.days.length'), 1);
});

test('an open exercise shows sets, reps, pause and the progression as one line', () => {
  const f = open();
  f.click('pe:exopen:0:1');
  const h = f.run('vProgEdit()');
  assert.match(h, /data-a="pe:sets:0:1:1"[\s\S]*data-a="pe:reps:0:1:1"[\s\S]*data-a="pe:reststep:0:1:1"/);
  assert.match(h, /class="pe-prog" data-a="pe:ruleopen:0:1"[^>]*><span><b>Vekta øker hver gang du klarer alle settene<\/b><small>Lineær · \+2,5 kg/);
  // The five rules, set types and tempo are not shown until asked for
  assert.doesNotMatch(h, /pe:rule:0:1:/);
  assert.doesNotMatch(h, /pe:st:0:1:/);
  assert.doesNotMatch(h, /peTempo-0-1/);
  // Moving is on the title row
  assert.match(h, /class="pe-top"[\s\S]*data-a="pe:exup:0:1"[\s\S]*data-a="pe:exdown:0:1" disabled/);
});

test('Endre opens the five rules, each with a sentence, and the increment', () => {
  const f = open();
  f.click('pe:exopen:0:0'); f.click('pe:ruleopen:0:0');
  const h = f.run('vProgEdit()');
  for (const r of ['linear', 'stage', 'wave', 'double', 'fixed']) assert.match(h, new RegExp('data-a="pe:rule:0:0:' + r + '"'));
  assert.match(h, /Flere reps først, så mer vekt<\/b><small>Dobbel progresjon/);
  f.click('pe:rule:0:0:double'); f.click('pe:inc:0:0:5');
  assert.equal(f.state('ui.pe.d.days[0].ex[0].rule'), 'double');
  assert.equal(f.state('ui.pe.d.days[0].ex[0].inc'), 5);
});

test('Flere valg opens set type and tempo, and stays open when the exercise uses one', () => {
  const f = open();
  f.click('pe:exopen:0:0'); f.click('pe:more:0:0');
  assert.match(f.run('vProgEdit()'), /pe:st:0:0:amrap[\s\S]*peTempo-0-0/);
  f.click('pe:st:0:0:amrap'); f.click('pe:exopen:0:0'); f.click('pe:exopen:0:0');
  assert.match(f.run('vProgEdit()'), /data-a="pe:st:0:0:amrap" aria-pressed="true"/);
});

test('the pause steps through the fixed lengths and stops at the ends', () => {
  const f = open();
  f.click('pe:reststep:0:0:1');
  assert.equal(f.state('ui.pe.d.days[0].ex[0].rest'), 240);
  f.click('pe:reststep:0:0:1'); f.click('pe:reststep:0:0:1');
  assert.equal(f.state('ui.pe.d.days[0].ex[0].rest'), 300);
  f.run('ui.pe.d.days[0].ex[0].rest=150;');   // a copied program can have a length between the steps
  f.click('pe:reststep:0:0:-1');
  assert.equal(f.state('ui.pe.d.days[0].ex[0].rest'), 120);
});
