const test = require('node:test');
const assert = require('node:assert/strict');
const {fixture} = require('./helpers/app-fixture.cjs');

// En omlasting: alt i minnet (ui.rest) er borte, og det som er lagret, hentes fram igjen
const reload = f => f.run('ui.rest=null;restSaved=undefined;restLoad();');
const left = f => f.state('ui.rest&&Math.round((ui.rest.end-Date.now())/1000)');

test('the rest timer goes on after a reload, with the time that has passed taken off', () => {
  const f = fixture();
  f.run("startRest(90,true,'Til roing')"); f.advance(30000); reload(f);
  assert.equal(left(f), 60);
  assert.equal(f.state('ui.rest.lbl'), 'Til roing');
  assert.equal(f.state('ui.rest.total'), 90);
});

test('+30 is kept, and a rest you ended does not come back', () => {
  const f = fixture();
  f.run('startRest(90,true)'); f.click('restadd:30'); f.run('updateRest()'); reload(f);
  assert.equal(left(f), 120);
  f.click('skip'); reload(f);
  assert.equal(f.state('ui.rest'), null);
});

test('the rest belongs to its own session', () => {
  const f = fixture();
  f.run('startRest(90,true);S.draft.started+=1;'); reload(f);
  assert.equal(f.state('ui.rest'), null);
});

test('a broken value in storage does not stop the app', () => {
  const f = fixture();
  f.storage.set('stanga.v1.rest', '{"s":'); reload(f);
  assert.equal(f.state('ui.rest'), null);
});
