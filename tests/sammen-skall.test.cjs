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
