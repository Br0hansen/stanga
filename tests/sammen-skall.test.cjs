const test = require('node:test');
const assert = require('node:assert/strict');
const {fixture} = require('./helpers/app-fixture.cjs');

// Sammen: timene står før varselspørsmålet, «Legg ut time» står fast, og venner kan inviteres med lenke.
const at = h => { const d = new Date(); d.setHours(h, 0, 0, 0); return d.toISOString(); };
const open = (extra = '') => {
  const f = fixture();
  f.run(`auth={access_token:'x',user:{id:'me'}};SX.loaded=true;SX.me={id:'me',username:'jonas'};
    SX.ppl={me:SX.me,a:{id:'a',username:'kari',display_name:'Kari'}};SX.fr=[{requester:'me',addressee:'a',status:'accepted'}];
    ui.tab='together';ui.push='off';${extra}`);
  return f;
};
const sess = (id, owner) => `{id:'${id}',owner:'${owner}',kind:'fixed',starts_at:'${at(23)}',ends_at:null,place:'',workout_kind:'none',cancelled_at:null}`;

test('the overview lists the sessions before it asks about notifications', () => {
  const f = open(`SX.sess=[${sess('s1', 'me')},${sess('s2', 'a')}];`);
  const h = f.run('vSxList()');
  assert.match(h, /<h2>1 venn trener i dag<\/h2>/);
  assert.ok(h.indexOf('sxopen:s1') < h.indexOf('data-a="pushon"'));
  assert.ok(h.indexOf('data-a="pushon"') > h.indexOf('id="sxSessions"'));
});

test('notifications are not asked about until you have a session of your own', () => {
  const f = open(`SX.sess=[${sess('s2', 'a')}];`);
  assert.doesNotMatch(f.run('vSxList()'), /data-a="pushon"/);
});

test('without friends the overview shows only the way to find them', () => {
  const f = open('SX.fr=[];');
  const h = f.run('vSxList()');
  assert.match(h, /data-a="sxtab:friends">Finn venner/);
  assert.doesNotMatch(h, /sxfilter:|pushon/);
});

test('the new-session form keeps your own workout as one line until you ask for it', () => {
  const f = open(`S.active=newInstance(prog('sl5x5'));sxFormInit();`);
  let h = f.run('vSxForm(true)');
  assert.match(h, /data-a="sxf:mineOpen:1"><span><b>Din økt:<\/b> neste økt i programmet/);
  assert.doesNotMatch(h, /name="sxmine"/);
  assert.match(h, /class="sx-save">\s*<button class="btn" data-a="sxsave"/);
  f.run(`ui.sxForm.mineOpen='1';`);
  assert.match(f.run('vSxForm(true)'), /name="sxmine"/);
  f.run(`ui.sxForm.mineOpen='';ui.sxForm.mine='other';`);   // en time du endrer, der du kjører noe annet
  assert.match(f.run('vSxForm(true)'), /name="sxmine"/);
});

test('friends can be invited with a link, and the link opens the search with the name filled in', () => {
  const f = open();
  assert.match(f.run('vSxFriends(true)'), /data-a="sxinvite">Inviter med lenke/);
  assert.match(f.run('sxInviteUrl()'), /#venn=jonas$/);
  f.run(`localStorage.setItem('stanga.invite','kari');sxInvite();`);
  assert.equal(f.state('ui.sxQ'), 'kari');
  assert.equal(f.state('ui.sxView'), 'friends');
  assert.equal(f.run(`localStorage.getItem('stanga.invite')`), null);
  f.run(`ui.sxQ='';ui.sxView='list';localStorage.setItem('stanga.invite','jonas');sxInvite();`);   // din egen lenke
  assert.equal(f.state('ui.sxView'), 'list');
});

test('an invitation opened without being logged in says who invited and offers to copy the name', () => {
  const f = fixture();
  f.run(`auth=null;localStorage.setItem('stanga.invite','kari.n');`);
  const h = f.run('vSxSignup()');
  assert.match(h, /<h2>@kari\.n vil trene med deg<\/h2>/);
  assert.match(h, /data-a="sxcopy:kari\.n">Kopier «kari\.n»/);
  assert.match(h, /data-a="sxlogin"/);
  f.run(`localStorage.removeItem('stanga.invite');`);
  assert.doesNotMatch(f.run('vSxSignup()'), /sxcopy|vil trene med deg/);
});

test('the owner can invite a friend to a session, and the friend gets a card in the chat', () => {
  const f = open(`SX.sess=[${sess('s1abc', 'me')}];SX.sess[0].place='Sats';SX.part=[];SX.chats=[];`);
  assert.match(f.run(`vSxSess('s1abc',true)`), /data-a="sxinv:s1abc">Inviter venner/);
  f.click('sxinv:s1abc');
  assert.match(f.run(`vSxSess('s1abc',true)`), /data-a="sxask:s1abc:f:a"><span><b>@kari<\/b><small>Kari/);
  // Meldingen er lesbar som den er, og peker på timen
  const body = f.run('askBody(SX.sess[0])');
  assert.match(body, /^Blir du med og trener\? I dag 23:00, Sats\n#s1abc$/);
  assert.equal(f.run(`askParse(${JSON.stringify(body)},'me').s.id`), 's1abc');
  assert.equal(f.run(`askParse(${JSON.stringify(body)},'a').s`), null);   // bare eierens egne timer
  assert.equal(f.run(`askParse('Blir du med i kveld?','me')`), null);
  // I chatten: et kort med knapp til timen
  f.run(`CH.cid='c1';SX.chats=[{id:'c1',kind:'dm',members:['me','a']}];CH.msgs=[{id:1,user_id:'me',body:${JSON.stringify(body)},system:false,created_at:new Date().toISOString()}];`);
  assert.match(f.run('chatMsgsHTML()'), /Du inviterte<\/span><b>I dag 23:00, Sats<\/b>\s*<button class="btn sm" data-a="sxgo:s1abc">Se timen/);
  // En som allerede er med, kan ikke inviteres
  f.run(`SX.part=[{session_id:'s1abc',user_id:'a',plan:'own'}];`);
  assert.doesNotMatch(f.run(`vSxSess('s1abc',true)`), /sxinv:|sxask:/);
});

test('metcon and conditioning added to the session of the owner follow the time to those who are with', () => {
  // Eieren: det som er lagt til på økta, er med i planen på timen. Notatet er ikke med.
  const o = open(`S.active=newInstance(prog('sl5x5'));`);
  const plan = o.run(`const x=buildSession(prog('sl5x5'),S.active);x.wod={navn:'Fran',tekst:'21-15-9\\nThrusters\\nPull-ups',resultat:''};x.metcon=true;x.note='Vondt kne';JSON.stringify(sharePlan(x))`);
  assert.deepEqual(JSON.parse(plan).x, [{k:'Metcon', t:'Fran', b:'21-15-9\nThrusters\nPull-ups'}]);
  assert.equal(o.run(`'x' in sharePlan(buildSession(prog('sl5x5'),S.active))`), false);   // uten tillegg er planen som før

  // Gjesten med egen økt: et kort øverst på I dag, og ett trykk legger metconen inn
  const g = open(`S.active=newInstance(prog('sl5x5'));SX.sess=[${sess('s1', 'a')}];SX.sess[0].plan=${plan};SX.part=[{session_id:'s1',user_id:'me',plan:'own'}];`);
  assert.match(g.run(`ownerBox(SX.sess[0])`), /<span class="lbl">Metcon<\/span><p><b>Fran<\/b>/);
  const card = g.run('wodInToday()');
  assert.match(card, /@kari har lagt til en metcon på timen 23:00<\/span>\s*<p><b>Fran<\/b>/);
  const id = /data-a="wodget:([^":]+)"/.exec(card)[1];
  g.click('wodget:' + id);
  assert.equal(g.state('S.draft.wod.navn'), 'Fran');
  assert.equal(g.state('S.draft.wod.tekst'), '21-15-9\nThrusters\nPull-ups');
  assert.equal(g.run('wodInToday()'), '');

  // Gjesten med samme økt: metconen ligger i økta fra start, uten kort
  g.run(`S.draft=null;S.wodSeen={};S.maxes={squat:100,bench:80,row:70};SX.part[0].plan='same';`);
  assert.equal(g.run('wodInToday()'), '');
  assert.equal(g.run('guestSess(SX.sess[0]).wod.navn'), 'Fran');

  // Det som kommer fra andre, vaskes
  assert.deepEqual(JSON.parse(g.run(`JSON.stringify(planX({x:[{k:'<b>',t:'A«»\\nB'+'x'.repeat(99),b:5},null,{t:''}]}))`)), [{k:'Metcon', t:('AB' + 'x'.repeat(99)).slice(0, 60), b:'5'}]);
});

test('extras added while the owner trains still reach the time, with the strength left as it was', () => {
  const f = open(`S.active=newInstance(prog('sl5x5'));SX.sess=[${sess('s1', 'me')}];
    SX.sess[0].starts_at=new Date(Date.now()-6e5).toISOString();SX.sess[0].plan={prog:'P',day:'Økt A',sub:'',acc:'',ex:[{l:'squat',s:[]}]};
    S.draft=buildSession(prog('sl5x5'),S.active);S.draft.go=Date.now();S.draft.wod={navn:'Cindy',tekst:'AMRAP 20',resultat:''};S.draft.metcon=true;
    sxSyncPlans();`);
  assert.deepEqual(f.state('SX.sess[0].plan.x'), [{k:'Metcon', t:'Cindy', b:'AMRAP 20'}]);
  assert.equal(f.state('SX.sess[0].plan.ex.length'), 1);
});

test('one list shows everything that is coming, day by day, without filters', () => {
  const tomorrow = new Date(Date.now() + 864e5).toISOString();
  const f = open(`SX.sess=[${sess('s1', 'me')},${sess('s2', 'a')},${sess('s3', 'a')}];SX.sess[2].starts_at='${tomorrow}';`);
  const h = f.run('vSxList()');
  assert.doesNotMatch(h, /sxfilter:(today|upcoming|mine)"/);
  assert.match(h, /<h2 class="sec">I dag<\/h2>[\s\S]*sxopen:s1[\s\S]*sxopen:s2[\s\S]*<h2 class="sec">I morgen<\/h2>[\s\S]*sxopen:s3/);
  assert.equal((h.match(/<h2 class="sec">I dag<\/h2>/g) || []).length, 1);
});

test('Bli med on the card joins with one tap, and a time window still opens the session', () => {
  const f = open(`SX.sess=[${sess('s2', 'a')},${sess('s3', 'a')}];SX.sess[1].kind='window';SX.sess[1].ends_at=SX.sess[1].starts_at;SX.sess[1].starts_at=new Date(Date.now()+6e4).toISOString();`);
  assert.match(f.run('sxCard(SX.sess[0])'), /data-a="sxjoin:s2:own:card">Bli med/);
  assert.match(f.run('sxCard(SX.sess[1])'), /data-a="sxopen:s3">Foreslå tid/);
});

test('a new session can be sent to a whole group', () => {
  const f = open(`SX.sess=[${sess('s1abc', 'me')}];SX.part=[];SX.fr=[];SX.chats=[{id:'g1',kind:'group',name:'Morgengjengen',members:['me','a','b']}];ui.sxInv='s1abc';`);
  assert.match(f.run(`vSxSess('s1abc',true)`), /data-a="sxask:s1abc:c:g1"><span><b>Morgengjengen<\/b><small>Gruppe · 3 med/);
});

test('a guest in the same session gets the weight they lifted last when there is no share of 1RM', () => {
  // Eieren har ingen maks i øvelsen (f: null) eller har ikke satt vekt (f: 0). Gjesten har løftet begge før.
  const plan = {prog:'', day:'Fri økt', ex:[
    {l:'squat', n:'Knebøy', b:1, r:'squat', s:[{t:5, f:.8}]},
    {l:'row', n:'Roing', b:1, r:null, s:[{t:8, f:null}, {t:8, f:null}]},
    {l:'bench', n:'Benk', b:1, r:null, s:[{t:8, f:0}]},
    {l:'ohp', n:'Press', b:1, r:null, s:[{t:8, f:null}]}]};
  const g = open(`S.maxes={squat:100};SX.sess=[${sess('s1', 'a')}];SX.sess[0].plan=${JSON.stringify(plan)};
    S.history=[{date:'2026-12-01',ex:[{lift:'row',sets:[{t:8,w:52.5,d:8},{t:8,w:55,d:8}]},{lift:'bench',sets:[{t:8,w:60,d:8}]}]}];`);
  const ex = JSON.parse(g.run('JSON.stringify(guestSess(SX.sess[0]).ex)'));
  assert.deepEqual(ex[0].sets.map(y => y.w), [80]);        // andel av egen 1RM, som før
  assert.deepEqual(ex[1].sets.map(y => y.w), [55, 55]);    // sist løftet
  assert.equal(ex[1].hint, '');
  assert.deepEqual(ex[2].sets.map(y => y.w), [60]);        // eieren hadde 0 kg: fortsatt gjestens egen vekt
  assert.deepEqual(ex[3].sets.map(y => y.w), [20]);        // aldri løftet: stanga og et hint, som før
  assert.match(ex[3].hint, /velg den selv/);
});
