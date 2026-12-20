const fs = require('fs'), path = require('path');
const root = process.argv[2];
const files = [];
(function walk(d) {
  for (const e of fs.readdirSync(d, { withFileTypes: true })) {
    if (['.git', 'node_modules', '.claude'].includes(e.name)) continue;
    const p = path.join(d, e.name);
    if (e.isDirectory()) walk(p);
    else if (/\.(html?|js|json|xml|txt|css|md)$/i.test(e.name)) files.push(p);
  }
})(root);

const reps = [
  // phone: old (954) 530-0508 -> 954-420-7218 in every format
  [/\+1[\s.\-]?\(?954\)?[\s.\-]?530[\s.\-]?0508/g, '+1-954-420-7218'],
  [/\(954\)\s?530[\s.\-]?0508/g, '954-420-7218'],
  [/954[\s.\-]530[\s.\-]0508/g, '954-420-7218'],
  [/9545300508/g, '9544207218'],
  [/\(954\)\s?420[\s.\-]?7218/g, '954-420-7218'],
  // mojibake (UTF-8 decoded as cp1252)
  [/â€“/g, '–'], [/â€”/g, '—'], [/â€™/g, '’'], [/â€˜/g, '‘'],
  [/â€œ/g, '“'], [/â€\u009d/g, '”'], [/â€�/g, '”'], [/â€¦/g, '…'], [/â€¢/g, '•'],
  [/Â©/g, '©'], [/Â®/g, '®'], [/Â·/g, '·'], [/Â /g, ' '], [/Â\u00a0/g, '\u00a0'],
  [/Ã©/g, 'é'], [/Ã±/g, 'ñ'], [/Ã¡/g, 'á'], [/Ã³/g, 'ó'], [/Ãº/g, 'ú'], [/Ã­/g, 'í'],
];
let changed = 0, total = 0;
for (const f of files) {
  if (f.endsWith('fix_phone_encoding.js')) continue;
  const s = fs.readFileSync(f, 'utf8');
  let t = s;
  for (const [re, r] of reps) t = t.replace(re, m => { total++; return r; });
  if (t !== s) { fs.writeFileSync(f, t, 'utf8'); changed++; }
}
console.log('files changed', changed, 'replacements', total);
