const test = require('node:test');
const assert = require('node:assert/strict');
const {fixture} = require('./helpers/app-fixture.cjs');

// Kjører hele programmet og gir vekta per uke for én plass. miss = uker der alle settene mangler én rep.
function weeks(f, slot, start, miss = []) {
  return f.state(`(()=>{const p=prog('ungdom16'),a=newInstance(p),out=[];S.active=a;a.hb0=${JSON.stringify(start)};
    while(a.idx<p.total){const s=buildSession(p,a),w=Math.floor(a.idx/3)+1;
      s.ex.forEach(e=>{if(e.hbSlot==='${slot}')out.push(e.sets[0].w);e.sets.forEach(x=>x.d=x.t-(${JSON.stringify(miss)}.includes(w)?1:0));});
      progress(p,a,s);a.idx++;}
    return out;})()`);
}

test('16 weeks, three sessions, and every exercise and swap exists in the library', () => {
  const f = fixture('ungdom16');
  assert.equal(f.state("prog('ungdom16').total"), 48);
  assert.ok(f.state('Object.values(HB_SCH).every(x=>x.length===16&&x.every(y=>y.length===2&&y.every(z=>z>0)))'));
  assert.deepEqual(f.state('Object.values(HB_CAT).flatMap(c=>c.ex).filter(l=>!LIFTS[l])'), []);
  assert.deepEqual(f.state('HB_DAYS.flat().filter(r=>!HB_CAT[r[0]].ex.includes(r[3])||!HB_SCH[r[1]]||!HB_INC[r[6]])'), []);
  assert.deepEqual(f.state('S.draft.ex.map(e=>e.sets.length+"x"+e.sets[0].t)'), ['3x3', '2x10', '2x10', '2x8', '2x4', '2x25', '2x12']);
});

test('bench goes up about every other week, squat every ordinary week, and light weeks do not move the weight', () => {
  const f = fixture('ungdom16');
  assert.deepEqual(weeks(f, '0.2', {bench: 40}), [40, 40, 40, 32.5, 42.5, 42.5, 45, 35, 47.5, 47.5, 50, 40, 52.5, 52.5, 55, 45]);
  assert.deepEqual(weeks(f, '0.1', {squat: 30}), [30, 32.5, 35, 27.5, 37.5, 40, 42.5, 35, 45, 47.5, 50, 40, 52.5, 55, 57.5, 45]);
  assert.deepEqual(weeks(f, '1.3', {l_dumbbell_lunges: 10}), [10, 10, 10, 8, 12, 12, 12, 10, 15, 15, 15, 12, 17.5, 17.5, 17.5, 15]);
});

test('one miss holds the weight, two in a row take about 10 % off', () => {
  const f = fixture('ungdom16');
  assert.deepEqual(weeks(f, '0.1', {squat: 30}, [2]).slice(0, 5), [30, 32.5, 32.5, 25, 35]);
  assert.deepEqual(weeks(f, '0.1', {squat: 50}, [2, 3]).slice(0, 6), [50, 52.5, 52.5, 42.5, 45, 47.5]);
});

test('the program does not suggest what somebody else lifted on the same phone', () => {
  const f = fixture('ungdom16');
  f.run(`S.history=[{date:Date.now()-864e5,programId:'sl5x5',day:'A',ex:[{lift:'squat',sets:[{t:5,w:120,d:5}]}]}];S.draft=buildSession(prog('ungdom16'),S.active);`);
  assert.equal(f.state('S.draft.ex[1].sets[0].w'), 20);
});

test('exercises without weight show reps or seconds, not 0 kg', () => {
  const f = fixture('ungdom16');
  assert.equal(f.run('setsLine(S.draft.ex[0])'), '3×3');
  assert.equal(f.run('setsLine(S.draft.ex[5])'), '2×25 sek');
  assert.equal(f.run('setsLine(S.draft.ex[1])'), '2×10 · 20 kg');
  f.run('S.draft.ex.slice(0,5).forEach(e=>e.sets.forEach(x=>x.d=x.t));');
  const html = f.run('vToday()');
  assert.match(html, /Registrer 25 sek/);
  assert.doesNotMatch(html, />0<small>kg|>0 kg|· 0 kg/);
  // − og + går i steg på 5 sekunder
  f.click('rpp:5:1'); f.click('next:5');
  assert.equal(f.state('S.draft.ex[5].sets[0].d'), 30);
});

test('swap under Oppsett: pull-ups to pulldown gets a weight, and it is remembered', () => {
  const f = fixture('ungdom16');
  assert.match(f.run("swapRows(prog('ungdom16'),S.active)"), /data-rpswap="1\.2"/);
  f.run(`rpSwap('1.2','pulldown','l_pullups');S.active.idx=1;S.draft=buildSession(prog('ungdom16'),S.active);`);
  assert.equal(f.state('S.draft.ex[2].lift'), 'pulldown');
  assert.equal(f.state('S.draft.ex[2].adj'), true);
  f.run(`S.draft.ex[2].sets.forEach(x=>{x.w=35;x.d=x.t;});progress(prog('ungdom16'),S.active,S.draft);S.active.idx=4;S.draft=buildSession(prog('ungdom16'),S.active);`);
  assert.equal(f.state('S.draft.ex[2].sets[0].w'), 35);
});

test('the program page explains how to find the start weight, and shows the default in each empty field', () => {
  const f = fixture('ungdom16');
  const html = f.run("S.active=null;vHbStart(prog('ungdom16'))");
  assert.match(html, /Slik finner du startvekta/);
  assert.match(html, /data-key="bench"[^>]*placeholder="20" value=""/);
  assert.match(html, /data-key="l_dumbbell_lunges"[^>]*placeholder="4" value=""/);
  assert.match(fixture('ungdom16').state('S.draft.ex[1].hint'), /Omtrent 4: riktig/);
});
