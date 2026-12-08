// Build: renders data/*.mjs into src/index.src.html → index.html (static, SEO-friendly HTML).
// Usage:  node build.mjs
// Usage:  node build.mjs shops/<slug> [--preview]
//   --preview → noindex + robots Disallow (private preview links for prospects)
import { readFileSync, writeFileSync, mkdirSync, cpSync, rmSync, existsSync } from 'node:fs';
import { resolve, basename } from 'node:path';
import { pathToFileURL, fileURLToPath } from 'node:url';

const ENGINE = fileURLToPath(new URL('.', import.meta.url));
const shopArg = process.argv[2];
if (!shopArg) { console.error('Usage: node build.mjs shops/<slug> [--preview]'); process.exit(1); }
const SHOP = resolve(shopArg);
const PREVIEW = process.argv.includes('--preview');
const imp = (f) => import(pathToFileURL(resolve(SHOP, 'data', f)).href);
const { categories, featured, gallery, galleryAlt = {} } = await imp('menu.mjs');
const { business: B } = await imp('business.mjs');
const { copy: C } = await imp('copy.mjs');
const OUT = resolve(ENGINE, 'dist', basename(SHOP));

const dims = JSON.parse(readFileSync(resolve(SHOP, 'data', 'img-dims.json')));
const esc = (s = '') => String(s).replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
const wh = (k) => dims[k] ? `width="${dims[k][0]}" height="${dims[k][1]}"` : '';
const pad = (n) => String(n).padStart(2, '0');

// ── Icons (inline SVG, currentColor) ──
const svg = (d, cls = '') => `<svg class="ic ${cls}" viewBox="0 0 24 24" aria-hidden="true" focusable="false">${d}</svg>`;
const I = {
  PHONE: svg('<path d="M6.6 10.8a15.1 15.1 0 0 0 6.6 6.6l2.2-2.2a1 1 0 0 1 1-.25 11.4 11.4 0 0 0 3.6.57 1 1 0 0 1 1 1V20a1 1 0 0 1-1 1A17 17 0 0 1 3 4a1 1 0 0 1 1-1h3.5a1 1 0 0 1 1 1c0 1.25.2 2.45.57 3.57a1 1 0 0 1-.25 1Z" fill="currentColor"/>'),
  WA: svg('<path d="M12 2a10 10 0 0 0-8.7 14.9L2 22l5.2-1.3A10 10 0 1 0 12 2Zm0 18.2a8.2 8.2 0 0 1-4.2-1.15l-.3-.18-3.1.8.83-3-.2-.32A8.2 8.2 0 1 1 12 20.2Zm4.5-6.1c-.25-.12-1.47-.72-1.7-.8-.23-.09-.4-.13-.56.12-.17.25-.64.8-.79.97-.14.16-.29.18-.54.06a6.7 6.7 0 0 1-3.34-2.92c-.25-.43.25-.4.72-1.34.08-.16.04-.3-.02-.43l-.76-1.83c-.2-.48-.4-.41-.56-.42h-.48a.92.92 0 0 0-.66.31 2.8 2.8 0 0 0-.87 2.07 4.85 4.85 0 0 0 1.02 2.58 11.1 11.1 0 0 0 4.25 3.75c1.58.68 2.2.74 2.99.62.48-.07 1.47-.6 1.68-1.18.2-.58.2-1.08.15-1.18-.06-.1-.23-.17-.48-.29Z" fill="currentColor"/>'),
  PIN: svg('<path d="M12 2a7 7 0 0 0-7 7c0 5.2 7 13 7 13s7-7.8 7-13a7 7 0 0 0-7-7Zm0 9.5A2.5 2.5 0 1 1 12 6.5a2.5 2.5 0 0 1 0 5Z" fill="currentColor"/>'),
  MAIL: svg('<path d="M3 5h18a1 1 0 0 1 1 1v12a1 1 0 0 1-1 1H3a1 1 0 0 1-1-1V6a1 1 0 0 1 1-1Zm9 7.2L4.4 7H4v.3l8 5.6 8-5.6V7h-.4Z" fill="currentColor"/>'),
  IG: svg('<rect x="3" y="3" width="18" height="18" rx="5" fill="none" stroke="currentColor" stroke-width="1.8"/><circle cx="12" cy="12" r="4.2" fill="none" stroke="currentColor" stroke-width="1.8"/><circle cx="17.4" cy="6.6" r="1.2" fill="currentColor"/>'),
  CLOCK: svg('<circle cx="12" cy="12" r="9" fill="none" stroke="currentColor" stroke-width="1.8"/><path d="M12 7v5l3.2 2" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/>'),
  ARROW: svg('<path d="M5 12h13M13 6l6 6-6 6" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/>', 'ic--dir'),
  SEARCH: svg('<circle cx="11" cy="11" r="6.5" fill="none" stroke="currentColor" stroke-width="1.8"/><path d="m16 16 4.5 4.5" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/>'),
  MENU: svg('<path d="M5 4h14v16H5zM8.5 8.5h7M8.5 12h7M8.5 15.5h4.5" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round"/>'),
  CUP: svg('<path d="M6 3h12l-1.6 17a1 1 0 0 1-1 .9H8.6a1 1 0 0 1-1-.9Zm.6 5h10.8" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linejoin="round"/><path d="M14 3l2-2" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"/>'),
  FB: svg('<path d="M14 8h3V4h-3a4 4 0 0 0-4 4v2H8v4h2v8h4v-8h3l1-4h-4V8.5a.5.5 0 0 1 .5-.5Z" fill="currentColor"/>'),
};

const price = (p, unit) => {
  if (!p) return '';
  const u = unit === 'kg' ? ' <span class="pr__u" data-en="/ kg">/ كيلو</span>' : unit === 'pc' ? ' <span class="pr__u" data-en="/ pc">/ حبّة</span>' : '';
  return `<span class="pr"><b dir="ltr">${p}</b> <span data-en="JOD">د.أ</span>${u}</span>`;
};

const count = (c) => c.priceGroups.reduce((a, g) => a + g.items.length, 0);
const ITEM_COUNT = Math.floor(categories.reduce((a, c) => a + count(c), 0) / 10) * 10;

// ── Category bento (colour-blocked cards) ──
const TILE_TONE = { breakfast: 'saffron', pastries: 'honey', sweets: 'teal', cakes: 'espresso', donuts: 'rose', maamoul: 'cream', drinks: 'mint' };
const TONES = ['saffron', 'honey', 'teal', 'espresso', 'rose', 'cream', 'mint'];
const CAT_TILES = categories.map((c, i) => {
  const n = count(c);
  const meta = c.placeholder
    ? `<span class="tile__meta" data-en="Coming soon">قريبًا</span>`
    : n ? `<span class="tile__meta"><b dir="ltr">${n}</b> <span data-en="priced items">صنف بالأسعار</span></span>`
        : `<span class="tile__meta" data-en="Ask for today’s selection">اسألونا عن المتوفّر</span>`;
  const media = c.placeholder
    ? `<span class="tile__ph" aria-hidden="true">${I.CUP}</span>`
    : `<img src="img/${c.image}.webp" alt="${esc(c.imageAltAr)}" data-en-alt="${esc(c.imageAltEn)}" ${wh(c.image)} loading="lazy">`;
  return `<li class="tile tile--${c.id} tone-${TILE_TONE[c.id] || TONES[i % TONES.length]} rv${c.placeholder ? ' tile--ph' : ''}" style="--d:${i * 60}ms"><a href="#cat-${c.id}"><span class="tile__top"><span class="tile__no" dir="ltr">${pad(i + 1)}</span><span class="tile__arr" aria-hidden="true">${I.ARROW}</span></span><figure>${media}</figure><span class="tile__t" data-en="${esc(c.en)}">${c.ar}</span>${meta}</a></li>`;
}).join('');

// ── Hero product reel (all real product photos) ──
const reelItems = [
  ['pa-croissant', 'كروسان', 'Croissant'], ['sw-baklava-pist', 'بقلاوة', 'Baklava'], ['dn-color', 'دونات', 'Donuts'],
  ['bf-falafel', 'فلافل', 'Falafel'], ['pa-cinnamon-choc', 'سينابون', 'Cinnamon roll'], ['ck-sponge-lotus', 'كيك', 'Cake'],
  ['sw-kunafa-fingers', 'كنافة', 'Kunafa'], ['pa-zaatar', 'زعتر', 'Za’atar'], ['pf-petitfour', 'بيتيفور', 'Petit fours'],
  ['bf-fatteh', 'فتّة', 'Fatteh'], ['ck-ferrero', 'فيريرو', 'Ferrero'], ['sw-ish', 'عش البلبل', 'Bird’s nest'],
];
const reelCard = ([img, ar, en], i) => `<li class="reel__c" style="--r:${[-4, 3, -2, 4, -3, 2][i % 6]}deg"><img src="img/${img}.webp" alt="" ${wh(img)} ${i > 5 ? 'loading="lazy"' : ''}><span data-en="${esc(en)}">${ar}</span></li>`;
const REEL = reelItems.map(reelCard).join('');

const TABS = categories.map((c, i) => `<li><a class="mtab${i === 0 ? ' is-on' : ''}" href="#cat-${c.id}" data-en="${esc(c.en)}">${c.ar}</a></li>`).join('');

const card = (p) => `<li class="pcard rv">
  <figure class="pcard__img"><img src="img/${p.img}.webp" alt="${esc(p.ar)}" data-en-alt="${esc(p.en)}" ${wh(p.img)} loading="lazy" decoding="async"></figure>
  <div class="pcard__b"><h4 class="pcard__t"><span data-en="${esc(p.en)}">${p.ar}</span></h4>${p.descAr ? `<p class="pcard__d" data-en="${esc(p.descEn)}">${p.descAr}</p>` : ''}${price(p.price, p.unit)}</div>
</li>`;

const group = (g) => `<div class="pl__g"><h5 data-en="${esc(g.en)}">${g.ar}</h5><ul>${g.items.map(([ar, en, p, u]) =>
  `<li data-q="${esc((ar + ' ' + en).toLowerCase())}"><span class="pl__n" data-en="${esc(en)}">${ar}</span><span class="pl__dots" aria-hidden="true"></span>${price(p, u)}</li>`).join('')}</ul></div>`;

const MENU = categories.map((c, i) => {
  const n = count(c);
  const head = `<header class="mcat__head">
    <span class="mcat__no" dir="ltr" aria-hidden="true">${pad(i + 1)}</span>
    <div class="mcat__txt"><h3 class="h3"><span data-en="${esc(c.en)}">${c.ar}</span> <span class="mcat__alt" lang="en" aria-hidden="true">${c.placeholder ? '' : esc(c.en)}</span></h3><p class="mcat__sub" data-en="${esc(c.subEn)}">${c.subAr}</p></div>
  </header>`;
  if (c.placeholder) {
    return `<article class="mcat mcat--ph" id="cat-${c.id}" data-cat="${c.id}">${head}
      <div class="ph rv"><span class="ph__ic">${I.CUP}</span><p data-en="${esc(c.priceNoteEn)}">${c.priceNoteAr}</p><a class="btn btn--dark btn--sm" href="tel:${B.phoneIntl}">${I.PHONE}<span data-en="Call to ask">اتصلوا واسألوا</span></a></div>
    </article>`;
  }
  const prices = n
    ? `<details class="pl rv"${i === 1 ? '' : ''}><summary><span class="pl__s"><span data-en="Full price list">قائمة الأسعار الكاملة</span> · <b dir="ltr">${n}</b> <span data-en="items">صنف</span></span><span class="pl__chev" aria-hidden="true"></span></summary><div class="pl__body">${c.priceGroups.map(group).join('')}<p class="pl__src" data-en="${esc(C.priceSourceEn)}">${C.priceSourceAr}</p></div></details>`
    : `<p class="mcat__note rv"><span data-en="${esc(c.priceNoteEn)}">${c.priceNoteAr}</span> <a href="tel:${B.phoneIntl}" dir="ltr">${B.phoneDisplay}</a></p>`;
  return `<article class="mcat" id="cat-${c.id}" data-cat="${c.id}">${head}
    <div class="mcat__body">
      <figure class="mcat__hero rv"><img src="img/${c.image}.webp" alt="${esc(c.imageAltAr)}" data-en-alt="${esc(c.imageAltEn)}" ${wh(c.image)} loading="lazy"></figure>
      <ul class="pgrid pgrid--${[2,4].includes(c.products.length) ? 2 : 3}">${c.products.map(card).join('')}</ul>
    </div>
    ${prices}
  </article>`;
}).join('\n');

const F = featured;
const featCard = (s, i, big) => `<li class="hcard${big ? ' hcard--big' : ''}"><figure><img src="img/${s.img}.webp" alt="${esc(s.ar)}" data-en-alt="${esc(s.en)}" ${wh(s.img)} loading="lazy"></figure><div class="hcard__b"><span class="hcard__no" dir="ltr">${pad(i + 1)}</span><h3 data-en="${esc(s.en)}">${s.ar}</h3>${s.descAr ? `<p data-en="${esc(s.descEn)}">${s.descAr}</p>` : ''}</div></li>`;
const FEATURED = `<ul class="htrack" id="htrack">
  ${featCard(F.hero, 0, true)}
  ${F.side.map((s, i) => featCard(s, i + 1)).join('')}
  <li class="hcard hcard--cta"><a href="#menu"><span data-en="See the full menu">شوفوا المنيو كامل</span>${I.ARROW}</a></li>
</ul>`;

const galAlt = galleryAlt;
const GALLERY = gallery.map((g, i) => `<li class="rv" style="--d:${(i % 4) * 60}ms"><figure><img src="img/${g}.webp" alt="${esc(galAlt[g]?.[0] || '')}" data-en-alt="${esc(galAlt[g]?.[1] || '')}" ${wh(g)} loading="lazy" decoding="async"></figure></li>`).join('');

const TICKER = C.ticker
  .map((t, i) => `<span${i % 2 ? ' lang="en"' : ''}>${t}</span><i>●</i>`).join('');

const FOOT_CATS = categories.map((c) => `<li><a href="#cat-${c.id}" data-en="${esc(c.en)}">${c.ar}</a></li>`).join('');

const star = (fill) => `<svg viewBox="0 0 24 24" aria-hidden="true">${fill.startsWith('url') ? '<defs><linearGradient id="hs"><stop offset="50%" stop-color="currentColor"/><stop offset="50%" stop-color="transparent"/></linearGradient></defs>' : ''}<path d="m12 2.8 2.8 5.8 6.3.9-4.6 4.4 1.1 6.3L12 17.2l-5.6 3 1.1-6.3L2.9 9.5l6.3-.9Z" fill="${fill}" stroke="currentColor" stroke-width="1.2" stroke-linejoin="round"/></svg>`;
const r = B.rating.value;
const STARS = [1, 2, 3, 4, 5].map((i) => star(r >= i ? 'currentColor' : r >= i - 0.5 ? 'url(#hs)' : 'none')).join('');

const BRAND = B.logoSrc
  ? `<img src="${B.logoSrc}" alt="${esc(C.logoAlt)}" class="brand__logo" ${wh('logo')}>`
  : `<span class="brand__ar">${C.brandAr}</span><span class="brand__en" lang="en">${C.brandEn}</span>`;

const FB_BTN = B.facebookUrl ? `<a class="btn btn--line" href="${B.facebookUrl}" target="_blank" rel="noopener">${I.FB}<span>Facebook</span></a>` : '';

// ── Structured data (no ratings — per policy, never add unverifiable review data) ──
const site = B.siteUrl.replace(/\/$/, '');
const jsonld = {
  '@context': 'https://schema.org', '@type': C.schema.type,
  name: C.schema.name, alternateName: C.schema.alternateName,
  description: C.schema.description,
  telephone: B.phoneIntl, email: B.email,
  ...(site ? { url: site + '/', image: site + '/img/og.jpg' } : {}),
  address: { '@type': 'PostalAddress', addressLocality: C.schema.locality, addressRegion: C.schema.region, addressCountry: 'JO' },
  geo: { '@type': 'GeoCoordinates', latitude: B.geo.lat, longitude: B.geo.lng },
  hasMap: B.mapsUrl,
  ...(site ? { logo: site + '/img/logo.webp' } : {}),
  openingHoursSpecification: [{ '@type': 'OpeningHoursSpecification', dayOfWeek: ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'], opens: B.hours.open, closes: B.hours.close === '24:00' ? '23:59' : B.hours.close }],
  servesCuisine: C.schema.cuisine, currenciesAccepted: 'JOD',
  sameAs: [`https://www.instagram.com/${B.instagram}/`, ...(B.facebookUrl ? [B.facebookUrl] : [])],
};

let html = readFileSync(resolve(ENGINE, 'src', 'index.src.html'), 'utf8');
const THEME = B.theme ? `<style>:root{${Object.entries(B.theme).map(([k, v]) => `--${k}:${v}`).join(';')}}</style>` : '';
const inset = C.insetImg.replace(/^img\/|\.webp$/g, '');
const map = {
  CANONICAL: site ? `<link rel="canonical" href="${site}/">` : '<!-- canonical: set business.siteUrl -->',
  OGURL: site ? `<meta property="og:url" content="${site}/">` : '',
  SITE: site, JSONLD: JSON.stringify(jsonld).replace(/</g, '\\u003c'),
  ITEM_TOTAL: categories.reduce((a, c) => a + count(c), 0), REEL, BRAND, TICKER, CAT_TILES, TABS, MENU, FEATURED, GALLERY, FOOT_CATS, STARS, FB_BTN, ITEM_COUNT,
  PHONE_INTL: B.phoneIntl, PHONE_DISPLAY: B.phoneDisplay, WA: B.whatsapp, EMAIL: B.email, IG: B.instagram,
  PLUS: B.plusCode, ADDRESS_AR: B.addressAr, ADDRESS_EN: esc(B.addressEn), MAPS_URL: B.mapsUrl, MAPS_EMBED: B.mapsEmbed,
  RATING: r.toFixed(1), RATING_COUNT: B.rating.count,
  ...Object.fromEntries(Object.entries(I).map(([k, v]) => ['I_' + k, v])),
  ROBOTS: PREVIEW ? 'noindex, nofollow' : 'index, follow', THEME,
  INSET_WH: wh(inset),
  HTML_ATTRS: `data-title-en="${esc(C.titleEn)}" data-desc-en="${esc(C.descEn)}" data-map-ar="${esc(C.mapTitleAr)}" data-map-en="${esc(C.mapTitleEn)}"`,
};
html = html.replace(/\{\{C:([A-Za-z0-9_]+)\}\}/g, (m, k) => { if (!(k in C)) { console.error('Missing copy key:', k); process.exit(1); } return C[k]; });
html = html.replace(/\{\{([A-Z_]+)\}\}/g, (m, k) => (k in map ? map[k] : m));
html = html.replace(/\{\{([WH])_([a-z0-9-]+)\}\}/g, (m, wOrH, k) => dims[k] ? dims[k][wOrH === 'W' ? 0 : 1] : '');
const left = html.match(/\{\{[^}]+\}\}/g);
if (left) { console.error('Unresolved placeholders:', [...new Set(left)]); process.exit(1); }
rmSync(OUT, { recursive: true, force: true });
mkdirSync(OUT, { recursive: true });
for (const d of ['css', 'js']) cpSync(resolve(ENGINE, d), resolve(OUT, d), { recursive: true });
cpSync(resolve(SHOP, 'img'), resolve(OUT, 'img'), { recursive: true });
writeFileSync(resolve(OUT, 'index.html'), html);
writeFileSync(resolve(OUT, '_headers'), readFileSync(resolve(ENGINE, 'src', '_headers'), 'utf8'));

// sitemap / robots
const sm = site ? `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9"><url><loc>${site}/</loc><changefreq>weekly</changefreq><priority>1.0</priority></url></urlset>\n`
  : `<?xml version="1.0" encoding="UTF-8"?>\n<!-- Set business.siteUrl in data/business.mjs and rebuild to populate. -->\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9"></urlset>\n`;
writeFileSync(resolve(OUT, 'sitemap.xml'), sm);
writeFileSync(resolve(OUT, 'robots.txt'), PREVIEW ? 'User-agent: *\nDisallow: /\n' : `User-agent: *\nAllow: /\n${site ? `Sitemap: ${site}/sitemap.xml\n` : ''}`);
console.log(`Built ${OUT}${PREVIEW ? ' (preview, noindex)' : ''} ·`, categories.length, 'categories ·', categories.reduce((a, c) => a + count(c), 0), 'priced items');
