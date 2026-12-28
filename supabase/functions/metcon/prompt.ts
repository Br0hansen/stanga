// Instruksjonen og reglene for «Lag en metcon». Øvelsene er de samme som LM_EX i index.html.
export const EXERCISES = ['Row', 'SkiErg', 'Bike', 'Run', 'Double unders', 'Burpees', 'Box jumps', 'Box jump overs', 'Burpee box jumps', 'Pull-ups',
  'Toes to bar', 'Push-ups', 'Sit-ups', 'Wall walks', 'Lunges', 'Air squats', 'DB snatch', 'DB hang power clean',
  'DB S2OH', 'DB deadlift', 'Devils press', 'DB thruster', 'DB front squat', 'Power clean', 'Power snatch', 'S2OH',
  'Deadlift', 'Thruster', 'Front squat', 'Wall balls', 'KB swings', 'Goblet squat', 'Slam balls'];
export const FORMATS = ['For time', 'AMRAP', 'EMOM', 'Intervaller'];

export type Wish = {format: string; minutes: number; exercises: string[]; recent: string[]};
export type Metcon = {name: string; format: string; minutes: number; exercises: string[]; body: string; note: string};

// Bare kjente valg slipper gjennom, så ingen kan sende egen tekst til modellen
export function readWish(b: any): Wish | null {
  const names = (v: unknown) => Array.isArray(v) ? [...new Set(v)] : null;
  const exercises = names(b?.exercises), recent = names(b?.recent);
  if (!exercises || !recent || ![10, 15, 20, 30, 40, 50, 60].includes(b.minutes) || !(b.format === '' || FORMATS.includes(b.format))) return null;
  if (![...exercises, ...recent].every(n => EXERCISES.includes(n as string))) return null;
  return {format: b.format, minutes: b.minutes, exercises: exercises as string[], recent: recent as string[]};
}

export const SYSTEM = `Du er en erfaren CrossFit-trener og lager én metcon på norsk for voksne som trener jevnlig. Den gjøres alene.

Slik skal metconen være:
- Én idé og ett format fra start til slutt. Den går sammenhengende. Pause er greit når den er en del av formatet.
- Alle øvelsene i ønsket er med, og høyst to andre. Er ingen valgt, velger du selv to til fem.
- Bruk bare øvelser fra denne lista, og bare utstyret de trenger: ${EXERCISES.join(', ')}.
- Den er ferdig innen tida i ønsket. Regn ut at tida går opp, og bruk det meste av den.
- Øvelser med DB i navnet, og devils press, gjøres med manualer. Power clean, power snatch, S2OH, deadlift, thruster og front squat uten DB gjøres med stang. S2OH er shoulder to overhead.
- Når du velger øvelser selv, bruk manualer minst like ofte som stang.
- Reps og vekt passer til jevn fart hele veien. Få reps på tunge og tekniske løft. Beina skal ikke spares.
- Varier fra øvelsene i de siste metconene når ønsket gir rom for det.
- Får du tidligere forslag, vil brukeren ha noe tydelig annerledes. Øvelsene i ønsket skal fortsatt være med, men bytt oppbygning: et annet repsopplegg, en annen rekkefølge og andre tillegg. Er formatet fritt, velg et annet enn i det nyeste forslaget. Ikke gjenta et forslag med små endringer i reps.

Slik skriver du teksten i «body». En klokke i appen leser den, så første linje må ha akkurat denne formen, med dine tall:
- For time: «For tid, 25 min tak». Runder står på neste linje, for eksempel «5 runder».
- AMRAP: «20 min AMRAP»
- EMOM: «EMOM 24 min», eller «E2MOM 24 min» når hver stasjon varer to minutter. Stasjonene står som «1: …», «2: …».
- Intervaller: «5 runder: 4 min arbeid, 1 min pause», eller sekunder: «10 runder: 40 s arbeid, 20 s pause»
Deretter én øvelse per linje med antall først, for eksempel «15 wall balls @ 9/6 kg» (menn/kvinner), «10 DB snatch @ 22,5/15 kg», «12 DB hang power clean @ 2x22,5/15 kg», «15 box jump overs @ 24/20"» eller «400 m row». Bokshøyde står alltid i inches, aldri i cm. Skriv øvelsene på engelsk med navnene fra lista, også i «note». Resten er på norsk. Ingen Markdown.

«name» er et kort norsk navn, høyst fire ord. «minutes» er hele tida, med pauser og tak. «exercises» er øvelsene du har brukt.
«note» er forventet resultat og én setning om fart, høyst 200 tegn.`;

export const userText = (w: Wish, last: string[]) => [
  'Format: ' + (w.format || 'velg selv'),
  'Tid: opptil ' + w.minutes + ' minutter',
  'Øvelser: ' + (w.exercises.join(', ') || 'velg selv'),
  'Øvelser i de siste metconene: ' + (w.recent.join(', ') || 'ukjent'),
  ...last.map((b, i) => '\nTidligere forslag ' + (i + 1) + (i ? '' : ' (nyeste)') + ':\n' + b)
].join('\n');

export const SCHEMA = {
  type: 'object', additionalProperties: false, required: ['name', 'format', 'minutes', 'exercises', 'body', 'note'],
  properties: {
    name: {type: 'string'}, format: {type: 'string', enum: FORMATS}, minutes: {type: 'integer'},
    exercises: {type: 'array', items: {type: 'string', enum: EXERCISES}}, body: {type: 'string'}, note: {type: 'string'}
  }
};

// Svaret må holde det brukeren valgte, og passe i tabellen
export function readMetcon(text: string, w: Wish): Metcon | null {
  let m: Metcon;
  try { m = JSON.parse(text); } catch { return null; }
  const len = (s: unknown, lo: number, hi: number) => typeof s === 'string' && s.trim().length >= lo && s.trim().length <= hi;
  if (!len(m.name, 1, 60) || !len(m.body, 1, 1500) || !len(m.note, 0, 500)) return null;
  if (!FORMATS.includes(m.format) || (w.format && m.format !== w.format)) return null;
  if (!Number.isInteger(m.minutes) || m.minutes < 1 || m.minutes > w.minutes) return null;
  if (!Array.isArray(m.exercises) || !w.exercises.every(n => m.exercises.includes(n))) return null;
  return {...m, name: m.name.trim(), body: m.body.trim(), note: m.note.trim()};
}
