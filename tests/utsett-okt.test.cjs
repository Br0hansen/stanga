const test = require('node:test');
const assert = require('node:assert/strict');
const {fixture} = require('./helpers/app-fixture.cjs');

// «Hopp over økta» utsetter: økta står først neste gang, og programmet er urørt.
const DAY = 864e5;
const idle = id => { const f = fixture(id); f.run('S.draft=null;vToday();'); return f; };
const bare = f => f.state('(({putOff, wkHold, ...a}) => a)(S.active)');

test('skipping postpones: same session next time, nothing in the log, in every program', () => {
  for (const id of fixture().state('PROGRAMS.map(p => p.id)')) {
    const f = idle(id), before = bare(f), ex = f.state('S.draft.ex'), day = f.state('S.draft.day');
    assert.match(f.run('vToday()'), /data-a="confirm:postpone">Hopp over økta/, id);
    f.click('confirm:postpone');
    assert.match(f.run('vToday()'), /Utsette [\s\S]*data-a="postpone">Ja, utsett/, id);
    f.click('postpone');
    assert.match(f.run('vToday()'), /er utsatt<\/b>[\s\S]*data-a="startday"/, id);
    assert.deepEqual(bare(f), before, id);
    assert.deepEqual(f.state('S.draft.ex'), ex, id);
    assert.equal(f.state('S.draft.day'), day, id);
    assert.equal(f.state('S.history.length'), 0, id);
  }
});

test('the message is gone the next day, and when you start anyway', () => {
  const f = idle();
  f.click('postpone'); f.advance(DAY);
  assert.doesNotMatch(f.run('vToday()'), /er utsatt<\/b>/);
  assert.match(f.run('vToday()'), /confirm:postpone/);
  f.click('postpone'); f.click('startday');
  assert.equal(f.state('!!S.active.putOff'), false);
});

test('what you planned stays when the session is not started', () => {
  const f = idle();
  f.run(`S.draft.note='ta med belte';S.draft.ex[0].sets[0].w=55;`);
  f.click('postpone'); f.run('vToday()');
  assert.equal(f.state('S.draft.note'), 'ta med belte'); assert.equal(f.state('S.draft.ex[0].sets[0].w'), 55);
});

test('a started session is cleared, and the box says so first', () => {
  const f = fixture(); f.warm(); f.click('next:0'); f.click('confirm:postpone');
  assert.match(f.run('vToday()'), /Settene fra i dag slettes\. Økta står klar neste gang/);
  f.click('postpone'); f.run('vToday()');
  assert.equal(f.state('!!S.draft.go'), false);
  assert.ok(f.state('S.draft.ex.every(e => e.sets.every(x => x.d == null))'));
  assert.equal(f.state('S.active.idx'), 0); assert.equal(f.state('S.history.length'), 0);
});

test('moving on without the session is still possible', () => {
  const f = idle();
  f.click('postpone');
  assert.match(f.run('vToday()'), /data-a="confirm:skipday">Gå videre uten å ta den/);
  f.click('confirm:skipday'); f.click('skipday'); f.run('vToday()');
  assert.equal(f.state('S.active.idx'), 1); assert.equal(f.state('S.history[0].skipped'), true);
  assert.equal(f.state('!!S.active.putOff'), false);
});

// Faste ukedager: mandag A, onsdag B, fredag C. Klokka settes til en onsdag.
const week = () => {
  const f = fixture();
  f.advance((2 - f.run('wdOf(Date.now())') + 7) % 7 * DAY);
  f.run(`peAct(['new']);ui.pe.d.name='Uke';ui.pe.d.days=['A','B','C'].map(name=>({name,ex:[peDefaults('squat')]}));
    ui.pe.d.sched={mode:'week',wd:[0,null,1,null,2,null,null]};peAct(['save']);
    S.active=newInstance(prog(Object.keys(UP())[0]));S.draft=null;ui.tab='today';ui.detail=null;vToday();`);
  assert.equal(f.state('S.draft.day'), 'B');
  return f;
};
const dayOf = f => { f.run('vToday()'); return f.state('S.draft.day'); };

test('fixed weekdays: an untouched session goes out, a postponed one stays until it is taken', () => {
  const a = week(); a.advance(DAY);
  assert.equal(dayOf(a), 'C');   // som før
  const f = week();
  f.click('postpone'); f.advance(DAY);
  assert.equal(dayOf(f), 'B');
  assert.match(f.run('vToday()'), /Utsatt økt[\s\S]*sto på onsdag/);
  assert.deepEqual(f.state(`simulate(prog(S.active.programId),S.active,3).map(x=>x.s.day)`), ['B', 'C', 'A']);
  f.run('S.draft.ex.forEach(e=>e.sets.forEach(x=>{x.d=x.t;}));'); f.click('startday'); f.click('finish'); f.run('ui.summary=null;');
  assert.equal(dayOf(f), 'C');   // torsdag: fredagens økt er neste
  assert.equal(f.state('S.active.wkHold == null'), true);
});

test('fixed weekdays: ending without saving keeps the session too', () => {
  const f = week();
  f.click('startday'); f.click('discard'); f.advance(DAY);
  assert.equal(dayOf(f), 'B');
});

test('fixed weekdays: moving on releases the postponed session', () => {
  const f = week();
  f.click('postpone'); f.advance(DAY); f.run('vToday()'); f.click('skipday');
  assert.equal(dayOf(f), 'C');
});
