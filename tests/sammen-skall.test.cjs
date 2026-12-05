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
  assert.match(f.run(`vSxSess('s1abc',true)`), /data-a="sxinv:s1abc">Inviter en venn/);
  f.click('sxinv:s1abc');
  assert.match(f.run(`vSxSess('s1abc',true)`), /data-a="sxask:s1abc:a"><span><b>@kari<\/b><small>Kari/);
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
