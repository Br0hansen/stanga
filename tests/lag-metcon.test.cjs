const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const {fixture} = require('./helpers/app-fixture.cjs');
const root = path.join(__dirname, '..');
const bank = fs.readFileSync(path.join(root, 'okter.json'), 'utf8');
const open = () => { const f = fixture(); f.run(`BANK=(${bank}).okter;auth={user:{id:'u1'}}`); f.click('qr:session'); return f; };
const tick = () => new Promise(r => setImmediate(r));
const NEW = {id:'a1', name:'Saltvann', format:'EMOM', minutes:24, body:'EMOM 24 min\n1: 12 kalorier roing\n2: 10 burpees', note:'Jevn fart.'};

test('the exercise list is the same in the app and in the edge function', () => {
  const ts = fs.readFileSync(path.join(root, 'supabase/functions/metcon/prompt.ts'), 'utf8');
  const list = [...ts.match(/EXERCISES = \[([\s\S]*?)\];/)[1].matchAll(/'([^']+)'/g)].map(m => m[1]);
  const f = fixture();
  assert.deepEqual(list.sort(), f.state('LM_EX.map(e=>e[0])').sort());
  assert.deepEqual(f.state('LM_EX.map(e=>lmExOf("10 "+e[0]).includes(e[0]))').filter(x => !x), [], 'each name is recognised in Norwegian text');
});

test('exercises are read from the text, and an unnamed erg means any machine', () => {
  const f = fixture();
  assert.deepEqual(f.state("lmExOf('5 runder\\n10 ring rows\\n12 KB swings')"), ['Pull-ups', 'Kettlebellsving']);
  assert.deepEqual(f.state("lmExOf('500 m erg')"), ['Roing', 'SkiErg', 'Sykkel']);
  assert.deepEqual(f.state("lmExOf('500 m row / erg')"), ['Roing']);
});

test('the choices filter the bank: time, format and every chosen exercise', () => {
  const f = open(), all = f.state('lmHits().length');
  assert.ok(all > 100);
  f.click('lm:t:15'); f.click('lm:f:AMRAP'); f.click('lm:pick:1');
  assert.match(f.run('vBank()'), /Velg minst én øvelse/);
  f.click('lm:ex:5'); f.click('lm:ex:14');
  const hits = f.state('lmHits()');
  assert.ok(hits.length > 0 && hits.length < all);
  for (const w of hits) { assert.ok(w.m <= 15 && w.f === 'AMRAP' && !w.lag); assert.match(w.x, /burpee/i); }
  f.click('lm:find');
  assert.ok(hits.some(w => w.i === f.state('ui.wod')));
  f.click('wodback');
  assert.deepEqual(f.state('ui.lm.ex'), ['Burpees', 'Wallballs'], 'the choices are kept');
});

test('a new metcon is sent as choices only, and is shared when it is used', async () => {
  const f = open();
  f.run(`calls=[];sbFetch=async(p,o)=>{calls.push([p,o.body]);return p.includes('/functions/')?${JSON.stringify(NEW)}:null}`);
  f.run("S.history=[{date:1,wod:{id:'x',navn:'Med Per',tekst:'10 burpees sammen med Per'}}]");
  f.click('lm:new'); await tick();
  assert.deepEqual(f.state('calls'), [['/functions/v1/metcon', {format:'', minutes:30, exercises:[], recent:['Burpees']}]]);
  assert.match(f.run('vBank()'), /Saltvann/);
  assert.equal(f.state('MET.length'), 0, 'not in the bank before it is used');
  f.click('lm:use');
  assert.equal(f.state('S.draft.wod.id'), 'ma1');
  assert.deepEqual(f.state('calls[1]'), ['/rest/v1/rpc/metcon_share', {mid:'a1'}]);
  assert.equal(f.state("bankGet('ma1').t"), 'Laget i Stanga');
  assert.equal(f.state('ui.bank'), false);
});

test('proposals are kept for comparison until they are used or removed', async () => {
  const f = open();
  f.run(`n=0;sbFetch=async p=>p.includes('/functions/')?{...${JSON.stringify(NEW)},id:'a'+(++n),name:'Metcon '+n}:null`);
  for (let i = 0; i < 6; i++) { f.click('lm:new'); await tick(); }
  assert.deepEqual(f.state('LMD.map(x=>x.id)'), ['a6','a5','a4','a3','a2'], 'the five latest, newest first');
  assert.deepEqual(JSON.parse(f.storage.get('stanga.forslag')).length, 5);
  assert.match(f.run('vBank()'), /Andre forslag/);
  assert.doesNotMatch(f.run('vBank()'), /lm:open:a6/);
  f.click('lm:form'); assert.match(f.run('vBank()'), /Forslagene dine[\s\S]*lm:open:a6/);
  f.click('lm:open:a4'); assert.match(f.run('vBank()'), /<h1>Metcon 4</);
  f.click('lm:drop'); assert.ok(!f.state("LMD.some(x=>x.id==='a4')"));
  f.click('lm:open:a3'); f.click('lm:use');
  assert.equal(f.state('S.draft.wod.id'), 'ma3');
  assert.deepEqual(f.state('LMD.map(x=>x.id)'), ['a6','a5','a2']);
});

test('cancel ignores the answer, and errors keep the form', async () => {
  const f = open();
  f.run(`sbFetch=async()=>(${JSON.stringify(NEW)})`);
  f.click('lm:new'); f.click('lm:stop'); await tick();
  assert.ok(!f.state('ui.lmNew||null'));
  f.run("sbFetch=async()=>{throw Object.assign(new Error('Du har laget fem metcons i dag.'),{code:'metcon_day'})}");
  f.click('lm:new'); await tick();
  assert.match(f.run('vBank()'), /Du har laget fem metcons i dag/);
  assert.match(f.run('vBank()'), /Finn i øktbanken/);
});

test('without an account the bank works and new metcons ask for login', () => {
  const f = open(); f.run('auth=null');
  const html = f.run('vBank()');
  assert.match(html, /lm:find/); assert.doesNotMatch(html, /lm:new/); assert.match(html, /Logg inn/);
});

test('only your own shared metcons can be deleted, after a second tap', async () => {
  const f = open();
  f.run(`calls=[];sbFetch=async(p,o)=>{calls.push(p)};MET=[${JSON.stringify({...NEW, own:true})},${JSON.stringify({...NEW, id:'b2', own:false})}]`);
  assert.match(f.run("vWod(bankGet('ma1'))"), /metdel:ma1/);
  assert.doesNotMatch(f.run("vWod(bankGet('mb2'))"), /metdel/);
  f.click('metdel:ma1'); assert.equal(f.state('calls.length'), 0);
  f.click('metdel:ma1'); await tick();
  assert.deepEqual(f.state('MET.map(x=>x.id)'), ['b2']);
});

test('the clock understands the first lines the model is told to write', () => {
  const f = fixture(), ck = x => f.state(`ckParse(${JSON.stringify(x)})`);
  assert.deepEqual(ck('For tid, 25 min tak\n5 runder\n400 m roing'), {b:[{t:'ft', cap:1500}], rep:1});
  assert.deepEqual(ck('20 min AMRAP\n10 burpees'), {b:[{t:'amrap', sec:1200}], rep:1});
  const e = ck(NEW.body); assert.equal(e.b[0].n, 24); assert.equal(e.b[0].st.length, 2);
  const e2 = ck('E2MOM 24 min\n1: 400 m roing\n2: 15 burpees'); assert.deepEqual([e2.b[0].n, e2.b[0].every], [12, 120]);
  const i = ck('5 runder: 4 min arbeid, 1 min pause\n400 m roing\n15 burpees').b[0]; assert.deepEqual([i.t, i.n, i.work, i.rest], ['int', 5, 240, 60]);
});
