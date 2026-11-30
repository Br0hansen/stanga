const test = require('node:test');
const assert = require('node:assert/strict');
const {fixture} = require('./helpers/app-fixture.cjs');
const bank = JSON.stringify(require('../okter.json').okter);

// Innlogget, med en time i dag (chat), en gruppe og to venner: én med samtale og én uten
function social(program = 'sl5x5') {
  const f = fixture(program), calls = [];
  f.calls = calls;
  f.run(`BANK=${bank};auth={user:{id:'me'}};toast=()=>{};
    sbFetch=async(path,o={})=>{const rest=path.slice('/rest/v1/'.length);
      if(rest.startsWith('rpc/')){const fn=rest.slice(4);__calls.push({rpc:fn,a:o.body});return fn==='chat_dm'?'dm-new':[];}
      const [t,q='']=rest.split('?');__calls.push({t,q,o});return __rows[t]||[];};
    chatListRefresh=()=>{};`);
  f.run('globalThis.__calls=[];globalThis.__rows={}');
  const start = new Date(); start.setHours(23, 0, 0, 0);
  f.run(`SX.loaded=true;SX.me={id:'me',username:'jonas'};SX.ppl={me:SX.me,a:{id:'a',username:'anna'},b:{id:'b',username:'emil',display_name:'Emil'}};
    SX.fr=[{requester:'me',addressee:'a',status:'accepted'},{requester:'b',addressee:'me',status:'accepted'}];
    SX.sess=[{id:'s1',owner:'a',kind:'fixed',starts_at:${JSON.stringify(start.toISOString())},workout_kind:'none'}];SX.part=[{session_id:'s1',user_id:'me'}];
    SX.chats=[{id:'c-time',kind:'session',session_id:'s1',s_start:${JSON.stringify(start.toISOString())},s_owner:'a',members:['a','me','b']},
      {id:'c-grp',kind:'group',name:'Lørdagsgjengen',members:['me','a','b']},
      {id:'c-dm',kind:'dm',members:['me','a']}];`);
  f.calls = () => f.state('__calls');
  return f;
}

test('a shared metcon is a readable message, and the app recognises it again', () => {
  const f = social();
  const body = f.run(`wodMsgBody({navn:'Fran',tekst:'21-15-9\\nThrusters 43 kg\\nPull-ups'})`);
  assert.equal(body, 'Metcon til dagens økt: «Fran»\n21-15-9\nThrusters 43 kg\nPull-ups');
  assert.deepEqual(f.state(`(({navn,tekst})=>({navn,tekst}))(wodMsgParse(${JSON.stringify(body)}))`), {navn:'Fran', tekst:'21-15-9\nThrusters 43 kg\nPull-ups'});
  // Ordinary chat is not a metcon
  assert.equal(f.state('wodMsgParse("Hei! Ses kl 17")'), null);
  assert.equal(f.state('wodMsgParse("Metcon til dagens økt: «»\\n")'), null);
});

test('a long metcon from the bank fits in one message and comes back whole', () => {
  const f = social();
  const id = f.run('BANK.reduce((a,b)=>b.x.length>a.x.length?b:a).i');
  const body = f.run(`wodMsgBody({navn:wodTitle(bankGet(${JSON.stringify(id)})),tekst:bankGet(${JSON.stringify(id)}).x})`);
  assert.ok(body.length <= 1000, String(body.length));
  const back = f.state(`(w=>({tekst:w.tekst,bank:w.bank&&w.bank.i}))(wodMsgParse(${JSON.stringify(body)}))`);
  assert.equal(back.bank, id);
  assert.equal(back.tekst, f.run(`bankGet(${JSON.stringify(id)}).x`));
});

test('share targets: today\'s time chat first, then groups and friends', () => {
  const f = social();
  const ts = f.state('wodTargets()');
  assert.deepEqual(ts.map(t => t.k), ['c:c-time', 'c:c-grp', 'c:c-dm', 'f:b']);
  assert.match(ts[0].n, /Timen til @anna/);
  assert.match(ts[0].d, /@anna, @emil/);
  // A cancelled time is not offered
  f.run(`SX.sess[0].cancelled_at='x'`);
  assert.deepEqual(f.state('wodTargets()').map(t => t.k), ['c:c-grp', 'c:c-dm', 'f:b']);
  // Logged out: nothing to share with, and no button
  f.run('auth=null');
  assert.deepEqual(f.state('wodTargets()'), []);
});

test('the share button sits on today\'s metcon and sends it to the chosen chat', async () => {
  const f = social();
  f.run(`S.draft.wod={id:'x',navn:'Cindy',tekst:'AMRAP 20 min\\n5 pull-ups\\n10 push-ups\\n15 air squats',resultat:'',pick:1};S.draft.metcon=true`);
  assert.match(f.run(`wodBox(S.draft.wod,'session')`), /data-a="wodshare:session"[^>]*>Del med de du trener med/);
  f.click('wodshare:session');
  const panel = f.run(`wodBox(S.draft.wod,'session')`);
  assert.match(panel, /Hvem skal få den\?[\s\S]*data-a="wodsend:session:c:c-time"[\s\S]*Lørdagsgjengen/);
  f.click('wodsend:session:c:c-time');
  await new Promise(r => setImmediate(r));
  const post = f.calls().find(c => c.t === 'messages');
  assert.equal(post.o.method, 'POST');
  assert.deepEqual(post.o.body, {conversation_id:'c-time', body:'Metcon til dagens økt: «Cindy»\nAMRAP 20 min\n5 pull-ups\n10 push-ups\n15 air squats'});
  assert.match(f.run(`wodBox(S.draft.wod,'session')`), /c:c-time"[^>]*aria-disabled="true"><span><b>[^<]*<\/b><small>Delt/);
  // Sharing twice to the same chat sends nothing more
  f.click('wodsend:session:c:c-time'); await new Promise(r => setImmediate(r));
  assert.equal(f.calls().filter(c => c.t === 'messages').length, 1);
});

test('sharing with a friend you have never written to creates the conversation first', async () => {
  const f = social();
  f.run(`S.draft.wod={id:'x',navn:'Annie',tekst:'50-40-30-20-10\\nDouble unders\\nSit-ups',resultat:''}`);
  f.click('wodshare:session'); f.click('wodsend:session:f:b');
  await new Promise(r => setImmediate(r)); await new Promise(r => setImmediate(r));
  const calls = f.calls();
  assert.deepEqual(calls.find(c => c.rpc === 'chat_dm').a, {friend:'b'});
  assert.equal(calls.find(c => c.t === 'messages').o.body.conversation_id, 'dm-new');
});

test('shared metcons are fetched only from today\'s conversations, from others, by the first line', async () => {
  const f = social();
  f.run(`SX.chats[0].last_at=new Date().toISOString();SX.chats[1].last_at='2020-01-01T00:00:00Z'`);
  f.run(`__rows.messages=[{id:7,conversation_id:'c-time',user_id:'a',created_at:new Date().toISOString(),body:'Metcon til dagens økt: «Fran»\\n21-15-9'},
    {id:6,conversation_id:'c-time',user_id:'a',created_at:new Date().toISOString(),body:'Metcon til dagens økt: ødelagt'}]`);
  const rows = await f.run('wodInFetch()');
  assert.equal(rows.length, 1);
  const q = f.calls().find(c => c.t === 'messages').q;
  assert.match(q, /user_id=neq\.me/);
  assert.match(q, /conversation_id=in\.\(c-time\)/);
  assert.match(decodeURIComponent(q), /body=like\.Metcon til dagens økt: \*/);
  assert.match(q, /system=is\.false/);
});

function withIncoming(f, extra = {}) {
  f.run(`SX.wodIn=[Object.assign({id:42,conversation_id:'c-time',user_id:'a',created_at:new Date().toISOString(),body:'x'},{wod:wodMsgParse('Metcon til dagens økt: «Fran»\\n21-15-9\\nThrusters 43 kg\\nPull-ups')})]`);
}

test('a friend\'s shared metcon shows on today and goes into the workout with one tap', () => {
  const f = social(); withIncoming(f);
  let h = f.run('vToday()');
  assert.match(h, /@anna delte en metcon[\s\S]*Fran[\s\S]*data-a="wodget:42"[\s\S]*Legg inn i økta[\s\S]*data-a="wodno:42"/);
  f.click('wodget:42');
  assert.equal(f.state('S.draft.wod.navn'), 'Fran');
  assert.equal(f.state('S.draft.wod.tekst'), '21-15-9\nThrusters 43 kg\nPull-ups');
  assert.equal(f.state('S.draft.metcon'), true);
  assert.equal(f.state('S.draft.mc.type'), f.state(`mcGuess('21-15-9\\nThrusters 43 kg\\nPull-ups Fran')`));
  assert.equal(f.state('ui.tab'), 'today');
  // The banner is gone, and the metcon is in the workout with the clock and result
  h = f.run('vToday()');
  assert.doesNotMatch(h, /delte en metcon/);
  assert.ok(f.state('!!S.wodSeen[42]'));
  assert.equal(JSON.parse(f.storage.get('stanga.v1')).draft.wod.navn, 'Fran');
});

test('a metcon with a result is not replaced without asking', () => {
  const f = social(); withIncoming(f);
  f.run(`S.draft.wod={id:'old',navn:'Cindy',tekst:'AMRAP 20',resultat:'18 runder',pick:1};S.draft.metcon=true`);
  f.click('wodget:42');
  assert.equal(f.state('S.draft.wod.navn'), 'Cindy');
  assert.match(f.run('vToday()'), /resultat på «Cindy»[\s\S]*data-a="wodget:42:ja"/);
  f.click('wodgetx');
  assert.equal(f.state('ui.confirm'), null);
  f.click('wodget:42'); f.click('wodget:42:ja');
  assert.equal(f.state('S.draft.wod.navn'), 'Fran');
});

test('Ikke nå hides the shared metcon without touching the workout', () => {
  const f = social(); withIncoming(f);
  f.click('wodno:42');
  assert.doesNotMatch(f.run('vToday()'), /delte en metcon/);
  assert.equal(f.state('S.draft.wod || null'), null);
});

test('without a program the shared metcon becomes a free session', () => {
  const f = social(); withIncoming(f);
  f.run('S.active=null;S.draft=null');
  assert.match(f.run('vToday()'), /delte en metcon/);
  f.click('wodget:42');
  assert.equal(f.state('ui.free'), true);
  assert.equal(f.state('ui.freeWod.navn'), 'Fran');
});

test('in the chat a shared metcon is a card with the same button', () => {
  const f = social();
  f.run(`CH.cid='c-time';CH.msgs=[{id:9,user_id:'a',system:false,created_at:new Date().toISOString(),body:'Metcon til dagens økt: «Fran»\\n21-15-9'},
    {id:10,user_id:'me',system:false,created_at:new Date().toISOString(),body:'Metcon til dagens økt: «Grace»\\n30 clean & jerk'}]`);
  const h = f.run('chatMsgsHTML()');
  assert.match(h, /ch-wod[\s\S]*Metcon til dagens økt[\s\S]*Fran[\s\S]*data-a="wodget:9"/);
  assert.match(h, /ch-wod me[\s\S]*Du delte en metcon[\s\S]*Grace/);
  assert.doesNotMatch(h, /wodget:10/);
  f.click('wodget:9');
  assert.equal(f.state('S.draft.wod.navn'), 'Fran');
  assert.match(f.run('chatMsgsHTML()'), /Er i dagens økt/);
});

test('a different metcon starts the share list afresh', async () => {
  const f = social();
  f.run(`S.draft.wod={id:'x',navn:'Cindy',tekst:'AMRAP 20 min',resultat:'',pick:1}`);
  f.click('wodshare:session'); f.click('wodsend:session:c:c-grp');
  await new Promise(r => setImmediate(r));
  assert.match(f.run(`wodBox(S.draft.wod,'session')`), /c:c-grp"[^>]*aria-disabled/);
  f.run(`S.draft.wod={id:'y',navn:'Grace',tekst:'30 clean & jerk',resultat:'',pick:1}`);
  assert.doesNotMatch(f.run(`wodBox(S.draft.wod,'session')`), /Hvem skal få den/);
  f.click('wodshare:session');
  assert.doesNotMatch(f.run(`wodBox(S.draft.wod,'session')`), /aria-disabled/);
});
