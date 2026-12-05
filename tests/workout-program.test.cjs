const test = require('node:test');
const assert = require('node:assert/strict');
const {fixture} = require('./helpers/app-fixture.cjs');

test('one tap logs a set, starts the real program pause and persists it',()=>{
  const f=fixture();f.warm();f.click('next:0');
  assert.equal(f.state('S.draft.ex[0].sets[0].d'),5);
  assert.equal(f.state('ui.rest.total'),180);
  assert.equal(JSON.parse(f.storage.get('stanga.v1')).draft.ex[0].sets[0].d,5);
  assert.deepEqual(f.followed,[]);
});
test('the same large action logs directly during an active pause',()=>{
  const f=fixture();f.warm();f.click('next:0');f.click('next:0');
  assert.deepEqual(f.state('S.draft.ex[0].sets.slice(0,2).map(x=>x.d)'),[5,5]);
  assert.deepEqual(f.followed,[]);
});
test('Strength & Power restarts the full backoff pause through both logging actions',()=>{
  for(const action of ['next:1','set:1:1']){
    const f=fixture('sp12');f.warm();
    f.run('S.draft.ex[0].sets.forEach(x=>x.d=x.t)');
    f.click('next:1');
    const duration=f.state('S.draft.ex[1].rest'), end=f.state('ui.rest.end');
    f.advance(45000);
    assert.equal(f.state('(ui.rest.end-Date.now())/1000'),duration-45);
    f.click(action);
    assert.equal(f.state('(ui.rest.end-Date.now())/1000'),duration);
    assert.equal(f.state('ui.rest.end'),end+45000);
    assert.equal(f.state('S.draft.ex[1].sets[1].d'),5);
  }
});
test('Strength & Power starts a fresh backoff pause after the previous pause expired',()=>{
  const f=fixture('sp12');f.warm();f.run('S.draft.ex[0].sets.forEach(x=>x.d=x.t)');
  f.click('next:1');f.advance(600000);f.click('next:1');
  assert.equal(f.state('(ui.rest.end-Date.now())/1000'),f.state('S.draft.ex[1].rest'));
});
test('rest duration rounds to the nearest ten seconds after applying the selected scale',()=>{
  const f=fixture();
  for(const [seconds,scale,expected] of [[150,.75,110],[210,.75,160],[90,1.25,110],[60,.75,50],[150,1,150],[210,1.25,260]]){
    f.run(`S.settings.restScale=${scale};startRest(${seconds})`);
    assert.equal(f.state('ui.rest.total'),expected,`${seconds} × ${scale}`);
    assert.equal(f.state('(ui.rest.end-Date.now())/1000'),expected);
  }
});
test('the inline pause updates independently of the displayed weight and reps',()=>{
  const f=fixture();
  for(const id of ['#todayRestControls','#todayRestAdd','#todayRestSkip','#todayRestLabel','#todayRestTime','#kgN','.current-reps'])f.nodes.set(id,{textContent:'',disabled:false,classList:{toggle(){}},dataset:{}});
  f.nodes.get('#kgN').textContent='100';f.nodes.get('.current-reps').textContent='5 reps';
  f.run('updateRest()');
  assert.equal(f.nodes.get('#todayRestTime').textContent,'—');
  assert.equal(f.nodes.get('#todayRestSkip').disabled,true);
  f.warm();f.click('next:0');assert.equal(f.nodes.get('#todayRestTime').textContent,'3:00');
  f.advance(45000);f.run('updateRest()');assert.equal(f.nodes.get('#todayRestTime').textContent,'2:15');
  f.click('next:0');assert.equal(f.nodes.get('#todayRestTime').textContent,'3:00');
  f.click('restadd:30');assert.equal(f.nodes.get('#todayRestTime').textContent,'3:30');
  f.click('skip');assert.equal(f.nodes.get('#todayRestTime').textContent,'—');
  assert.equal(f.nodes.get('#todayRestAdd').disabled,true);
  assert.equal(f.nodes.get('#kgN').textContent,'100');
  assert.equal(f.nodes.get('.current-reps').textContent,'5 reps');
});
test('the inline pause shows overtime after expiry and restarts on the next set',()=>{
  const f=fixture();
  for(const id of ['#todayRestControls','#todayRestAdd','#todayRestSkip','#todayRestLabel','#todayRestTime'])f.nodes.set(id,{textContent:'',disabled:false,classList:{toggle(){}},dataset:{}});
  f.warm();f.click('next:0');f.advance(185000);f.run('updateRest()');
  assert.equal(f.nodes.get('#todayRestLabel').textContent,'Klar');
  assert.equal(f.nodes.get('#todayRestTime').textContent,'+0:05');
  f.click('next:0');assert.equal(f.nodes.get('#todayRestLabel').textContent,'Pause');
  assert.equal(f.nodes.get('#todayRestTime').textContent,'3:00');
});
test('Strength & Power clean sets restart with a rounded shorter pause',()=>{
  const f=fixture('sp12');
  f.run("S.active.idx=2;S.draft=buildSession(prog('sp12'),S.active);S.settings.restScale=.75");f.warm();
  const current=f.state('todayCurrent(S.draft)');f.click('next:'+current);
  assert.equal(f.state('ui.rest.total'),110);f.advance(23000);
  f.click('next:'+f.state('todayCurrent(S.draft)'));
  assert.equal(f.state('(ui.rest.end-Date.now())/1000'),110);
});
test('last set follows the next exercise, preserving the pause from the finished lift',()=>{
  const f=fixture();f.warm();f.run('S.draft.ex[0].sets.slice(0,-1).forEach(x=>x.d=x.t)');
  f.click('next:0');
  assert.equal(f.state('todayCurrent(S.draft)'),1);
  assert.deepEqual(f.followed,['#exercise-1']);
  assert.equal(f.state('ui.rest.total'),180);
  const end=f.state('ui.rest.end');f.run('vToday()');assert.equal(f.state('ui.rest.end'),end);
});
test('one undo returns to the prior exercise and restores the exact prior pause',()=>{
  const f=fixture();f.warm();f.run('S.draft.ex[0].sets.slice(0,-1).forEach(x=>x.d=x.t);ui.rest={end:Date.now()+90000,total:90,done:false}');
  const before=f.state('ui.rest');f.click('next:0');f.click('undoset');
  assert.equal(f.state('S.draft.ex[0].sets.at(-1).d'),null);
  assert.equal(f.state('todayCurrent(S.draft)'),0);
  assert.deepEqual(f.state('ui.rest'),before);
  assert.deepEqual(f.followed,['#exercise-1','#exercise-0']);
  assert.equal(f.state('canUndoSet()'),false);
});
test('last set in the session follows the remaining content and does not start a pause',()=>{
  const f=fixture();f.warm();f.run('S.draft.ex.forEach(e=>e.sets.forEach(x=>x.d=x.t));S.draft.ex[2].sets.at(-1).d=null');
  f.click('next:2');
  assert.equal(f.state('ui.rest'),null);assert.deepEqual(f.followed,['#today-after']);
  assert.match(f.run('vToday()'),/Angre siste registrering/);
});
test('warmup logs separately, starts its own pause and can be undone',()=>{
  const f=fixture();f.run('S.draft.ex[0].sets.forEach(x=>x.w=100)');f.click('next:0');
  assert.equal(f.state('S.draft.ex[0].wuDone.length'),1);
  assert.equal(f.state('S.draft.ex[0].sets[0].d'),null);
  assert.equal(f.state('ui.rest.total'),60);
  f.click('undoset');assert.equal(f.state('(S.draft.ex[0].wuDone||[]).length'),0);
  assert.equal(f.state('ui.rest'),null);
});
test('correcting reps does not restart the timer, and correction can be undone',()=>{
  const f=fixture();f.warm();f.click('next:0');const rest=f.state('ui.rest');
  f.click('set:0:0');assert.equal(f.state('S.draft.ex[0].sets[0].d'),5);assert.match(f.run('vToday()'),/Rett sett 1/);
  f.click('fixrep:0:0:-1');assert.equal(f.state('S.draft.ex[0].sets[0].d'),4);
  assert.deepEqual(f.state('ui.rest'),rest);
  f.click('undoset');assert.equal(f.state('S.draft.ex[0].sets[0].d'),5);
});
test('undo cannot overwrite later exercise edits or a different session',()=>{
  const f=fixture();f.warm();f.click('next:0');f.run('S.draft.ex[0].sets[0].w+=2.5');
  assert.equal(f.state('canUndoSet()'),false);f.click('undoset');
  assert.equal(f.state('S.draft.ex[0].sets[0].d'),5);
  f.click('next:0');f.run('S.draft.started+=1');assert.equal(f.state('canUndoSet()'),false);
});
test('undo cannot apply to a replacement draft with identical values',()=>{
  const f=fixture();f.warm();f.click('next:0');f.run('S.draft=clone(S.draft)');
  assert.equal(f.state('canUndoSet()'),false);
});
test('round-based programs follow the next lift each round rather than finishing one lift first',()=>{
  const f=fixture('cbe12');f.warm();f.click('next:0');
  assert.equal(f.state('todayCurrent(S.draft)'),1);assert.deepEqual(f.followed,['#exercise-1']);
  assert.equal(f.state('S.draft.ex[0].sets[1].d'),null);
});
test('AMRAP controls and RPE remain available after automatic advance',()=>{
  const f=fixture('gzclp');f.warm();f.run('S.draft.ex[0].sets.forEach(x=>x.d=x.t)');
  assert.match(f.run('vToday()'),/Én rep mer/);
  const g=fixture('sp12');g.warm();g.run('S.draft.ex[0].sets.forEach(x=>x.d=x.t)');
  assert.match(g.run('vToday()'),/data-a="rpe:0:/);
});
test('Plan, Oppsett and Bibliotek expose the existing full program flows',()=>{
  const f=fixture();let view=f.run('vPlanTab()');
  assert.match(view,/programsection:setup/);assert.match(view,/Gå til dagens økt/);
  f.click('programsection:setup');view=f.run('vPlanTab()');
  for(const action of ['trainingpart:weights','trainingpart:swaps','go:pete','trainingpart:maxes','open:sl5x5','confirm:quit']) assert.ok(view.includes(action),action);
  f.click('programsection:library');view=f.run('vPlanTab()');
  assert.match(view,/pe:new/);assert.match(view,/Programguide/);assert.match(view,/open:gzclp/);
  f.click('programsection:plan');f.warm();f.click('next:0');
  assert.match(f.run('vPlanTab()'),/Fortsett dagens økt/);
});
test('without an active program the library remains available',()=>{
  const f=fixture();f.run('S.active=null;S.draft=null');assert.match(f.run('vPlanTab()'),/pe:new/);
  f.click('programsection:setup');assert.match(f.run('vPlanTab()'),/Ingen aktivt program/);
});
test('plan navigation does not mutate the active program or its paused workout',()=>{
  const f=fixture();f.warm();f.click('next:0');const before=f.state('[S.active,S.draft,S.history]');const rest=f.state('ui.rest');
  for(const section of ['plan','setup','library','plan']){f.click('programsection:'+section);f.run('vPlanTab()');}
  assert.deepEqual(f.state('[S.active,S.draft,S.history]'),before);assert.deepEqual(f.state('ui.rest'),rest);
});
test('full completion still saves the workout and applies the original progression',()=>{
  const f=fixture();f.warm();f.run('S.draft.ex.forEach(e=>e.sets.forEach(x=>x.d=x.t))');
  const squat=f.state('S.active.lifts.squat.w');f.click('finish');
  assert.equal(f.state('S.history.length'),1);assert.equal(f.state('S.active.idx'),1);
  assert.equal(f.state('S.active.lifts.squat.w'),squat+2.5);
  assert.equal(f.state('ui.summary.day'),'Økt A');
});
test('all standard strength programs render working sets and the new sections',()=>{
  const f=fixture();const programs=f.state("PROGRAMS.filter(p=>p.prog!=='athx').map(p=>p.id)");
  for(const id of programs){
    f.run(`S=fresh();S.settings.pete.on=false;S.active=newInstance(prog(${JSON.stringify(id)}));S.draft=buildSession(prog(S.active.programId),S.active);S.draft.go=Date.now();ui.summary=null;ui.detail=null;ui.setUndo=null;`);
    assert.match(f.run('vToday()'),/id="exercise-0"/,id);
    assert.match(f.run('vPlanTab()'),/programsection:setup/,id);
  }
});
test('ATHX keeps its conditioning content and calendar plan',()=>{
  const f=fixture();
  f.run(`S=fresh();ui.ax=axFormInit();ui.ax.date=new Date(Date.now()+84*86400000).toISOString().slice(0,10);S.active=newInstance(prog('athx27'));S.draft=buildSession(prog('athx27'),S.active);S.draft.go=Date.now();`);
  assert.match(f.run('vToday()'),/id="today-after"/);
  assert.match(f.run('vPlanTab()'),/programsection:setup/);
});
test('custom programs retain the editor, sharing actions and their generated sessions',()=>{
  const f=fixture();
  f.run(`const own=copyOf(prog('sl5x5'));S.userProgs={[own.id]:own};S.active=newInstance(userDef(own));S.draft=buildSession(userDef(own),S.active);S.draft.go=Date.now();`);
  assert.match(f.run('vToday()'),/id="exercise-0"/);
  assert.match(f.run('vDetail(prog(S.active.programId))'),/pe:edit:/);
  assert.match(f.run('vDetail(prog(S.active.programId))'),/ps:pick:/);
});
test('workout removes the visual registration and automatic-pause hints but keeps accessible logging',()=>{
  const f=fixture();f.warm();const view=f.run('vToday()');
  assert.doesNotMatch(view,/today-log-label|Pausen starter automatisk|todayRestHint/);
  assert.match(view,/aria-label="Registrer 5 reps/);
  assert.match(view,/aria-haspopup="dialog" aria-controls="exerciseSheet"/);
});
test('exercise actions live in the dialog rather than below the workout card',()=>{
  const f=fixture();f.click(f.run("'exmenu:'+S.draft.started+'-0'"));
  assert.equal(f.state('exerciseMenuIndex()'),0);
  assert.doesNotMatch(f.run('vToday()'),/data-a="exsw:|Fjern fra dagens økt/);
  const menu=f.run('vExerciseOptions(S.draft,S.draft.ex[0],0)');
  assert.match(menu,/Bytt i resten av planen/);assert.match(menu,/Bytt bare i dag/);assert.match(menu,/Fjern fra dagens økt/);
});
test('swapping for the rest of the plan sets the program swap and swaps today without moving the original',()=>{
  const f=fixture();const old=f.state('S.active.lifts.squat.w');
  f.click(f.run("'exmenu:'+S.draft.started+'-0'"));f.click('exsw:0:plan');
  const box=f.run('vExerciseOptions(S.draft,S.draft.ex[0],0)');
  assert.match(box,/i resten av planen/);assert.match(box,/exswpick:0:frontsquat/);assert.doesNotMatch(box,/Søk i øvelsesbiblioteket/);
  f.run("exPlanSwap(0,'frontsquat',80)");
  assert.equal(f.state('S.active.swaps.squat'),'frontsquat');
  assert.equal(f.state('S.draft.ex[0].lift'),'frontsquat');assert.equal(f.state('S.draft.ex[0].subName'),'squat');
  assert.equal(f.state('S.active.lifts.squat.w'),old);
  assert.equal(f.state('buildSession(prog(S.active.programId),S.active).ex[0].lift'),'frontsquat');
  // Tilbake til knebøy i planen fjerner byttet, også fra innbytteren i dag
  f.click('exsw:0:plan');assert.match(f.run('vExerciseOptions(S.draft,S.draft.ex[0],0)'),/exswpick:0:squat"/);
  f.run(`exPlanSwap(0,'squat',${old})`);
  assert.equal(f.state('S.active.swaps.squat||null'),null);
  assert.equal(f.state('S.draft.ex[0].lift'),'squat');assert.equal(f.state('S.draft.ex[0].subOf||null'),null);
});
test('every built-in strength program offers a change for today or the rest of the plan',()=>{
  const f=fixture();const programs=f.state("PROGRAMS.filter(p=>p.prog!=='athx').map(p=>p.id)");
  for(const id of programs){
    f.run(`S=fresh();S.settings.pete.on=false;S.active=newInstance(prog(${JSON.stringify(id)}));S.draft=buildSession(prog(S.active.programId),S.active);delete S.draft.go;`);
    for(let i=0;i<f.state('S.draft.ex.length');i++){
      const menu=f.run(`vExerciseOptions(S.draft,S.draft.ex[${i}],${i})`);
      assert.match(menu,/Bytt i resten av planen/,id+' øvelse '+i);
      assert.match(menu,/Bytt bare i dag/,id+' øvelse '+i);
    }
  }
});
test('generic plan changes persist, preserve the original progression and can be reversed',()=>{
  const f=fixture('burg12');const old=f.state('S.active.e1rm.squat');
  f.run('delete S.draft.go');
  assert.equal(f.state('exPlanSlot(S.draft,S.draft.ex[2]).fallback'),true);
  f.run("exPlanSwap(2,'frontsquat',80)");
  assert.equal(f.state('S.draft.ex[2].lift'),'frontsquat');
  assert.equal(f.state('S.active.planSwaps.squat.lift'),'frontsquat');
  assert.equal(f.state('S.draft.go||null'),null);
  f.run("S.draft=buildSession(prog('burg12'),S.active)");
  assert.equal(f.state('S.draft.ex[2].lift'),'frontsquat');
  assert.equal(f.state('S.draft.ex[2].sets.length'),5);
  assert.equal(f.state('S.draft.rmEx.find(e=>e.planSwapKey===\'squat\').lift'),'squat');
  assert.equal(f.state('S.active.e1rm.squat'),old);
  f.run("exPlanSwap(2,'squat',80)");
  assert.equal(f.state('S.active.planSwaps.squat||null'),null);
  assert.equal(f.state('S.draft.ex[2].lift'),'squat');
});
test('exercises added today and guest sessions only offer today swaps',()=>{
  const f=fixture();f.run(`exAdd('dbbench',3,10,20);`);const i=f.state('S.draft.ex.length-1');
  assert.doesNotMatch(f.run(`vExerciseOptions(S.draft,S.draft.ex[${i}],${i})`),/resten av planen/);
  f.run(`S.draft.guest={sid:'x',who:'y'};`);
  assert.doesNotMatch(f.run('vExerciseOptions(S.draft,S.draft.ex[0],0)'),/resten av planen/);
});
test('photo ids follow the note into the log, and the images stay out of the saved data',()=>{
  const f=fixture();f.run(`S.draft.photos=['ph1'];`);
  assert.equal(f.state('afterHas(S.draft).note'),true);
  assert.match(f.run('vToday()'),/data-phadd="d"/);
  f.run(`S.draft.ex.forEach(e=>e.sets.forEach(x=>x.d=x.t));`);f.click('finish');
  assert.deepEqual(f.state('S.history[0].photos'),['ph1']);
  assert.match(f.run(`ui.logOpen={[S.history[0].date]:true};vLog()`),/data-ph="ph1"/);
});
test('removal confirmation stays in the exercise menu and cancel preserves all sets',()=>{
  const f=fixture();f.warm();f.click('next:0');const before=f.state('S.draft');
  f.click(f.run("'exmenu:'+S.draft.started+'-0'"));f.click('confirm:exrm:0');
  assert.match(f.run('vExerciseOptions(S.draft,S.draft.ex[0],0)'),/Ja, fjern/);
  f.click('cancel');assert.match(f.run('vExerciseOptions(S.draft,S.draft.ex[0],0)'),/Bytt bare i dag/);
  f.click('exmenuclose');assert.equal(f.state('exerciseMenuIndex()'),-1);
  assert.deepEqual(f.state('S.draft'),before);
});
test('closing the popup abandons an unconfirmed swap without changing the exercise',()=>{
  const f=fixture();const before=f.state('S.draft');
  f.click(f.run("'exmenu:'+S.draft.started+'-0'"));f.click('exsw:0');
  assert.match(f.run('vExerciseOptions(S.draft,S.draft.ex[0],0)'),/Søk i øvelsesbiblioteket/);
  f.click('exmenuclose');assert.equal(f.state('ui.exSw'),null);
  assert.deepEqual(f.state('S.draft'),before);
});
test('confirmed removal closes the menu and keeps the removed lift recoverable',()=>{
  const f=fixture();f.warm();f.click('next:0');
  f.click(f.run("'exmenu:'+S.draft.started+'-0'"));f.click('confirm:exrm:0');f.click('exrm:0');
  assert.equal(f.state('exerciseMenuIndex()'),-1);
  assert.equal(f.state('S.draft.rmEx[0].sets[0].d'),5);
  assert.equal(f.state('S.draft.ex.length'),2);
});
test('RP programs follow the sheet: 10RM percentages, reps in reserve, ratings and deload',()=>{
  const f=fixture('rp3');
  f.run(`S.active.rm={bench:80};S.draft=buildSession(prog('rp3'),S.active);`);
  // Uke 1 i Basis: 85 % av 10RM, 3 reps i reserve, og vurderingen spørres etter settene
  assert.equal(f.state('S.draft.ex[0].lift'),'bench');
  assert.equal(f.state('S.draft.ex[0].sets[0].w'),67.5);
  assert.equal(f.state('S.draft.ex[0].tag'),'3 reps i reserve');
  assert.equal(f.state('S.draft.ex[0].rpAsk'),true);
  f.run(`S.draft.ex.forEach(e=>e.sets.forEach(x=>x.d=x.t));`);
  assert.match(f.run('vToday()'),/Hvor støl var du fra sist/);
  f.click('q:0:lett');f.click('finish');
  // Lett gir ett sett mer neste uke, og vekta går 5 % opp fra uke 1
  f.run(`S.active.idx=3;S.draft=buildSession(prog('rp3'),S.active);`);
  assert.equal(f.state('S.draft.ex[0].sets.length'),4);
  assert.equal(f.state('S.draft.ex[0].sets[0].w'),f.state('r25(S.active.rm.bench*.85*1.05)'));
  // Deload: 2 sett med halve reps fra uke 1, andre øvelse i supersett står over i Metabolitt
  f.run(`S.active.idx=12;S.draft=buildSession(prog('rp3'),S.active);`);
  assert.equal(f.state('S.draft.sub'),'Uke 5 av 13 · Basis, deload');
  assert.equal(f.state('S.draft.ex[0].sets.length'),2);
  // Halvparten av hvert sett fra uke 1, rundet ned (RP)
  assert.deepEqual(f.state('S.draft.ex[0].sets.map(x=>x.t)'),f.state('S.active.r1["0.0.0"]').slice(0,2).map(r=>Math.floor(r/2)));
  // Ny mesosyklus: 10RM fra settene dine, 75 % i uke 1
  f.run(`S.active.est.bench=90;S.active.idx=15;S.draft=buildSession(prog('rp3'),S.active);`);
  assert.equal(f.state('S.active.rm.bench'),90);
  assert.equal(f.state('S.draft.ex[0].sets[0].w'),67.5);
  f.run(`S.active.idx=27;S.draft=buildSession(prog('rp3'),S.active);`);
  assert.equal(f.state('S.draft.ex.some(e=>e.ss2)'),false);
});
test('RP slots swap within the sheet categories, and the new exercises are in the library',()=>{
  const f=fixture('nf5');
  assert.equal(f.state("EXLIB.length"),449);
  assert.ok(f.state("RP_CAT.vtri.ex.every(l=>LIFTS[l])"));
  assert.ok(f.state("Object.values(RP_CAT).flatMap(c=>c.ex).every(l=>EXLIB.some(r=>libKey(r)===l))"));
  // Oppsett: plassen får en øvelse fra kategorien, og økta bygges på nytt
  assert.match(f.run('swapRows(prog("nf5"),S.active)'),/data-rpswap="0\.0\.0"/);
  f.run(`rpSwap('0.0.0','l_stanga_lav_skra_db_benk','inclinedb');`);
  assert.equal(f.state('buildSession(prog("nf5"),S.active).ex[0].lift'),'l_stanga_lav_skra_db_benk');
  // Bytt i dag: alternativene er lista fra arket
  f.run(`S.draft=buildSession(prog('nf5'),S.active);`);
  const c=f.state('swapCands(S.draft,S.draft.ex[0]).fam');
  assert.ok(c.includes('inclinedb')&&c.every(l=>f.state(`RP_CAT.ipush.ex.includes(${JSON.stringify(l)})`)));
});
test('exercises from the RP sheets have a video button, and other exercises do not',()=>{
  const f=fixture('rp3');
  assert.ok(f.state("Object.values(RP_CAT).flatMap(c=>c.ex).every(l=>/^[A-Za-z0-9_-]{11}$/.test(EXVID[l]))"));
  assert.match(f.run('vToday()'),/data-a="video:bench"/);
  f.run(`S.active=newInstance(prog('burg12'));S.draft=buildSession(prog('burg12'),S.active);S.draft.go=Date.now();`);
  assert.doesNotMatch(f.run('vToday()'),/data-a="video:snatch"/);
});
test('Brosesh: one more rep per set, heavier when every set reaches the top, sets follow the ratings',()=>{
  const f=fixture('bro');
  // Uke 1, økt A: forsiktig forslag, toppen av repområdet som mål, 3 reps i reserve
  assert.equal(f.state('S.draft.sub'),'Uke 1 av 12 · 3 reps i reserve');
  assert.equal(f.state('S.draft.ex.length'),7);
  assert.equal(f.state('S.draft.ex[0].lift'),'l_leg_press');
  assert.deepEqual(f.state('S.draft.ex[0].sets.map(x=>[x.t,x.w])'),[[12,60],[12,60],[12,60]]);
  assert.equal(f.state('S.draft.ex[0].tag'),'8–12 reps · 3 reps i reserve');
  assert.equal(f.state('S.draft.ex[0].rest'),150);
  assert.equal(f.state('S.draft.ex[3].rest'),90);
  f.run(`S.draft.ex.forEach(e=>e.sets.forEach(x=>x.d=x.t));[12,10,9].forEach((d,i)=>S.draft.ex[0].sets[i].d=d);`);
  assert.match(f.run('vToday()'),/Lett to uker på rad gir ett sett mer/);
  f.click('q:0:lett');f.click('finish');
  // Uke 2: én rep mer i hvert sett, samme vekt. Brystpressen nådde toppen og går opp 2,5 kg.
  f.run(`S.active.idx=3;S.draft=buildSession(prog('bro'),S.active);`);
  assert.deepEqual(f.state('S.draft.ex[0].sets.map(x=>[x.t,x.w])'),[[12,60],[11,60],[10,60]]);
  assert.match(f.state('S.draft.ex[0].hint'),/Sist: 12, 10 og 9 reps på 60 kg/);
  assert.deepEqual(f.state('S.draft.ex[1].sets.map(x=>[x.t,x.w])'),[[10,32.5],[10,32.5],[10,32.5]]);
  // Lett to uker på rad gir fire sett, tungt tar ett bort igjen
  f.run(`S.draft.ex.forEach(e=>e.sets.forEach(x=>x.d=x.t));`);f.click('q:0:lett');f.click('finish');
  f.run(`S.active.idx=6;S.draft=buildSession(prog('bro'),S.active);`);
  assert.equal(f.state('S.draft.ex[0].sets.length'),4);
  f.run(`S.draft.ex.forEach(e=>e.sets.forEach(x=>x.d=x.t));`);f.click('q:0:tungt');f.click('finish');
  f.run(`S.active.idx=9;S.draft=buildSession(prog('bro'),S.active);`);
  assert.equal(f.state('S.draft.ex[0].sets.length'),3);
  // Uke 5, økt B: rumensk markløft holdes på 2, isolasjon kan gå til 0–1, og vurderingen spørres ikke
  f.run(`S.active.idx=13;S.draft=buildSession(prog('bro'),S.active);`);
  assert.deepEqual(f.state('S.draft.ex.map(e=>e.tag)').slice(0,4),['8–12 reps · 2 reps i reserve','8–12 reps · 1–2 reps i reserve','8–12 reps · 1–2 reps i reserve','10–15 reps · 0–1 reps i reserve']);
  assert.equal(f.state('S.draft.ex[0].rpAsk===undefined'),true);
  // Deload i uke 6: 80 % av vekta, 2 sett der det står 3, 1 der det står 2, bunnen av repområdet
  f.run(`S.active.idx=15;S.draft=buildSession(prog('bro'),S.active);`);
  assert.equal(f.state('S.draft.sub'),'Uke 6 av 12 · deload');
  assert.deepEqual(f.state('S.draft.ex[0].sets.map(x=>[x.t,x.w])'),[[8,47.5],[8,47.5]]);
  assert.equal(f.state('S.draft.ex[3].sets.length'),1);
  // Uke 7: ny blokk med like mange sett som i uke 1, vektene står
  f.run(`S.active.sets["0.0"]=4;S.active.idx=18;S.draft=buildSession(prog('bro'),S.active);`);
  assert.equal(f.state('S.draft.ex[0].sets.length'),3);
  assert.equal(f.state('S.draft.ex[0].sets[0].w'),60);
  assert.equal(f.state('S.draft.sub'),'Uke 7 av 12 · 3 reps i reserve');
});
test('Brosesh swaps within the RP guide lists and shows the RP guide videos only in Brosesh',()=>{
  const f=fixture('bro');
  assert.ok(f.state("Object.values(BRO_CAT).flatMap(c=>c.ex).every(l=>LIFTS[l]&&/^[A-Za-z0-9_-]{11}$/.test(BRO_VID[l]))"));
  assert.ok(f.state("BRO_DAYS.flat().every(r=>BRO_CAT[r[0]].ex.includes(r[4]))"));
  // Oppsett: plassen får en øvelse fra lista, og økta bygges på nytt
  assert.match(f.run('swapRows(prog("bro"),S.active)'),/data-rpswap="0\.0"/);
  f.run(`rpSwap('0.0','l_hack_squat','l_leg_press');`);
  assert.equal(f.state('buildSession(prog("bro"),S.active).ex[0].lift'),'l_hack_squat');
  // Bytt i dag: alternativene er lista fra RP-guiden for muskelen
  f.run(`S.draft=buildSession(prog('bro'),S.active);S.draft.go=Date.now();`);
  const c=f.state('swapCands(S.draft,S.draft.ex[1]).fam');
  assert.ok(c.includes('dbbench')&&c.every(l=>f.state(`BRO_CAT.bro_hpress.ex.includes(${JSON.stringify(l)})`)));
  // Videoen er fra RP-guiden i Brosesh, og fra arket i RP-programmene
  assert.match(f.run('vToday()'),/data-a="video:l_hack_squat"/);
  assert.equal(f.state("vidOf('l_hack_squat')"),'rYgNArpwE7E');
  f.run(`S.active=newInstance(prog('rp3'));`);
  assert.equal(f.state("vidOf('l_hack_squat')"),f.state("EXVID.l_hack_squat"));
});
test('Knebøy, benk og RP: heavy squat and bench day, then the RP press and pull days',()=>{
  const f=fixture('rpkb');
  f.run(`S.active.rm={squat:120,bench:90};S.draft=buildSession(prog('rpkb'),S.active);`);
  // Dag 1: 3 × 5 med 3 reps i reserve. 10RM 120 gir 1RM 160, og 5 reps med 3 i reserve er 160 / (1 + 8/30).
  assert.equal(f.state('S.draft.day'),'Dag 1 · Knebøy og benk');
  assert.deepEqual(f.state('S.draft.ex.map(e=>[e.lift,e.sets.length,e.sets[0].t,e.sets[0].w,e.rest])'),[['squat',3,5,127.5,180],['bench',3,5,95,180]]);
  assert.equal(f.state('S.draft.ex[1].tag'),'Tungt · 3 reps i reserve');
  // Dag 2 og 3 er Press og Trekk fra RP 3 dager, med manualbenk og beinpress i stedet for benk og knebøy
  const d2=f.state('buildSession(prog("rpkb"),Object.assign(clone(S.active),{idx:1}))'), d3=f.state('buildSession(prog("rpkb"),Object.assign(clone(S.active),{idx:2}))');
  assert.equal(d2.day,'Dag 2 · Press');assert.equal(d3.day,'Dag 3 · Trekk');
  assert.ok(d2.ex.some(e=>e.lift==='dbbench')&&d2.ex.some(e=>e.lift==='l_leg_press'));
  assert.ok(![...d2.ex,...d3.ex].some(e=>e.lift==='bench'||e.lift==='squat'));
  // Uke 4: 1 rep i reserve gir tyngre vekt. Deload: 2 sett med halve reps fra uke 1.
  assert.equal(f.state('buildSession(prog("rpkb"),Object.assign(clone(S.active),{idx:9})).ex[0].sets[0].w'),132.5);
  f.run(`S.draft.ex.forEach(e=>e.sets.forEach(x=>x.d=x.t));`);f.click('q:0:passe');f.click('q:1:passe');f.click('finish');
  assert.deepEqual(f.state('S.active.r1["0.0.0"]'),[5,5,5]);
  assert.deepEqual(f.state('buildSession(prog("rpkb"),Object.assign(clone(S.active),{idx:12})).ex[0].sets.map(x=>x.t)'),[3,3]);
  // Resensitivisering: 3 reps
  assert.equal(f.state('buildSession(prog("rpkb"),Object.assign(clone(S.active),{idx:30})).ex[0].sets[0].t'),3);
});
test('an exercise can be added to today only, logged, and removed again',()=>{
  const f=fixture();
  f.click('exadd');
  assert.match(f.run('vToday()'),/id="exAddQ"/);
  assert.match(f.run('exAddRes("face pull")'),/data-a="exaddpick:l_face_pull"/);
  f.click('exaddpick:l_face_pull');
  assert.match(f.run('vToday()'),/id="exAddW"/);
  f.run(`exAdd('l_face_pull',3,15,20)`);
  assert.deepEqual(f.state('S.draft.ex.at(-1)').sets.map(x=>[x.t,x.w]),[[15,20],[15,20],[15,20]]);
  assert.equal(f.state('S.draft.ex.at(-1).added'),true);
  assert.equal(f.state('ui.exAdd'),null);
  // Fjernes den, forsvinner den helt, og står ikke under «Fjernet fra dagens økt»
  f.run(`exRemove(S.draft.ex.length-1)`);
  assert.equal(f.state('S.draft.ex.some(e=>e.lift==="l_face_pull")'),false);
  assert.equal(f.state('(S.draft.rmEx||[]).length'),0);
  // Logget: med i loggen, men programmet ser den ikke
  f.run(`exAdd('l_face_pull',2,12,15)`);
  const before=f.state('S.active.lifts');
  f.run(`S.draft.ex.forEach(e=>e.sets.forEach(x=>x.d=x.t));`);f.click('finish');
  const h=f.state('S.history[0]');
  assert.deepEqual(h.ex.at(-1),{lift:'l_face_pull',tag:'Lagt til i dag',sets:[{t:12,w:15,d:12},{t:12,w:15,d:12}],add:true});
  assert.equal(f.state('lastW("l_face_pull")'),15);
  assert.deepEqual(Object.keys(f.state('S.active.lifts')),Object.keys(before));
  // Neste økt foreslår den under «Nylig brukt», med sett og reps fra sist
  f.click('dismiss');f.run(`S.draft=buildSession(prog(S.active.programId),S.active);`);f.click('startday');f.click('exadd');
  assert.match(f.run('vToday()'),/exaddpick:l_face_pull/);
  assert.deepEqual(f.state('exAddDef("l_face_pull")'),{n:2,r:12,w:15});
});
test('an exercise not started can be removed from today with one tap from its line',()=>{
  const f=fixture();f.click('next:0');
  const html=f.run('vToday()');
  assert.match(html,/data-a="exrm:1"/);
  f.click('exrm:1');
  assert.equal(f.state('S.draft.ex.length'),2);
  assert.equal(f.state('S.draft.rmEx.length'),1);
  // En øvelse med loggede sett får ikke ett-trykksknappen
  f.run(`S.draft.ex[1].sets[0].d=5`);
  assert.doesNotMatch(f.run('vToday()'),/data-a="exrm:1"/);
});
test('a time in Sammen can run the next program session or something else',()=>{
  const f=fixture();
  f.run(`auth={user:{id:'me'}};const t=h=>new Date(Date.now()+h*3600e3).toISOString();
    SX.sess=[{id:'A',owner:'me',kind:'fixed',starts_at:t(1),workout_kind:'none'},{id:'B',owner:'me',kind:'fixed',starts_at:t(26),workout_kind:'none'}];SX.part=[];`);
  // Hver time får neste økt i programmet, i rekkefølge
  assert.deepEqual(f.state('["A","B"].map(id=>mySessFor(SX.sess.find(s=>s.id===id)).day)'),['Økt A','Økt B']);
  // Noe annet: timen bruker ikke av programmet, og neste økt går til timen etter
  f.click('sxother:A:1');
  assert.deepEqual(f.state('myUpcoming()'),['B']);
  assert.equal(f.state('mySessFor(SX.sess[1]).day'),'Økt A');
  assert.match(f.run('myBox(SX.sess[0])'),/Noe annet[\s\S]*data-a="sxother:A:0"/);
  assert.match(f.run('myLine(SX.sess[0])'),/noe annet/);
  // Eieren deler ingen økt på timen med noe annet, og vennene ser neste økt på timen etter
  assert.equal(f.state('SX.sess[0].plan||null'),null);
  assert.equal(f.state('SX.sess[1].plan.day'),'Økt A');
  assert.deepEqual(f.state('S.sxOther'),{A:{t:''}});
  // Tilbake til neste økt i programmet
  f.click('sxother:A:0');
  assert.deepEqual(f.state('myUpcoming()'),['A','B']);
  assert.match(f.run('myBox(SX.sess[0])'),/data-a="sxother:A:1"/);
  // Skjemaet for ny time har valget, og en time med noe annet åpnes med det valgt
  f.run(`sxFormInit();ui.sxForm.mineOpen='1'`);
  assert.match(f.run('vSxForm()'),/name="sxmine" data-sxf="mine" value="next" checked/);
  f.run(`S.sxOther={B:true};sxFormInit(SX.sess[1])`);
  assert.equal(f.state('ui.sxForm.mine'),'other');
});
test('something else on a time has a private free-text field for what you will train',()=>{
  const f=fixture();
  f.run(`auth={user:{id:'me'}};SX.sess=[{id:'A',owner:'me',kind:'fixed',starts_at:new Date(Date.now()+3600e3).toISOString(),workout_kind:'none'}];SX.part=[];`);
  // Skjemaet: feltet kommer når du velger noe annet
  f.run('sxFormInit()');
  assert.doesNotMatch(f.run('vSxForm()'),/data-sxf="mineTxt"/);
  f.run(`ui.sxForm.mine='other';ui.sxForm.mineTxt='Metcon med Ola <b>';`);
  assert.match(f.run('vSxForm()'),/data-sxf="mineTxt"/);
  // Lagret på timen: teksten står i lista og på timen, og kan endres der
  f.run(`S.sxOther={A:{t:sxClean(ui.sxForm.mineTxt)}};`);
  assert.equal(f.state('sxOtherTxt(SX.sess[0])'),'Metcon med Ola b');
  assert.match(f.run('myLine(SX.sess[0])'),/Din økt: Metcon med Ola b/);
  assert.match(f.run('myBox(SX.sess[0])'),/data-sxother="A"[^>]*>Metcon med Ola b<\/textarea>/);
  assert.equal(f.state('(sxFormInit(SX.sess[0]),ui.sxForm.mineTxt)'),'Metcon med Ola b');
  // Tidligere valg uten tekst (true) virker fortsatt
  f.run(`S.sxOther={A:true};`);
  assert.equal(f.state('sxOtherTxt(SX.sess[0])'),'');
  assert.match(f.run('myLine(SX.sess[0])'),/Din økt: noe annet/);
  // Bytter du til noe annet på timen, beholdes teksten du skrev
  f.run(`S.sxOther={A:{t:'Lett jogg'}};sxSetOther('A',false);sxSetOther('A',true);`);
  assert.equal(f.state('sxOtherTxt(SX.sess[0])'),'');
  f.run(`sxSetOther('A',true,'Lett jogg');sxSetOther('A',true);`);
  assert.equal(f.state('sxOtherTxt(SX.sess[0])'),'Lett jogg');
});
test('RP reps follow the how-to: no target, the suggestion is the middle of the range and then your own reps',()=>{
  const f=fixture('rp3');
  f.run(`S.active.rm={bench:80};`);
  const b=i=>f.state(`buildSession(prog('rp3'),Object.assign(clone(S.active),{idx:${i}}))`);
  // Første gang: midt i RP sitt område for første sett i hver mesosyklus, og settene er frie (ingen mål)
  assert.deepEqual(b(0).ex[0].sets.map(x=>x.t),[13,13,13]);
  assert.equal(b(0).ex[0].rpFree,true);
  assert.deepEqual(b(0).ex[0].rpRange,[7,19]);
  assert.equal(b(15).ex[0].sets[0].t,20);assert.deepEqual(b(15).ex[0].rpRange,[11,29]);
  assert.equal(b(30).ex[0].sets[0].t,8);assert.deepEqual(b(30).ex[0].rpRange,[4,11]);
  // Uka etter foreslår det du tok, sett for sett
  f.run(`S.draft=buildSession(prog('rp3'),S.active);S.draft.ex.forEach(e=>e.sets.forEach(x=>x.d=x.t));const e=S.draft.ex[0];[17,15,12].forEach((d,i)=>e.sets[i].d=d);`);
  f.click('finish');
  assert.deepEqual(f.state('S.active.last["0.0.0"]'),[17,15,12]);
  assert.deepEqual(f.state('S.active.r1["0.0.0"]'),[17,15,12]);
  assert.deepEqual(b(3).ex[0].sets.map(x=>x.t),[17,15,12]);
  // Andre øvelse i et supersett har ikke kontrollområdet (forhåndsslitt)
  const m2=b(15).ex;
  assert.ok(m2.some(e=>e.ss2));
  assert.ok(m2.filter(e=>e.ss2).every(e=>e.rpFree&&e.rpRange===undefined));
});
test('RP deload is half of each week-1 set, rounded down, never zero',()=>{
  const f=fixture('rp3');
  f.run(`S.active.rm={bench:80};S.active.r1={"0.0.0":[9,8,7],"0.0.1":[1,1,1]};`);
  const dl=f.state(`buildSession(prog('rp3'),Object.assign(clone(S.active),{idx:12}))`);
  assert.equal(dl.sub,'Uke 5 av 13 · Basis, deload');
  assert.deepEqual(dl.ex[0].sets.map(x=>x.t),[4,4]);
  assert.deepEqual(dl.ex[1].sets.map(x=>x.t),[1,1]);
  assert.equal(dl.ex[0].rpFree,undefined);
  // Eldre programmer med bare første sett lagret som tall
  f.run(`S.active.r1={"0.0.0":7};`);
  assert.deepEqual(f.state(`buildSession(prog('rp3'),Object.assign(clone(S.active),{idx:12})).ex[0].sets.map(x=>x.t)`),[3,3]);
});
test('first-set check: outside the RP range, an accepted change moves 10RM 10 % from next time',()=>{
  const run=(d,cal)=>{
    const f=fixture('rp3');
    f.run(`S.active.rm={bench:35};S.draft=buildSession(prog('rp3'),S.active);S.draft.ex.forEach(e=>e.sets.forEach(x=>x.d=x.t));S.draft.ex[0].sets[0].d=${d};S.draft.ex[0].cal=${JSON.stringify(cal)};`);
    f.click('finish');return f;
  };
  // 22 reps er over 19: OK gir 10RM 35 → 38,5, og vekta neste uke følger (85 % × 1,05)
  let f=run(22,'up');
  assert.equal(f.state('S.active.rm.bench'),38.5);
  assert.ok(f.state('ui.summary.notes').some(n=>/35 → 38,5/.test(n.text)));
  assert.equal(f.state(`buildSession(prog('rp3'),Object.assign(clone(S.active),{idx:3})).ex[0].sets[0].w`),f.state('r25(38.5*.85*1.05)'));
  // 5 reps er under 7: ned 10 %
  f=run(5,'down');assert.equal(f.state('S.active.rm.bench'),31.5);
  // Ja sagt, men første sett er innenfor området: ingenting endres. Feil retning endrer heller ikke.
  f=run(15,'up');assert.equal(f.state('S.active.rm.bench'),35);
  f=run(22,'down');assert.equal(f.state('S.active.rm.bench'),35);
  // La være (eller ikke svart): ingenting endres
  f=run(22,'no');assert.equal(f.state('S.active.rm.bench'),35);
  f=run(22,null);assert.equal(f.state('S.active.rm.bench'),35);
});
test('the heavy squat and bench sets in Knebøy, benk og RP keep their fixed 5 reps',()=>{
  const f=fixture('rpkb');
  f.run(`S.active.rm={squat:120,bench:90};`);
  const d1=f.state(`buildSession(prog('rpkb'),S.active)`);
  assert.ok(d1.ex.every(e=>!e.rpFree&&e.rpRange===undefined));
  assert.deepEqual(d1.ex.map(e=>e.sets.map(x=>x.t)),[[5,5,5],[5,5,5]]);
  const d2=f.state(`buildSession(prog('rpkb'),Object.assign(clone(S.active),{idx:1}))`);
  assert.ok(d2.ex.every(e=>e.rpFree));
});
test('RP sets log the reps you took with + and −, never show a miss, and offer the first-set check',()=>{
  const f=fixture('rp3');
  f.run(`S.active.rm={bench:80};S.draft=buildSession(prog('rp3'),S.active);S.draft.ex[0].wuDone=warmups(S.draft.ex[0].slot,S.draft.ex[0].sets[0].w,S.draft.ex[0].sets[0].t,'full').map(([w,r])=>w+'x'+r);`);
  // Infofeltet om første sett og stepperen står i kortet
  const html=f.run('vToday()');
  assert.match(html,/Første sett: 7–19 reps/);
  assert.match(html,/data-a="rpp:0:1"/);
  assert.doesNotMatch(html,/3×13/);
  // Forslaget er 13 første gang. + ni ganger gir 22, og settet logges med det.
  for(let i=0;i<9;i++) f.click('rpp:0:1');
  f.click('next:0');
  assert.equal(f.state('S.draft.ex[0].sets[0].d'),22);
  assert.equal(f.state('S.draft.ex[0].pend===undefined'),true);
  // Neste sett foreslår det du nettopp tok. − to ganger gir 20.
  f.click('rpp:0:-1');f.click('rpp:0:-1');f.click('next:0');
  assert.equal(f.state('S.draft.ex[0].sets[1].d'),20);
  // Færre reps i et senere sett er ikke bom
  f.click('rpp:0:-1');f.click('rpp:0:-1');f.click('rpp:0:-1');f.click('rpp:0:-1');f.click('rpp:0:-1');f.click('next:0');
  assert.equal(f.state('S.draft.ex[0].sets[2].d'),15);
  assert.doesNotMatch(f.run('vToday()'),/chip miss/);
  // 22 er over 19: appen foreslår 10 % opp, og OK gir høyere 10RM fra neste gang
  assert.match(f.run('vToday()'),/data-a="rpcal:0:up"/);
  f.click('rpcal:0:up');
  assert.match(f.run('vToday()'),/Vektene går opp 10 %/);
  f.run(`S.draft.ex.slice(1).forEach(e=>e.sets.forEach(x=>x.d=x.t));`);
  f.click('finish');
  assert.equal(f.state('S.active.rm.bench'),88);
  assert.equal(f.state('S.history[0].ex[0].cal'),'up');
  assert.deepEqual(f.state('S.active.last["0.0.0"]'),[22,20,15]);
});
test('dumbbells round to 1 kg up to 12 kg, then 12.5 kg and 2.5 kg steps',()=>{
  const f=fixture('rp3');
  assert.equal(f.state('LIFTS.dbbench.db'),1);
  assert.equal(f.state('LIFTS.l_side_lateral_raise.db'),1);
  assert.equal(f.state('!!LIFTS.bench.db'),false);
  assert.deepEqual(f.state('[10.4,10.7,12.2,12.3,13.6,14,33.7].map(rDB)'),[10,11,12,12.5,12.5,15,32.5]);
  assert.deepEqual(f.state('[[11,1],[12,1],[12.5,1],[15,1],[15,-1],[12.5,-1],[12,-1],[1,-1]].map(([w,d])=>dbStep(w,d))'),[12,12.5,15,17.5,12.5,12,11,1]);
  // RP: sidehev med 10RM 14 gir 12 / 12,5 / 12,5 / 12,5 kg i Basis, ikke 12,5 / 12,5 / 12,5 / 12,5
  f.run(`S.active.rm={l_side_lateral_raise:14};`);
  assert.deepEqual(f.state(`[0,3,6,9].map(i=>buildSession(prog('rp3'),Object.assign(clone(S.active),{idx:i})).ex[3].sets[0].w)`),[12,12.5,12.5,12.5]);
  // Juster vekt går til neste manual
  f.run(`S.draft=buildSession(prog('rp3'),S.active);`);
  f.click('w:3:1');assert.equal(f.state('S.draft.ex[3].sets[0].w'),12.5);
  f.click('w:3:1');assert.equal(f.state('S.draft.ex[3].sets[0].w'),15);
  f.click('w:3:-1');f.click('w:3:-1');assert.equal(f.state('S.draft.ex[3].sets[0].w'),12);
});
test('Hybrid Hypertrophy: percent of 10RM per week, HPC by its own plan, 10RM re-estimated after week 4 and 8',()=>{
  const f=fixture('hh12');
  // Uten 10RM finner du vekta i første økt. Med 10RM 80 kg i benk: 80 % = 64, rundet til 65 kg i uke 1.
  f.run(`S.active.rm={bench:80,l_seated_cable_rows:60};S.active.hpc=60;S.draft=buildSession(prog('hh12'),S.active);`);
  assert.equal(f.state('S.draft.sub'),'Uke 1 av 12 · 4 × 12 på 80 % av 10RM');
  assert.deepEqual(f.state('S.draft.ex.map(e=>e.lift)'),['bench','l_seated_cable_rows','hangclean']);
  assert.deepEqual(f.state('S.draft.ex[0].sets.map(x=>[x.t,x.w])'),[[12,65],[12,65],[12,65],[12,65]]);
  assert.deepEqual(f.state('S.draft.ex[2].sets.map(x=>[x.t,x.w])'),[[5,60],[5,60],[5,60],[5,60]]);
  assert.equal(f.state('S.draft.ex[0].rest'),150);
  // Metconen er en ramme: ingen fast økt, men du kan skrive inn en selv eller velge fra øktbanken
  assert.match(f.state('S.draft.mcPlan'),/^20–30 min på RPE 8\nEksempel: RowErg/);
  assert.equal(f.state('!!S.draft.wod'),false);
  f.run('S.draft.go=Date.now();');
  let mv=f.run('vToday()');
  assert.match(mv,/Planen for metconen/);
  assert.match(mv,/data-a="wodown">Skriv inn</);
  assert.match(mv,/data-a="bank:session">Øktbank</);
  f.click('wodown');
  assert.deepEqual(f.state('[S.draft.wod.navn,S.draft.wod.edit,S.draft.wod.pick,S.draft.mc.min]'),['Egen metcon',1,1,25]);
  assert.match(f.run('vToday()'),/id="wodTxt"/);
  // Bytt tar bort metconen du valgte, men beholder minuttene
  f.click('wodrm:session');
  assert.deepEqual(f.state('[!!S.draft.wod,S.draft.metcon,S.draft.mc.min]'),[false,true,25]);
  // Arbeidsvektene i programmet med 10RM 80 kg
  assert.deepEqual(f.state(`HH_WEEKS.map(([,pc])=>r25(80*pc/100))`),[65,65,67.5,70,70,72.5,72.5,75,75,75,75,77.5]);
  // HPC: raske og rene gir 2,5 kg mer
  f.run(`S.draft.ex.forEach(e=>e.sets.forEach(x=>x.d=x.t));`);
  assert.match(f.run('vToday()'),/data-a="q:2:god"/);
  f.click('q:2:god');f.click('finish');
  assert.equal(f.state('S.active.hpc'),62.5);
  f.run(`S.draft=buildSession(prog('hh12'),S.active);`);
  // Dag 2: beinspark har kortere pause, og uten 10RM står det «finn vekta»
  assert.equal(f.state('S.draft.day'),'Dag 2 · Bryst, rygg og quadriceps');
  assert.equal(f.state('S.draft.ex[2].rest'),90);
  assert.match(f.state('S.draft.ex[0].hint'),/Finn vekta/);
  f.run(`S.draft.ex.forEach(e=>e.sets.forEach(x=>{x.w=30;x.d=x.t;}));`);f.click('finish');
  assert.ok(f.state('S.active.rm.inclinedb')>0);
  // Uke 5: 10RM regnes ut fra settene, HPC går til 4 × 4
  f.run(`S.active.est.bench=90;S.active.idx=12;S.draft=buildSession(prog('hh12'),S.active);`);
  assert.equal(f.state('S.active.rm.bench'),90);
  assert.deepEqual(f.state('S.draft.ex[0].sets.map(x=>[x.t,x.w])')[0],[8,80]);
  assert.equal(f.state('S.draft.ex[2].sets[0].t'),4);
  // Uke 12: 4 × 6 på 107,5 %, HPC 4 × 3
  f.run(`S.active.idx=33;S.draft=buildSession(prog('hh12'),S.active);`);
  assert.equal(f.state('S.draft.sub'),'Uke 12 av 12 · 4 × 6 på 97,5 % av 10RM');
  assert.equal(f.state('S.draft.ex[2].sets[0].t'),3);
  // Planen kan regnes ut for hele programmet
  assert.equal(f.state(`simulate(prog('hh12'),newInstance(prog('hh12')),36).length`),36);
});

test('the overview with Start økt shows before the session is started, and logged sets skip it',()=>{
  const f=fixture();
  f.run('S.history=[{date:1,ex:[{lift:"squat",sets:[{w:97.5,t:5,d:5}]}]}];delete S.draft.go;');
  const view=f.run('vToday()');
  assert.match(view,/data-a="startday"/);
  assert.match(view,/Resten av økta/);
  assert.match(view,new RegExp('data-a="exmenu:'+f.state('S.draft.started')+'-0"'));
  assert.match(view,/Endre øvelse/);
  assert.match(view,/data-a="exadd"/);
  assert.match(view,/data-a="after:mc">\+ Metcon/);
  assert.doesNotMatch(view,/id="exercise-0"|data-a="next:0"/);
  assert.match(view,new RegExp(f.state('fmt(Math.abs(S.draft.ex[0].sets[0].w-97.5))')+' kg ned siden sist'));
  f.click('startday');
  assert.ok(f.state('S.draft.go')>0);
  assert.match(f.run('vToday()'),/id="exercise-0"/);
  // En økt med et logget sett åpnes rett i økta, også uten go (eldre utkast)
  const g=fixture();g.run('delete S.draft.go;S.draft.ex[0].sets[0].d=5;');
  assert.match(g.run('vToday()'),/id="exercise-0"/);
});
test('the workout can be planned with exercise changes and a metcon before Start økt',()=>{
  const f=fixture();f.run('delete S.draft.go;');
  f.click(f.run("'exmenu:'+S.draft.started+'-0'"));
  const menu=f.run('vExerciseOptions(S.draft,S.draft.ex[0],0)');
  assert.match(menu,/Bytt i resten av planen/);
  assert.match(menu,/Bytt bare i dag/);
  assert.match(menu,/Fjern fra dagens økt/);
  f.click('exmenuclose');
  f.click('exrm:1');
  assert.equal(f.state('S.draft.ex.length'),2);
  assert.equal(f.state('S.draft.go||null'),null);
  assert.match(f.run('vToday()'),/Fjernet fra dagens økt/);
  f.click('exback:0');
  assert.equal(f.state('S.draft.ex.length'),3);
  f.click('after:mc');
  let view=f.run('vToday()');
  assert.match(view,/data-a="wodown"/);
  assert.match(view,/data-a="bank:session"/);
  f.click('wodown');view=f.run('vToday()');
  assert.equal(f.state('S.draft.wod.navn'),'Egen metcon');
  assert.equal(f.state('S.draft.go||null'),null);
  assert.match(view,/Dagens metcon/);
  f.click('startday');
  assert.ok(f.state('S.draft.go')>0);
  assert.equal(f.state('S.draft.wod.navn'),'Egen metcon');
});
test('a Burgener exercise can be changed for today or for the remaining plan before starting',()=>{
  const f=fixture('burghq');f.run('delete S.draft.go;');
  assert.match(f.run('vExerciseOptions(S.draft,S.draft.ex[0],0)'),/Bytt i resten av planen/);
  f.run("exPlanSwap(0,'powersnatch',40)");
  assert.equal(f.state('S.active.swaps.bhq_power_snatch_hang_squat_snatch_snatch'),'powersnatch');
  assert.equal(f.state('S.draft.ex[0].lift'),'powersnatch');
  assert.equal(f.state('Math.max(...S.draft.ex[0].sets.map(x=>x.w))'),40);
  assert.equal(f.state("(()=>{const a=clone(S.active);a.idx=4;return buildSession(prog('burghq'),a).ex[0].lift})()"),'powersnatch');
});
test('reps are set with − and + before logging, for every program, and the button says what is saved',()=>{
  const f=fixture();f.warm();
  f.click('rpp:0:-1');f.click('rpp:0:-1');
  const view=f.run('vToday()');
  assert.match(view,/>Registrer 3 reps</);
  assert.match(view,/Målet er 5 reps\./);
  // Dokken nederst: pauseklokka står rett over «Registrer», og begge ligger etter settene
  const dock=view.indexOf('class="dock"');
  assert.ok(view.indexOf('aria-label="Arbeidssett"')<dock&&dock<view.indexOf('id="todayRestControls"')&&view.indexOf('id="todayRestControls"')<view.indexOf('>Registrer 3 reps<'),'pausen og knappen står i dokken');
  assert.match(view,/>Endre øvelse /);
  f.click('next:0');
  assert.equal(f.state('S.draft.ex[0].sets[0].d'),3);
  assert.equal(f.state('S.draft.ex[0].pend??null'),null);
  assert.match(f.run('vToday()'),/>Registrer 5 reps</);
  // Neste rute fører inn det rettede tallet
  f.click('rpp:0:1');f.click('set:0:1');
  assert.equal(f.state('S.draft.ex[0].sets[1].d'),6);
  // Under oppvarming er det ingen − og +
  const g=fixture();assert.match(g.run('vToday()'),/>Registrer oppvarming</);
  assert.doesNotMatch(g.run('vToday()'),/data-a="rpp:0:/);
});
test('after the strength: planned parts are open, the rest is added, and Fjern takes a part out of the session',()=>{
  const f=fixture();f.run('S.settings.pete.on=true;');
  let view=f.run('vToday()');
  assert.match(view,/<h2>Etter styrken<\/h2><p class="small muted">Alt her er valgfritt\.<\/p>/);
  assert.match(view,/<h3>Kondisjon<\/h3><button class="link" data-a="after:cond"/);
  assert.match(view,/data-a="after:mc">\+ Metcon</);
  assert.match(view,/data-a="after:note">\+ Notat</);
  f.click('after:mc');view=f.run('vToday()');
  assert.match(view,/<h3>Metcon<\/h3>/);
  assert.doesNotMatch(view,/data-a="after:mc">\+ Metcon</);
  // Valgt Pete Plan: Fjern i tittelraden tar den ut, og + henter den tilbake slik den var
  f.click('pp:pick:session');assert.ok(f.state('!!S.draft.pete'));
  assert.doesNotMatch(f.run('vToday()'),/data-a="pp:rm:session"/);
  f.click('after:cond');assert.equal(f.state('!!S.draft.pete'),false);
  assert.match(f.run('vToday()'),/data-a="after:cond">\+ Kondisjon</);
  f.click('after:cond');assert.ok(f.state('!!S.draft.pete'));
});
test('Pete beginner has 24 source weeks with 72 core and 48 optional sessions',()=>{
  const f=fixture();
  assert.equal(f.state('PB_WEEKS.length'),24);
  assert.equal(f.state('Array.from({length:120},(_,i)=>pbSession(i,"row")).filter(s=>s.optional).length'),48);
  assert.deepEqual(f.state('[0,1,2,3,4].map(i=>pbSession(i,"row").name)'),['5000 m','6 × 500 m','5000 m','20 min','2 × 10 min']);
  assert.deepEqual(f.state('[pbSession(1,"row").rests,pbSession(56,"row").rests]'),[Array(5).fill(120),Array(3).fill(180)]);
  assert.equal(f.state('pbSession(57,"row").minutes'),30);
  assert.deepEqual(f.state('[115,116,117].map(i=>pbSession(i,"row").name)'),['12 000 m','5 × 1500 m','30 min']);
  assert.equal(f.state('pbSession(120,"row")'),null);
  for(const mach of ['row','ski','bike']){
    f.run(`S=fresh();for(let i=0;i<72;i++){S.settings.pete.mach='${mach}';petePick('free');ui.freePete.split='2:20';peteDone(ui.freePete);}`);
    assert.equal(f.state(`pbState('${mach}').idx`),72);
    assert.match(f.run("peteBox('session')"),/24 uker fullført/);
  }
});
test('Pete pace and program positions stay independent across apparatus and reload',()=>{
  const f=fixture();f.run("S.settings.pete.startPaceByKind={row:{steady:140},ski:{steady:150},bike:{steady:70}};petePick('session');S.draft.pete.split='2:20';peteDone(S.draft.pete);save();S=load();");
  assert.deepEqual(f.state('[pbState("row").idx,pbState("ski").idx,pbState("bike").idx]'),[1,0,0]);
  f.run("petePick('session')");f.click('pp:mach:ski:session');
  assert.deepEqual(f.state('[S.draft.pete.idx,S.draft.pete.mach,S.draft.pete.split]'),[0,'ski','']);
  assert.equal(f.state('pbTarget(pbSession(2,"row"),"row").sec'),140);
  assert.equal(f.state('pbTarget(pbSession(2,"ski"),"ski").sec'),150);
});
test('Pete first pace is separate for steady, speed and endurance work',()=>{
  const f=fixture();
  f.run("S.settings.pete.startPaceByKind={row:{steady:125,speed:107,endur:123}};");
  assert.equal(f.state('pbTarget(pbSession(0,"row"),"row").sec'),125);
  assert.equal(f.state('pbTarget(pbSession(1,"row"),"row").sec'),107);
  assert.match(f.run('pbBox("free")'),/din valgte startfart for rolig og sammenhengende arbeid/);
});
test('Pete beginner uses prescribed reference sessions and pace differences',()=>{
  const f=fixture();
  f.run(`pbDone({idx:0,mach:'row',split:'2:20'});pbDone({idx:1,mach:'row',split:'2:10'});pbDone({idx:10,mach:'row',split:'2:19'});pbDone({idx:11,mach:'row',split:'2:16'});pbDone({idx:26,mach:'row',split:'2:15'});`);
  assert.equal(f.state('pbTarget(pbSession(5,"row"),"row").sec'),140);
  assert.equal(f.state('pbTarget(pbSession(6,"row"),"row").sec'),130);
  assert.equal(f.state('pbTarget(pbSession(11,"row"),"row").sec'),137);
  assert.equal(f.state('pbTarget(pbSession(26,"row"),"row").sec'),136);
  assert.equal(f.state('pbTarget(pbSession(46,"row"),"row").sec'),134);
  assert.match(f.state('pbTarget(pbSession(46,"row"),"row").src'),/uke 6, økt 2/);
});
test('Pete bike scales distance, not time or displayed pace adjustments',()=>{
  const f=fixture();
  f.run("pbDone({idx:10,mach:'bike',split:'2:20'});pbDone({idx:10,mach:'row',split:'2:20'});");
  assert.equal(f.state('pbSession(0,"bike").meters'),10000);
  assert.equal(f.state('peteWorkMin(pbSession(57,"bike"),{sec:null})'),30);
  assert.equal(f.state('pbTarget(pbSession(11,"bike"),"bike").sec*2'),138);
  assert.equal(f.state('pbTarget(pbSession(11,"row"),"row").sec'),138);
  assert.equal(f.state('peteResultSec(pbSession(0,"bike"),{unit:"drag",split:"20:00"})'),60);
  assert.equal(f.state('dragMeters(pbSession(57,"row"))'),null);
});
test('Pete optional sessions do not advance the core plan and invalid results cannot advance it',()=>{
  const f=fixture();f.run("petePick('session',3);S.draft.pete.split='2:30';peteDone(S.draft.pete)");
  assert.equal(f.state('pbState("row").idx'),0);
  assert.equal(f.state('pbState("row").results[3].sec'),150);
  f.run("petePick('session');S.draft.pete.split='2:99'");f.click('finish');
  assert.equal(f.state('S.history.length'),0);
  assert.equal(f.state('pbState("row").idx'),0);
  assert.equal(f.state('parseSplit("2:99")'),null);
  f.run("S.draft.pete.split='';");assert.equal(f.state('pbValid(S.draft.pete)'),false);
});
test('Pete keeps legacy drafts isolated and restores only the relevant apparatus when deleting a new log',()=>{
  const f=fixture();f.run("S.pete.idx=8;const old={idx:8,ver:'orig',mach:'row',split:'2:10',unit:'split'};peteDone(old)");
  assert.equal(f.state('S.pete.idx'),9);assert.equal(f.state('pbState("row").idx'),0);
  f.run("petePick('free');ui.freePete.split='2:20'");f.click('freesave');
  f.run("pbDone({idx:0,mach:'ski',split:'2:40'})");
  f.run('logDelete(S.history[0].date)');
  assert.deepEqual(f.state('[pbState("row").idx,pbState("ski").idx]'),[0,1]);
});
test('Redesign is the default look, and a theme chosen earlier is kept',()=>{
  const f=fixture();
  assert.equal(f.state('look()'),'ny');
  assert.equal(f.state('LOOKS[0][0]'),'ny');
  f.click('look:kveld');assert.equal(f.state('look()'),'kveld');
});

// Egne programmer med Trinn, Bølge og lett uke. Én økt i uka, så økt nummer i er uke i.
function ownProgram(f, ex, extra = '') {
  f.run(`const up=Object.assign({id:'u_t',name:'Test',sched:{mode:'rot',per:1,wd:defaultWd(1,1)},days:[{name:'A',ex:${JSON.stringify(ex)}}]}${extra});
    S.userProgs={u_t:up};UDEF.clear();S.active=newInstance(userDef(up));
    globalThis.runOwn=(miss)=>{const p=prog('u_t'),s=buildSession(p,S.active);s.ex.forEach(e=>e.sets.forEach(x=>x.d=miss?x.t-1:x.t));const n=progress(p,S.active,s);S.active.idx++;return {s,n};};`);
}
test('custom programs also keep a plan change on later sessions',()=>{
  const f=fixture();
  ownProgram(f,[{lift:'squat',sets:3,reps:5,hi:9,rule:'linear',inc:2.5,rest:180}]);
  f.run("S.draft=buildSession(prog('u_t'),S.active);exPlanSwap(0,'frontsquat',60)");
  assert.equal(f.state('S.active.planSwaps[\'squat.l5\'].lift'),'frontsquat');
  assert.equal(f.state("buildSession(prog('u_t'),S.active).ex[0].lift"),'frontsquat');
});
const sw = s => s.ex.map(e => e.sets.map(x => x.t + 'x' + x.w).join(' '));
test('Trinn deler opp repsene ved bom og starter på 85 % etter siste trinn',()=>{
  const f=fixture();
  ownProgram(f,[{lift:'squat',sets:5,reps:3,hi:7,rule:'stage',inc:2.5,rest:180}]);
  f.run(`S.active.lifts['squat.s3']={w:100,fails:0}`);
  assert.deepEqual(f.state('('+sw+')(runOwn(false).s)'),['3x100 3x100 3x100 3x100 3x100']);
  assert.equal(f.state(`S.active.lifts['squat.s3'].w`),102.5);
  f.run('runOwn(true)');
  assert.deepEqual(f.state('('+sw+')(runOwn(true).s)'),['2x102.5 2x102.5 2x102.5 2x102.5 2x102.5 2x102.5']);
  const third=f.state('('+sw+')(runOwn(true).s)');
  assert.equal(third[0].split(' ').length,10);assert.match(third[0],/^1x102.5/);
  assert.equal(f.state(`S.active.lifts['squat.s3'].w`),87.5);assert.equal(f.state(`S.active.lifts['squat.s3'].stage`),0);
});
test('Bølge følger 5/3/1-ukene og øker treningsmaksen etter den lette uka',()=>{
  const f=fixture();
  ownProgram(f,[{lift:'bench',sets:3,reps:5,hi:9,rule:'wave',inc:2.5,rest:180}]);
  f.run(`S.active.lifts['bench.w']={w:100,fails:0}`);
  assert.deepEqual(f.state('('+sw+')(runOwn(false).s)'),['5x65 5x75 5x85']);
  assert.deepEqual(f.state('('+sw+')(runOwn(false).s)'),['3x70 3x80 3x90']);
  assert.equal(f.state('runOwn(false).s.ex[0].sets[2].am'),true);
  assert.equal(f.state('S.active.lifts["bench.w"].w'),100);
  const wk4=f.state('runOwn(false)');
  assert.equal(wk4.s.ex[0].tag,'Lett uke');assert.equal(f.state('S.active.lifts["bench.w"].w'),102.5);
  // Under målet i et siste sett: maksen står etter neste syklus
  f.run('runOwn(true)');f.run('runOwn(false)');f.run('runOwn(false)');f.run('runOwn(false)');
  assert.equal(f.state('S.active.lifts["bench.w"].w'),102.5);
});
test('Lett uke hver 4. uke halverer settene, tar 10 % av vekta og lar progresjonen stå',()=>{
  const f=fixture();
  ownProgram(f,[{lift:'squat',sets:3,reps:5,hi:9,rule:'linear',inc:2.5,rest:180}],',{deload:true}');
  f.run(`S.active.lifts['squat.l5']={w:100,fails:0};runOwn(false);runOwn(false);runOwn(false);`);
  assert.equal(f.state(`S.active.lifts['squat.l5'].w`),107.5);
  const r=f.state('runOwn(false)');
  assert.match(r.s.sub,/Lett uke/);assert.equal(r.s.ex[0].sets.length,2);assert.equal(r.s.ex[0].sets[0].w,97.5);
  assert.equal(f.state(`S.active.lifts['squat.l5'].w`),107.5);
  assert.equal(f.state('runOwn(false).s.ex[0].sets[0].w'),107.5);
});
test('deling beholder lett uke og de nye reglene, og GZCLP-kopien bruker Trinn',()=>{
  const f=fixture();
  const c=f.state(`cleanProg({name:'X',deload:true,sched:{mode:'rot',per:2},days:[{name:'A',ex:[{lift:'squat',sets:5,reps:3,rule:'stage'},{lift:'bench',sets:3,reps:5,rule:'wave'}]}]})`);
  assert.equal(c.deload,true);assert.deepEqual(c.days[0].ex.map(e=>e.rule),['stage','wave']);
  assert.equal(f.run(`cleanProg({name:'X',deload:'ja',days:[{ex:[{lift:'squat'}]}]}).deload`),undefined);
  assert.deepEqual(f.state(`copyOf(prog('gzclp')).days[0].ex.map(e=>e.rule)`),['stage','stage','double']);
});

test('Hybrid Hypertrophy: 10RM står når du følger planen, går opp med flere reps og ned med en gang du tar av vekt',()=>{
  const f=fixture('hh12');
  const one=sets=>{f.run(`S.active=newInstance(prog('hh12'));S.active.rm={bench:100,l_seated_cable_rows:60};S.active.hpc=60;
    S.draft=buildSession(prog('hh12'),S.active);S.draft.ex.forEach((e,i)=>e.sets.forEach(x=>x.d=x.t));
    S.draft.ex[0].sets=${JSON.stringify(sets)};globalThis.hhNotes=progress(prog('hh12'),S.active,S.draft);`);
    return {rm:f.state('S.active.rm.bench'),est:f.state('S.active.est.bench'),notes:f.state('hhNotes')};};
  // Planen: 4 × 12 på 80 kg
  let r=one([{t:12,w:80,d:12},{t:12,w:80,d:12},{t:12,w:80,d:12},{t:12,w:80,d:12}]);
  assert.equal(r.rm,100);assert.equal(r.est,100);
  // To reps ekstra i siste sett: planen er slått, så 10RM går opp med en gang (fra versjon 132, før ventet det til etter blokka)
  r=one([{t:12,w:80,d:12},{t:12,w:80,d:12},{t:12,w:80,d:12},{t:12,w:80,d:14}]);
  assert.ok(r.est>100);assert.equal(r.rm,r.est);assert.match(r.notes.map(n=>n.text).join(' '),/80 kg × 14 er mer enn planen \(80 kg × 12\), så 10RM går opp fra 100/);
  // 90 kg i første sett, så ned til 75: 10RM går ned med en gang
  r=one([{t:12,w:90,d:12},{t:12,w:75,d:12},{t:12,w:75,d:12},{t:12,w:75,d:12}]);
  assert.equal(r.rm,93.5);assert.match(r.notes.map(n=>n.text).join(' '),/Du tok av vekt, så 10RM går ned fra 100 til 93,5 kg/);
  f.run(`S.active.idx=3;S.draft=buildSession(prog('hh12'),S.active);`);
  assert.equal(f.state('S.draft.ex[0].sets[0].w'),77.5);
});

test('Hybridprogram onboarding chooses 3–5 days, 8–16 weeks and one muscle focus',()=>{
  const f=fixture('hybrid');
  let view=f.run("vDetail(prog('hybrid'))");
  for(const txt of ['Hvor mange dager vil du trene?','Hvor lang skal syklusen være?','Hva vil du prioritere?','3 dager · 12 uker · Balansert','Arbeidsvekter i uke 1','nylig tungt sett','Uke 1: tung 3×5','Moderat 3×6','sett × 8–12 reps · ca. 3 RIR']) assert.match(view,new RegExp(txt));
  f.click('hycfg:days:5');f.click('hycfg:weeks:16');f.click('hycfg:focus:shoulders');
  assert.deepEqual(f.state('ui.hy'),{id:'hybrid',days:5,weeks:16,focus:'shoulders'});
  f.run("S.active=newInstance(prog('hybrid'))");
  assert.deepEqual(f.state('[S.active.cfg,S.active.total]'),[{days:5,weeks:16,focus:'shoulders'},80]);
});

test('Hybridprogram estimates week-one squat and bench from a recent set',()=>{
  const f=fixture('hybrid');
  f.run(`ui.hy={id:'hybrid',days:3,weeks:12,focus:'balanced'};
    ui.hyStart={id:'hybrid',main:{squat:{w:'100',r:'5'},bench:{w:'80',r:'5'}},weights:{}};
    S.active=newInstance(prog('hybrid'))`);
  assert.deepEqual(f.state("[S.active.hy['squat.heavy'].w,S.active.hy['squat.moderate'].w,S.active.hy['bench.heavy'].w,S.active.hy['bench.moderate'].w]"),[92.5,77.5,72.5,62.5]);
  const line=f.run("hyWeekOne('squat',ui.hyStart,S.active)");
  assert.match(line,/tung 3×5 på 92,5 kg/);assert.match(line,/Moderat 3×6 på 77,5 kg/);assert.match(line,/beregnet fra settet/);
});

test('Hybridprogram keeps 39 strength sets while focus redistributes six sets',()=>{
  const f=fixture('hybrid');
  f.run("ui.hy={id:'hybrid',days:3,weeks:12,focus:'chest'};S.active=newInstance(prog('hybrid'))");
  const week=f.state("[0,1,2].map(i=>{const a=clone(S.active);a.idx=i;return buildSession(prog('hybrid'),a)})");
  assert.equal(week.flatMap(s=>s.ex).reduce((n,e)=>n+e.sets.length,0),39);
  assert.deepEqual(week.map(s=>s.ex.find(e=>e.lift==='l_cable_crossover').sets.length),[2,2,2]);
  assert.deepEqual(week.map(s=>s.cond.title),['Rolig kondisjon','Maskinintervaller','Kontrollert EMOM 20']);
});

test('Hybridprogram uses upper/lower split and a conditioning-only fifth day',()=>{
  const f=fixture('hybrid');
  f.run("ui.hy={id:'hybrid',days:5,weeks:10,focus:'legs'};S.active=newInstance(prog('hybrid'))");
  const week=f.state("[0,1,2,3,4].map(i=>{const a=clone(S.active);a.idx=i;return buildSession(prog('hybrid'),a)})");
  assert.deepEqual(week.map(s=>s.day),['Overkropp A','Underkropp A','Overkropp B','Underkropp B','Rolig kondisjon']);
  assert.equal(week.flatMap(s=>s.ex).reduce((n,e)=>n+e.sets.length,0),39);
  assert.equal(week[4].ex.length,0);assert.equal(week[4].cond.min,40);
  assert.equal(week[1].ex.find(e=>e.lift==='l_leg_extensions').sets.length,2);
  assert.equal(week[1].ex.find(e=>e.lift==='l_seated_leg_curl').sets.length,3);
});

test('Hybridprogram maps every cycle length to deload weeks and a final evaluation week',()=>{
  const f=fixture('hybrid');
  for(const weeks of [8,9,10,11,12,13,14,15,16]){
    f.run(`ui.hy={id:'hybrid',days:3,weeks:${weeks},focus:'balanced'};S.active=newInstance(prog('hybrid'))`);
    const ends=f.state('hyCum(S.active.cfg)');
    for(const end of ends.slice(0,-1)){
      f.run(`S.active.idx=${(end-1)*3}`);assert.match(f.state("buildSession(prog('hybrid'),S.active).sub"),/lett uke/,`${weeks} uker, uke ${end}`);
    }
    f.run(`S.active.idx=${(weeks-1)*3}`);assert.match(f.state("buildSession(prog('hybrid'),S.active).sub"),/evaluering/,`${weeks} uker`);
  }
});

test('Hybridprogram double progression builds reps before adding weight',()=>{
  const f=fixture('hybrid');
  f.run("ui.hy={id:'hybrid',days:3,weeks:12,focus:'balanced'};S.active=newInstance(prog('hybrid'));S.draft=buildSession(prog('hybrid'),S.active)");
  f.run("S.draft.ex[0].sets.forEach(x=>x.d=5);S.draft.ex[0].rpe=7;globalThis.hyNotes=progressHybrid(prog('hybrid'),S.active,S.draft)");
  assert.equal(f.state("S.active.hy['squat.heavy'].r"),6);
  f.run("S.draft=buildSession(prog('hybrid'),S.active);S.draft.ex[0].sets.forEach(x=>x.d=7);S.draft.ex[0].rpe=7;globalThis.hyNotes=progressHybrid(prog('hybrid'),S.active,S.draft)");
  assert.equal(f.state("S.active.hy['squat.heavy'].w"),45);
  assert.equal(f.state("S.active.hy['squat.heavy'].r"),5);
  assert.match(f.state("hyNotes.map(x=>x.text).join(' ')"),/40 → 45 kg/);
});

test('Burgener Strength HQ is a 35-week program, not part of the workout bank',()=>{
  const f=fixture('burghq');
  assert.equal(f.state("prog('burghq').total"),140);
  assert.equal(f.state('BURGENER_HQ.weeks.length'),35);
  assert.equal(f.state('BURGENER_HQ.weeks.flatMap(w=>w.days).length'),140);
  assert.equal(f.state("(BANK||[]).filter(w=>w.t==='Burgener Strength').length"),0);
});

test('Burgener Strength HQ builds source sets from the four entered 1RMs',()=>{
  const f=fixture('burghq');
  assert.equal(f.state('S.draft.day'),'Dag 1');
  assert.equal(f.state('S.draft.sub'),'WEEK 1 · 2026-03-28');
  assert.equal(f.state('S.draft.ex[0].sets.length'),5);
  assert.deepEqual(f.state('S.draft.ex[0].sets.map(x=>[x.t,x.w])'),[[3,45],[3,45],[3,50],[3,50],[3,50]]);
  assert.match(f.run('S.draft.ex[0].hint'),/Daily warm-up for the snatch/);
  f.run('S.active.idx=139;S.draft=buildSession(prog(\'burghq\'),S.active)');
  assert.equal(f.state('S.draft.sub'),'WEEK 24 – BLOCK #3 · 2026-11-21');
  assert.equal(f.state('S.draft.day'),'Dag 4');
  assert.equal(f.state(`Array.from({length:140},(_,idx)=>{const a=clone(S.active);a.idx=idx;const s=buildSession(prog('burghq'),a);
    return s.ex.length>0&&s.ex.every(e=>e.sets.length>0&&e.sets.every(x=>Number.isFinite(x.t)&&Number.isFinite(x.w))) }).every(Boolean)`),true);
});
test('Sammen gives program sessions to times in calendar order, and a started time only takes one while you train',()=>{
  const f=fixture('hh12'), h=3600000;
  f.run(`S.draft=null; auth={user:{id:'me'}}; SX.part=[];
    SX.sess=[{id:'sat',owner:'me',kind:'fixed',starts_at:new Date(Date.now()-${h}).toISOString()},
      {id:'mon',owner:'me',kind:'fixed',starts_at:new Date(Date.now()+2*864e5).toISOString()},
      {id:'thu',owner:'me',kind:'fixed',starts_at:new Date(Date.now()+5*864e5).toISOString()},
      {id:'tue',owner:'me',kind:'fixed',starts_at:new Date(Date.now()+3*864e5).toISOString()}];`);
  const days=()=>f.state(`SX.sess.map(s=>[s.id,((mySessFor(s)||{}).day||'').split(' · ')[0]])`);
  assert.deepEqual(days(),[['sat',''],['mon','Dag 1'],['thu','Dag 3'],['tue','Dag 2']]);
  f.run(`S.draft=buildSession(prog('hh12'),S.active);S.draft.go=Date.now();`);
  assert.deepEqual(days(),[['sat','Dag 1'],['mon','Dag 2'],['thu','Dag 1'],['tue','Dag 3']]);
});
