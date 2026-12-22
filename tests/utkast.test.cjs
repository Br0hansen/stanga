const test = require('node:test');
const assert = require('node:assert/strict');
const {fixture} = require('./helpers/app-fixture.cjs');

// Utkast i Lag eget program: arbeidet lagres underveis og kan åpnes igjen en annen dag.
const drafts = f => f.state('Object.entries(PD())');
const stored = f => JSON.parse([...f.storage.entries()].find(([, v]) => v.includes('"progDrafts"'))[1]).progDrafts;
const start = () => { const f = fixture(); f.click('pe:new'); return f; };
const addSquat = f => f.click('pe:addex:0:' + f.run(`EXLIB.findIndex(r => libKey(r) === 'squat')`));
const program = f => { f.run(`peAct(['new']);ui.pe.d.name='Mitt';ui.pe.d.days[0].ex.push(peDefaults('squat'));peAct(['save']);`); return f.state('Object.keys(UP())')[0]; };

test('opening the builder and leaving again makes no draft', () => {
  const f = start();
  f.click('pe:cancel');
  assert.equal(drafts(f).length, 0);
});

test('work is stored as you go, also when you only type or switch tab', () => {
  const f = start();
  f.input({pe: 'name'}, 'Vinter');
  addSquat(f);
  f.click('tab:today');
  const [d] = Object.values(stored(f));
  assert.equal(d.d.name, 'Vinter');
  assert.equal(d.d.days[0].ex[0].lift, 'squat');
  assert.equal(f.state('Object.keys(UP()).length'), 0);   // ikke et program ennå
});

test('a draft survives a restart, opens where you left it and becomes one program', () => {
  const f = start();
  f.input({pe: 'name'}, 'Vinter'); addSquat(f);
  f.click('pe:draft');
  assert.equal(f.state('ui.detail'), 'library');
  f.run('S = load(); ui.pe = null;');
  f.advance(3 * 864e5);
  assert.match(f.run('vMine(null)'), /Utkast<\/h2>[\s\S]*<b>Vinter<\/b><small>Nytt program · 1 økt · 1 øvelse<\/small>/);
  const key = drafts(f)[0][0];
  f.click('pe:resume:' + key);
  f.click('pe:sets:0:0:1');
  assert.equal(drafts(f).length, 1);
  f.click('pe:save');
  assert.equal(drafts(f).length, 0);
  const [p] = f.state('Object.values(UP())');
  assert.equal(p.name, 'Vinter'); assert.equal(p.days[0].ex[0].sets, 4);
});

test('an empty program cannot be stored as a draft', () => {
  const f = start();
  f.click('pe:draft');
  assert.equal(drafts(f).length, 0);
  assert.match(f.run('vProgEdit()'), /Gi programmet et navn eller legg til en øvelse først/);
});

test('changing a program leaves the program alone until you save', () => {
  const f = fixture(), id = program(f);
  f.click('pe:edit:' + id); f.click('pe:sets:0:0:1'); f.click('pe:cancel');
  assert.equal(f.state(`UP()['${id}'].days[0].ex[0].sets`), 3);
  assert.match(f.run(`vUserActs(prog('${id}'))`), /Fortsett på utkastet/);
  f.click('pe:edit:' + id);
  assert.equal(f.state('ui.pe.d.days[0].ex[0].sets'), 4);
  f.click('pe:save');
  assert.equal(f.state(`UP()['${id}'].days[0].ex[0].sets`), 4);
  assert.equal(drafts(f).length, 0);
});

test('putting everything back removes the draft, and Forkast drops the changes', () => {
  const f = fixture(), id = program(f);
  f.click('pe:edit:' + id); f.click('pe:sets:0:0:1'); f.click('pe:sets:0:0:-1');
  assert.equal(drafts(f).length, 0);
  f.click('pe:sets:0:0:1'); f.click('pe:confirm:drop');
  assert.match(f.run('vProgEdit()'), /Programmet blir som det var/);
  f.click('pe:drop');
  assert.equal(drafts(f).length, 0);
  assert.equal(f.state(`UP()['${id}'].days[0].ex[0].sets`), 3);
});

test('several drafts are kept apart, and an unchanged copy can be stored', () => {
  const f = fixture(), id = program(f);
  f.click('pe:copy:' + id); f.click('pe:draft');
  f.click('pe:new'); f.input({pe: 'name'}, '<b>To</b>'); f.click('pe:cancel');
  assert.deepEqual(drafts(f).map(x => x[1].d.name).sort(), ['<b>To</b>', 'Mitt (kopi)']);
  assert.doesNotMatch(f.run('vMine(null)'), /<b><b>To/);
});

test('deleting a program works from its page and takes the draft with it', () => {
  const f = fixture(), id = program(f);
  f.click('pe:edit:' + id); f.click('pe:sets:0:0:1'); f.click('pe:cancel');
  f.click('pe:del:' + id);
  assert.equal(f.state(`UP()['${id}'].gone`), true);
  assert.equal(drafts(f).length, 0);
});

test('turning off the light week in a saved program sticks', () => {
  const f = fixture(), id = program(f);
  f.run(`UP()['${id}'].deload = true;`);
  f.click('pe:edit:' + id); f.run('delete ui.pe.d.deload;'); f.click('pe:save');
  assert.equal(f.state(`UP()['${id}'].deload || false`), false);
});

test('Oppsett has a button that edits the active program, only for your own programs', () => {
  const f = fixture();
  f.run(`ui.tab='plan';ui.detail=null;ui.programTab='setup';`);
  assert.doesNotMatch(f.run('vPlanTab()'), /pe:edit/);   // StrongLifts
  const id = program(f);
  f.run(`S.active=newInstance(prog('${id}'));ui.detail=null;ui.stack=[];ui.programTab='setup';`);
  assert.match(f.run('vPlanTab()'), new RegExp('<button class="btn" data-a="pe:edit:' + id + '">Endre programmet<'));
  f.click('pe:edit:' + id); f.click('pe:sets:0:0:1'); f.click('pe:cancel');
  assert.match(f.run('vPlanTab()'), />Fortsett på utkastet</);
});
