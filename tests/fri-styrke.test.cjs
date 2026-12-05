const test = require('node:test');
const assert = require('node:assert/strict');
const {fixture} = require('./helpers/app-fixture.cjs');

// Fri økt: styrke kan logges uten program, som en engangsøkt som ikke rører programmet.
test('a free strength session can be logged without a program', () => {
  const f = fixture();
  f.run(`S.active=null;S.draft=null;ui.tab='today';ui.free=true;ui.freeNote='';`);
  assert.match(f.run('vFree()'), /data-a="freelift">\+ Legg til øvelse/);
  f.click('freelift');
  assert.equal(f.state('ui.free'), false);
  assert.equal(f.state('S.draft.day'), 'Fri økt');
  let h = f.run('vToday()');
  assert.match(h, /Legg til første øvelse/);
  assert.match(h, /class="box ex-sw ex-add"/);   // søket etter øvelse står åpent
  f.run(`exAdd('squat',3,5,60)`);
  assert.equal(f.state('S.draft.ex[0].tag'), '');
  assert.match(f.run('vToday()'), /data-a="exadd">\+ Legg til øvelse/);
  f.run(`S.draft.ex[0].sets.forEach(x=>x.d=5);finish()`);
  assert.equal(f.state('S.draft'), null);
  assert.match(f.run('vToday()'), /Fri økt fullført/);   // oppsummeringen vises også uten program
  assert.equal(f.state('S.history[0].day'), 'Fri økt');
  assert.equal(f.state('S.history[0].ex[0].lift'), 'squat');
  assert.equal(f.state('!!S.history[0].free'), false);   // teller som styrke i loggen og i Fremgang
  assert.equal(f.state('isStrength(S.history[0])'), true);
});

test('a free strength session leaves the program and a started session alone', () => {
  const f = fixture();
  f.run(`render();S.draft.go=Date.now();S.draft.ex[0].sets[0].d=5;ui.free=true;ui.freeNote='';`);
  const idx = f.state('S.active.idx'), day = f.state('S.draft.day'), w = f.state('S.active.lifts.squat.w');
  f.click('freelift');
  assert.equal(f.state('S.parked.day'), day);
  f.run(`exAdd('bench',1,5,50);S.draft.ex[0].sets[0].d=5;finish()`);
  assert.equal(f.state('S.draft.day'), day);          // din egen økt er tilbake
  assert.equal(f.state('S.draft.ex[0].sets[0].d'), 5);
  assert.equal(f.state('S.active.idx'), idx);
  assert.equal(f.state('S.active.lifts.squat.w'), w);
});

test('a metcon chosen in the free session comes along into the strength session', () => {
  const f = fixture();
  f.run(`S.active=null;S.draft=null;ui.free=true;ui.freeNote='Lett dag';ui.freeWod={id:'x',navn:'Fran',tekst:'21-15-9',resultat:''};`);
  f.click('freelift');
  assert.equal(f.state('S.draft.wod.navn'), 'Fran');
  assert.equal(f.state('S.draft.note'), 'Lett dag');
  assert.equal(f.state('ui.freeWod'), null);
});
