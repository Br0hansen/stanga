const test = require('node:test');
const assert = require('node:assert/strict');
const {fixture} = require('./helpers/app-fixture.cjs');

// Et aktivt eget program med én øvelse, 40 kg i startvekt
function own(rule, extra = {}, up = {}, lift = 'bench') {
  const f = fixture();
  f.run(`UP().u_t=Object.assign({id:'u_t',name:'Mitt',rev:1,sched:{mode:'rot',per:3,wd:[]},days:[{name:'Økt A',ex:[Object.assign(peDefaults('${lift}'),{sets:3,reps:8,hi:10,inc:2.5,rule:'${rule}'},${JSON.stringify(extra)})]}]},${JSON.stringify(up)});
    S.draft=null;S.active=newInstance(prog('u_t'));S.active.lifts={};S.active.lifts[ukey(UP().u_t.days[0].ex[0])]={w:40,fails:0};
    S.draft=buildSession(prog('u_t'),S.active);S.draft.go=Date.now();`);
  return f;
}
const done = f => f.run('S.draft.ex[0].sets.forEach(x=>{if(x.d==null)x.d=x.t;});');
const next = f => { f.run("progress(prog('u_t'),S.active,S.draft);S.active.idx++;S.draft=buildSession(prog('u_t'),S.active);"); return f.state('S.draft.ex[0].sets[0].w'); };

test('every rule in your own program lets you change the weight in the session', () => {
  for (const r of ['linear', 'stage', 'wave', 'double', 'fixed']) {
    const f = own(r), before = f.state('S.draft.ex[0].sets.map(x=>x.w)');
    assert.match(f.run('vToday()'), /data-a="w:0:1"/, r);
    f.click('w:0:1');
    assert.deepEqual(f.state('S.draft.ex[0].sets.map(x=>x.w)'), before.map(w => w + 2.5), r);
  }
});

test('the next session starts from the weight you used', () => {
  let f = own('linear'); f.click('w:0:1'); f.click('w:0:1'); done(f); assert.equal(next(f), 47.5);
  f = own('linear'); f.click('w:0:-1'); done(f); assert.equal(next(f), 40);
  f = own('double'); f.click('w:0:1'); done(f); assert.equal(next(f), 42.5); assert.equal(f.state('S.draft.ex[0].sets[0].t'), 9);
  f = own('fixed'); f.click('w:0:1'); done(f); assert.equal(next(f), 42.5);
  // En bom med ny vekt: samme vekt som du brukte
  f = own('linear'); f.click('w:0:1'); f.run('S.draft.ex[0].sets.forEach(x=>x.d=x.t-1);'); assert.equal(next(f), 42.5);
});

test('without a change the progression is as before', () => {
  const f = own('linear'); done(f); assert.equal(next(f), 42.5);
});

test('sets already done keep their weight, and backoff sets do not move the top set', () => {
  let f = own('linear'); f.run('S.draft.ex[0].sets[0].d=8;'); f.click('w:0:1');
  assert.deepEqual(f.state('S.draft.ex[0].sets.map(x=>x.w)'), [40, 42.5, 42.5]);
  f = own('linear', {st: 'top'}); f.run('S.draft.ex[0].sets[0].d=8;'); f.click('w:0:-1'); done(f);
  assert.equal(next(f), 42.5);
});

test('wave and light weeks: the change is for today only, and the screen says so', () => {
  let f = own('wave'); f.click('w:0:1');
  assert.match(f.run('vToday()'), /Bare denne økta/); done(f); next(f);
  assert.equal(f.state("S.active.lifts['bench.w'].w"), 40);
  f = own('linear', {}, {deload: 1}); f.run("S.active.idx=9;S.draft=buildSession(prog('u_t'),S.active);S.draft.go=Date.now();"); f.click('w:0:1');
  assert.match(f.run('vToday()'), /Bare denne økta/); done(f);
  f.run("progress(prog('u_t'),S.active,S.draft);"); assert.equal(f.state("S.active.lifts['bench.l8'].w"), 40);
});
