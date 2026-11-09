/* KHABBAZOUN — interactions (no dependencies) */
(() => {
  'use strict';
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const root = document.documentElement;
  const store = {
    get(k) { try { return localStorage.getItem(k); } catch { return null; } },
    set(k, v) { try { localStorage.setItem(k, v); } catch { /* storage unavailable */ } },
  };

  /* ── Language (AR default / EN) ── */
  const META = {
    ar: { title: document.title, desc: $('meta[name="description"]')?.content },
    en: {
      title: 'Khabbazoun Jerash | Bakery, Pastries, Sweets & Breakfast in Jerash, Jordan',
      desc: 'Khabbazoun bakery in Jerash, Jordan: fresh daily pastries, oriental sweets, cakes, donuts, ma’amoul, petit fours and breakfast. See the menu and prices, or call 079 222 2818.',
    },
  };
  const ATTRS = ['aria-label', 'alt', 'placeholder'];
  function setLang(lang, persist = true) {
    const en = lang === 'en';
    $$('[data-en]').forEach((el) => {
      if (el.dataset.ar === undefined) el.dataset.ar = el.innerHTML;
      el.innerHTML = en ? el.dataset.en : el.dataset.ar;
    });
    ATTRS.forEach((a) => {
      $$(`[data-en-${a}]`).forEach((el) => {
        const key = `ar-${a}`;
        if (!el.hasAttribute(`data-${key}`)) el.setAttribute(`data-${key}`, el.getAttribute(a) || '');
        el.setAttribute(a, en ? el.getAttribute(`data-en-${a}`) : el.getAttribute(`data-${key}`));
      });
    });
    root.lang = en ? 'en' : 'ar';
    root.dir = en ? 'ltr' : 'rtl';
    document.title = META[lang].title;
    const d = $('meta[name="description"]'); if (d) d.content = META[lang].desc;
    if (persist) store.set('kbz-lang', lang);
    if (searchInput && searchInput.value) runSearch();
  }
  const langBtn = $('#langBtn');
  langBtn?.addEventListener('click', () => {
    const next = root.lang === 'en' ? 'ar' : 'en';
    const run = () => { setLang(next); document.dispatchEvent(new Event('kbz:lang')); };
    if (document.startViewTransition && !matchMedia('(prefers-reduced-motion: reduce)').matches) document.startViewTransition(run); else run();
  });

  /* ── Header state ── */
  const hdr = $('#hdr');
  const qbar = $('.qbar');
  const hero = $('#home');
  const onScroll = () => {
    const y = window.scrollY;
    hdr.classList.toggle('is-stuck', y > 24);
    if (qbar) qbar.classList.toggle('is-on', y > (hero?.offsetHeight || 600) * 0.6);
  };
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  /* ── Mobile nav ── */
  const burger = $('#burger');
  const mnav = $('#mnav');
  function toggleNav(open) {
    const isOpen = open ?? burger.getAttribute('aria-expanded') !== 'true';
    burger.setAttribute('aria-expanded', String(isOpen));
    burger.setAttribute('aria-label', isOpen
      ? (root.lang === 'en' ? 'Close menu' : 'إغلاق القائمة')
      : (root.lang === 'en' ? 'Open menu' : 'فتح القائمة'));
    document.body.classList.toggle('nav-open', isOpen);
    if (isOpen) {
      mnav.hidden = false;
      requestAnimationFrame(() => mnav.classList.add('is-open'));
      $('a', mnav)?.focus({ preventScroll: true });
    } else {
      mnav.classList.remove('is-open');
      setTimeout(() => { if (burger.getAttribute('aria-expanded') !== 'true') mnav.hidden = true; }, 350);
    }
  }
  burger?.addEventListener('click', () => toggleNav());
  mnav?.addEventListener('click', (e) => { if (e.target.closest('a')) toggleNav(false); });
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && burger?.getAttribute('aria-expanded') === 'true') { toggleNav(false); burger.focus(); } });
  window.matchMedia('(min-width: 1081px)').addEventListener('change', (m) => { if (m.matches) toggleNav(false); });

  /* ── Reveal on scroll ── */
  $$('.hero .rv').forEach((el, i) => el.style.setProperty('--i', i));
  if ('IntersectionObserver' in window) {
    const io = new IntersectionObserver((entries) => {
      entries.forEach((en) => { if (en.isIntersecting) { en.target.classList.add('in'); io.unobserve(en.target); } });
    }, { rootMargin: '0px 0px -8% 0px', threshold: 0.08 });
    $$('.rv').forEach((el) => io.observe(el));
  } else {
    $$('.rv').forEach((el) => el.classList.add('in'));
  }

  /* ── Scroll-spy: header nav + menu tabs ── */
  const navLinks = $$('.nav a');
  const tabs = $$('.mtab');
  const tabList = $('.mtabs__list');
  if ('IntersectionObserver' in window) {
    const secIO = new IntersectionObserver((entries) => {
      entries.forEach((en) => {
        if (!en.isIntersecting) return;
        const id = en.target.id;
        navLinks.forEach((a) => a.classList.toggle('is-on', a.getAttribute('href') === `#${id}`));
      });
    }, { rootMargin: '-45% 0px -50% 0px' });
    $$('main > section[id]').forEach((s) => secIO.observe(s));

    const catIO = new IntersectionObserver((entries) => {
      entries.forEach((en) => {
        if (!en.isIntersecting) return;
        const href = `#${en.target.id}`;
        tabs.forEach((t) => {
          const on = t.getAttribute('href') === href;
          t.classList.toggle('is-on', on);
          if (on) t.setAttribute('aria-current', 'true'); else t.removeAttribute('aria-current');
          if (on && tabList) {
            const l = t.offsetLeft - (tabList.clientWidth - t.offsetWidth) / 2;
            tabList.scrollTo({ left: l, behavior: 'smooth' });
          }
        });
      });
    }, { rootMargin: '-30% 0px -60% 0px' });
    $$('.mcat').forEach((c) => catIO.observe(c));
  }

  /* ── Menu search (price lists) ── */
  const searchInput = $('#msearch');
  const resBox = $('#msearchRes');
  const norm = (s) => s.toLowerCase()
    .replace(/[ً-ْـ]/g, '')       // harakat + tatweel
    .replace(/[أإآ]/g, 'ا').replace(/ة/g, 'ه').replace(/ى/g, 'ي')
    .replace(/[’'`]/g, '').trim();
  const items = $$('.pl li[data-q]').map((li) => ({
    li, q: norm(li.dataset.q),
    cat: li.closest('.mcat'),
  }));
  let tmr;
  function closeSearch() { resBox.hidden = true; }
  function runSearch() {
    const q = norm(searchInput.value || '');
    items.forEach((it) => it.li.classList.remove('is-hit'));
    if (q.length < 2) { resBox.hidden = true; resBox.innerHTML = ''; return; }
    const hits = items.filter((it) => it.q.includes(q));
    const en = root.lang === 'en';
    const catName = (c) => $('.h3 [data-en]', c)?.textContent || '';
    if (!hits.length) {
      resBox.innerHTML = `<p class="msearch__none">${en ? 'No matching items in the published price lists.' : 'ما في أصناف مطابقة بقوائم الأسعار المنشورة.'}</p>`;
    } else {
      resBox.innerHTML = `<p class="msearch__count">${hits.length} ${en ? 'matching items' : 'صنف مطابق'}</p><ul>${hits.slice(0, 40).map((h, i) =>
        `<li><button type="button" data-hit="${items.indexOf(h)}"><span class="n">${h.li.querySelector('.pl__n').textContent}</span>${h.li.querySelector('.pr')?.outerHTML || ''}<span class="cat">${catName(h.cat)}</span></button></li>`).join('')}</ul>`;
    }
    resBox.hidden = false;
    hits.forEach((h) => h.li.classList.add('is-hit'));
  }
  searchInput?.addEventListener('input', () => { clearTimeout(tmr); tmr = setTimeout(runSearch, 120); });
  searchInput?.addEventListener('focus', () => { if (searchInput.value.trim().length > 1) runSearch(); });
  searchInput?.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') { closeSearch(); searchInput.blur(); }
    if (e.key === 'Enter') { e.preventDefault(); resBox.querySelector('button')?.click(); }
  });
  resBox?.addEventListener('click', (e) => {
    const b = e.target.closest('button[data-hit]');
    if (!b) return;
    const it = items[+b.dataset.hit];
    const d = it.li.closest('details'); if (d) d.open = true;
    closeSearch();
    requestAnimationFrame(() => {
      it.li.scrollIntoView({ behavior: 'smooth', block: 'center' });
      it.li.classList.remove('is-flash'); void it.li.offsetWidth; it.li.classList.add('is-flash');
    });
  });
  document.addEventListener('click', (e) => { if (!e.target.closest('.msearch, #msearchRes')) closeSearch(); });

  /* ── Map: load the live Google map only on a real site (not inside a sandboxed preview) ── */
  const frame = $('#mapFrame');
  const canEmbed = (() => { try { return window.self === window.top; } catch { return false; } })();
  if (frame && canEmbed && 'IntersectionObserver' in window) {
    const mio = new IntersectionObserver((en) => {
      if (!en[0].isIntersecting) return;
      const f = document.createElement('iframe');
      f.src = frame.dataset.src; f.loading = 'lazy'; f.referrerPolicy = 'no-referrer-when-downgrade';
      f.title = root.lang === 'en' ? 'Khabbazoun location on Google Maps' : 'موقع الخبّازون على خرائط Google';
      frame.appendChild(f);
      mio.disconnect();
    }, { rootMargin: '200px' });
    mio.observe(frame);
  }

  /* ── Live open/closed pill (Amman time, published hours ~06:30–24:00) ── */
  const pill = $('#openPill');
  function updateOpen() {
    if (!pill) return;
    let h = 0, m = 0;
    try {
      const parts = new Intl.DateTimeFormat('en-GB', { timeZone: 'Asia/Amman', hour: '2-digit', minute: '2-digit', hourCycle: 'h23' }).formatToParts(new Date());
      h = +parts.find((p) => p.type === 'hour').value; m = +parts.find((p) => p.type === 'minute').value;
    } catch { const d = new Date(); h = d.getHours(); m = d.getMinutes(); }
    const open = h * 60 + m >= 390; // 06:30 → midnight
    const en = root.lang === 'en';
    pill.classList.toggle('is-open', open);
    $('.openpill__t', pill).textContent = open
      ? (en ? 'Open now · until midnight' : 'مفتوحين هلأ · لحد 12 بالليل')
      : (en ? 'Closed now · opens 6:30 AM' : 'مسكّرين هلأ · بنفتح 6:30 الصبح');
    pill.title = en ? 'Based on published opening hours' : 'حسب ساعات الدوام المنشورة';
  }
  updateOpen(); setInterval(updateOpen, 60000);
  document.addEventListener('kbz:lang', updateOpen);

  /* ── Misc ── */
  const yr = $('#yr'); if (yr) yr.textContent = new Date().getFullYear();

  /* ── Initial language ── */
  const initial = location.hash === '#en' ? 'en' : store.get('kbz-lang');
  if (initial === 'en') { setLang('en', location.hash !== '#en'); document.dispatchEvent(new Event('kbz:lang')); }
})();
