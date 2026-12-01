const test = require('node:test');
const assert = require('node:assert/strict');
const {fixture} = require('./helpers/app-fixture.cjs');

// StrongLifts økt A: knebøy, benk, roing. Benk og roing kobles som supersett.
function superset() {
  const f = fixture();
  f.run('S.draft.ex.forEach(e=>{e.wuDone=[];e.wu=null;});');
  f.click('grpjoin:1:2');   // roing (2) kobles til benk (1)
  return f;
}
const cur = f => f.state('todayCurrent(S.draft)');
const tap = (f, ei) => { const si = f.state(`S.draft.ex[${ei}].sets.findIndex(x=>x.d==null)`); f.click(`set:${ei}:${si}`); };

test('superset: the sets alternate, 15 s to switch and full rest after the round', () => {
  const f = superset();
  assert.deepEqual(f.state('S.draft.ex.map(e=>e.lift)'), ['squat', 'bench', 'row']);
  assert.equal(f.state('S.draft.ex[1].grp'), f.state('S.draft.ex[2].grp'));
  assert.equal(f.state('grpLabel(S.draft,S.draft.ex[1])'), 'Supersett A1');
  assert.equal(f.state('grpLabel(S.draft,S.draft.ex[2])'), 'Supersett A2');
  f.run('S.draft.ex[0].sets.forEach(x=>x.d=x.t)');
  assert.equal(cur(f), 1);
  tap(f, 1);
  assert.equal(cur(f), 2, 'after bench comes row');
  assert.equal(f.state('ui.rest.total'), 15);
  assert.equal(f.state('ui.rest.lbl'), 'Til stangroing');
  tap(f, 2);
  assert.equal(cur(f), 1, 'next round starts with bench');
  assert.equal(f.state('ui.rest.total'), f.state('Math.round(Math.max(S.draft.ex[1].rest,S.draft.ex[2].rest)/10)*10'));
  assert.equal(f.state('ui.rest.lbl || null'), null);
});

test('superset: the 15 s switch is not scaled by Kortere or Lengre pause', () => {
  const f = superset();
  f.run('S.settings.restScale=1.25;S.draft.ex[0].sets.forEach(x=>x.d=x.t)');
  tap(f, 1);
  assert.equal(f.state('ui.rest.total'), 15);
});

test('superset: uneven sets, the one with more sets finishes alone with normal rest', () => {
  const f = superset();
  f.run('S.draft.ex[0].sets.forEach(x=>x.d=x.t);S.draft.ex[2].sets=S.draft.ex[2].sets.slice(0,2)');
  for (let k = 0; k < 2; k++) { tap(f, 1); tap(f, 2); }
  assert.equal(cur(f), 1);
  tap(f, 1);
  assert.equal(f.state('ui.rest.total'), f.state('Math.round(S.draft.ex[1].rest/10)*10'));
});

test('trisett: three exercises in turn', () => {
  const f = fixture();
  f.run('S.draft.ex.forEach(e=>{e.wu=null;});');
  f.click('grpjoin:0:1'); f.click('grpjoin:0:2');
  assert.equal(f.state('grpLabel(S.draft,S.draft.ex[2])'), 'Trisett A3');
  const order = [];
  for (let k = 0; k < 6; k++) { const c = cur(f); order.push(c); tap(f, c); }
  assert.deepEqual(order, [0, 1, 2, 0, 1, 2]);
});

test('taking an exercise out of the superset', () => {
  const f = superset();
  f.click('grpleave:2');
  assert.equal(f.state('S.draft.ex[1].grp || null'), null);
  assert.equal(f.state('S.draft.ex[2].grp || null'), null);
});

test('the workout card shows the superset, and both exercises in the round stay open', () => {
  const f = superset();
  f.run('S.draft.ex[0].sets.forEach(x=>x.d=x.t);S.draft.go=Date.now()');
  const h = f.run('vToday()');
  assert.match(h, /<span class="tag grp">Supersett A1<\/span>/);
  assert.match(h, /<span class="tag grp">Supersett A2<\/span>/);
  assert.doesNotMatch(h, /ex-line[^>]*>\s*<small>[^<]*Supersett A2/);
});

test('the exercise menu offers to link, and adding an exercise can join a superset with a set type', () => {
  const f = fixture();
  f.run('S.draft.go=Date.now()');
  assert.match(f.run('exGrpBox(S.draft,S.draft.ex[2],2)'), /Ta settene vekselvis med[\s\S]*data-a="grpjoin:1:2"/);
  f.run('exAdd("l_dumbbell_flyes",3,12,10,1,"drop")');
  const e = f.state('S.draft.ex.find(x=>x.lift==="l_dumbbell_flyes")');
  assert.ok(e, 'added');
  assert.equal(e.st, 'drop');
  assert.equal(e.sets.length, 5);
  assert.deepEqual(e.sets.slice(3).map(x => x.sub), ['drop', 'drop']);
  assert.equal(f.state('S.draft.ex.findIndex(x=>x.lift==="l_dumbbell_flyes")'), 2, 'placed right after bench');
  assert.equal(f.state('S.draft.ex[1].grp'), e.grp);
});

test('dropsett: after the last set the drops follow with no rest, and the superset waits', () => {
  const f = fixture();
  f.run('S.draft.ex.forEach(e=>{e.wu=null;});S.draft.ex[0].sets.forEach(x=>x.d=x.t);exAdd("l_dumbbell_flyes",2,12,10,1,"drop");S.draft.go=Date.now()');
  const fl = f.state('S.draft.ex.findIndex(x=>x.lift==="l_dumbbell_flyes")');
  tap(f, 1); tap(f, fl); tap(f, 1);
  assert.equal(cur(f), fl);
  tap(f, fl);   // last main set
  assert.equal(f.state('ui.rest'), null, 'no rest before the drop');
  assert.equal(cur(f), fl, 'stays on the same exercise for the drops');
  assert.match(f.run('vToday()'), /Dropp: rett ned til 8 kg, så mange du klarer/);
  tap(f, fl); tap(f, fl);
  assert.equal(f.state('S.draft.ex[' + fl + '].sets.every(x=>x.d!=null)'), true);
});

test('myo-reps: an activation set, then mini sets with 20 s rest', () => {
  const f = fixture();
  f.run('S.draft.ex.forEach(e=>{e.wu=null;});exAdd("l_dumbbell_flyes",4,15,10,-1,"myo")');
  const fl = f.state('S.draft.ex.findIndex(x=>x.lift==="l_dumbbell_flyes")');
  assert.deepEqual(f.state(`S.draft.ex[${fl}].sets.map(x=>x.t)`), [15, 4, 4, 4]);
  f.run('S.draft.ex.slice(0,' + fl + ').forEach(e=>e.sets.forEach(x=>x.d=x.t))');
  tap(f, fl);
  assert.equal(f.state('ui.rest.total'), 20);
  assert.equal(f.state('ui.rest.lbl'), 'Minisett');
});

test('set types shape the sets: AMRAP, top set + backoff and pyramid', () => {
  const f = fixture();
  const sets = st => f.state(`applySt(${JSON.stringify(st)},'bench',mk(4,5,100)).map(x=>[x.t,x.w,!!x.am])`);
  assert.deepEqual(sets('amrap').map(x => x[2]), [false, false, false, true]);
  assert.deepEqual(sets('top').map(x => x[1]), [100, 90, 90, 90]);
  assert.deepEqual(sets('pyr').map(x => [x[0], x[1]]), [[11, 85], [9, 90], [7, 95], [5, 100]]);
  assert.deepEqual(f.state(`stCore('top',applySt('top','bench',mk(4,5,100))).map(x=>x.w)`), [100]);
  assert.deepEqual(f.state(`stCore('pyr',applySt('pyr','bench',mk(4,5,100))).map(x=>x.t)`), [5]);
});

// Eget program med supersett og settyper
const UP = {id: 'u_ss', name: 'Supersett', sched: {mode: 'rot', per: 2, wd: [0, null, 1, null, null, null, null]}, days: [
  {name: 'A', ex: [{lift: 'squat', sets: 4, reps: 5, rule: 'linear', inc: 2.5, rest: 180, st: 'top'},
    {lift: 'bench', sets: 3, reps: 8, hi: 12, rule: 'double', inc: 2.5, rest: 120},
    {lift: 'row', sets: 3, reps: 10, hi: 15, rule: 'double', inc: 2.5, rest: 90, link: true, tempo: '3-1-1-0'}]}]};
function userProg() {
  const f = fixture();
  f.run(`S.userProgs={u_ss:${JSON.stringify(UP)}};S.active=newInstance(prog('u_ss'));Object.values(S.active.lifts).forEach(x=>x.w=60);S.draft=buildSession(prog('u_ss'),S.active);`);
  return f;
}

test('own program: Supersett med øvelsen over groups the exercises, and tempo shows on the card', () => {
  const f = userProg();
  assert.equal(f.state('S.draft.ex[1].grp'), f.state('S.draft.ex[2].grp'));
  assert.equal(f.state('S.draft.ex[0].grp || null'), null);
  assert.equal(f.state('S.draft.ex[2].tempo'), '3-1-1-0');
  assert.deepEqual(f.state('S.draft.ex[0].sets.map(x=>x.w)'), [60, 55, 55, 55]);   // toppsett + backoff 10 % (rundet)
  f.run('S.draft.go=Date.now();S.draft.ex[0].sets.forEach(x=>x.d=x.t)');
  assert.match(f.run('vToday()'), /Tempo: 3-1-1-0/);
});

test('own program: top set progression follows the top set, missed backoff reps do not count', () => {
  const f = userProg();
  f.run('S.draft.ex.forEach(e=>e.sets.forEach(x=>x.d=x.t));S.draft.ex[0].sets[3].d=2;finish();');
  assert.equal(f.state('S.active.lifts["squat.l5"].w'), 62.5);
});

test('own program editor: set type, tempo and link are saved and survive sharing', () => {
  const f = userProg();
  f.run(`peOpen(clone(UP_()['u_ss']),'u_ss')`.replace('UP_()', 'UP()'));
  f.run('peAct(["st","0","1","myo"])');
  assert.equal(f.state('ui.pe.d.days[0].ex[1].st'), 'myo');
  f.run('peAct(["st","0","1","normal"])');
  assert.equal(f.state('ui.pe.d.days[0].ex[1].st || null'), null);
  assert.match(f.run('vProgEdit()'), /Supersett med benkpress/);
  const c = f.state(`cleanProg(Object.assign(exportProg(UP()['u_ss']),{days:[{name:'A',ex:[{lift:'squat',sets:3,reps:5,rule:'linear',inc:2.5,rest:120,link:true,st:'drop',tempo:'<b>3-1</b>'},{lift:'bench',sets:3,reps:5,rule:'linear',inc:2.5,rest:120,link:true,st:'nope'}]}]}))`);
  assert.equal(c.days[0].ex[0].link, undefined, 'the first exercise has nothing above it');
  assert.equal(c.days[0].ex[0].st, 'drop');
  assert.equal(c.days[0].ex[0].tempo, 'b3-1/b');
  assert.equal(c.days[0].ex[1].link, true);
  assert.equal(c.days[0].ex[1].st, undefined);
});

test('Endre øvelse → Supersett can search the library, and the pick opens Legg til øvelse with the superset chosen', () => {
  const f = fixture();
  f.run('S.draft.go=Date.now()');
  const box = f.run('exGrpBox(S.draft,S.draft.ex[1],1)');
  assert.match(box, /Eller søk etter en ny øvelse[\s\S]*id="exGrpQ"[^>]*data-exgrp="1"/);
  const res = f.run('exAddRes("flies",1)');
  assert.match(res, /data-a="exgrppick:1:l_dumbbell_flyes"/);
  assert.match(res, /data-a="exgrpown:1"/);
  f.click('exgrppick:1:l_dumbbell_flyes');
  assert.deepEqual(f.state('[ui.exAdd.T,ui.exAdd.g]'), ['l_dumbbell_flyes', 1]);
  assert.match(f.run('exAddBox(S.draft)'), /<option value="1" selected>Benkpress/);
  // The search is there even when there is nothing else in the workout to link to
  f.run('S.draft.ex.forEach((e,i)=>{if(i!==1)e.sets.forEach(x=>x.d=x.t)})');
  assert.match(f.run('exGrpBox(S.draft,S.draft.ex[1],1)'), /Søk etter en øvelse å ta i supersett med/);
});

test('Legg til øvelse: a superset of two new exercises, the second is searched after the first is added', () => {
  const f = fixture();
  f.run('S.draft.go=Date.now()');
  f.click('exadd'); f.click('exaddpick:l_dumbbell_flyes');
  assert.match(f.run('exAddBox(S.draft)'), /<option value="new">\+ En ny øvelse/);
  const field = (id, value) => f.nodes.set(id, {value, focus(){}, dataset: {}});
  field('#exAddN', '3'); field('#exAddR', '12'); field('#exAddW', '10'); field('#exAddSt', 'normal'); field('#exAddG', 'new');
  f.click('exaddgo');
  const j = f.state('S.draft.ex.findIndex(x=>x.lift==="l_dumbbell_flyes")');
  assert.ok(j > -1, 'the first is added');
  assert.deepEqual(f.state('[ui.exAdd.T,ui.exAdd.g]'), [null, j]);
  assert.match(f.run('exAddBox(S.draft)'), /Velg øvelsen som skal i supersett med flies med manualer/);
  f.click('exaddpick:l_triceps_pushdown');
  assert.match(f.run('exAddBox(S.draft)'), new RegExp(`<option value="${j}" selected>Flies med manualer`));
  field('#exAddG', String(j)); field('#exAddW', '20');
  f.click('exaddgo');
  const k = f.state('S.draft.ex.findIndex(x=>x.lift==="l_triceps_pushdown")');
  assert.equal(k, j + 1);
  assert.equal(f.state(`S.draft.ex[${j}].grp`), f.state(`S.draft.ex[${k}].grp`));
  assert.equal(f.state(`grpLabel(S.draft,S.draft.ex[${k}])`), 'Supersett A2');
});
