const test = require('node:test');
const assert = require('node:assert/strict');
const {fixture} = require('./helpers/app-fixture.cjs');

// Dokken: hovedknappen (og pausen i en økt) står fast nederst, som siste element i visningen
const dock = h => { const i = h.lastIndexOf('<div class="dock" id="dock">'); return i < 0 ? '' : h.slice(i); };
const docks = h => h.split('class="dock"').length - 1;

test('before the session starts, Start økt is the only thing in the dock', () => {
  const f = fixture();
  f.run('delete S.draft.go;');
  const h = f.run('vToday()');
  assert.equal(docks(h), 1);
  assert.match(dock(h), /data-a="startday">Start økt<\/button><\/div><\/div>$/);
});

test('in a session the dock button says what is logged: reps, lift and weight', () => {
  const f = fixture();
  f.warm();
  const h = f.run('vToday()');
  assert.equal(docks(h), 1);
  assert.match(dock(h), /data-a="next:0"[^>]*><span>Registrer 5 reps<\/span><small>Knebøy · [\d,]+ kg<\/small>/);
  // One rep fewer and one more sit on each side of the button
  assert.match(dock(h), /data-a="rpp:0:-1"[\s\S]*data-a="next:0"[\s\S]*data-a="rpp:0:1"/);
});

test('warm-up sets are logged from the same button, with weight and reps', () => {
  const f = fixture();
  f.run('S.draft.ex[0].sets.forEach(x=>x.w=60);');
  assert.match(dock(f.run('vToday()')), /<span>Registrer oppvarming<\/span><small>Knebøy · [\d,]+ kg × \d+<\/small>/);
});

test('the rest timer and its three buttons live in the dock', () => {
  const f = fixture();
  f.warm();
  f.click('next:0');
  const d = dock(f.run('vToday()'));
  assert.match(d, /id="todayRestControls"[\s\S]*data-a="restadd:-30"[\s\S]*data-a="restadd:30"[\s\S]*data-a="skip"[\s\S]*data-a="next:0"/);
  assert.ok(f.state('ui.rest.end') > Date.now());
});

test('Fullfør økt moves into the dock when every set is logged', () => {
  const f = fixture();
  f.warm();
  // Nothing logged yet: no way to end the session by accident
  assert.doesNotMatch(f.run('vToday()'), /confirm:finish/);
  f.click('next:0');
  assert.match(f.run('vToday()'), /data-a="confirm:finish">Avslutt økta tidlig/);
  f.run('S.draft.ex.forEach(e=>e.sets.forEach(x=>x.d=x.t));');
  const h = f.run('vToday()');
  assert.match(dock(h), /data-a="finish" >Fullfør økt/);
  assert.doesNotMatch(h, /confirm:finish/);
});

test('the active card shows what you did last time', () => {
  const f = fixture();
  f.run(`S.history=[{date:Date.now()-3*864e5,programId:'sl5x5',day:'Økt A',ex:[{lift:'squat',sets:[{w:40,t:5,d:5},{w:40,t:5,d:4}]}]}];`);
  f.warm();
  assert.match(f.run('vToday()'), /class="today-last"><span>Sist<\/span>[^<]*40/);
});

test('Pete Plan is one row in a strength session until it is opened', () => {
  const f = fixture();
  f.run('S.settings.pete.on=true;S.draft=buildSession(prog(S.active.programId),S.active);S.draft.go=Date.now();');
  assert.match(f.run('vToday()'), /data-a="condopen" aria-expanded="false"/);
  f.click('condopen');
  assert.doesNotMatch(f.run('vToday()'), /data-a="condopen"/);
});

test('a card that asks for RPE keeps the screen until it is answered', () => {
  const f = fixture('sp12');
  f.warm();
  const ei = f.state('S.draft.ex.findIndex(e=>e.sp&&(e.part==="top"||e.ask))');
  assert.ok(ei > -1);
  f.run(`S.draft.ex.forEach((e,i)=>{if(i<${ei})e.sets.forEach(x=>x.d=x.t);});S.draft.ex[${ei}].sets.slice(0,-1).forEach(x=>x.d=x.t);`);
  f.nodes.set('#exercise-' + ei, f.nodes.get('#exercise-0'));
  f.followed.length = 0;
  f.click('next:' + ei);
  assert.equal(f.state(`exAsks(S.draft.ex[${ei}])`), true);
  // Stays at the asking card rather than following to the next exercise
  assert.deepEqual(f.followed, ['#exercise-0']);
});
