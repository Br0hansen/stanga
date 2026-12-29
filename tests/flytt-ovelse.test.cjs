const test = require('node:test');
const assert = require('node:assert/strict');
const {fixture} = require('./helpers/app-fixture.cjs');

const lifts = f => f.state('S.draft.ex.map(e=>e.lift)');
const doAll = f => f.run('S.draft.ex.forEach(e=>{e.sets.forEach(x=>x.d=x.t);e.rpe=7;e.q="god";})');

test('move: the next exercise becomes the current one, and logged sets follow', () => {
  const f = fixture();
  assert.deepEqual(lifts(f), ['squat', 'bench', 'row']);
  f.run('S.draft.ex[0].sets[0].d=5');
  f.click('exmove:1:-1');
  assert.deepEqual(lifts(f), ['bench', 'squat', 'row']);
  assert.equal(f.state('todayCurrent(S.draft)'), 0);
  assert.equal(f.state('S.draft.ex[1].sets[0].d'), 5);
  f.click('exmove:0:-1'); f.click('exmove:2:1');
  assert.deepEqual(lifts(f), ['bench', 'squat', 'row'], 'the ends do nothing');
});

test('move: a superset moves as one block, and swaps places inside', () => {
  const f = fixture();
  f.click('grpjoin:1:2');
  f.click('exmove:1:-1');
  assert.deepEqual(lifts(f), ['bench', 'row', 'squat']);
  f.click('exmove:0:1');
  assert.deepEqual(lifts(f), ['row', 'bench', 'squat']);
  f.click('exmove:2:-1');
  assert.deepEqual(lifts(f), ['squat', 'row', 'bench']);
});

test('move: removed and swapped exercises come back in the new order', () => {
  const f = fixture();
  f.run('exRemove(2)');
  f.click('exmove:1:-1');
  f.click('exback:0');
  assert.deepEqual(lifts(f), ['bench', 'squat', 'row']);
  const g = fixture();
  g.run('exSwap(1,"ohp",30)');
  g.click('exmove:1:-1');
  g.run('exUnswap(0)');
  assert.deepEqual(lifts(g), ['bench', 'squat', 'row']);
});

test('move: the program state after the session is the same in every program', () => {
  const ids = fixture().state('PROGRAMS.map(p=>p.id)');
  let n = 0;
  for (const id of ids) {
    const end = move => {
      let f; try { f = fixture(id); } catch (e) { return null; }
      if (f.state('S.draft.ex.length') < 2) return null;
      const startedAt = 1; f.run(`S.active.startedAt=${startedAt}`);
      if (move) { f.run('exMove(S.draft.ex.length-1,-1)'); f.run('exMove(0,1)'); }
      doAll(f); f.run('finish()');
      return f;
    };
    const a = end(false); if (!a) continue;
    const b = end(true); n++;
    assert.deepEqual(b.state('S.active'), a.state('S.active'), id);
    // Økta kan fortsatt regnes ut på nytt fra loggen når programmet støtter det
    const redo = f => f.state('!!leRedo(S.history[0],clone(S.history[0].ex))');
    assert.equal(redo(b), redo(a), id + ': redo');
  }
  assert.ok(n > 5, 'programs tested: ' + n);
});

test('move: the log keeps the order you trained in', () => {
  const f = fixture();
  f.click('exmove:1:-1'); doAll(f); f.run('finish()');
  assert.deepEqual(f.state('S.history[0].ex.map(e=>e.lift)'), ['bench', 'squat', 'row']);
});
