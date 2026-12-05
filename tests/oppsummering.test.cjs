const test = require('node:test');
const assert = require('node:assert/strict');
const {fixture} = require('./helpers/app-fixture.cjs');

// Ta alle settene i dagens økt og fullfør
const finishAll = (f, tweak = '') => { f.run(`S.draft.go=Date.now()-42*6e4;S.draft.ex.forEach(e=>e.sets.forEach(x=>x.d=x.t));${tweak}finish();`); };

test('after Fullfør økt the summary is its own screen with time, sets, kilos and the next session', () => {
  const f = fixture();
  finishAll(f);
  const u = f.state('ui.summary');
  assert.equal(u.min, 42);
  assert.equal(u.sets, 15);   // StrongLifts økt A: 3 × 5 sett
  const h = f.run('vToday()');
  assert.match(h, /<h1[^>]*>Økt A fullført<\/h1>/);
  assert.match(h, /42<small>min<\/small><\/b><span>tid[\s\S]*15<\/b><span>sett[\s\S]*løftet/);
  assert.match(h, /Neste økt<\/span><b>Økt B<\/b>/);
  assert.match(h, /data-a="dismiss">Klar for neste økt/);
  // No sets can be ticked on the summary screen
  assert.doesNotMatch(h, /data-a="next:/);
  f.click('dismiss');
  assert.equal(f.state('ui.summary'), null);
});

test('Neste gang shows the planned weight and reps for every lift, and why', () => {
  const f = fixture();
  finishAll(f);
  const next = f.state('ui.summary.next');
  assert.deepEqual(next.map(n => n.lift), ['squat', 'bench', 'row']);
  // Squat is in the next session (B) with 2,5 kg more
  assert.equal(next[0].kind, 'up');
  assert.match(next[0].when, /^Økt B/);
  const h = f.run('vToday()');
  assert.match(h, /Neste gang[\s\S]*Knebøy[\s\S]*Økt B[\s\S]*Opp/);
  // Each lift is listed once: no separate list that repeats them
  assert.equal(h.split('<b>Knebøy</b>').length - 1, 1);
});

test('Hybrid Hypertrophy: beating the plan shows the next session is not lighter', () => {
  const f = fixture('hh12');
  f.run(`S.active.rm={inclinedb:26.5,pulldown:60,l_leg_extensions:40};S.active.idx=4;S.draft=buildSession(prog('hh12'),S.active);`);
  finishAll(f, 'S.draft.ex[0].sets.forEach(x=>x.w=25);');
  const n = f.state('ui.summary.next[0]');
  assert.equal(n.lift, 'inclinedb');
  assert.match(n.next, /25 kg/);
  assert.equal(n.kind, 'same');
  assert.match(f.run('vToday()'), /Neste gang[\s\S]*class="sum-why[^>]*>[^<]*25 kg × 12 er mer enn planen/);
});

test('records link to the lift page, and Tilbake returns to the summary', () => {
  const f = fixture();
  f.run(`S.history=[{date:Date.now()-3*864e5,programId:'sl5x5',day:'Økt A',ex:[{lift:'squat',sets:[{w:20,t:5,d:5}]}]}];`);
  finishAll(f);
  const h = f.run('vToday()');
  assert.match(h, /Rekord i knebøy[\s\S]*data-a="liftsee:squat">Se løftet/);
  f.click('liftsee:squat');
  assert.match(f.run('vLog()'), /‹ Tilbake til oppsummeringen/);
  f.click('liftx');
  assert.equal(f.state('ui.tab'), 'today');
  assert.ok(f.state('!!ui.summary'));
});

test('Uka så langt counts this week against the program', () => {
  const f = fixture();
  finishAll(f);
  const h = f.run('vToday()');
  assert.match(h, /Uka så langt[\s\S]*<b>1 av 3<\/b> økter/);
  assert.match(h, /aria-label="1 av 3 økter denne uka"/);
});
