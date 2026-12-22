/* =========================================================
   Vendora — UI interactions (frontend only)
   No data, storage, API calls or business logic live here.
   Connect your backend by filling the templates with
   Vendora.render(...) or your own code.
   ========================================================= */
(function () {
  'use strict';
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => Array.from(r.querySelectorAll(s));
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ---------- Toast ---------- */
  function toast(msg, icon = 'ri-information-line') {
    let wrap = $('.toast-wrap');
    if (!wrap) { wrap = document.createElement('div'); wrap.className = 'toast-wrap'; document.body.appendChild(wrap); }
    const t = document.createElement('div');
    t.className = 'toast';
    t.innerHTML = `<i class="${icon}"></i><span></span>`;
    t.querySelector('span').textContent = msg;
    wrap.appendChild(t);
    setTimeout(() => { t.classList.add('out'); t.addEventListener('animationend', () => t.remove()); }, 2600);
  }

  /* ---------- Overlay / drawers ---------- */
  const overlay = $('.overlay');
  function openLayer(el) { el.classList.add('open'); overlay && overlay.classList.add('show'); document.body.style.overflow = 'hidden'; }
  function closeLayers() {
    $$('.drawer.open, .filters.open, .sidebar.open').forEach(e => e.classList.remove('open'));
    overlay && overlay.classList.remove('show');
    document.body.style.overflow = '';
  }
  function initDrawers() {
    $$('[data-menu-toggle]').forEach(b => b.addEventListener('click', () => { const d = $('.drawer'); d && openLayer(d); }));
    $$('[data-filter-toggle]').forEach(b => b.addEventListener('click', () => { const f = $('.filters'); f && openLayer(f); }));
    $$('[data-sidebar-toggle]').forEach(b => b.addEventListener('click', () => { const s = $('.sidebar'); s && openLayer(s); }));
    $$('[data-close-drawer]').forEach(b => b.addEventListener('click', closeLayers));
    overlay && overlay.addEventListener('click', closeLayers);
    document.addEventListener('keydown', e => { if (e.key === 'Escape') { closeLayers(); closeModals(); } });
  }

  /* ---------- Header / scroll ---------- */
  function initScroll() {
    const header = $('.header'), toTop = $('.to-top'), bar = $('.progress-bar');
    let ticking = false;
    const onScroll = () => {
      const y = window.scrollY;
      header && header.classList.toggle('scrolled', y > 8);
      toTop && toTop.classList.toggle('show', y > 600);
      if (bar) { const h = document.documentElement.scrollHeight - innerHeight; bar.style.setProperty('--p', h > 0 ? (y / h).toFixed(4) : 0); }
      ticking = false;
    };
    window.addEventListener('scroll', () => { if (!ticking) { requestAnimationFrame(onScroll); ticking = true; } }, { passive: true });
    onScroll();
    toTop && toTop.addEventListener('click', () => window.scrollTo({ top: 0, behavior: reduceMotion ? 'auto' : 'smooth' }));
    // "/" focuses search
    document.addEventListener('keydown', e => {
      if (e.key === '/' && !/input|textarea|select/i.test(document.activeElement.tagName)) {
        const s = $('.header-search input, .dash-search input'); if (s) { e.preventDefault(); s.focus(); }
      }
    });
  }

  /* ---------- Reveal on scroll (staggered) ---------- */
  let io;
  function observeReveal(root = document) {
    const els = $$('.reveal, .reveal-scale', root).filter(e => !e.classList.contains('in'));
    if (reduceMotion || !('IntersectionObserver' in window)) { els.forEach(e => e.classList.add('in')); return; }
    if (!io) io = new IntersectionObserver(entries => {
      entries.forEach(en => { if (en.isIntersecting) { en.target.classList.add('in'); io.unobserve(en.target); } });
    }, { threshold: .12, rootMargin: '0px 0px -40px 0px' });
    els.forEach(e => io.observe(e));
  }
  function stagger() {
    $$('[data-stagger]').forEach(group => {
      const step = parseFloat(group.dataset.stagger) || .07;
      Array.from(group.children).forEach((c, i) => { c.classList.add('reveal'); c.style.setProperty('--d', (i * step).toFixed(2) + 's'); });
    });
  }

  /* ---------- Page transitions (fallback for browsers without View Transitions) ---------- */
  function initTransitions() {
    requestAnimationFrame(() => document.body.classList.add('is-loaded'));
    if ('onpagereveal' in window || reduceMotion) return; // native cross-document view transitions handle it
    document.addEventListener('click', e => {
      const a = e.target.closest('a[href]');
      if (!a || e.defaultPrevented || e.metaKey || e.ctrlKey || e.shiftKey || a.target === '_blank' || a.hasAttribute('download')) return;
      const url = new URL(a.href, location.href);
      if (url.origin !== location.origin || url.pathname === location.pathname || !/\.html$|\/$/.test(url.pathname)) return;
      e.preventDefault();
      document.body.classList.add('leaving');
      setTimeout(() => { location.href = a.href; }, 260);
    });
    window.addEventListener('pageshow', ev => { if (ev.persisted) document.body.classList.remove('leaving'); });
  }

  /* ---------- Tabs (with sliding ink) ---------- */
  function initTabs() {
    $$('[data-tabs]').forEach(nav => {
      const btns = $$('[data-tab]', nav);
      let ink = $('.tabs-ink', nav);
      if (nav.classList.contains('tabs-nav') && !ink) { ink = document.createElement('span'); ink.className = 'tabs-ink'; nav.appendChild(ink); }
      const scope = nav.closest('[data-tabs-scope]') || document;
      const move = b => { if (ink && b) { ink.style.left = b.offsetLeft + 'px'; ink.style.width = b.offsetWidth + 'px'; } };
      btns.forEach(b => b.addEventListener('click', () => {
        btns.forEach(x => x.classList.toggle('active', x === b));
        $$('[data-panel]', scope).forEach(p => p.classList.toggle('active', p.dataset.panel === b.dataset.tab));
        move(b);
      }));
      move(btns.find(b => b.classList.contains('active')) || btns[0]);
      window.addEventListener('resize', () => move(btns.find(b => b.classList.contains('active'))));
    });
  }

  /* ---------- Segmented controls & chips (visual state only) ---------- */
  function initSeg() {
    $$('.seg').forEach(seg => seg.addEventListener('click', e => {
      const b = e.target.closest('button'); if (!b) return;
      $$('button', seg).forEach(x => x.classList.toggle('active', x === b));
    }));
    $$('[data-chips]').forEach(g => g.addEventListener('click', e => {
      const c = e.target.closest('.chip'); if (!c) return;
      if (g.dataset.chips === 'single') $$('.chip', g).forEach(x => x.classList.toggle('active', x === c));
      else c.classList.toggle('active');
    }));
  }

  /* ---------- Accordion & collapsible filter groups ---------- */
  function initAccordion() {
    document.addEventListener('click', e => {
      const q = e.target.closest('.acc-q');
      if (q) {
        const item = q.closest('.acc-item'), acc = item.closest('.accordion');
        const open = !item.classList.contains('open');
        if (acc && acc.dataset.single !== undefined) $$('.acc-item', acc).forEach(i => i.classList.remove('open'));
        item.classList.toggle('open', open);
        q.setAttribute('aria-expanded', open);
      }
      const fg = e.target.closest('.filter-group > button');
      if (fg) fg.parentElement.classList.toggle('collapsed');
    });
  }

  /* ---------- Modals ---------- */
  function closeModals() { $$('.modal.open').forEach(m => m.classList.remove('open')); document.body.style.overflow = ''; }
  function initModals() {
    document.addEventListener('click', e => {
      const opener = e.target.closest('[data-modal]');
      if (opener) { const m = document.getElementById(opener.dataset.modal); if (m) { m.classList.add('open'); document.body.style.overflow = 'hidden'; const f = $('input, textarea, select', m); f && setTimeout(() => f.focus(), 200); } }
      if (e.target.closest('[data-modal-close]') || e.target.classList.contains('modal')) closeModals();
      const del = e.target.closest('[data-confirm]');
      if (del) { const m = $('#confirmModal'); if (m) { const t = $('[data-confirm-text]', m); if (t) t.textContent = del.dataset.confirm || t.textContent; m.classList.add('open'); } }
    });
  }

  /* ---------- Password: show/hide + strength meter ---------- */
  function initPassword() {
    $$('.toggle-pass').forEach(b => b.addEventListener('click', () => {
      const i = b.parentElement.querySelector('input'); const show = i.type === 'password';
      i.type = show ? 'text' : 'password';
      b.innerHTML = `<i class="${show ? 'ri-eye-off-line' : 'ri-eye-line'}"></i>`;
      b.setAttribute('aria-label', show ? 'Hide password' : 'Show password');
    }));
    $$('[data-strength]').forEach(inp => {
      const meter = document.getElementById(inp.dataset.strength); if (!meter) return;
      inp.addEventListener('input', () => {
        const v = inp.value; let s = 0;
        if (v.length >= 8) s++; if (/[A-Z]/.test(v) && /[a-z]/.test(v)) s++; if (/\d/.test(v)) s++; if (/[^A-Za-z0-9]/.test(v)) s++;
        meter.dataset.score = v ? Math.max(1, s) : 0;
      });
    });
    // verification code boxes: auto-advance
    $$('.code-inputs').forEach(g => {
      const ins = $$('input', g);
      ins.forEach((i, idx) => {
        i.addEventListener('input', () => { i.value = i.value.replace(/\D/g, '').slice(-1); if (i.value && ins[idx + 1]) ins[idx + 1].focus(); });
        i.addEventListener('keydown', e => { if (e.key === 'Backspace' && !i.value && ins[idx - 1]) ins[idx - 1].focus(); });
        i.addEventListener('paste', e => { const d = (e.clipboardData.getData('text') || '').replace(/\D/g, ''); if (!d) return; e.preventDefault(); ins.forEach((x, k) => { x.value = d[k] || ''; }); (ins[Math.min(d.length, ins.length) - 1] || i).focus(); });
      });
    });
  }

  /* ---------- Quantity steppers ---------- */
  function initQty() {
    document.addEventListener('click', e => {
      const b = e.target.closest('.qty button'); if (!b) return;
      const inp = b.parentElement.querySelector('input');
      const min = +inp.min || 1, max = +inp.max || 99;
      inp.value = Math.min(max, Math.max(min, (+inp.value || min) + (b.dataset.step === '-' ? -1 : 1)));
      inp.dispatchEvent(new Event('change', { bubbles: true }));
    });
  }

  /* ---------- Range slider fill ---------- */
  function initRange() {
    $$('.range').forEach(r => {
      const fill = () => r.style.setProperty('--fill', ((r.value - r.min) / (r.max - r.min) * 100) + '%');
      r.addEventListener('input', fill); fill();
    });
  }

  /* ---------- Payment option toggles (checkout UI) ---------- */
  function initOptions() {
    $$('[data-reveal-on]').forEach(target => {
      const name = target.dataset.revealOn, val = target.dataset.revealValue;
      const sync = () => { const c = $(`input[name="${name}"]:checked`); target.classList.toggle('show', !!c && c.value === val); };
      $$(`input[name="${name}"]`).forEach(i => i.addEventListener('change', sync)); sync();
    });
  }

  /* ---------- Product gallery: thumbs + hover zoom ---------- */
  function initGallery() {
    $$('.gallery').forEach(g => {
      const main = $('.gallery-main', g), img = main && $('img', main);
      $$('.gallery-thumbs button', g).forEach(t => t.addEventListener('click', () => {
        $$('.gallery-thumbs button', g).forEach(x => x.classList.toggle('active', x === t));
        const src = t.dataset.src || ($('img', t) && $('img', t).src);
        if (img && src) { img.style.opacity = 0; setTimeout(() => { img.src = src; img.style.opacity = 1; }, 180); }
      }));
      if (main && img) {
        main.addEventListener('mousemove', e => { if (!img.getAttribute('src')) return; const r = main.getBoundingClientRect(); img.style.transformOrigin = `${(e.clientX - r.left) / r.width * 100}% ${(e.clientY - r.top) / r.height * 100}%`; });
        main.addEventListener('click', () => { if (img.getAttribute('src')) main.classList.toggle('zoom'); });
        main.addEventListener('mouseleave', () => main.classList.remove('zoom'));
      }
    });
  }

  /* ---------- File inputs: local previews only ---------- */
  function initDropzones() {
    $$('.dropzone').forEach(z => {
      const input = $('input[type="file"]', z), out = z.parentElement.querySelector('.previews');
      ['dragenter', 'dragover'].forEach(ev => z.addEventListener(ev, e => { e.preventDefault(); z.classList.add('drag'); }));
      ['dragleave', 'drop'].forEach(ev => z.addEventListener(ev, () => z.classList.remove('drag')));
      input && out && input.addEventListener('change', () => {
        Array.from(input.files).filter(f => f.type.startsWith('image/')).forEach(f => {
          const fig = document.createElement('figure');
          fig.innerHTML = `<img alt=""><button type="button" aria-label="Remove image"><i class="ri-close-line"></i></button>`;
          fig.querySelector('img').src = URL.createObjectURL(f);
          fig.querySelector('button').addEventListener('click', () => fig.remove());
          out.appendChild(fig);
        });
      });
    });
    $$('[data-avatar-input]').forEach(inp => inp.addEventListener('change', () => {
      const f = inp.files[0], target = document.getElementById(inp.dataset.avatarInput);
      if (f && target) target.innerHTML = `<img alt="" src="${URL.createObjectURL(f)}">`;
    }));
  }

  /* ---------- Tag input ---------- */
  function initTags() {
    $$('.tag-input').forEach(w => {
      const inp = $('input', w);
      const add = v => { v = v.trim(); if (!v) return; const t = document.createElement('span'); t.className = 'tag'; t.innerHTML = `<span></span><button type="button" aria-label="Remove tag"><i class="ri-close-line"></i></button>`; t.firstChild.textContent = v; t.querySelector('button').onclick = () => t.remove(); w.insertBefore(t, inp); };
      inp.addEventListener('keydown', e => {
        if (e.key === 'Enter' || e.key === ',') { e.preventDefault(); add(inp.value); inp.value = ''; }
        if (e.key === 'Backspace' && !inp.value) { const last = $$('.tag', w).pop(); last && last.remove(); }
      });
      w.addEventListener('click', () => inp.focus());
    });
  }

  /* ---------- Variant rows (add/remove empty rows) ---------- */
  function initVariants() {
    $$('[data-add-variant]').forEach(b => b.addEventListener('click', () => {
      const list = document.getElementById(b.dataset.addVariant), tpl = $('#tpl-variant');
      if (!list || !tpl) return;
      const row = tpl.content.firstElementChild.cloneNode(true);
      row.querySelector('[data-remove]').addEventListener('click', () => row.remove());
      list.appendChild(row);
      const f = row.querySelector('input'); f && f.focus();
    }));
  }

  /* ---------- Table: select all + bulk bar ---------- */
  function initTables() {
    $$('table.table').forEach(t => {
      const all = $('thead input[type="checkbox"]', t);
      const bar = t.closest('.card') && $('.bulk-bar', t.closest('.card'));
      const update = () => {
        const boxes = $$('tbody input[type="checkbox"]', t), n = boxes.filter(b => b.checked).length;
        if (bar) { bar.classList.toggle('show', n > 0); const c = $('[data-selected]', bar); if (c) c.textContent = n; }
        if (all) { all.checked = n > 0 && n === boxes.length; all.indeterminate = n > 0 && n < boxes.length; }
      };
      all && all.addEventListener('change', () => { $$('tbody input[type="checkbox"]', t).forEach(b => b.checked = all.checked); update(); });
      t.addEventListener('change', e => { if (e.target.matches('tbody input[type="checkbox"]')) update(); });
      bar && $$('[data-clear-selection]', bar).forEach(b => b.addEventListener('click', () => { $$('input[type="checkbox"]', t).forEach(x => x.checked = false); update(); }));
    });
  }

  /* ---------- Settings side tabs ---------- */
  function initSettings() {
    $$('.settings-nav').forEach(nav => nav.addEventListener('click', e => {
      const b = e.target.closest('button[data-target]'); if (!b) return;
      $$('button', nav).forEach(x => x.classList.toggle('active', x === b));
      $$('.settings-panel').forEach(p => p.classList.toggle('active', p.id === b.dataset.target));
    }));
  }

  /* ---------- Legal TOC active section ---------- */
  function initToc() {
    const links = $$('.toc a'); if (!links.length || !('IntersectionObserver' in window)) return;
    const map = new Map(links.map(l => [l.getAttribute('href').slice(1), l]));
    const ob = new IntersectionObserver(es => es.forEach(en => {
      if (en.isIntersecting) { links.forEach(l => l.classList.remove('active')); const l = map.get(en.target.id); l && l.classList.add('active'); }
    }), { rootMargin: '-30% 0px -60% 0px' });
    map.forEach((_, id) => { const s = document.getElementById(id); s && ob.observe(s); });
  }

  /* ---------- Subtle pointer tilt on hero cards ---------- */
  function initTilt() {
    if (reduceMotion || matchMedia('(hover: none)').matches) return;
    $$('[data-tilt]').forEach(el => {
      const cards = $$('.float-card', el);
      el.addEventListener('mousemove', e => {
        const r = el.getBoundingClientRect(), x = (e.clientX - r.left) / r.width - .5, y = (e.clientY - r.top) / r.height - .5;
        cards.forEach((c, i) => { const k = (i + 1) * 10; c.style.transform = `translate3d(${x * k}px, ${y * k}px, 0) rotate(${c.dataset.rot || 0}deg)`; });
      });
      el.addEventListener('mouseleave', () => cards.forEach(c => { c.style.transform = `rotate(${c.dataset.rot || 0}deg)`; }));
    });
  }

  /* ---------- Magnetic buttons ---------- */
  function initMagnetic() {
    if (reduceMotion || matchMedia('(hover: none)').matches) return;
    $$('[data-magnetic]').forEach(b => {
      b.addEventListener('mousemove', e => { const r = b.getBoundingClientRect(); b.style.transform = `translate(${(e.clientX - r.left - r.width / 2) * .18}px, ${(e.clientY - r.top - r.height / 2) * .25}px)`; });
      b.addEventListener('mouseleave', () => { b.style.transform = ''; });
    });
  }

  /* ---------- Forms: no submission logic (backend connects here) ---------- */
  function initForms() {
    $$('form[data-ui-only]').forEach(f => f.addEventListener('submit', e => {
      // Remove this handler (or the data-ui-only attribute) once the form posts to your backend.
      e.preventDefault();
      if (!f.checkValidity()) { f.reportValidity(); return; }
      toast('Connect this form to your backend', 'ri-plug-line');
    }));
  }

  /* =========================================================
     Template rendering helpers for your backend data.
     Example:
       Vendora.render('#popularGrid', 'tpl-product-card', items, {
         title: 'name', price: 'priceText', image: 'imageUrl', href: 'url'
       });
     Every [data-field="x"] in the template gets item[x] (or a mapped key).
     <img data-field="image"> sets src, <a data-field="href"> sets href.
     ========================================================= */
  function fill(node, item, map = {}) {
    $$('[data-field]', node).concat(node.matches && node.matches('[data-field]') ? [node] : []).forEach(el => {
      const key = el.dataset.field, val = item[map[key] || key];
      if (val === undefined || val === null) return;
      if (el.tagName === 'IMG') { el.src = val; el.alt = item[map.title || 'title'] || ''; }
      else if (el.tagName === 'A' && key === 'href') el.href = val;
      else if (el.tagName === 'INPUT') el.value = val;
      else el.textContent = val;
    });
    return node;
  }
  function render(target, tplId, items, map) {
    const host = typeof target === 'string' ? $(target) : target, tpl = document.getElementById(tplId);
    if (!host || !tpl) return;
    host.innerHTML = '';
    items.forEach((it, i) => {
      const node = fill(tpl.content.firstElementChild.cloneNode(true), it, map);
      node.classList.add('reveal'); node.style.setProperty('--d', (i % 8 * .06).toFixed(2) + 's');
      host.appendChild(node);
    });
    observeReveal(host);
  }

  window.Vendora = { toast, render, fill, observeReveal, openModal: id => { const m = document.getElementById(id); m && m.classList.add('open'); }, closeModals };

  document.addEventListener('DOMContentLoaded', () => {
    stagger();
    initTransitions(); initDrawers(); initScroll(); observeReveal();
    initTabs(); initSeg(); initAccordion(); initModals(); initPassword(); initQty(); initRange();
    initOptions(); initGallery(); initDropzones(); initTags(); initVariants(); initTables();
    initSettings(); initToc(); initTilt(); initMagnetic(); initForms();
  });
})();
