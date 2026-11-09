/* KHABBAZOUN — motion layer (vanilla, no dependencies).
   Intro, split-word headlines, counters, parallax, tilt, magnetic buttons,
   custom cursor, scroll progress, moving band, sliding tab indicator.
   Fully disabled under prefers-reduced-motion. */
(() => {
  'use strict';
  const root = document.documentElement;
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const fine = matchMedia('(hover: hover) and (pointer: fine)').matches;
  const ss = { get: (k) => { try { return sessionStorage.getItem(k); } catch { return null; } }, set: (k, v) => { try { sessionStorage.setItem(k, v); } catch {} } };

  /* ── Intro (once per session) ── */
  const intro = $('.intro');
  if (reduced || ss.get('kbz-intro')) { root.classList.add('no-intro', 'is-loaded'); intro?.remove(); }
  else {
    const done = () => { if (root.classList.contains('is-loaded')) return; root.classList.add('is-loaded'); ss.set('kbz-intro', '1'); setTimeout(() => intro?.remove(), 1400); };
    window.addEventListener('load', () => setTimeout(done, 650));
    setTimeout(done, 2600); // never block on slow assets
  }
  if (reduced) return;

  /* ── Split headlines into words (keeps Arabic shaping: whole words only) ── */
  const SPLIT = '.hero__title, .h2, .feat__t, .h3 > span[data-en]';
  function split(el) {
    if (el.querySelector('.w')) return;
    let i = 0;
    const walk = (node) => {
      [...node.childNodes].forEach((n) => {
        if (n.nodeType === 3) {
          const parts = n.textContent.split(/(\s+)/);
          if (!parts.some((p) => p.trim())) return;
          const frag = document.createDocumentFragment();
          parts.forEach((p) => {
            if (!p) return;
            if (!p.trim()) { frag.appendChild(document.createTextNode(p)); return; }
            const w = document.createElement('span'); w.className = 'w';
            const s = document.createElement('span'); s.style.setProperty('--wi', i++); s.textContent = p;
            w.appendChild(s); frag.appendChild(w);
          });
          n.replaceWith(frag);
        } else if (n.nodeType === 1 && n.tagName !== 'BR') walk(n);
      });
    };
    walk(el);
  }
  const splitIO = new IntersectionObserver((es) => es.forEach((e) => {
    if (e.isIntersecting) { e.target.classList.add('is-split-in'); splitIO.unobserve(e.target); }
  }), { rootMargin: '0px 0px -10% 0px' });
  function splitAll() {
    $$(SPLIT).forEach((el) => {
      const was = el.classList.contains('is-split-in');
      split(el);
      if (!was) splitIO.observe(el);
    });
  }
  splitAll();
  // Re-split after a language swap (app.js replaces innerHTML)
  document.addEventListener('kbz:lang', () => { splitAll(); placeInd(); });

  /* ── Reveal helpers: rails reveal all cards together ── */
  const groupIO = new IntersectionObserver((es) => es.forEach((e) => {
    if (e.isIntersecting) { $$('.rv', e.target).forEach((c) => c.classList.add('in')); groupIO.unobserve(e.target); }
  }), { threshold: 0.1 });
  $$('.pgrid, .feat__side').forEach((g) => groupIO.observe(g));
  // Self-clipped reveals can't be observed directly (clip-path hides their box) — watch their parent instead
  const selfIO = new IntersectionObserver((es) => es.forEach((e) => {
    if (e.isIntersecting) { e.target._kids.forEach((k) => k.classList.add('in')); selfIO.unobserve(e.target); }
  }), { rootMargin: '0px 0px -8% 0px' });
  $$('.mcat__hero, .feat__main, .map').forEach((el) => { const p = el.parentElement; (p._kids ||= []).push(el); selfIO.observe(p); });

  /* ── Counters ── */
  const fmt = (v, dec) => v.toFixed(dec);
  const countIO = new IntersectionObserver((es) => es.forEach((e) => {
    if (!e.isIntersecting) return;
    const el = e.target; countIO.unobserve(el);
    const to = parseFloat(el.dataset.count); const dec = +(el.dataset.dec || 0); const suf = el.dataset.suffix || '';
    const t0 = performance.now(); const dur = 1600;
    const tick = (t) => {
      const k = Math.min(1, (t - t0) / dur); const ease = 1 - Math.pow(1 - k, 4);
      el.textContent = fmt(to * ease, dec) + suf;
      if (k < 1) requestAnimationFrame(tick);
    };
    requestAnimationFrame(tick);
  }), { threshold: 0.6 });
  $$('[data-count]').forEach((el) => countIO.observe(el));

  /* ── Sliding tab indicator ── */
  const list = $('.mtabs__list');
  let ind;
  function placeInd() {
    if (!list || !ind) return;
    const on = $('.mtab.is-on', list);
    if (!on) return;
    ind.style.left = on.offsetLeft + 'px';
    ind.style.width = on.offsetWidth + 'px';
  }
  if (list) {
    ind = document.createElement('span'); ind.className = 'mtabs__ind'; ind.setAttribute('aria-hidden', 'true');
    list.prepend(ind); list.classList.add('has-ind');
    new MutationObserver(placeInd).observe(list, { subtree: true, attributes: true, attributeFilter: ['class'] });
    addEventListener('resize', placeInd); document.fonts?.ready.then(placeInd); placeInd();
  }

  /* ── Statement: words fill in as you scroll ── */
  let stWords = [];
  function splitStatement() {
    const st = $('.statement'); if (!st) { stWords = []; return; }
    if (!st.querySelector('.sw')) {
      st.innerHTML = st.textContent.trim().split(/(\s+)/).map((p) => p.trim() ? `<span class="sw">${p}</span>` : p).join('');
    }
    stWords = $$('.sw', st);
  }
  splitStatement();
  document.addEventListener('kbz:lang', () => { splitStatement(); onScroll(); });

  /* ── Pinned horizontal favourites ── */
  const pin = $('#featPin'); const htrack = $('#htrack'); const fbar = $('#featBar');
  let hDist = 0;
  const wide = () => innerWidth > 900;
  function sizePin() {
    if (!pin || !htrack) return;
    if (!wide()) { pin.style.height = ''; htrack.style.removeProperty('--hx'); hDist = 0; return; }
    hDist = Math.max(0, htrack.scrollWidth - innerWidth);
    pin.style.height = `${hDist + innerHeight}px`;
  }
  sizePin(); addEventListener('resize', sizePin); addEventListener('load', sizePin);

  /* ── Scroll-linked: progress, parallax, band ── */
  const prog = $('.progress');
  const band = $('.band__track');
  const par = [
    ['.story__cover img', -0.06], ['.mcat__hero img', 0.05],
    ['.feat__main img', 0.06],
  ].flatMap(([s, k]) => $$(s).map((el) => ({ el, k })));
  let ticking = false;
  function frame() {
    ticking = false;
    const vh = innerHeight; const y = scrollY;
    const max = document.documentElement.scrollHeight - vh;
    if (prog) prog.style.setProperty('--p', max > 0 ? (y / max).toFixed(4) : 0);
    for (const p of par) {
      const r = p.el.getBoundingClientRect();
      if (r.bottom < -100 || r.top > vh + 100) continue;
      const off = (r.top + r.height / 2 - vh / 2) * p.k;
      p.el.style.translate = `0 ${off.toFixed(1)}px`;
    }
    if (stWords.length) {
      const r = stWords[0].parentElement.getBoundingClientRect();
      const p = Math.min(1, Math.max(0, (vh * 0.85 - r.top) / (r.height + vh * 0.35)));
      const n = stWords.length; const f = p * n;
      for (let i = 0; i < n; i++) stWords[i].style.opacity = (0.16 + 0.84 * Math.min(1, Math.max(0, f - i))).toFixed(2);
    }
    if (pin && hDist > 0) {
      const r = pin.getBoundingClientRect();
      const p = Math.min(1, Math.max(0, -r.top / hDist));
      htrack.style.setProperty('--hx', `${((root.dir === 'rtl' ? 1 : -1) * p * hDist).toFixed(1)}px`);
      if (fbar) fbar.style.setProperty('--fp', p.toFixed(3));
    }
    if (band) {
      const r = band.parentElement.getBoundingClientRect();
      if (r.bottom > 0 && r.top < vh) {
        const dir = root.dir === 'rtl' ? 1 : -1;
        band.style.setProperty('--bx', `${(dir * (vh - r.top) * 0.32).toFixed(1)}px`);
      }
    }
  }
  const onScroll = () => { if (!ticking) { ticking = true; requestAnimationFrame(frame); } };
  addEventListener('scroll', onScroll, { passive: true }); addEventListener('resize', onScroll); frame();

  if (!fine) return; // pointer effects below are desktop-only

  /* ── Tile tilt + light ── */
  $$('.tile a').forEach((a) => {
    a.addEventListener('pointermove', (e) => {
      const r = a.getBoundingClientRect(); const x = (e.clientX - r.left) / r.width; const y = (e.clientY - r.top) / r.height;
      a.style.setProperty('--ry', `${((x - 0.5) * 9).toFixed(2)}deg`);
      a.style.setProperty('--rx', `${((0.5 - y) * 7).toFixed(2)}deg`);
      a.style.setProperty('--sx', `${(x * 100).toFixed(1)}%`); a.style.setProperty('--sy', `${(y * 100).toFixed(1)}%`);
    });
    a.addEventListener('pointerleave', () => { a.style.setProperty('--rx', '0deg'); a.style.setProperty('--ry', '0deg'); });
  });

  /* ── Magnetic buttons ── */
  $$('.btn, .lang').forEach((b) => {
    b.addEventListener('pointermove', (e) => {
      const r = b.getBoundingClientRect();
      b.style.setProperty('--tx', `${((e.clientX - r.left - r.width / 2) * 0.18).toFixed(1)}px`);
      b.style.setProperty('--ty', `${((e.clientY - r.top - r.height / 2) * 0.28).toFixed(1)}px`);
    });
    b.addEventListener('pointerleave', () => { b.style.setProperty('--tx', '0px'); b.style.setProperty('--ty', '0px'); });
  });

  /* ── Cursor ── */
  const cur = $('.cursor'); const dot = cur && $('span', cur);
  if (cur) {
    let mx = -100, my = -100, cx = -100, cy = -100;
    addEventListener('pointermove', (e) => { mx = e.clientX; my = e.clientY; cur.classList.add('is-on'); }, { passive: true });
    document.addEventListener('pointerleave', () => cur.classList.remove('is-on'));
    const loop = () => { cx += (mx - cx) * 0.2; cy += (my - cy) * 0.2; cur.style.transform = `translate3d(${cx}px, ${cy}px, 0)`; requestAnimationFrame(loop); };
    loop();
    const viewSel = '.pcard__img, .tile a, .feat__main, .feat__side figure, .soc__grid figure, .mcat__hero';
    document.addEventListener('pointerover', (e) => {
      const v = e.target.closest(viewSel); const l = !v && e.target.closest('a, button, summary, input');
      cur.classList.toggle('is-view', !!v); cur.classList.toggle('is-link', !!l);
      if (v) dot.dataset.label = root.lang === 'en' ? (e.target.closest('a') ? 'Open' : 'Yum') : (e.target.closest('a') ? 'افتح' : 'يمّ');
    });
  }
})();
