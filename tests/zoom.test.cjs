/* Appen skal ikke kunne zoomes. iPhone zoomer inn når du trykker i et felt med skrift under 16 px,
   så alle felt skal ha minst 16 px, og viewport skal sperre zoom. */
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const html = fs.readFileSync(path.join(__dirname, '..', 'index.html'), 'utf8');
const css = [...html.matchAll(/<style[^>]*>([\s\S]*?)<\/style>/g)].map(m => m[1]).join('\n').replace(/\/\*[\s\S]*?\*\//g, '');

test('viewport blocks zoom', () => {
  const vp = (html.match(/<meta name="viewport" content="([^"]+)"/) || [])[1] || '';
  assert.match(vp, /maximum-scale=1\b/);
  assert.match(vp, /user-scalable=no/);
  assert.match(css, /html\{[^}]*touch-action:manipulation/);
});

test('every form field has at least 16 px text', () => {
  assert.match(css, /(^|\})input,select,textarea\{font-size:16px\}/m, 'the 16 px baseline for all fields is missing');
  const small = [];
  for (const m of css.matchAll(/([^{}]+)\{([^{}]*)\}/g)) {
    const sel = m[1].trim(), body = m[2];
    if (!/(^|[\s,>+~(])(input|select|textarea)\b|\.txt\b/.test(sel)) continue;
    // Bare regler som faktisk gjelder tekstfelt (ikke avkrysning eller knapper)
    if (/checkbox|radio|range|\.chk\b/.test(sel) && !/textarea|select|\.txt/.test(sel)) continue;
    for (const d of body.matchAll(/font(?:-size)?:([^;]+)/g)) {
      const px = (d[1].match(/(?:^|\s)(\d+(?:\.\d+)?)px/) || [])[1];
      if (px && +px < 16) small.push(`${sel} → ${d[1].trim()}`);
    }
  }
  assert.deepEqual(small, [], 'Felt med skrift under 16 px gir zoom på iPhone:\n  ' + small.join('\n  '));
});
