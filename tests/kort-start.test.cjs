const test = require('node:test');
const assert = require('node:assert/strict');
const {fixture} = require('./helpers/app-fixture.cjs');

const noProgram = () => { const f = fixture(); f.run('S.active=null;S.draft=null;ui.ks=null;ui.tab="today"'); return f; };

test('kort start suggests an existing program for every combination of answers', () => {
  const f = noProgram();
  for (const goal of ['strong','muscle','hybrid','athx']) for (const exp of ['new','lt1','gt1']) for (const days of [2,3,4,5]) {
    const o = f.state(`ksPick(${JSON.stringify(goal)},${JSON.stringify(exp)},${days})`);
    assert.ok(f.state(`!!prog(${JSON.stringify(o.id)})`), `${goal}/${exp}/${days}: ${o.id}`);
    assert.ok(o.why.length > 20, 'has a reason');
    assert.ok(o.alts.length >= 1 && o.alts.length <= 2);
    for (const a of o.alts) { assert.ok(f.state(`!!prog(${JSON.stringify(a)})`), a); assert.notEqual(a, o.id); }
    if (days === 2) assert.ok(o.note, 'two days gets a note');
  }
});

test('kort start matches goal and experience to sensible programs', () => {
  const f = noProgram(), pick = (g, e, d) => f.state(`ksPick("${g}","${e}",${d}).id`);
  assert.equal(pick('strong','new',3), 'sl5x5');
  assert.equal(pick('strong','lt1',3), 'gzclp');
  assert.equal(pick('strong','gt1',3), '531fsl');
  assert.equal(pick('strong','gt1',4), '531');
  assert.equal(pick('muscle','new',3), 'bro');
  assert.equal(pick('muscle','gt1',3), 'rp3');
  assert.equal(pick('muscle','gt1',5), 'nf5');
  assert.equal(pick('hybrid','gt1',3), 'hh12');
  assert.equal(pick('athx','new',4), 'athx27');
  // A three-day program for someone with five days says what to do with the rest
  assert.match(f.state('ksPick("strong","new",5).note'), /tre økter/);
});

test('kort start shows on today without a program and walks through four questions', () => {
  const f = noProgram();
  assert.match(f.run('vToday()'), /Kort start · 1 av 4[\s\S]*Hva vil du mest\?/);
  f.click('ks:goal:strong');
  assert.match(f.run('vToday()'), /2 av 4[\s\S]*Hvor lenge har du trent styrke\?/);
  f.click('ks:back');
  assert.equal(f.state('ui.ks.step'), 1);
  f.click('ks:goal:strong'); f.click('ks:exp:lt1'); f.click('ks:days:3');
  assert.match(f.run('vToday()'), /4 av 4[\s\S]*Hvilken stang/);
  f.click('ks:bar:15');
  assert.equal(f.state('S.settings.bar'), 15);
  assert.equal(f.state('BAR()'), 15);
  const h = f.run('vToday()');
  assert.match(h, /Kort start · forslag[\s\S]*GZCLP/);
  assert.match(h, /data-a="ksopen:gzclp"/);
  assert.match(h, /Andre som passer[\s\S]*StrongLifts 5×5[\s\S]*5\/3\/1 FSL/);
  assert.match(h, /data-a="ksopen:guide"/);
  // The stang is saved, so it survives a restart
  assert.equal(JSON.parse(f.storage.get('stanga.v1')).settings.bar, 15);
});

test('kort start: Tilbake from the suggested program returns to the suggestion on today', () => {
  const f = noProgram();
  f.click('ks:goal:muscle'); f.click('ks:exp:new'); f.click('ks:days:3'); f.click('ks:bar:20');
  f.click('ksopen:bro');
  assert.equal(f.state('ui.tab'), 'plan');
  assert.equal(f.state('ui.detail'), 'bro');
  f.click('back');
  assert.equal(f.state('ui.tab'), 'today');
  assert.equal(f.state('ui.detail'), null);
  assert.match(f.run('vToday()'), /Kort start · forslag[\s\S]*Brosesh/);
  f.click('ks:restart');
  assert.equal(f.state('ui.ks.step'), 1);
});

test('kort start: Bare logge opens a free session right away', () => {
  const f = noProgram();
  f.click('ks:goal:log');
  assert.equal(f.state('ui.free'), true);
  assert.equal(f.state('ui.ks.step'), 1);
});

test('kort start is not shown while a program is active', () => {
  const f = fixture();
  assert.doesNotMatch(f.run('vToday()'), /Kort start/);
});
