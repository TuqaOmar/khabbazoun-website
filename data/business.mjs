// ─────────────────────────────────────────────────────────────
// KHABBAZOUN — business details (single source of truth)
// Everything marked `confirm: true` comes from third-party listings and
// should be confirmed by the owner before launch. Edit, then `node build.mjs`.
// ─────────────────────────────────────────────────────────────
export const business = {
  nameAr: 'الخبّازون',
  nameFullAr: 'أفران الخبّازون',
  nameEn: 'KHABBAZOUN',
  nameFullEn: 'Khabbazoun Bakery',

  // Production domain — set when known (enables canonical URL, sitemap, OG url)
  siteUrl: '',                                   // e.g. 'https://khabbazoun.jo'

  // Official logo file (drop into /img and set the path, e.g. 'img/logo.svg').
  logoSrc: 'img/logo.webp',             // official logo supplied by the owner

  phoneDisplay: '079 222 2818',                  // shown on the bakery's own posts as 0792222818
  phoneIntl: '+962792222818',
  whatsapp: '962792222818',                      // confirm: is this number on WhatsApp?
  email: 'alkhabbazounbakery@gmail.com',         // confirm: from a public directory
  instagram: 'alkhabbazounbakery',
  facebookUrl: 'https://www.facebook.com/KhabbazounBakery',                               // page name seen: «افران الخبّازون» — paste URL to show the link

  plusCode: '7VVV+Q7',
  plusCodeFull: '8G4Q7VVV+Q7',
  geo: { lat: 32.29444, lng: 35.89319 },          // decoded from the plus code
  addressAr: 'داخل محطة جوبترول، منطقة البركتين، على الطريق باتجاه مخيم سوف — جرش', // confirm
  addressEn: 'Inside the JoPetrol station, Al-Baraktain area, on the road towards Souf Camp — Jerash', // confirm
  mapsUrl: 'https://www.google.com/maps/search/?api=1&query=7VVV%2BQ7%20Jerash%2C%20Jordan',
  mapsEmbed: 'https://maps.google.com/maps?q=32.29444,35.89319&z=16&output=embed',

  hours: { open: '06:30', close: '24:00', daily: true, confirm: true },

  rating: { value: 4.5, count: 288, source: 'Google', asOf: '2026', confirm: true },
};
