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
    ['bench 3x8', 'l_hack_squat 5x6', 'l_stanga_booty_builder 4x6']]);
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

test('the start weights can be left empty, and empty fields start at the bar or 0 kg', () => {
  const f = fixture(), html = f.run("vDetail(prog('benkbad'))");
  assert.match(html, /Slik finner du startvekta/);
  assert.match(html, /data-key="incline.d6-10"[^>]*value=""/);
  f.run(`document.querySelectorAll=s=>s==='input[data-key]'?[{value:'',dataset:{key:'incline.d6-10'}}]:[];activate('benkbad')`);
  assert.equal(f.state('S.active.programId'), 'benkbad');
  assert.deepEqual(f.state("['incline.d6-10','l_hack_squat.d6-10','l_pullups.d6-10'].map(k=>S.active.lifts[k].w)"), [20, 0, 0]);
});

test('other programs of your own still need a start weight', () => {
  const f = fixture();
  f.run(`fieldErr=()=>{};document.querySelectorAll=s=>s==='input[data-key]'?[{value:'',dataset:{key:'squat'}}]:[];S.active=null;activate('sl5x5')`);
  assert.equal(f.state('S.active'), null);
  assert.doesNotMatch(f.run("vDetail(prog('sl5x5'))"), /2–3:<.b> dette er startvekta/);
});

test('the help is shown the first time only, separately for heavy and light bench', () => {
  const f = fixture('benkbad'), first = (i, ei) => f.run(`S.active.idx=${i};firstTry(prog('benkbad'),S.active,buildSession(prog('benkbad'),S.active).ex[${ei}])`);
  const hist = (idx, lift, w) => f.run(`S.history.unshift({date:Date.now(),programId:'benkbad',idx:${idx},ex:[{lift:'${lift}',sets:[{t:5,w:${w},d:5}]}]})`);
  assert.equal(first(0, 0), true);
  hist(0, 'bench', 95);
  assert.equal(first(0, 0), false);
  assert.equal(first(3, 0), false);
  assert.equal(first(2, 0), true);
  hist(2, 'l_hack_squat', 0);
  assert.equal(first(2, 1), true, '0 kg is not a weight you have found');
  hist(0, 'l_pullups', 0);
  assert.equal(first(0, 1), false, 'body weight counts');
});

test('the session shows the help on the current exercise, with a faster step up', () => {
  const f = fixture('benkbad');
  f.run("S.draft.ex.forEach(e=>e.sets.forEach(x=>x.w=95))"); f.warm();
  let html = f.run('vToday()');
  assert.match(html, /Første gang: sjekk vekta/);
  assert.match(html, /data-a="w:0:4"/);
  f.run("S.draft.ex[0].sets.forEach(x=>x.w=20)");
  assert.match(f.run('vToday()'), /Finn vekta/);
  f.click('w:0:4');
  assert.equal(f.state('S.draft.ex[0].sets[0].w'), 30);
});

test('start weights you typed survive leaving the program page, until you start the program', () => {
  const f = fixture();
  f.run(`var mk=()=>[['in-0','bench.l5','95'],['in-1','incline.d6-10','']].map(([id,key,v])=>({id,value:v,defaultValue:v,dataset:{key}}));var dom=mk();
    document.querySelectorAll=()=>dom;document.getElementById=id=>dom.find(i=>i.id===id)||null;
    ui.tab='plan';ui.detail='benkbad';startFill();dom[1].value='60';dom[1].dataset.edited='1';
    startKeep();dom=[];ui.plan={id:'benkbad'};startFill();`);
  f.run("startKeep();ui.plan=null;dom=mk();startFill()");
  assert.deepEqual(f.state('dom.map(i=>i.value)'), ['95', '60']);
  f.run("startKeep();ui.detail='sl5x5';dom=mk();startFill()");
  assert.deepEqual(f.state('dom.map(i=>i.value)'), ['95', ''], 'another program is not touched');
  f.run("startForget('benkbad');ui.detail='benkbad';dom=mk();startFill()");
  assert.deepEqual(f.state('dom.map(i=>i.value)'), ['95', '']);
});

test('a session you have not started gets Booty Builder instead of the Romanian deadlift, a started one is kept', () => {
  const f = fixture('benkbad');
  const old = go => f.run(`S.active.idx=2;S.active.lifts={'rdl.d6-10':{w:100,fails:0}};S.draft=buildSession(prog('benkbad'),S.active);S.draft.go=${go};
    Object.assign(S.draft.ex[2],{key:'rdl.d6-10',lift:'rdl',slot:'rdl'});vToday()`);
  old('undefined');
  assert.equal(f.state('S.draft.ex[2].lift'), 'l_stanga_booty_builder');
  assert.equal(f.state('S.draft.ex[2].sets[0].w'), 0, 'the deadlift weight is not reused');
  assert.equal(f.state("S.active.lifts['rdl.d6-10'].w"), 100);
  old('Date.now()');
  assert.equal(f.state('S.draft.ex[2].lift'), 'rdl');
  f.run("S.draft.ex[2].sets[0].d=6;progress(prog('benkbad'),S.active,S.draft)");
});

test('Booty Builder is in the library and moves from 10 reps to more weight', () => {
  const f = fixture('benkbad');
  assert.equal(f.state("EXLIB[exSearch('bootybuilder',5)[0]][0]"), 'Booty Builder');
  f.run("S.active.idx=2;S.active.lifts={'l_stanga_booty_builder.d6-10':{w:100,fails:0}}");
  take(f, 'Math.max(x.t,10)');
  assert.deepEqual(f.state("(({w,r})=>[w,r])(S.active.lifts['l_stanga_booty_builder.d6-10'])"), [102.5, 6]);
});

test('the progression shown in the session is what the app does next time', () => {
  const cases = [
    [0, 'bench.l5', {w:95,fails:0}, [5,5,5,5,5], '97,5 kg × 5'],
    [0, 'bench.l5', {w:95,fails:0}, [5,5,5,5,4], 'samme vekt og mål'],
    [0, 'bench.l5', {w:100,fails:2}, [5,5,5,4,4], 'ned til 95 kg'],
    [1, 'incline.d6-10', {w:70,r:8,fails:0}, [9,9,8,8], '9 reps på 70 kg'],
    [1, 'incline.d6-10', {w:70,r:6,fails:0}, [8,8,8,8], '9 reps på 70 kg'],
    [1, 'incline.d6-10', {w:70,r:10,fails:0}, [10,10,10,10], '72,5 kg × 6'],
    [1, 'incline.d6-10', {w:70,r:8,fails:0}, [8,8,8,7], 'samme vekt og mål']];
  for (const [idx, key, st, reps, txt] of cases) {
    const f = fixture('benkbad');
    f.run(`S.active.idx=${idx};S.active.lifts={'${key}':${JSON.stringify(st)}};S.draft=buildSession(prog('benkbad'),S.active);S.draft.ex[0].sets.forEach((x,i)=>x.d=${JSON.stringify(reps)}[i])`);
    const before = f.run('JSON.stringify(S.active.lifts)');
    assert.equal(f.run("prgDone(prog('benkbad'),S.active,S.draft,S.draft.ex[0])"), txt);
    assert.equal(f.run('JSON.stringify(S.active.lifts)'), before, 'showing it changes nothing');
    f.run("progress(prog('benkbad'),S.active,S.draft);S.draft=buildSession(prog('benkbad'),S.active)");
    const e = f.state('S.draft.ex[0].sets[0]'), kg = String(e.w).replace('.', ',') + ' kg';
    if (/×/.test(txt)) assert.equal(kg + ' × ' + e.t, txt);
    else if (/reps/.test(txt)) assert.equal(e.t + ' reps på ' + kg, txt);
    else if (/^ned/.test(txt)) assert.equal('ned til ' + kg, txt);
    else assert.deepEqual([e.w, e.t], [st.w, st.r || 5]);
  }
});

test('the stairs are in the session and on the program page, and only in this program', () => {
  const f = fixture('benkbad');
  f.run("S.active.idx=1;S.active.lifts={'incline.d6-10':{w:70,r:8,fails:0}};S.draft=buildSession(prog('benkbad'),S.active);S.draft.go=Date.now()"); f.warm();
  const html = f.run('vToday()');
  assert.match(html, /aria-current="step">8</);
  assert.match(html, /Alle sett på 8: neste gang<.span><b>9 reps på 70 kg/);
  assert.match(html, /Det svakeste settet teller/);
  assert.match(f.run("vDetail(prog('benkbad'))"), /Booty Builder<small>4 × 6–10/);
  const o = fixture(); o.warm();
  assert.doesNotMatch(o.run('vToday()'), /class="prg"/);
});
