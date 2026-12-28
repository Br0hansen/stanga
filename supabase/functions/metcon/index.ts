// Edge-funksjonen «metcon»: lager en metcon med Claude ut fra valgene i «Lag en metcon».
// verify_jwt er av, fordi funksjonen selv spør Supabase hvem som er logget inn. Uten innlogging stopper den før modellen kalles.
// Nøkkelen ligger i hemmeligheten ANTHROPIC_API_KEY. Modellen får bare valgene og de siste forslagene den selv har laget til brukeren, aldri navn, e-post eller bruker-id.
import Anthropic from 'npm:@anthropic-ai/sdk@1.25.0';
import { readMetcon, readWish, SCHEMA, SYSTEM, userText } from './prompt.ts';

const SB_URL = Deno.env.get('SUPABASE_URL')!;
const KEY = (() => { try { return JSON.parse(Deno.env.get('SUPABASE_SECRET_KEYS') || '{}').default; } catch { return null; } })()
  || Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!;
const CORS = {'Access-Control-Allow-Origin': '*', 'Access-Control-Allow-Headers': 'apikey, authorization, content-type', 'Access-Control-Allow-Methods': 'POST'};

async function rest(path: string, method: string, body?: unknown){
  const h: Record<string, string> = {apikey: KEY, 'Content-Type': 'application/json'};
  if (!KEY.startsWith('sb_')) h.Authorization = 'Bearer ' + KEY;
  const res = await fetch(SB_URL + '/rest/v1/' + path, {method, headers: h, body: JSON.stringify(body)});
  const txt = await res.text();
  if (!res.ok) throw new Error(path + ': ' + res.status + ' ' + txt);
  return txt ? JSON.parse(txt) : null;
}
const stop = (status: number, code: string, message: string) => Response.json({code: 'metcon_' + code, message}, {status, headers: CORS});
const LIMIT: Record<string, string> = {
  day: 'Du har brukt opp dagens metcons. Finn en i øktbanken, eller lag en ny i morgen.',
  month: 'Månedens metcons er brukt opp. Øktbanken virker som før.',
  profile: 'Velg et brukernavn under Sammen først.'
};

Deno.serve(async req => {
  if (req.method === 'OPTIONS') return new Response(null, {headers: CORS});
  let id = '';
  try {
    const user = await fetch(SB_URL + '/auth/v1/user', {headers: {apikey: KEY, Authorization: req.headers.get('Authorization') || ''}});
    const uid = user.ok ? (await user.json()).id : null;
    if (!uid) return stop(401, 'login', 'Logg inn under Sammen for å lage en ny.');
    const wish = readWish(await req.json().catch(() => null));
    if (!wish) return stop(400, 'wish', 'Ugyldige valg. Oppdater appen og prøv igjen.');
    if (!Deno.env.get('ANTHROPIC_API_KEY')) return stop(503, 'setup', 'Nye metcons er ikke slått på ennå. Finn en i øktbanken.');

    const slot = await rest('rpc/metcon_reserve', 'POST', {u: uid});
    if (slot.stop) return stop(429, slot.stop, LIMIT[slot.stop]);
    id = slot.id;
    const last = await rest('metcons?select=body&status=eq.done&owner=eq.' + uid + '&order=created_at.desc&limit=5', 'GET');

    const res = await new Anthropic({timeout: 60_000, maxRetries: 1}).beta.messages.create({
      model: 'claude-opus-5-6',
      max_tokens: 8000,   // tak på prisen per metcon. Tenkingen teller med.
      betas: ['server-side-fallback-2026-07-01'],
      fallbacks: 'default',
      output_config: {effort: 'medium', format: {type: 'json_schema', schema: SCHEMA}},
      system: SYSTEM,
      messages: [{role: 'user', content: userText(wish, last.map((m: {body: string}) => m.body))}]
    });
    const text = res.content.map(b => b.type === 'text' ? b.text : '').join('');
    const m = res.stop_reason === 'end_turn' ? readMetcon(text, wish) : null;
    const used = {tokens_in: res.usage.input_tokens, tokens_out: res.usage.output_tokens};
    if (!m) console.error('metcon forkastet', res.stop_reason, text.slice(0, 300));
    const row = m ? {status: 'done', name: m.name, format: m.format, minutes: m.minutes, body: m.body, note: m.note} : {status: 'failed'};
    await rest('metcons?id=eq.' + id, 'PATCH', {...row, ...used});
    if (!m) return stop(502, 'failed', 'Forslaget ble ikke bra nok. Prøv igjen.');
    return Response.json({id, name: m.name, format: m.format, minutes: m.minutes, body: m.body, note: m.note}, {headers: CORS});
  } catch (e) {
    console.error(String(e));
    if (id) await rest('metcons?id=eq.' + id, 'PATCH', {status: 'failed'}).catch(() => {});
    return stop(500, 'failed', 'Fikk ikke laget en metcon. Prøv igjen, eller finn en i øktbanken.');
  }
});
