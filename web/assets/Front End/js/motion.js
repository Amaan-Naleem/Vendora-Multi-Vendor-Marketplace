/* =========================================================
   Vendora — Premium motion layer (frontend only)
   Loads after main.js. Adds interaction effects only:
   no data, storage, API calls or business logic.
   Works with content your backend renders later
   (new cards, rows and images are picked up automatically).
   ========================================================= */
(function () {
  'use strict';
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => Array.from(r.querySelectorAll(s));
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const touch = matchMedia('(hover: none)').matches;

  const SPOT = '.cat-tile, .store-card, .bento-tile, .stat, .card, .newsletter, .cta-band, .contact-card, .help-card, .option-card, .address-card, .balance-card, .tile:not(.auth-shapes .tile), .value-card, .team-card';
  const IMG = '.pc-media img, .cat-ic img, .store-cover img, .store-logo img, .gallery-main img, .gallery-thumbs img, .thumb img, .media-slot img, .avatar img, .profile-photo img';

  /* ---------- Intro stagger for header / dashboard chrome ---------- */
  function intro() {
    if (reduce || sessionStorage.getItem('mx-intro')) return;
    try { sessionStorage.setItem('mx-intro', '1'); } catch (e) { /* ignore */ }
    $$('.header-inner > *, .dash-top > *, .sidebar nav > *').forEach((el, i) => el.style.setProperty('--i', i % 12));
    document.body.classList.add('mx-intro');
    setTimeout(() => document.body.classList.remove('mx-intro'), 1600);
  }

  /* ---------- Auth form fields cascade in ---------- */
  function cascade() {
    $$('.auth-form').forEach(f => Array.from(f.children).forEach((c, i) => c.style.setProperty('--i', i)));
    $$('.drawer nav a').forEach((a, i) => a.style.setProperty('--i', i));
  }

  /* ---------- Header hides on scroll down, returns on scroll up ---------- */
  function smartHeader() {
    const h = $('.header');
    if (!h || reduce) return;
    let last = scrollY, ticking = false;
    const run = () => {
      const y = scrollY, open = document.querySelector('.drawer.open, .modal.open');
      if (!open) h.classList.toggle('mx-hidden', y > last && y > 320);
      last = y; ticking = false;
    };
    addEventListener('scroll', () => { if (!ticking) { requestAnimationFrame(run); ticking = true; } }, { passive: true });
    h.addEventListener('focusin', () => h.classList.remove('mx-hidden'));
  }

  /* ---------- Sliding pill behind main nav links ---------- */
  function navPill() {
    $$('.main-nav').forEach(nav => {
      if (touch) return;
      const pill = document.createElement('span');
      pill.className = 'mx-pill';
      nav.prepend(pill);
      $$('a', nav).forEach(a => a.addEventListener('mouseenter', () => {
        pill.style.left = a.offsetLeft + 'px';
        pill.style.width = a.offsetWidth + 'px';
        nav.classList.add('mx-pill-on');
      }));
      nav.addEventListener('mouseleave', () => nav.classList.remove('mx-pill-on'));
    });
  }

  /* ---------- Ripple on every button ---------- */
  function ripples() {
    if (reduce) return;
    document.addEventListener('pointerdown', e => {
      const b = e.target.closest('.btn');
      if (!b || b.disabled) return;
      const r = b.getBoundingClientRect();
      const dot = document.createElement('span');
      dot.className = 'mx-ripple';
      dot.style.left = (e.clientX - r.left) + 'px';
      dot.style.top = (e.clientY - r.top) + 'px';
      dot.style.setProperty('--s', Math.ceil(Math.hypot(r.width, r.height) / 6));
      b.appendChild(dot);
      dot.addEventListener('animationend', () => dot.remove());
    });
    document.addEventListener('click', e => {
      const ib = e.target.closest('.icon-btn');
      if (!ib) return;
      ib.classList.remove('mx-pop'); void ib.offsetWidth; ib.classList.add('mx-pop');
    });
  }

  /* ---------- Spotlight hosts ---------- */
  function decorateSpots(root) {
    if (touch || reduce) return;
    $$(SPOT, root).concat(root.matches && root.matches(SPOT) ? [root] : []).forEach(el => {
      if (el.classList.contains('mx-spot-host') || el.classList.contains('is-skeleton')) return;
      if (getComputedStyle(el).position === 'static') el.style.position = 'relative';
      const s = document.createElement('span');
      s.className = 'mx-spot';
      s.setAttribute('aria-hidden', 'true');
      el.classList.add('mx-spot-host');
      el.appendChild(s);
    });
  }

  /* ---------- Product image tilt + glare ---------- */
  function decorateMedia(root) {
    if (touch || reduce) return;
    $$('.product-card:not(.is-skeleton) .pc-media', root).forEach(m => {
      if ($('.mx-glare', m)) return;
      const g = document.createElement('span');
      g.className = 'mx-glare';
      m.appendChild(g);
    });
  }

  function pointerEffects() {
    if (touch || reduce) return;
    let frame = 0, lastEvent = null;
    document.addEventListener('pointermove', e => {
      lastEvent = e;
      if (frame) return;
      frame = requestAnimationFrame(() => {
        frame = 0;
        const ev = lastEvent, t = ev.target;
        if (!(t instanceof Element)) return;
        const host = t.closest('.mx-spot-host');
        if (host) {
          const r = host.getBoundingClientRect();
          host.style.setProperty('--mx', (ev.clientX - r.left) + 'px');
          host.style.setProperty('--my', (ev.clientY - r.top) + 'px');
        }
        const media = t.closest('.product-card .pc-media');
        if (media) {
          const r = media.getBoundingClientRect();
          const x = (ev.clientX - r.left) / r.width, y = (ev.clientY - r.top) / r.height;
          media.style.transform = `perspective(900px) rotateX(${(.5 - y) * 7}deg) rotateY(${(x - .5) * 9}deg) translateZ(0)`;
          media.style.setProperty('--gx', (x * 100) + '%');
          media.style.setProperty('--gy', (y * 100) + '%');
        }
      });
    }, { passive: true });
    document.addEventListener('pointerout', e => {
      const media = e.target instanceof Element && e.target.closest('.product-card .pc-media');
      if (media && !media.contains(e.relatedTarget)) media.style.transform = '';
    });
  }

  /* ---------- Images fade/blur in when loaded ---------- */
  function decorateImages(root) {
    $$(IMG, root).concat(root.matches && root.matches(IMG) ? [root] : []).forEach(img => {
      if (img.classList.contains('mx-img')) return;
      img.classList.add('mx-img');
      const done = () => img.classList.add('mx-loaded');
      if (img.complete && img.naturalWidth) done();
      img.addEventListener('load', done);
      img.addEventListener('error', done);
    });
  }

  /* ---------- Hero / dark panels: aurora + grain ---------- */
  function atmosphere() {
    $$('.hero-card, .auth-visual, .cta-band, .page-hero.dark').forEach(el => {
      if ($('.mx-aurora', el)) return;
      if (!reduce) {
        const a = document.createElement('span');
        a.className = 'mx-aurora';
        a.setAttribute('aria-hidden', 'true');
        a.innerHTML = '<i></i><i></i><i></i>';
        el.prepend(a);
      }
      const g = document.createElement('span');
      g.className = 'mx-grain';
      g.setAttribute('aria-hidden', 'true');
      el.appendChild(g);
    });
    $$('.footer').forEach(f => {
      if ($('.mx-grain', f)) return;
      if (getComputedStyle(f).position === 'static') f.style.position = 'relative';
      const g = document.createElement('span'); g.className = 'mx-grain'; g.setAttribute('aria-hidden', 'true'); f.appendChild(g);
    });
  }

  /* ---------- Scroll parallax ---------- */
  function parallax() {
    if (reduce) return;
    $$('.hero-visual, .about-visual, .auth-shapes').forEach(el => { if (!el.hasAttribute('data-parallax')) el.setAttribute('data-parallax', '0.12'); });
    const els = $$('[data-parallax]');
    if (!els.length) return;
    let ticking = false;
    const run = () => {
      els.forEach(el => {
        const r = el.getBoundingClientRect();
        if (r.bottom < 0 || r.top > innerHeight) return;
        const speed = parseFloat(el.dataset.parallax) || .1;
        const offset = (r.top + r.height / 2 - innerHeight / 2) * -speed;
        el.style.translate = `0 ${offset.toFixed(1)}px`;
      });
      ticking = false;
    };
    addEventListener('scroll', () => { if (!ticking) { requestAnimationFrame(run); ticking = true; } }, { passive: true });
    run();
  }

  /* ---------- In-view hooks: section eyebrows + footer wordmark ---------- */
  function inView() {
    $$('.footer-wordmark').forEach(w => {
      if (w.dataset.mxSplit) return;
      w.dataset.mxSplit = '1';
      const text = w.textContent;
      w.textContent = '';
      Array.from(text).forEach((ch, i) => {
        const s = document.createElement('span');
        s.className = 'mx-ch';
        s.style.setProperty('--i', i);
        s.textContent = ch;
        w.appendChild(s);
      });
    });
    const targets = $$('.section-head, .page-hero, .footer-wordmark');
    if (reduce || !('IntersectionObserver' in window)) { targets.forEach(t => t.classList.add('mx-inview')); return; }
    const io = new IntersectionObserver(es => es.forEach(en => {
      if (en.isIntersecting) { en.target.classList.add('mx-inview'); io.unobserve(en.target); }
    }), { threshold: .2 });
    targets.forEach(t => io.observe(t));
  }

  /* ---------- Back-to-top progress ring ---------- */
  function topRing() {
    const b = $('.to-top');
    if (!b) return;
    b.insertAdjacentHTML('beforeend', '<svg class="mx-ring" viewBox="0 0 54 54" aria-hidden="true"><circle cx="27" cy="27" r="24"/></svg>');
    let ticking = false;
    const run = () => {
      const h = document.documentElement.scrollHeight - innerHeight;
      b.style.setProperty('--p', h > 0 ? Math.min(1, scrollY / h).toFixed(3) : 0);
      ticking = false;
    };
    addEventListener('scroll', () => { if (!ticking) { requestAnimationFrame(run); ticking = true; } }, { passive: true });
    run();
  }

  /* ---------- Count-up numbers ----------
     Any element with data-count-to="1284" animates from 0.
     Stat values your backend writes into [data-stat] animate too.
     You can also call Vendora.countUp(el, 4820000, { prefix: 'Rs. ' }). */
  function countUp(el, to, opts = {}) {
    const prefix = opts.prefix || '', suffix = opts.suffix || '', decimals = opts.decimals || 0;
    const fmt = n => prefix + n.toLocaleString('en-US', { minimumFractionDigits: decimals, maximumFractionDigits: decimals }) + suffix;
    el.dataset.mxFinal = fmt(to);
    if (reduce) { el.textContent = fmt(to); return; }
    const dur = opts.duration || 1400, start = performance.now();
    el.dataset.mxCounting = '1';
    el.classList.add('mx-counting');
    const step = now => {
      const p = Math.min(1, (now - start) / dur), e = 1 - Math.pow(1 - p, 4);
      el.textContent = fmt(to * e);
      if (p < 1) requestAnimationFrame(step);
      else { el.textContent = fmt(to); delete el.dataset.mxCounting; el.classList.remove('mx-counting'); }
    };
    requestAnimationFrame(step);
  }
  function parseNumber(text) {
    const m = String(text).trim().match(/^([^\d-]*)(-?[\d,]+(?:\.\d+)?)(.*)$/);
    if (!m) return null;
    const raw = m[2].replace(/,/g, ''), dec = raw.includes('.') ? raw.split('.')[1].length : 0;
    return { prefix: m[1], value: parseFloat(raw), suffix: m[3], decimals: dec };
  }
  function autoCount(root) {
    $$('[data-count-to]', root).forEach(el => {
      if (el.dataset.mxDone) return;
      el.dataset.mxDone = '1';
      const run = () => countUp(el, parseFloat(el.dataset.countTo), { prefix: el.dataset.prefix, suffix: el.dataset.suffix, decimals: +el.dataset.decimals || 0 });
      if (!('IntersectionObserver' in window)) return run();
      const io = new IntersectionObserver(es => { if (es[0].isIntersecting) { run(); io.disconnect(); } });
      io.observe(el);
    });
  }
  function watchStats() {
    $$('[data-stat]').forEach(el => {
      new MutationObserver(() => {
        if (el.dataset.mxCounting || el.textContent === el.dataset.mxFinal) return;
        const n = parseNumber(el.textContent);
        if (n && n.value > 0 && n.value < 1e12) countUp(el, n.value, n);
      }).observe(el, { childList: true, characterData: true, subtree: true });
    });
  }

  /* ---------- Code inputs: filled state ---------- */
  function codeBoxes() {
    document.addEventListener('input', e => {
      if (e.target.matches && e.target.matches('.code-inputs input')) e.target.classList.toggle('mx-filled', !!e.target.value);
    });
  }

  /* ---------- Table rows rendered later cascade in ---------- */
  function decorateRows(root) {
    $$('table.table tbody', root).forEach(tb => {
      const rows = $$('tr:not(.mx-row):not(.empty-row)', tb);
      rows.forEach((r, i) => { r.classList.add('mx-row'); r.style.setProperty('--i', Math.min(i, 12)); });
    });
  }

  /* ---------- Watch for backend-rendered content ---------- */
  function decorate(root) {
    decorateSpots(root); decorateMedia(root); decorateImages(root); decorateRows(root); autoCount(root);
  }
  function watch() {
    if (!('MutationObserver' in window)) return;
    let queue = new Set(), scheduled = false;
    new MutationObserver(list => {
      list.forEach(m => m.addedNodes.forEach(n => { if (n.nodeType === 1 && !n.classList.contains('mx-spot') && !n.classList.contains('mx-ripple') && !n.classList.contains('mx-glare')) queue.add(n); }));
      if (queue.size && !scheduled) {
        scheduled = true;
        requestAnimationFrame(() => {
          queue.forEach(n => { if (n.isConnected) decorate(n.parentElement || n); });
          queue = new Set(); scheduled = false;
        });
      }
    }).observe(document.body, { childList: true, subtree: true });
  }

  /* ---------- Top-right notifications ----------
     Vendora.error('Incorrect email or password.');
     Vendora.success('Item added', { title: 'Cart updated', duration: 3000 });
     Hovering pauses the timer. Repeating a message shakes the one already showing. */
  const NOTE = {
    error:   { title: 'Error', icon: 'ri-close-line', time: 6000 },
    success: { title: 'Success', icon: 'ri-check-line', time: 4000 },
    warning: { title: 'Please check', icon: 'ri-alert-line', time: 5000 },
    info:    { title: 'Good to know', icon: 'ri-information-line', time: 4500 }
  };
  function notify(type, message, opts = {}) {
    const base = NOTE[type] || NOTE.info;
    const title = opts.title || base.title, text = String(message || ''), time = opts.duration || base.time;
    let stack = $('.vn-stack');
    if (!stack) {
      stack = document.createElement('div');
      stack.className = 'vn-stack';
      document.body.appendChild(stack);
    }
    const live = $$('.vn:not(.vn-out)', stack);
    const same = live.find(n => n.dataset.key === type + title + text);
    if (same) {
      same.vnRestart();
      const c = $('.vn-card', same);
      c.classList.remove('vn-again'); void c.offsetWidth; c.classList.add('vn-again');
      return;
    }
    if (live.length >= 4) live[live.length - 1].vnClose();

    const n = document.createElement('div');
    n.className = 'vn';
    n.dataset.type = type;
    n.dataset.key = type + title + text;
    n.style.setProperty('--time', time + 'ms');
    n.innerHTML = `<div class="vn-clip"><div class="vn-card" role="${type === 'error' ? 'alert' : 'status'}"><span class="vn-ic"><i class="${base.icon}" aria-hidden="true"></i></span><div class="vn-text"><strong></strong><p></p></div><button type="button" class="vn-x" aria-label="Close notification"><i class="ri-close-line"></i></button><span class="vn-bar"></span></div></div>`;
    // textContent keeps server messages from being read as HTML
    $('strong', n).textContent = title;
    $('p', n).textContent = text;

    let timer = 0, left = time, started = 0;
    const play = () => { clearTimeout(timer); started = Date.now(); timer = setTimeout(n.vnClose, left); };
    n.vnClose = () => {
      if (n.classList.contains('vn-out')) return;
      clearTimeout(timer);
      n.classList.add('vn-out');
      setTimeout(() => n.remove(), reduce ? 0 : 420);
    };
    n.vnRestart = () => {
      left = time;
      const bar = $('.vn-bar', n), fresh = bar.cloneNode();
      bar.replaceWith(fresh);
      if (!n.matches(':hover')) play();
    };
    n.addEventListener('mouseenter', () => { clearTimeout(timer); left = Math.max(800, left - (Date.now() - started)); });
    n.addEventListener('mouseleave', () => { if (!n.classList.contains('vn-out')) play(); });
    $('.vn-x', n).addEventListener('click', n.vnClose);
    stack.prepend(n);
    play();
  }

  /* ---------- Yes / no question (stays in the middle, it needs an answer) ----------
     Vendora.confirm('Remove this item?').then(yes => { if (yes) { ... } }); */
  const POPUP = {
    confirm: { title: 'Are you sure?', button: 'Yes, continue', icon: ['M36 37 C36 24 57 24 57 37 C57 46 46 45 46 53', 'M46 65 L46 65.1'] }
  };
  function popup(type, message, opts = {}) {
    const base = POPUP[type];
    return new Promise(resolve => {
      const old = $('.vp[open]:not(.vp-out)');
      if (old) old.vpClose(false);
      const d = document.createElement('dialog');
      d.className = 'vp';
      d.dataset.type = type;
      d.setAttribute('role', 'alertdialog');
      d.setAttribute('aria-labelledby', 'vp-title');
      d.setAttribute('aria-describedby', 'vp-text');
      d.innerHTML = '<div class="vp-card"><div class="vp-ic"><svg viewBox="0 0 92 92" aria-hidden="true">'
        + base.icon.map(x => `<path pathLength="1" d="${x}"/>`).join('')
        + '</svg></div><h2 id="vp-title"></h2><p id="vp-text"></p><div class="vp-actions">'
        + (type === 'confirm' ? '<button type="button" class="btn btn-outline vp-no"></button>' : '')
        + '<button type="button" class="btn vp-ok"></button></div></div>';
      // textContent keeps server messages from being read as HTML
      $('h2', d).textContent = opts.title || base.title;
      $('p', d).textContent = message || '';
      $('.vp-ok', d).textContent = opts.button || base.button;
      const no = $('.vp-no', d);
      if (no) no.textContent = opts.cancel || 'Cancel';
      let finished = false;
      d.vpClose = answer => {
        if (finished) return;
        finished = true;
        d.classList.add('vp-out');
        setTimeout(() => { d.close(); d.remove(); resolve(answer); }, reduce ? 0 : 200);
      };
      $('.vp-ok', d).addEventListener('click', () => d.vpClose(true));
      if (no) no.addEventListener('click', () => d.vpClose(false));
      d.addEventListener('cancel', e => { e.preventDefault(); d.vpClose(false); });
      d.addEventListener('click', e => { if (e.target === d) d.vpClose(false); });
      document.body.appendChild(d);
      d.showModal();
      (no || $('.vp-ok', d)).focus();
    });
  }

  window.Vendora = Object.assign(window.Vendora || {}, {
    countUp, notify,
    error: (m, o) => notify('error', m, o),
    success: (m, o) => notify('success', m, o),
    warning: (m, o) => notify('warning', m, o),
    info: (m, o) => notify('info', m, o),
    confirm: (m, o) => popup('confirm', m, o)
  });

  document.addEventListener('DOMContentLoaded', () => {
    intro(); cascade(); smartHeader(); navPill(); ripples(); atmosphere();
    decorate(document.body); pointerEffects(); parallax(); inView(); topRing(); watchStats(); codeBoxes();
    watch();
  });
})();
