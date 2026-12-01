/* Progresjonssjekk for alle programmer.
   Hvert program i PROGRAMS kjøres gjennom (opptil 48 økter) med tre utøvere:
     følg  – tar alle reps på planvekta
     slå   – tar mer vekt der appen har − og + (ellers flere reps), og får alle repsene
     bom   – mangler to reps i hvert sett
   og så sjekkes reglene under. Et nytt program i PROGRAMS blir sjekket automatisk.
   Bryter et nytt program en regel med vilje (for eksempel fast prosent fra et ark), legges det i UNNTAK med en grunn.

   Reglene:
   1. Ingen krasj, og ingen vekter som er NaN eller negative, gjennom hele programmet.
   2. Samme økt: slå ≥ følg ≥ bom. Å gjøre det bedre gir aldri lettere vekt enn å følge planen, og bom gir aldri tyngre.
   3. Slår du planen, er neste gang med samme øvelse ikke lettere enn det du løftet, med mindre planen selv går ned
      (bølge, lett uke): da kan den gå like mye ned i prosent. Lette uker, deload, taper, test, teknikk og eksplosive sett
      er unntatt. Dette er regelen Hybrid Hypertrophy brøt før versjon 132 (25 kg × 12 ble 22,5 kg × 10). */
const test = require('node:test');
const assert = require('node:assert/strict');
const {fixture} = require('./helpers/app-fixture.cjs');

// Programmer der regel 3 ikke gjelder, med grunn. Regel 1 og 2 gjelder alle.
const UNNTAK = {
  burghq: 'Prosentene kommer fra de publiserte Burgener-ukene og regnes fra 1RM. Vekta du justerer i økta, endrer ikke prosentene.'
};
const LETT = /deload|lett uke|taper|retest|test|max out|stevne|teknikk|evaluering|eksplosiv/i;

// Egne programmer: ett med hver regel, og ett med hver settype og supersett (link), så de også sjekkes
const EGET = {id: 'u_progsjekk', name: 'Progresjonssjekk', sched: {mode: 'rot', per: 3, wd: [0, null, 1, null, 2, null, null]}, days: [
  {name: 'A', ex: [{lift: 'squat', sets: 3, reps: 5, rule: 'linear', inc: 2.5, rest: 180}, {lift: 'bench', sets: 3, reps: 8, hi: 12, rule: 'double', inc: 2.5, rest: 120},
    {lift: 'row', sets: 5, reps: 3, hi: 7, rule: 'stage', inc: 2.5, rest: 120}]},
  {name: 'B', ex: [{lift: 'deadlift', sets: 3, reps: 5, rule: 'wave', inc: 5, rest: 180}, {lift: 'ohp', sets: 3, reps: 8, rule: 'fixed', inc: 2.5, rest: 120},
    {lift: 'pulldown', sets: 3, reps: 10, hi: 15, rule: 'double', inc: 2.5, rest: 90}]}]};
const SETTYPER = {id: 'u_settyper', name: 'Settyper', sched: {mode: 'rot', per: 2, wd: [0, null, 1, null, null, null, null]}, deload: true, days: [
  {name: 'A', ex: [{lift: 'squat', sets: 4, reps: 5, rule: 'linear', inc: 2.5, rest: 180, st: 'top'}, {lift: 'bench', sets: 4, reps: 6, rule: 'linear', inc: 2.5, rest: 150, st: 'pyr'},
    {lift: 'row', sets: 3, reps: 8, hi: 12, rule: 'double', inc: 2.5, rest: 90, st: 'amrap', link: true}, {lift: 'pulldown', sets: 3, reps: 10, hi: 15, rule: 'double', inc: 2.5, rest: 90, link: true, tempo: '3-1-1-0'}]},
  {name: 'B', ex: [{lift: 'deadlift', sets: 3, reps: 5, rule: 'stage', inc: 5, rest: 180, st: 'amrap'}, {lift: 'ohp', sets: 3, reps: 8, hi: 12, rule: 'double', inc: 2.5, rest: 90, st: 'drop'},
    {lift: 'dbrow', sets: 4, reps: 12, hi: 20, rule: 'double', inc: 2.5, rest: 90, st: 'myo', link: true}]}]};
const EGNE = [EGET, SETTYPER];

function run(id, persona) {
  const f = fixture();
  f.run(`globalThis.P=${JSON.stringify(persona)};S.userProgs=${JSON.stringify(Object.fromEntries(EGNE.map(u => [u.id, u])))};`);
  return JSON.parse(f.run(`(() => {
    const p = prog(${JSON.stringify(id)}); S.history = [];
    S.maxes = {squat:100, bench:70, deadlift:120, ohp:45, row:60, clean:70, snatch:55, cj:75, frontsquat:85, s2oh:60};
    const a = newInstance(p); S.active = a;
    // Egne programmer krever startvekter når du aktiverer. Her får alle 40 kg (0 kg ekstra på kroppsvekt).
    if (p.prog === 'user') Object.keys(a.lifts).forEach(k => { const L = LIFTS[a.lifts[k].lift || k.split('.')[0]] || {}; if (!(a.lifts[k].w > 0) && !L.bw) a.lifts[k].w = 40; if (a.tm && k in a.tm && !(a.tm[k] > 0)) a.tm[k] = 40; });
    const out = [], N = Math.min(totalOf(p, a) || 36, 48);
    for (let n = 0; n < N; n++) {
      let s;
      try { s = buildSession(p, a); } catch (err) { out.push({n, err: 'buildSession: ' + err.message}); break; }
      const rows = [];
      let bad = '';
      s.ex.forEach(e => {
        const L = LIFTS[e.lift] || {}, plan = Math.max(...e.sets.map(x => x.w));
        if (!e.sets.length) bad = e.lift + ' har ingen sett';
        e.sets.forEach(x => { if (!Number.isFinite(x.w) || x.w < 0 || !Number.isFinite(x.t)) bad = e.lift + ': vekt ' + x.w + ', reps ' + x.t; });
        e.sets.forEach(x => {
          if (!(x.w > 0) && !L.bw && !e.hpc) x.w = 40;   // «finn vekta»: alle tre starter likt
          if (P === 'beat') { if ((e.adj || e.sp) && x.w > 0) x.w = L.db ? dbStep(x.w, 1) : x.w + 2.5; x.d = (x.t || 5) + ((e.adj || e.sp) && !x.am ? 0 : 2); }
          else if (P === 'miss') x.d = Math.max(0, (x.t || 5) - 2);
          else x.d = x.t || 5;
        });
        e.rpe = P === 'beat' ? 6 : P === 'miss' ? 10 : 7;
        if (e.rpAsk || e.sp || e.ask || e.athx) e.q = e.qOpts ? e.qOpts[P === 'miss' ? e.qOpts.length - 1 : 0][0] : P === 'beat' ? 'lett' : P === 'miss' ? 'tungt' : 'passe';
        if (e.slot === 'clean' && (e.part === 'top' || e.part === 'back')) e.q = P === 'miss' ? 'teknisk' : 'god';
        rows.push({key: e.key || e.lift + '|' + (e.tag || ''), tag: e.tag || '', plan, done: Math.max(...e.sets.map(x => x.w)), t: Math.min(...e.sets.map(x => x.t || 0))});
      });
      try {
        s.go = Date.now(); const all = exAll(s); progress(p, a, s);
        S.history.unshift({date: Date.now() - (N - n) * 864e5, programId: p.id, day: s.day, sub: s.sub, idx: a.idx,
          ex: all.map(e => ({lift: e.lift, tag: e.tag, rpe: e.rpe, q: e.q, sets: e.sets.map(x => ({t: x.t, w: x.w, d: x.d}))}))});
        idxNext(a);
      } catch (err) { out.push({n, err: 'progress: ' + err.message}); break; }
      out.push({n, day: s.day, sub: s.sub || '', rows, bad});
    }
    return JSON.stringify(out);
  })()`));
}

const ids = JSON.parse(fixture().run('JSON.stringify(PROGRAMS.map(p => p.id))')).concat(EGNE.map(u => u.id));

test('the exemption list only names programs that exist', () => {
  for (const id of Object.keys(UNNTAK)) assert.ok(ids.includes(id), `UNNTAK har ${id}, som ikke finnes lenger`);
});

for (const id of ids) {
  test(`progression check: ${id}`, () => {
    const R = {follow: run(id, 'follow'), beat: run(id, 'beat'), miss: run(id, 'miss')};
    const issues = [];
    // 1. Ingen krasj, ingen NaN
    for (const [P, list] of Object.entries(R)) list.forEach(x => { if (x.err) issues.push(`${P}, økt ${x.n + 1}: ${x.err}`); else if (x.bad) issues.push(`${P}, økt ${x.n + 1} (${x.day}): ${x.bad}`); });
    assert.ok(R.follow.length >= 12 || R.follow.some(x => x.err), `${id}: bare ${R.follow.length} økter`);
    // 2. slå ≥ følg ≥ bom
    const n = Math.min(R.follow.length, R.beat.length, R.miss.length);
    for (let i = 0; i < n; i++) {
      const map = P => new Map((R[P][i].rows || []).map(r => [r.key, r])), F = map('follow'), B = map('beat'), M = map('miss');
      for (const [k, f] of F) {
        const b = B.get(k), m = M.get(k);
        if (b && b.plan + 0.01 < f.plan) issues.push(`Regel 2, økt ${i + 1} (${R.follow[i].day}), ${k}: slå ${b.plan} kg < følg ${f.plan} kg`);
        if (m && m.plan > f.plan + 0.01) issues.push(`Regel 2, økt ${i + 1} (${R.follow[i].day}), ${k}: bom ${m.plan} kg > følg ${f.plan} kg`);
      }
    }
    // 3. Ikke lettere enn det du løftet, med mindre planen selv går ned
    if (!UNNTAK[id]) {
      const occ = list => { const m = new Map(); list.forEach(x => (x.rows || []).forEach(r => { if (!m.has(r.key)) m.set(r.key, []); m.get(r.key).push(Object.assign({n: x.n, sub: x.sub, day: x.day}, r)); })); return m; };
      const OB = occ(R.beat), OF = occ(R.follow);
      for (const [k, bl] of OB) {
        const fl = OF.get(k) || [];
        for (let q = 1; q < bl.length && q < fl.length; q++) {
          const pb = bl[q - 1], nb = bl[q], pf = fl[q - 1], nf = fl[q];
          if (!(pb.done > 0) || !(pf.plan > 0) || nb.n !== nf.n || LETT.test(nb.sub + ' ' + nb.tag)) continue;
          const step = pb.done >= 12.5 ? 2.5 : 1, req = Math.floor(pb.done * Math.min(1, nf.plan / pf.plan) / step + 1e-6) * step;
          if (nb.plan + 0.01 < req) issues.push(`Regel 3, økt ${nb.n + 1} (${nb.day}, ${nb.sub}), ${k}: løftet ${pb.done} kg × ${pb.t}, neste plan ${nb.plan} kg × ${nb.t} (minst ${req} kg)`);
        }
      }
    }
    assert.deepEqual(issues, [], `${id} bryter progresjonsreglene:\n  ` + issues.slice(0, 15).join('\n  '));
  });
}
