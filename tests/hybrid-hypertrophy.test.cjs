const test = require('node:test');
const assert = require('node:assert/strict');
const {fixture} = require('./helpers/app-fixture.cjs');

// Uke 2, dag 2 (skrå DB-benk først): 10RM 26,5 kg gir 22,5 kg × 12 på 82,5 %
function week2(f) {
  f.run(`S.active=newInstance(prog('hh12'));S.active.rm={inclinedb:26.5,pulldown:60,l_leg_extensions:40};S.active.idx=4;
    S.draft=buildSession(prog('hh12'),S.active);S.draft.ex.forEach(e=>e.sets.forEach(x=>x.d=x.t));`);
  assert.equal(f.state('S.draft.ex[0].lift'), 'inclinedb');
  assert.equal(f.state('S.draft.ex[0].sets[0].w'), 22.5);
}
const logFirst = (f, sets) => f.run(`S.draft.ex[0].sets=${JSON.stringify(sets)};globalThis.hhN=progress(prog('hh12'),S.active,S.draft);`);
const nextWeek = f => { f.run(`S.active.idx=7;S.draft=buildSession(prog('hh12'),S.active);`); return f.state('[S.draft.ex[0].sets[0].w,S.draft.ex[0].sets[0].t]'); };
const four = (w, d, t = 12) => Array.from({length: 4}, () => ({t, w, d}));

test('more weight than planned with all reps: next week is not lighter (25 kg × 12 → 25 kg × 10)', () => {
  const f = fixture('hh12'); week2(f);
  logFirst(f, four(25, 12));
  assert.equal(f.state('S.active.rm.inclinedb'), 30.5);
  assert.match(f.state('hhN').map(n => n.text).join(' '), /25 kg × 12 er mer enn planen \(22,5 kg × 12\), så 10RM går opp fra 26,5 til 30,5 kg/);
  assert.deepEqual(nextWeek(f), [25, 10]);
});

test('following the plan exactly leaves 10RM alone, so rounding does not make it creep', () => {
  const f = fixture('hh12'); week2(f);
  logFirst(f, four(22.5, 12));
  assert.equal(f.state('S.active.rm.inclinedb'), 26.5);
  assert.deepEqual(nextWeek(f), [22.5, 10]);
});

test('more weight but missing reps does not raise 10RM', () => {
  const f = fixture('hh12'); week2(f);
  logFirst(f, [{t:12, w:25, d:12}, {t:12, w:25, d:11}, {t:12, w:25, d:10}, {t:12, w:25, d:9}]);
  assert.equal(f.state('S.active.rm.inclinedb'), 26.5);
});

test('more reps at the planned weight raises 10RM', () => {
  const f = fixture('hh12'); week2(f);
  logFirst(f, [...four(22.5, 12).slice(0, 3), {t:12, w:22.5, d:15}]);
  assert.ok(f.state('S.active.rm.inclinedb') > 26.5);
});

test('taking weight off still lowers 10RM right away', () => {
  const f = fixture('hh12'); week2(f);
  logFirst(f, four(20, 12));
  assert.ok(f.state('S.active.rm.inclinedb') < 26.5);
  assert.match(f.state('hhN').map(n => n.text).join(' '), /Du tok av vekt/);
});

// Slik så det ut før versjon 132: 25 kg × 12 i uke 2 ga ingen økning, og neste økt står klar med 22,5 kg
function oldState(f, draftTouched = false) {
  f.run(`S.active=newInstance(prog('hh12'));S.active.startedAt=Date.now()-30*864e5;S.active.rm={inclinedb:26.5,pulldown:60,l_leg_extensions:40};
    S.history=[{date:Date.now()-6*864e5,programId:'hh12',idx:4,day:'Dag 2',ex:[{lift:'inclinedb',sets:${JSON.stringify(four(25, 12))}},
      {lift:'pulldown',sets:${JSON.stringify(four(50, 12))}}]}];
    S.active.idx=7;S.draft=buildSession(prog('hh12'),S.active);${draftTouched ? 'S.draft.ex[0].sets[0].d=10;' : ''}`);
  assert.equal(f.state('S.draft.ex[0].sets[0].w'), 22.5);
}

test('one-time repair: weights computed before the fix are corrected and the untouched session is rebuilt', () => {
  const f = fixture('hh12'); oldState(f);
  f.run('vToday()');
  assert.equal(f.state('S.active.rm.inclinedb'), 30.5);
  assert.equal(f.state('S.active.rm.pulldown'), 60);   // planned 50 kg was followed: unchanged
  assert.deepEqual(f.state('[S.draft.ex[0].sets[0].w,S.draft.ex[0].sets[0].t]'), [25, 10]);
  assert.equal(f.state('S.active.hhFix'), 132);
  // Runs only once
  f.run('S.active.rm.inclinedb=26.5;vToday()');
  assert.equal(f.state('S.active.rm.inclinedb'), 26.5);
});

test('one-time repair does not rebuild a session you have started', () => {
  const f = fixture('hh12'); oldState(f, true);
  f.run('vToday()');
  assert.equal(f.state('S.active.rm.inclinedb'), 30.5);
  assert.equal(f.state('S.draft.ex[0].sets[0].w'), 22.5);
  assert.equal(f.state('S.draft.ex[0].sets[0].d'), 10);
});
