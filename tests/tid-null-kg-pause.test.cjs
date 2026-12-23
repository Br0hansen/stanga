const test = require('node:test');
const assert = require('node:assert/strict');
const {fixture} = require('./helpers/app-fixture.cjs');

function own(ex, lift = 'l_leg_press') {
  const f = fixture();
  f.run(`UP().u_t={id:'u_t',name:'Mitt',rev:1,sched:{mode:'rot',per:3,wd:[]},days:[{name:'Økt A',ex:[Object.assign({lift:'${lift}',sets:3,reps:8,hi:12,rule:'double',inc:2.5,rest:90},${JSON.stringify(ex)})]}]};
    S.draft=null;S.active=newInstance(prog('u_t'));S.active.lifts={};S.draft=buildSession(prog('u_t'),S.active);S.draft.go=Date.now();`);
  return f;
}
const next = f => { f.run("S.draft.ex[0].sets.forEach(x=>{if(x.d==null)x.d=x.t;});var N=progress(prog('u_t'),S.active,S.draft);S.active.idx++;S.draft=buildSession(prog('u_t'),S.active);S.draft.go=Date.now();"); return f.state('S.draft.ex[0].sets[0].t'); };

test('the builder switches between reps and time, and between weight and 0 kg', () => {
  const f = fixture();
  f.run("peAct(['new']);ui.pe.d.days[0].ex.push(peDefaults('squat'));ui.pe.add=null;");
  f.click('pe:exopen:0:0');
  assert.match(f.run('vProgEdit()'), /pe:unit:0:0:sec[\s\S]*pe:kg:0:0:0/);
  f.click('pe:rule:0:0:wave'); f.click('pe:unit:0:0:sec');
  assert.deepEqual(f.state('(e=>[e.sec,e.reps,e.hi,e.rule])(ui.pe.d.days[0].ex[0])'), [true, 30, 60, 'double']);
  f.click('pe:reps:0:0:1'); assert.equal(f.state('ui.pe.d.days[0].ex[0].reps'), 35);
  f.click('pe:kg:0:0:0');
  const h = f.run('vProgEdit()');
  assert.match(h, /35–60 sek uten vekt · Tida øker/);
  assert.doesNotMatch(h, /pe:inc:|\+2,5 kg/);
  f.click('pe:unit:0:0:reps'); f.click('pe:kg:0:0:1');
  assert.deepEqual(f.state('(e=>[e.sec||0,e.nw||0,e.reps,e.hi])(ui.pe.d.days[0].ex[0])'), [0, 0, 8, 12]);
});

test('time without weight: seconds go up five at a time and stop at the top, with no kilos on screen', () => {
  const f = own({sec: true, nw: true, reps: 30, hi: 40}, 'l_plank');
  const h = f.run('vToday()');
  assert.match(h, /Registrer 30 sek/); assert.doesNotMatch(h, /\bkg\b/);
  assert.equal(f.state("Object.keys(prog('u_t').inputs).length"), 0);
  assert.deepEqual([next(f), next(f), next(f)], [35, 40, 40]);
  assert.match(f.state('N[0].text'), /på toppen, 40 sek/);
});

test('time with weight: the weight goes up when the top is reached', () => {
  const f = own({sec: true, reps: 30, hi: 35}); f.run("S.active.lifts['l_leg_press.d30-35t'].w=40;S.draft=buildSession(prog('u_t'),S.active);");
  assert.equal(next(f), 35); assert.equal(next(f), 30);
  assert.equal(f.state('S.draft.ex[0].sets[0].w'), 42.5);
});

test('a barbell exercise at 0 kg has no plates, warm-up or weight buttons', () => {
  const f = own({nw: true}, 'squat'), h = f.run('vToday()');
  assert.equal(f.state('S.draft.ex[0].sets[0].w'), 0);
  assert.doesNotMatch(h, /Oppvarming|Bare stanga|data-a="w:0/);
  assert.equal(next(f), 9);
});

test('a start weight of 0 is accepted for exercises without a bar, and minus goes down to 0', () => {
  const f = own({});
  assert.match(f.run("vUserStart(prog('u_t'))"), /data-zero="1"/);
  f.run("S.active.lifts['l_leg_press.d8-12'].w=2.5;S.draft=buildSession(prog('u_t'),S.active);S.draft.go=Date.now();");
  f.click('w:0:-1'); assert.equal(f.state('S.draft.ex[0].sets[0].w'), 0);
  f.click('w:0:-1'); assert.equal(f.state('S.draft.ex[0].sets[0].w'), 0);
  f.click('w:0:1'); assert.equal(f.state('S.draft.ex[0].sets[0].w'), 2.5);
  assert.doesNotMatch(own({}, 'squat').run("vUserStart(prog('u_t'))"), /data-zero/);
});

test('add for today: time and 0 kg, and seconds do not count as reps in records or volume', () => {
  const f = fixture();
  f.run("exAdd('l_leg_press',2,45,0,-1,'normal',true);");
  assert.equal(f.run('setsLine(S.draft.ex[S.draft.ex.length-1])'), '2×45 sek');
  f.run(`S.history=[{date:Date.now()-864e5,programId:'sl5x5',day:'A',ex:[{lift:'l_leg_press',sec:1,sets:[{t:10,w:50,d:10}]}]}];`);
  assert.equal(f.state("liftStats('l_leg_press').kind"), 'top');
  assert.equal(f.state("liftStats('l_leg_press').rm.length"), 0);
  assert.deepEqual(f.state("findRecords({ex:[{lift:'l_leg_press',sec:1,sets:[{t:12,w:60,d:12}]}]})"), []);
});

test('a shared program keeps time and 0 kg, and odd values are cleaned', () => {
  const f = own({sec: true, nw: true, reps: 90, hi: 120}, 'l_plank');
  assert.deepEqual(f.state("(e=>[e.sec,e.nw,e.reps,e.hi,e.rule])(cleanProg(exportProg(UP().u_t)).days[0].ex[0])"), [true, true, 90, 120, 'double']);
  f.run("UP().u_t.days[0].ex[0].rule='wave';UP().u_t.days[0].ex[0].reps=99999;");
  assert.deepEqual(f.state("(e=>[e.reps,e.hi,e.rule])(cleanProg(exportProg(UP().u_t)).days[0].ex[0])"), [595, 600, 'fixed']);
});

test('pausing the session stops the time and the rest clock, and the summary leaves the pause out', () => {
  const f = fixture(); f.warm(); f.click('next:0');
  f.run('S.draft.go=Date.now()-20*6e4;'); f.click('sesspause:1');
  assert.equal(f.state('ui.rest'), null);
  f.run('S.draft.pauseAt-=0;S.draft.go-=60*6e4;S.draft.pauseAt-=60*6e4;');   // en time på pause
  assert.equal(f.state('Math.round(sessMs(S.draft)/6e4)'), 20);
  const h = f.run('vToday()');
  assert.match(h, /Økta er på pause/); assert.match(h, /data-a="sesspause:0"/); assert.doesNotMatch(h, /today-log" data-a="next/);
  f.click('sesspause:0');
  assert.equal(f.state('Math.round(sessMs(S.draft)/6e4)'), 20);
  assert.doesNotMatch(f.run('vToday()'), /Økta er på pause/);
  f.click('sesspause:1'); f.click('next:0');   // et sett starter økta igjen
  assert.equal(f.state('S.draft.pauseAt||0'), 0);
  f.click('finish'); assert.equal(f.state('ui.summary.min'), 20);
});
