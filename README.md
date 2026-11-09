# الخبّازون — KHABBAZOUN · Website

Bilingual (Arabic RTL first / English LTR) marketing site and digital menu for Khabbazoun bakery, Jerash.
It's a static site with no framework and no dependencies, so it can be hosted anywhere (Netlify, Vercel, GitHub Pages, cPanel).

## Structure
```
index.html            ← generated, deploy this folder as-is
css/styles.css        ← design tokens + all styles (logical properties for RTL/LTR)
css/motion.css        ← motion layer: intro, word reveals, image wipes, tilt, cursor, band
css/v2.css            ← v2 layout layer: pill nav, hero reel, bento categories, pinned favourites, giant footer
js/motion.js          ← motion engine (vanilla, no libraries); turns itself off under prefers-reduced-motion
js/app.js             ← language switch, sticky header, mobile nav, scroll-spy, menu search, map, reveals
img/                  ← optimized WebP product photos (from the bakery's own posts) + og.jpg
data/menu.mjs         ← ALL products, categories and prices (edit here)
data/business.mjs     ← phone, email, hours, address, rating, domain, logo (edit here)
src/index.src.html    ← page template
build.mjs             ← renders data → index.html, sitemap.xml, robots.txt
```
To change content, edit `data/*.mjs` and run `node build.mjs` (Node 18+). That's the whole build.

## Where the content came from
- **Prices**: transcribed from the 4 menu boards posted on the bakery's Facebook page (109 items, JOD, as printed).
  A price only appears on a product card when the photo clearly matches a board item.
- **Photos and product names**: from the bakery's own Facebook posts, cropped to remove text overlays where possible.
- **Taglines** such as «مخبوزاتنا طازجة ويومية», «حلويات الخبّازون… طيبة، شهية، ما إلها مثيل» and «دونات من الخبّازون… تجربة بتعيشها بكل لقمة» are the bakery's own words from its posts.
- Nothing has been invented: no founding date, no testimonials, no awards, no follower counts.

## ⚠️ Owner checklist before launch
1. **Replace the photos with the originals.** The files supplied were 206 px Facebook thumbnails, so they look soft on large screens.
   Export the original photos and save them over the files in `/img` **with the same filenames** (WebP or JPG, ~1200 px). Nothing else needs to change.
2. **Logo**: the official logo is in `/img/logo.webp` (with a light version for the footer, `logo-light.webp`). If you have the original vector (SVG), drop it in and point `logoSrc` at it for the sharpest result.
3. **Confirm**: opening hours (06:30–00:00 is from public listings), the email address, that 0792222818 is on WhatsApp, and the address description.
4. **Prices**: check that the board prices are still current. Breakfast, donut and juice prices aren't published; add them in `data/menu.mjs` (`priceGroups`).
5. **Juices & drinks**: no photos or prices were available. The section shows a "being updated" panel until you add products.
6. **Rating**: 4.5 ★ / 288 Google reviews was the figure at the time of research. Update `rating` in `data/business.mjs`. It isn't added to structured data on purpose.
7. **Domain**: set `siteUrl`, then rebuild. This enables the canonical URL, og:url, sitemap.xml and the robots.txt sitemap line.
8. **Facebook**: paste the page URL into `facebookUrl` to show a Facebook button.

## Notes
- The live Google map loads automatically on the real site. Inside sandboxed previews a designed map card with an "Open in Google Maps" button is shown instead.
- Structured data: `Bakery` (LocalBusiness) with geo decoded from plus code 7VVV+Q7. There's no rating or review markup.
- Accessibility: semantic landmarks, one H1, a skip link, focus styles, alt text on every image, `prefers-reduced-motion` respected, 44 px+ touch targets.

## Deploy on Vercel
1. Import this GitHub repo in Vercel (Add New → Project).
2. Framework preset: **Other**. Build command: `npm run build`. Output directory: `.` (project root).
3. Deploy. Then set `siteUrl` in `data/business.mjs` to the final domain and push again
   (this fills in the canonical URL, og:url and sitemap.xml).

## QA agent
`python3 tests/qa_agent.py` runs ~90 automated checks (every breakpoint in AR and EN, overflow,
console errors, links, phone/WhatsApp numbers, SEO, structured data honesty, search, language switch,
mobile menu, reduced motion, performance) and writes `tests/report/report.md` with screenshots.
Test production with `--url https://your-domain`. In Claude Code, the `site-qa` agent
(`.claude/agents/site-qa.md`) runs it, fixes failures at the source, and reports back.
