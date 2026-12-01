const test = require('node:test');
const assert = require('node:assert/strict');
const {fixture} = require('./helpers/app-fixture.cjs');
const day = 864e5;

// Knebøy: tre uker med fremgang, en hoppet økt og en med bare oppvarming (ingen reps)
function withHistory(f, sessions) {
  f.run(`S.history=${JSON.stringify(sessions)}.map(h=>Object.assign({programId:'sl5x5'},h));`);
}
const sq = (daysAgo, w, reps, extra = {}) => ({date: Date.now() - daysAgo * day, day: 'Økt A', ex: [{lift: 'squat', sets: reps.map(d => ({w, t: 5, d}))}], ...extra});

test('liftStats: estimated 1RM per session, records and heaviest weight per rep count', () => {
  const f = fixture();
  withHistory(f, [sq(1, 110, [5, 5, 4]), sq(5, 105, [5, 5, 5]), sq(9, 100, [5, 5, 5]), sq(12, 0, [], {skipped: true}), sq(14, 120, [1])]);
  const st = f.state('liftStats("squat")');
  assert.equal(st.kind, 'e1');
  assert.deepEqual(st.list.map(x => x.top), [120, 100, 105, 110]);   // oldest first
  assert.equal(Math.round(st.list[3].e * 10) / 10, Math.round(110 * (1 + 5 / 30) * 10) / 10);
  // Same Epley as the records in the workout: 120 × 1 = 124, 100 × 5 = 116,7 and 105 × 5 = 122,5 are lower, 110 × 5 = 128,3 is a record
  assert.deepEqual(st.list.map(x => x.pr), [false, false, false, true]);
  // 110 × 5 is also the best for 3 reps, so 3 reps is not listed on its own
  assert.deepEqual(st.rm.map(b => [b.r, b.w]), [[1, 120], [5, 110]]);
  assert.equal(st.best.top, 110);
});

test('liftSay explains the trend in one sentence', () => {
  const f = fixture();
  withHistory(f, [sq(1, 110, [5]), sq(29, 100, [5])]);
  assert.match(f.state('liftStats("squat").say'), /^Anslått 1RM har gått opp 11,5 kg på 4 uker\.$/);
  withHistory(f, [sq(1, 100, [5])]);
  assert.equal(f.state('liftStats("squat").say'), 'Logg løftet én gang til, så kommer kurven.');
  // Five sessions where the last four do not beat the first
  withHistory(f, [sq(1, 100, [5]), sq(3, 100, [5]), sq(5, 100, [4]), sq(7, 95, [5]), sq(9, 102.5, [5])]);
  assert.match(f.state('liftStats("squat").say'), /ikke slått 119,5 kg de siste fire øktene/);
});

test('bodyweight lifts use most reps instead of 1RM', () => {
  const f = fixture();
  f.run(`S.history=[{date:Date.now()-day0(0),programId:'x',day:'A',ex:[{lift:'pullup',sets:[{w:0,d:8},{w:0,d:6}]}]},
    {date:Date.now()-3*864e5,programId:'x',day:'A',ex:[{lift:'pullup',sets:[{w:0,d:6}]}]}]`);
  const st = f.state('liftStats("pullup")');
  assert.equal(st.kind, 'reps');
  assert.deepEqual(st.rm, []);
  assert.match(st.say, /Flest reps har gått opp 2 reps/);
});

test('Fremgang rows open the lift page, and back returns to Fremgang', () => {
  const f = fixture();
  withHistory(f, [sq(1, 110, [5, 5, 5]), sq(5, 105, [5, 5, 5]), sq(9, 100, [5, 5, 5])]);
  f.run('ui.tab="log"');
  assert.match(f.run('vLog()'), /data-a="lift:squat"/);
  f.click('lift:squat');
  const h = f.run('vLog()');
  assert.match(h, /‹ Fremgang[\s\S]*<h1[^>]*>Knebøy<\/h1>/);
  assert.match(h, /<svg class="lchart"[^>]*role="img" aria-label="Anslått 1RM fra/);
  assert.match(h, /Tyngste vekt per antall reps[\s\S]*5 reps/);
  assert.match(h, /Øktene[\s\S]*3 × 5 · 110 kg[\s\S]*Økt A · StrongLifts 5×5/);
  assert.match(h, /Rekord · /);
  f.click('liftper:3m');
  assert.equal(f.state('ui.liftPer'), '3m');
  f.click('liftx');
  assert.equal(f.state('ui.lift'), null);
  assert.match(f.run('vLog()'), /Toppvekt per økt/);
  // Changing tab forgets the open lift
  f.click('lift:squat'); f.click('tab:today');
  assert.equal(f.state('ui.lift'), null);
});

test('lifts logged once are reachable under Alle løft', () => {
  const f = fixture();
  withHistory(f, [sq(1, 110, [5]), sq(3, 100, [5]), {date: Date.now() - 2 * day, day: 'B', ex: [{lift: 'bench', sets: [{w: 80, t: 5, d: 5}]}]}]);
  const h = f.run('vLog()');
  assert.match(h, /Alle løft \(2\)[\s\S]*data-a="lift:bench"/);
  f.click('lift:bench');
  assert.match(f.run('vLog()'), /Kurven kommer når du har logget løftet to ganger/);
});

test('the session list shows twenty sessions and more on request', () => {
  const f = fixture();
  withHistory(f, Array.from({length: 25}, (_, i) => sq(i + 1, 100 + i, [5])));
  f.click('lift:squat');
  let h = f.run('vLog()');
  assert.equal((h.match(/class="tr lift-row"/g) || []).length, 20);
  assert.match(h, /Vis flere \(5\)/);
  f.click('liftmore');
  h = f.run('vLog()');
  assert.equal((h.match(/class="tr lift-row"/g) || []).length, 25);
});

test('in the workout the lift name opens the lift page, and Tilbake returns to the workout', () => {
  const f = fixture();
  withHistory(f, [sq(2, 100, [5, 5, 5]), sq(4, 97.5, [5, 5, 5])]);
  f.run('ui.tab="today";S.draft=buildSession(prog("sl5x5"),S.active);S.draft.go=Date.now()');
  const h = f.run('vToday()');
  assert.match(h, /<h2><button class="ex-name" data-a="liftsee:squat" aria-label="Knebøy: se tidligere økter">Knebøy/);
  // A lift never logged before is plain text
  assert.doesNotMatch(h, /data-a="liftsee:bench"/);
  f.click('liftsee:squat');
  assert.equal(f.state('ui.tab'), 'log');
  assert.match(f.run('vLog()'), /‹ Tilbake til økta[\s\S]*Tidligere økter[\s\S]*Knebøy/);
  f.click('liftx');
  assert.equal(f.state('ui.tab'), 'today');
  assert.equal(f.state('ui.lift'), null);
  // The workout is untouched
  assert.equal(f.state('!!S.draft.go'), true);
});
