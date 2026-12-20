// One-off cleanup: junk pages, broken links, broken JSON-LD, titles/descriptions, hours schema, sitemap.
const fs = require('fs'), path = require('path');
const root = __dirname;
const D = 'https://www.tropishinecleaning.com';
const PHONE = '954-420-7218';
const SERVICES = ['house-cleaning', 'recurring-house-cleaning', 'post-construction-cleaning', 'commercial-cleaning', 'janitorial-cleaning', 'day-porter-service', 'airbnb-cleaning', 'short-term-rental-cleaning', 'deep-cleaning', 'move-in-move-out-cleaning', 'strip-and-wax-floor-care', 'carpet-cleaning', 'air-duct-cleaning', 'window-cleaning', 'restaurant-cleaning', 'garage-cleaning', 'office-cleaning', 'medical-office-cleaning', 'kitchen-exhaust-cleaning', 'heavy-duty-deep-cleaning', 'post-fumigation-cleaning'];
const _w = fs.writeFileSync.bind(fs);
fs.writeFileSync = (p, d, o) => { for (let i = 0; ; i++) { try { return _w(p, d, o); } catch (e) { if (i > 20) throw e; const t = Date.now() + 500; while (Date.now() < t); } } };
const read = p => fs.readFileSync(path.join(root, p), 'utf8');
const write = (p, s) => fs.writeFileSync(path.join(root, p), s, 'utf8');
const esc = s => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
const attr = s => s.replace(/&(?!amp;|#)/g, '&amp;').replace(/"/g, '&quot;');

function setMeta(s, { title, desc, url }) {
  const oldTitle = (s.match(/<title>([\s\S]*?)<\/title>/) || [])[1];
  s = s.replace(/<title>[\s\S]*?<\/title>/, `<title>${attr(title)}</title>`);
  s = s.replace(/<meta name="description"\s+content="[^"]*"\s*\/?>/, `<meta name="description" content="${attr(desc)}" />`);
  s = s.replace(/<meta property="og:title"\s+content="[^"]*"\s*\/?>/, `<meta property="og:title" content="${attr(title)}" />`);
  s = s.replace(/<meta name="twitter:title"\s+content="[^"]*"\s*\/?>/, `<meta name="twitter:title" content="${attr(title)}" />`);
  s = s.replace(/<meta property="og:description"\s+content="[^"]*"\s*\/?>/, `<meta property="og:description" content="${attr(desc)}" />`);
  s = s.replace(/<meta name="twitter:description"\s+content="[^"]*"\s*\/?>/, `<meta name="twitter:description" content="${attr(desc)}" />`);
  if (url) {
    s = s.replace(/<meta property="og:url"\s+content="[^"]*"\s*\/?>/, `<meta property="og:url" content="${url}" />`);
    s = s.replace(/<link rel="canonical"\s+href="[^"]*"\s*\/?>/, `<link rel="canonical" href="${url}" />`);
  }
  return s;
}

// ---------- 1. Root About / Gallery: undo "About Us, FL" / "Gallery, FL" junk ----------
const core = {
  'about-us': { name: 'About Us', title: 'About Tropishine Cleaning | Family-Owned Cleaners in Boca Raton', desc: `Meet Tropishine Cleaning, a family-owned, licensed & insured cleaning company serving Boca Raton & South Florida. Call ${PHONE} for a free quote.` },
  'gallery': { name: 'Gallery', title: 'Before & After Cleaning Gallery | Tropishine Cleaning Boca Raton', desc: `See before & after photos of Tropishine house, deep, Airbnb & commercial cleaning jobs in Boca Raton & South Florida. Call ${PHONE} for a free quote.` },
};
for (const [dir, m] of Object.entries(core)) {
  let s = read(`${dir}/index.html`);
  s = setMeta(s, { title: m.title, desc: m.desc, url: `${D}/${dir}/` });
  s = s.split(`${m.name}, FL`).join('Boca Raton, FL').split(`${m.name}, Florida`).join('Boca Raton, Florida');
  write(`${dir}/index.html`, s);
}

// ---------- 2. Root Blog: replace fake "Blog, FL" city silo with a real blog page ----------
{
  let s = read('coconut-creek/blog/index.html');
  s = s.split(`${D}/coconut-creek/blog/`).join(`${D}/blog/`)
    .split(`${D}/coconut-creek/gallery/`).join(`${D}/gallery/`)
    .split(`${D}/coconut-creek/about-us/`).join(`${D}/about-us/`);
  for (const svc of SERVICES) s = s.split(`${D}/coconut-creek/${svc}/`).join(`${D}/${svc}-boca-raton/`);
  s = s.split(`${D}/coconut-creek/`).join(`${D}/`)
    .split('Coconut Creek').join('Boca Raton').split('Coconut%20Creek').join('Boca%20Raton')
    .split('coconut-creek').join('boca-raton')
    .split('../../').join('../');
  s = setMeta(s, { title: 'Cleaning Tips & Blog | Tropishine Cleaning Boca Raton, FL', desc: `Expert cleaning tips, checklists & guides from Tropishine Cleaning, Boca Raton's family-owned cleaning company. Call ${PHONE} for a free quote.`, url: `${D}/blog/` });
  write('blog/index.html', s);
  for (const e of fs.readdirSync(path.join(root, 'blog'), { withFileTypes: true }))
    if (e.isDirectory()) fs.rmSync(path.join(root, 'blog', e.name), { recursive: true, force: true });
}

// ---------- 3. Site-wide pass ----------
const pages = [];
(function walk(d) {
  for (const e of fs.readdirSync(d, { withFileTypes: true })) {
    if (['.git', 'node_modules', '.claude', 'new-tropishine-react', 'images', 'hero-vid'].includes(e.name)) continue;
    const p = path.join(d, e.name);
    if (e.isDirectory()) walk(p); else if (e.name === 'index.html') pages.push(p);
  }
})(root);
const cities = new Set(JSON.parse(read('locations_db.json')).map(l => l.slug));
const linkMap = {
  [`${D}/strip-wax-floor-care/`]: `${D}/strip-and-wax-floor-care-boca-raton/`,
  [`${D}/kitchen-exhaust-cleaning-heavy-duty-deep-cleaning/`]: `${D}/kitchen-exhaust-cleaning-boca-raton/`,
  [`${D}/the-cove/`]: `${D}/deerfield-beach/`,
  [`${D}/downtown-deerfield/`]: `${D}/deerfield-beach/`,
  [`${D}/deer-creek/`]: `${D}/deerfield-beach/`,
};
for (const svc of SERVICES) linkMap[`${D}/boca-raton/${svc}/`] = `${D}/${svc}-boca-raton/`;

function trimDesc(d) {
  if (d.length <= 160) return d;
  const sents = d.match(/[^.!?]+[.!?]+/g) || [d];
  while (sents.length > 2 && sents.join('').trim().length > 160) sents.splice(sents.length - 2, 1);
  let out = sents.join('').trim();
  if (out.length > 160) out = out.slice(0, 157).replace(/\s+\S*$/, '') + '…';
  return out;
}

const stats = { links: 0, jsonld: 0, hours: 0, titles: 0, descs: 0, cityTitles: 0 };
for (const f of pages) {
  const rel = path.relative(root, f).replace(/\\/g, '/');
  const parts = rel.split('/');
  let s = fs.readFileSync(f, 'utf8'); const orig = s;

  for (const [a, b] of Object.entries(linkMap)) { const n = s.split(`"${a}"`).length - 1; if (n) { stats.links += n; s = s.split(`"${a}"`).join(`"${b}"`); } }

  // JSON-LD closed with an escaped "<\/script>" swallows the next <script> block
  s = s.replace(/([\]}])(\s*)<\\\/script>/g, (m, a, b) => { stats.jsonld++; return `${a}${b}</script>`; });

  // Business hours schema must match the hours shown on the page (Mon–Sat 7 AM – 10 PM)
  if (/Mon – Sat: 7:00 AM – 10:00 PM/.test(s)) {
    s = s.replace(/"opens":\s*"09:00",\s*"closes":\s*"17:00"/g, () => { stats.hours++; return '"opens":"07:00","closes":"22:00"'; })
      .replace(/Saturday 09:00-17:00/g, () => { stats.hours++; return 'Saturday 07:00-22:00'; });
  }

  // City home page shares its title with /city/house-cleaning/ -> give it a unique title
  if (parts.length === 2 && cities.has(parts[0])) {
    const t = (s.match(/<title>([\s\S]*?)<\/title>/) || [])[1];
    const m = t && t.match(/^House Cleaning &(?:amp;)? Maid Service in (.+), FL \| Tropishine Cleaning$/);
    if (m) {
      const nt = `Cleaning Services in ${m[1]}, FL | Tropishine Cleaning`;
      for (const v of [t, t.replace(/&(?!amp;)/g, '&amp;'), t.replace(/&amp;/g, '&')]) s = s.split(v).join(nt);
      stats.cityTitles++;
    }
  }

  // Titles > 65 chars with 3 segments: drop the middle segment
  s = s.replace(/<title>([\s\S]*?)<\/title>/, (m, t) => {
    const seg = t.split(' | ');
    if (t.length > 65 && seg.length === 3) { stats.titles++; const nt = `${seg[0]} | ${seg[2]}`; return `<title>${nt}</title>`; }
    return m;
  });
  const newTitle = (s.match(/<title>([\s\S]*?)<\/title>/) || [])[1];
  s = s.replace(/(<meta (?:property="og:title"|name="twitter:title")\s+content=")[^"]*(")/g, `$1${newTitle}$2`);

  // Meta descriptions > 160 chars
  s = s.replace(/(<meta (?:name="description"|property="og:description"|name="twitter:description")\s+content=")([^"]*)(")/g, (m, a, d, b) => {
    const nd = trimDesc(d); if (nd !== d) stats.descs++; return a + nd + b;
  });

  if (s !== orig) fs.writeFileSync(f, s, 'utf8');
}
console.log(stats);

// ---------- 4. Sitemap from the pages that actually exist ----------
const today = new Date().toISOString().slice(0, 10);
const urls = [];
(function walk(d) {
  for (const e of fs.readdirSync(d, { withFileTypes: true })) {
    if (['.git', 'node_modules', '.claude', 'new-tropishine-react', 'images', 'hero-vid', 'wp-content'].includes(e.name)) continue;
    const p = path.join(d, e.name);
    if (e.isDirectory()) walk(p);
    else if (e.name === 'index.html') {
      const rel = path.relative(root, d).replace(/\\/g, '/');
      const s = fs.readFileSync(p, 'utf8');
      if (/<meta name="robots" content="[^"]*noindex/.test(s) || /http-equiv="refresh"/i.test(s)) continue;
      const depth = rel ? rel.split('/').length : 0;
      const pr = depth === 0 ? '1.0' : depth === 1 ? (cities.has(rel) ? '0.8' : '0.9') : '0.7';
      urls.push([rel ? `${D}/${rel}/` : `${D}/`, pr]);
    }
  }
})(root);
urls.sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0]));
write('sitemap.xml', `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n` +
  urls.map(([u, p]) => `  <url>\n    <loc>${u}</loc>\n    <lastmod>${today}</lastmod>\n    <priority>${p}</priority>\n  </url>\n`).join('') + `</urlset>\n`);
console.log('sitemap urls', urls.length);
