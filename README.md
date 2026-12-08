# Shop site template (Zero Capital AI Company)

One engine, many shops. Built from the Khabbazoun site (bilingual AR/EN, RTL-first, no framework).

```
build.mjs            engine: renders shops/<slug>/data → dist/<slug>/
src/index.src.html   page template ({{TOKENS}} and {{C:copyKey}})
src/_headers         Cloudflare Pages headers (copied into each build)
css/ js/             shared styles + scripts
shops/<slug>/
  data/business.mjs  phone, WhatsApp, address, hours, maps, Instagram, optional `theme` (CSS vars, e.g. { saffron: '#C0392B', teal: '#2C3E50' })
  data/copy.mjs      all page text (AR/EN), SEO, schema.org type, ticker
  data/menu.mjs      categories, products, prices, featured, gallery, galleryAlt
  data/img-dims.json width/height per image key
  img/               product photos (webp), logo.webp, logo-light.webp, cover.webp, og.jpg, favicon.png, icon-180.png
```

Build:
- Private preview for a prospect (noindex, robots Disallow): `node build.mjs shops/<slug> --preview`
- Live client site: `node build.mjs shops/<slug>`, then deploy `dist/<slug>/` to Cloudflare Pages (not Vercel Hobby: non-commercial only).

New shop: copy `shops/khabbazoun` to `shops/<slug>`, replace data + images, regenerate img-dims.json.
Rules: only the shop's own public photos/prices; never invent ratings, reviews, dates or prices; previews stay private until the owner pays.
Regression check: `node build.mjs shops/khabbazoun` output equals the original khabbazoun-website index.html except the <html> data attributes.
