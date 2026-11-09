#!/usr/bin/env python3
"""
KHABBAZOUN — QA agent
Runs a full automated test pass over the website and writes a report.

Usage:
    python3 tests/qa_agent.py                 # tests ./index.html
    python3 tests/qa_agent.py --url https://your-site.vercel.app
Output:
    tests/report/report.md  + report.json + screenshots/*.png
Exit code 1 if any FAIL (so it can gate a deploy in CI).

Requires: pip install playwright && playwright install chromium
"""
import argparse, json, os, re, sys, time, pathlib
from playwright.sync_api import sync_playwright

ROOT = pathlib.Path(__file__).resolve().parent.parent
OUT = ROOT / 'tests' / 'report'
SHOTS = OUT / 'screenshots'
WIDTHS = [1440, 1280, 1024, 768, 390, 360]
results = []

def check(area, name, ok, detail='', level='FAIL'):
    status = 'PASS' if ok else level
    results.append({'area': area, 'check': name, 'status': status, 'detail': str(detail)[:400]})
    print(f'[{status:4}] {area:12} {name}' + (f' — {detail}' if detail and not ok else ''))

def open_page(b, url, w, h=900, lang=None, reduced=False):
    ctx = b.new_context(viewport={'width': w, 'height': h}, reduced_motion='reduce' if reduced else 'no-preference')
    pg = ctx.new_page()
    errs = []
    pg.on('pageerror', lambda e: errs.append(f'pageerror: {e}'))
    pg.on('console', lambda m: errs.append(f'console.{m.type}: {m.text}') if m.type == 'error' else None)
    pg.on('requestfailed', lambda r: errs.append(f'request failed: {r.url}') if 'fonts.g' not in r.url and 'maps.google' not in r.url else None)
    pg.goto(url + ('#en' if lang == 'en' else ''), wait_until='load', timeout=45000)
    pg.wait_for_timeout(3200)
    return ctx, pg, errs

def scroll_through(pg):
    H = pg.evaluate('document.documentElement.scrollHeight')
    for y in range(0, H, 450):
        pg.evaluate(f'scrollTo(0,{y})'); pg.wait_for_timeout(60)
    pg.wait_for_timeout(1200)

def run(url):
    OUT.mkdir(parents=True, exist_ok=True); SHOTS.mkdir(exist_ok=True)
    with sync_playwright() as p:
        b = p.chromium.launch()

        # ── 1. Layout at every breakpoint, AR + EN ──
        for lang in ('ar', 'en'):
            for w in WIDTHS:
                ctx, pg, errs = open_page(b, url, w, lang=lang)
                pg.evaluate("document.querySelectorAll('img[loading=lazy]').forEach(i=>i.loading='eager')")
                scroll_through(pg)
                sw = pg.evaluate('document.documentElement.scrollWidth')
                check('layout', f'{lang} {w}px: no horizontal overflow', sw <= w, f'scrollWidth={sw}')
                check('runtime', f'{lang} {w}px: no JS/console errors', not errs, '; '.join(errs[:3]))
                hidden = pg.evaluate("[...document.querySelectorAll('.w>span')].filter(s=>!s.closest('.is-split-in')).length")
                check('motion', f'{lang} {w}px: all headline words revealed', hidden == 0, f'{hidden} hidden')
                clipped = pg.evaluate("[...document.querySelectorAll('.pcard__img,.tile figure,.mcat__hero,.soc__grid figure,.map')].filter(e=>getComputedStyle(e).clipPath.includes('100%')).length")
                check('motion', f'{lang} {w}px: all images revealed', clipped == 0, f'{clipped} still clipped')
                tiny = pg.evaluate("""[...document.querySelectorAll('a,button,input,summary')].filter(e=>{const r=e.getBoundingClientRect();const s=getComputedStyle(e);return r.width>0&&r.height>0&&s.visibility!=='hidden'&&(r.height<32)&&!e.closest('.ftr,.nav,.clist,.msearch__res,.pl,.mcat__note,.rev__meta')}).map(e=>(e.innerText||e.getAttribute('aria-label')||e.tagName).trim().slice(0,30))""")
                if w <= 390:
                    check('a11y', f'{lang} {w}px: touch targets ≥ 32px', not tiny, tiny[:6], level='WARN')
                pg.evaluate('scrollTo(0,0)'); pg.wait_for_timeout(500)
                pg.screenshot(path=str(SHOTS / f'{lang}-{w}.png'))
                ctx.close()

        # ── 2. Content, SEO and links (desktop, AR) ──
        ctx, pg, errs = open_page(b, url, 1440)
        d = pg.evaluate("""(()=>({
          title: document.title, desc: document.querySelector('meta[name=description]')?.content || '',
          h1: document.querySelectorAll('h1').length, lang: document.documentElement.lang, dir: document.documentElement.dir,
          og: !!document.querySelector('meta[property="og:image"]'),
          ld: [...document.querySelectorAll('script[type="application/ld+json"]')].map(s=>s.textContent),
          noAlt: [...document.images].filter(i=>!i.hasAttribute('alt')).map(i=>i.src),
          badAnchors: [...document.querySelectorAll('a[href^="#"]')].map(a=>a.getAttribute('href')).filter(h=>h.length>1&&!document.querySelector(h)),
          links: [...new Set([...document.querySelectorAll('a[href]')].map(a=>a.getAttribute('href')))],
          prices: document.querySelectorAll('.pl li[data-q]').length,
          headings: [...document.querySelectorAll('h1,h2,h3')].map(h=>+h.tagName[1]),
        }))()""")
        check('seo', 'title present (10–70 chars)', 10 <= len(d['title']) <= 70, d['title'])
        check('seo', 'meta description (50–170 chars)', 50 <= len(d['desc']) <= 170, len(d['desc']))
        check('seo', 'exactly one <h1>', d['h1'] == 1, d['h1'])
        check('seo', 'Arabic RTL by default', d['lang'] == 'ar' and d['dir'] == 'rtl', f"{d['lang']}/{d['dir']}")
        check('seo', 'Open Graph image', d['og'])
        try:
            ld = json.loads(d['ld'][0]); ok = ld.get('@type') in ('Bakery', 'LocalBusiness')
            check('seo', 'LocalBusiness/Bakery JSON-LD valid', ok, ld.get('@type'))
            check('honesty', 'no rating/review in structured data', 'aggregateRating' not in d['ld'][0] and 'review' not in d['ld'][0].lower())
        except Exception as e:
            check('seo', 'LocalBusiness/Bakery JSON-LD valid', False, e)
        jumps = [b2 - a for a, b2 in zip(d['headings'], d['headings'][1:]) if b2 - a > 1]
        check('a11y', 'heading levels never skip', not jumps, d['headings'][:20], level='WARN')
        check('a11y', 'every image has alt', not d['noAlt'], d['noAlt'][:3])
        check('links', 'all #anchors resolve', not d['badAnchors'], d['badAnchors'])
        tel = [l for l in d['links'] if l.startswith('tel:')]; wa = [l for l in d['links'] if 'wa.me/' in l]
        check('links', 'tel: links use +962792222818', bool(tel) and all(l == 'tel:+962792222818' for l in tel), tel)
        check('links', 'WhatsApp links use 962792222818', bool(wa) and all(l.endswith('962792222818') for l in wa), wa)
        check('links', 'Instagram link correct', any('instagram.com/alkhabbazounbakery' in l for l in d['links']))
        check('links', 'Google Maps link present', any('google.com/maps' in l for l in d['links']))
        check('content', 'price list has 109 items', d['prices'] == 109, d['prices'])
        imgs = pg.evaluate("[...document.images].filter(i=>i.complete && i.naturalWidth===0 && i.loading!=='lazy').map(i=>i.src)")
        check('content', 'no broken images', not imgs, imgs[:3])
        txt = pg.evaluate('document.body.innerText')
        check('honesty', 'no placeholder / lorem text', not re.search(r'lorem|ipsum|TODO|\{\{', txt, re.I))

        # ── 3. Interactions ──
        pg.evaluate("document.querySelector('#cat-cakes').scrollIntoView()"); pg.wait_for_timeout(700)
        pg.click('#msearch'); pg.keyboard.type('كنافة'); pg.wait_for_timeout(400)
        box = pg.evaluate("(()=>{const r=document.querySelector('#msearchRes');const b=r.getBoundingClientRect();return {hidden:r.hidden,top:b.top,bottom:b.bottom,n:r.querySelectorAll('button').length}})()")
        check('search', 'results appear in view under the search bar', not box['hidden'] and 0 <= box['top'] < 900 and box['n'] > 0, box)
        pg.click('#msearchRes button'); pg.wait_for_timeout(1300)
        jump = pg.evaluate("(()=>{const l=document.querySelector('.pl li.is-flash');if(!l)return null;const b=l.getBoundingClientRect();return {open:l.closest('details').open,top:b.top}})()")
        check('search', 'clicking a result opens list and scrolls to item', bool(jump) and jump['open'] and 0 < jump['top'] < 900, jump)
        pg.fill('#msearch', 'xyzxyz'); pg.wait_for_timeout(300)
        check('search', 'empty state message for no matches', 'ما في' in pg.inner_text('#msearchRes'))
        pg.keyboard.press('Escape')
        pg.fill('#msearch', 'lotus'); pg.wait_for_timeout(300)
        check('search', 'English query finds items', pg.evaluate("document.querySelectorAll('#msearchRes button').length") >= 5)
        pg.keyboard.press('Escape')
        pg.evaluate('scrollTo(0,0)'); pg.wait_for_timeout(400)
        pg.click('#langBtn'); pg.wait_for_timeout(900)
        en = pg.evaluate('[document.documentElement.lang, document.documentElement.dir, document.querySelector("h1").innerText]')
        check('i18n', 'language switch → English LTR', en[0] == 'en' and en[1] == 'ltr' and 'Baked' in en[2], en)
        untranslated = pg.evaluate("[...document.querySelectorAll('main h2, main h3, .nav a, .btn span')].filter(e=>/[\\u0600-\\u06FF]/.test(e.innerText)&&e.offsetParent).map(e=>e.innerText.slice(0,30))")
        check('i18n', 'no Arabic left in English headings/buttons', not untranslated, untranslated[:6])
        pg.click('#langBtn'); pg.wait_for_timeout(900)
        check('i18n', 'switch back → Arabic RTL', pg.evaluate('document.documentElement.dir') == 'rtl')
        det = pg.evaluate("(()=>{const d=document.querySelector('#cat-pastries details');d.open=false;d.querySelector('summary').click();return d.open})()")
        check('menu', 'price list expands', det)
        pill = pg.evaluate("document.querySelector('#openPill .openpill__t').textContent")
        check('content', 'open/closed pill renders', bool(pill.strip()), pill)
        ctx.close()

        # ── 4. Mobile navigation ──
        ctx, pg, errs = open_page(b, url, 390, 844)
        pg.click('#burger'); pg.wait_for_timeout(500)
        check('mobile', 'burger opens menu', pg.is_visible('#mnav'))
        pg.click('#mnav a[href="#contact"]'); pg.wait_for_timeout(2600)  # smooth scroll on a long page
        check('mobile', 'menu link closes menu', pg.is_hidden('#mnav'))
        check('mobile', 'menu link navigates', pg.evaluate("Math.abs(document.querySelector('#contact').getBoundingClientRect().top) < 200"))
        pg.evaluate('scrollTo(0, 1500)'); pg.wait_for_timeout(700)
        check('mobile', 'quick action bar shows after hero', pg.evaluate("document.querySelector('.qbar').classList.contains('is-on')"))
        ctx.close()

        # ── 5. Reduced motion ──
        ctx, pg, errs = open_page(b, url, 1440, reduced=True)
        check('a11y', 'reduced-motion: no intro curtain', not pg.evaluate("!!document.querySelector('.intro') && getComputedStyle(document.querySelector('.intro')).display!=='none'"))
        check('a11y', 'reduced-motion: content visible without scrolling effects', pg.evaluate("[...document.querySelectorAll('.pcard__img')].every(e=>!getComputedStyle(e).clipPath.includes('100%'))"))
        check('runtime', 'reduced-motion: no errors', not errs, errs[:3])
        ctx.close()

        # ── 6. Performance budget ──
        ctx, pg, errs = open_page(b, url, 1440)
        perf = pg.evaluate("""(()=>{const n=performance.getEntriesByType('navigation')[0];const r=performance.getEntriesByType('resource');
          return {dcl: Math.round(n.domContentLoadedEventEnd), load: Math.round(n.loadEventEnd), kb: Math.round(r.reduce((a,x)=>a+(x.transferSize||x.encodedBodySize||0),0)/1024)}})()""")
        check('perf', 'DOMContentLoaded < 2.5s', perf['dcl'] < 2500, perf)
        check('perf', 'first-load transfer < 2.5 MB', perf['kb'] < 2560, f"{perf['kb']} KB", level='WARN')
        ctx.close()
        b.close()

    fails = [r for r in results if r['status'] == 'FAIL']; warns = [r for r in results if r['status'] == 'WARN']
    (OUT / 'report.json').write_text(json.dumps(results, ensure_ascii=False, indent=2))
    lines = [f'# KHABBAZOUN — QA report', '', f'Target: `{url}`  ·  {time.strftime("%Y-%m-%d %H:%M")}', '',
             f'**{len(results) - len(fails) - len(warns)} passed · {len(warns)} warnings · {len(fails)} failed**', '',
             '| Status | Area | Check | Detail |', '|---|---|---|---|']
    order = {'FAIL': 0, 'WARN': 1, 'PASS': 2}
    for r in sorted(results, key=lambda r: order[r['status']]):
        icon = {'PASS': '✅', 'WARN': '⚠️', 'FAIL': '❌'}[r['status']]
        lines.append(f"| {icon} | {r['area']} | {r['check']} | {r['detail'] if r['status'] != 'PASS' else ''} |")
    lines += ['', 'Screenshots: `tests/report/screenshots/` (every breakpoint, Arabic and English).']
    (OUT / 'report.md').write_text('\n'.join(lines))
    print(f'\n{len(results)} checks · {len(fails)} FAIL · {len(warns)} WARN → {OUT / "report.md"}')
    return 1 if fails else 0

if __name__ == '__main__':
    ap = argparse.ArgumentParser(); ap.add_argument('--url', default=(ROOT / 'index.html').as_uri())
    sys.exit(run(ap.parse_args().url))
