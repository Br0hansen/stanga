const test = require('node:test');
const assert = require('node:assert/strict');
const {fixture} = require('./helpers/app-fixture.cjs');
const idle = () => { const f = fixture(); f.run("S.draft.go=null;ui.tab='today';news=newsLoad()"); return f; };

test('an existing user sees the news once', () => {
  const f = idle();
  f.storage.delete('stanga.news'); f.run('news=newsLoad()');
  assert.equal(f.run('newsShow()'), true);
  assert.match(f.run('newsHTML()'), /Lag en metcon[\s\S]*Skjønner/);
  f.click('newsok');
  assert.equal(f.run('newsShow()'), false);
  assert.equal(f.state('newsLoad().length'), 0, 'still gone after a reload');
});

test('only news newer than the last seen version is shown', () => {
  const f = idle();
  f.run("NEWS.unshift([900,'Ny','Tekst'])");
  f.storage.set('stanga.news', '899');
  assert.deepEqual(f.state('newsLoad().map(n=>n[0])'), [900]);
});

test('a new user gets no news, also not after starting a program', () => {
  const f = fixture();
  f.storage.delete('stanga.news');
  f.run('S=fresh()');
  assert.equal(f.state('newsLoad().length'), 0);
  f.run("S.active=newInstance(prog('sl5x5'))");
  assert.equal(f.state('newsLoad().length'), 0);
});

test('the news waits while a workout is running and stays off other screens', () => {
  const f = idle();
  f.storage.delete('stanga.news'); f.run('news=newsLoad();S.draft.go=Date.now()');
  assert.equal(f.run('newsShow()'), false);
  f.run("S.draft.go=null;ui.tab='plan'");
  assert.equal(f.run('newsShow()'), false);
  f.run("ui.tab='today'");
  assert.equal(f.run('newsShow()'), true);
});

test('news is newest first and never ahead of the app version', () => {
  const f = fixture(), v = f.state('NEWS.map(n=>n[0])');
  assert.deepEqual(v, [...v].sort((a, b) => b - a));
  assert.ok(v[0] <= f.state('APP_VERSION'));
});
