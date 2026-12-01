const test = require('node:test');
const assert = require('node:assert/strict');
const {fixture} = require('./helpers/app-fixture.cjs');

// Ta alle settene i dagens økt og fullfør. Datoen går ett minutt fram, så hver økt har sin egen dato.
const doDay = f => { f.run('S.draft.go=Date.now();S.draft.ex.forEach(e=>e.sets.forEach(x=>x.d=x.t));finish();'); f.advance(60000); f.run('ui.summary=null;vToday()'); };
const today = f => f.run('vToday()');
// render er tom i testene, så I dag tegnes (og økta bygges) etter trykket
const tap = (f, a) => { f.click(a); f.run('vToday()'); };
const fresh = (f, program) => f.run(`S.active=newInstance(prog(${JSON.stringify(program)}));S.history=[];S.draft=null;vToday();`);

test('swap: take the next session today, and today\'s session comes right after', () => {
  const f = fixture(); fresh(f, 'sl5x5');
  assert.equal(f.state('S.draft.day'), 'Økt A');
  assert.match(today(f), /data-a="confirm:swapday">Ta en annen økt i dag/);
  f.click('confirm:swapday');
  const h = today(f);
  assert.match(h, /Hvilken økt vil du ta i dag\?[\s\S]*data-a="swapday:1"[\s\S]*Økt B[\s\S]*Økt A blir neste økt/);
  // Two ahead is Økt A again, the same as today, so it is not offered
  assert.doesNotMatch(h, /data-a="swapday:2"/);
  tap(f, 'swapday:1');
  assert.equal(f.state('S.draft.day'), 'Økt B');
  assert.deepEqual(f.state('S.active.post'), {i: 0, j: 1});
  assert.match(today(f), /Du tar Økt B i stedet for Økt A, som blir neste økt[\s\S]*data-a="swapback">Ta Økt A i dag likevel/);
  doDay(f);
  assert.equal(f.state('S.draft.day'), 'Økt A');
  assert.equal(f.state('S.active.idx'), 0);
  assert.match(today(f), /Økt A ble utsatt sist/);
  doDay(f);
  // Back on track: the third session in the plan (A again), and the swap is forgotten
  assert.equal(f.state('S.active.idx'), 2);
  assert.equal(f.state('S.active.post || null'), null);
  assert.deepEqual(f.state('S.history.map(h=>h.idx)'), [0, 1]);
  assert.deepEqual(f.state('S.history.map(h=>h.day)'), ['Økt A', 'Økt B']);
});

test('swap: no weight is lost, every lift progresses once per session', () => {
  const f = fixture(); fresh(f, 'sl5x5');
  const sq0 = f.state('S.draft.ex[0].sets[0].w');
  tap(f, 'swapday:1'); doDay(f); doDay(f);
  // Squat is in both A and B, so two good sessions give two increases
  assert.equal(f.state('S.draft.ex[0].lift'), 'squat');
  assert.equal(f.state('S.draft.ex[0].sets[0].w'), sq0 + 5);
});

test('swap two ahead: the order becomes j, i, i+1, then j+1', () => {
  const f = fixture(); fresh(f, 'gzclp');
  const plan = f.state('simulate(prog("gzclp"),S.active,5).map(x=>x.s.day)');
  tap(f, 'swapday:2');
  const seen = [f.state('S.draft.day')];
  for (let k = 0; k < 4; k++) { doDay(f); seen.push(f.state('S.draft.day')); }
  assert.deepEqual(seen, [plan[2], plan[0], plan[1], plan[3], plan[4]]);
  assert.deepEqual(f.state('S.history.map(h=>h.idx).reverse()'), [2, 0, 1, 3]);
});

test('swap can be undone before you start, and is not offered once the session has started', () => {
  const f = fixture(); fresh(f, 'sl5x5');
  tap(f, 'swapday:1'); tap(f, 'swapback');
  assert.equal(f.state('S.draft.day'), 'Økt A');
  assert.equal(f.state('S.active.post || null'), null);
  f.run('S.draft.go=Date.now()');
  assert.doesNotMatch(today(f), /Ta en annen økt i dag/);
  tap(f, 'swapday:1');
  assert.equal(f.state('S.draft.day'), 'Økt A');
});

test('skipping the moved session also brings the postponed one back', () => {
  const f = fixture(); fresh(f, 'sl5x5');
  tap(f, 'swapday:1'); f.run('skipSession();vToday()');
  assert.equal(f.state('S.draft.day'), 'Økt A');
  assert.equal(f.state('S.active.idx'), 0);
});

test('deleting the moved session restores the swap exactly', () => {
  const f = fixture(); fresh(f, 'sl5x5');
  tap(f, 'swapday:1'); doDay(f);
  f.run('logDelete(S.history[0].date)'); f.run('vToday()');
  assert.equal(f.state('S.draft.day'), 'Økt B');
  assert.deepEqual(f.state('S.active.post'), {i: 0, j: 1});
});

test('the plan shows the postponed session as Utsatt and the moved one as done', () => {
  const f = fixture(); fresh(f, 'sl5x5');
  tap(f, 'swapday:1');
  let h = f.run('planWeeks({active:true,id:"sl5x5"},prog("sl5x5"),S.active)');
  assert.match(h, /Økt A<\/b><\/span><span class="pill">Utsatt/);
  assert.match(h, /Økt B<\/b><\/span><span class="pill on">Neste/);
  doDay(f);
  h = f.run('planWeeks({active:true,id:"sl5x5"},prog("sl5x5"),S.active)');
  assert.match(h, /Økt A<\/b><\/span><span class="pill on">Neste[\s\S]*Økt B<\/b><\/span><span class="pill">Gjort/);
  assert.equal((h.match(/Gjort/g) || []).length, 1);
});

test('the swapped session keeps its own week in programs with weeks (Hybrid Hypertrophy)', () => {
  const f = fixture('hh12');
  f.run(`S.active=newInstance(prog('hh12'));S.active.rm={bench:80,l_seated_cable_rows:60,inclinedb:30,pulldown:60,l_leg_extensions:40,l_arnold_dumbbell_press:20,l_decline_dumbbell_bench_press:30,l_leg_press:150};S.active.hpc=60;S.active.idx=2;S.draft=null;S.history=[];vToday();`);
  assert.match(f.state('S.draft.sub'), /^Uke 1 /);
  tap(f, 'swapday:3');
  assert.match(f.state('S.draft.sub'), /^Uke 2 /);
  assert.equal(f.state('S.draft.ex[0].sets[0].t'), 12);
  doDay(f);
  assert.match(f.state('S.draft.sub'), /^Uke 1 /);
  assert.equal(f.state('S.active.idx'), 2);
  doDay(f);
  assert.equal(f.state('S.active.idx'), 4);
});

test('not offered where the calendar decides, or for the last session', () => {
  const f = fixture(); fresh(f, 'sl5x5');
  f.run('S.draft.guest={sid:"x",who:"@a"}');
  assert.equal(f.state('canSwapDay(prog("sl5x5"),S.active,S.draft)'), false);
  fresh(f, 'hh12');
  f.run('S.active.idx=35;S.draft=null;vToday()');
  assert.equal(f.state('canSwapDay(prog("hh12"),S.active,S.draft)'), false);
  // Only one swap at a time
  fresh(f, 'sl5x5'); tap(f, 'swapday:1');
  assert.equal(f.state('canSwapDay(prog("sl5x5"),S.active,S.draft)'), false);
});
