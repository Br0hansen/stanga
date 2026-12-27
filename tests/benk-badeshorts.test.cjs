const test = require('node:test');
const assert = require('node:assert/strict');
const {fixture} = require('./helpers/app-fixture.cjs');

// Tar én økt der hver øvelse får repsene reps(e), og gir øktene videre
const take = (f, reps = 'x.t') => f.run(`(()=>{const p=prog('benkbad'),a=S.active,s=buildSession(p,a);
  s.ex.forEach(e=>e.sets.forEach(x=>x.d=${reps}));progress(p,a,s);a.idx++;S.draft=buildSession(p,a);})()`);

test('three sessions with three exercises, and every exercise is in the library', () => {
  const f = fixture('benkbad');
  assert.equal(f.run("prog('benkbad').name"), 'Benk & Badeshorts');
  const days = f.state(`[0,1,2].map(i=>{S.active.idx=i;const s=buildSession(prog('benkbad'),S.active);return s.ex.map(e=>e.lift+' '+e.sets.length+'x'+e.sets[0].t+(e.grp?' s':''))})`);
  assert.deepEqual(days, [
    ['bench 5x5', 'l_pullups 4x6 s', 'row 4x8 s'],
    ['incline 4x6', 'l_seated_cable_rows 4x8 s', 'l_side_lateral_raise 4x12 s'],
    ['bench 3x8', 'l_hack_squat 5x6', 'rdl 4x6']]);
  assert.deepEqual(f.state("prog('benkbad').days.flatMap(d=>d.ex).filter(e=>!LIFTS[e.lift])"), []);
});

test('heavy and light bench keep their own weight, and three misses take 5 % off', () => {
  const f = fixture('benkbad');
  f.run("S.active.lifts={'bench.l5':{w:95,fails:0},'bench.d8-10':{w:85,fails:0}}");
  take(f);
  assert.equal(f.state("S.active.lifts['bench.l5'].w"), 97.5);
  assert.equal(f.state("S.active.lifts['bench.d8-10'].w"), 85);
  f.run("S.active.lifts['bench.l5'].w=100");
  for (let i = 0; i < 3; i++) { f.run('S.active.idx=0'); take(f, 'x.t-1'); }
  assert.equal(f.state("S.active.lifts['bench.l5'].w"), 95);
});

test('the next rep goal follows the reps you did, and the top of the range gives more weight', () => {
  const f = fixture('benkbad');
  f.run("S.active.idx=1;S.active.lifts={'incline.d6-10':{w:70,fails:0}}");
  take(f, 'x.t+2');
  assert.deepEqual(f.state("(({w,r})=>[w,r])(S.active.lifts['incline.d6-10'])"), [70, 9]);
  f.run('S.active.idx=1'); take(f, 'Math.max(x.t,10)');
  assert.deepEqual(f.state("(({w,r})=>[w,r])(S.active.lifts['incline.d6-10'])"), [72.5, 6]);
});

test('90 s between pull-ups and rows, 45 s between cable rows and lateral raises', () => {
  const f = fixture('benkbad');
  f.run('S.draft.ex[1].sets[0].d=6;restAfterSet(S.draft,1)');
  assert.equal(f.state('S.draft.ex[1].sw'), 90);
  assert.equal(f.state('Math.round((ui.rest.end-Date.now())/1000)'), 90);
  assert.equal(f.state("(S.active.idx=1,buildSession(prog('benkbad'),S.active).ex[1].sw)"), 45);
});

test('it can be copied, but not edited, shared or deleted like your own', () => {
  const f = fixture('benkbad'), html = f.run("vDetail(prog('benkbad'))");
  assert.match(html, /pe:copy:benkbad/);
  assert.doesNotMatch(html, /pe:edit:benkbad|ps:pick:benkbad|confirm:pdel:benkbad/);
  assert.deepEqual(f.state("copyOf(prog('benkbad')).days.flatMap(d=>d.ex).filter(e=>e.best||e.drop||e.sw||e.hint)"), []);
});

test('the start weights are heavier for 5x5 than for 3x8-10, from the last bench session', () => {
  const f = fixture();
  f.run("S.history=[{date:Date.now()-864e5,ex:[{lift:'bench',sets:[{t:8,w:90,d:8},{t:8,w:90,d:8}]}]}]");
  const val = k => f.run("vUserStart(prog('benkbad'))").match(new RegExp(`data-key="${k}"[^>]*value="([^"]*)"`))[1];
  assert.equal(val('bench.l5'), '95');
  assert.equal(val('bench.d8-10'), '85');
});

test('both bench weights can be corrected under Arbeidsvekter while the program is active', () => {
  const f = fixture('benkbad');
  f.run("S.active.lifts['bench.l5']={w:90,fails:0};S.active.lifts['bench.d8-10']={w:90,fails:0};");
  const html = f.run('vTraining()');
  assert.match(html, /Benkpress · Arbeidsvekt \(5 reps\)/);
  assert.match(html, /Benkpress · Arbeidsvekt \(8–10 reps\)/);
});
