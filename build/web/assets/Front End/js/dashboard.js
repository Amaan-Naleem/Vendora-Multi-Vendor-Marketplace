/* =========================================================
   Vendora — Seller & Admin dashboard interactions (frontend only)
   ========================================================= */
(function () {
  'use strict';

  const $ = (s, c = document) => c.querySelector(s);
  const $$ = (s, c = document) => [...c.querySelectorAll(s)];
  const ui = () => window.VD_UI || { toast: () => {} };
  const params = new URLSearchParams(location.search);

  /* ---------- Sidebar ---------- */
  function initSidebar() {
    const sb = $('.sidebar');
    const ov = $('.overlay');
    if (!sb) return;
    const close = () => { sb.classList.remove('open'); if (ov) ov.classList.remove('show'); };
    $$('[data-sidebar-toggle]').forEach(b => b.addEventListener('click', () => { sb.classList.add('open'); if (ov) ov.classList.add('show'); }));
    if (ov) ov.addEventListener('click', close);
    addEventListener('resize', () => { if (innerWidth > 960) close(); });
  }

  /* ---------- Tables: search, filter, select ---------- */
  function initTables() {
    $$('[data-table]').forEach(wrap => {
      const table = $('table', wrap);
      if (!table) return;
      const tbody = $('tbody', table);
      const search = $('[data-table-search]', wrap);
      const filter = $('[data-table-filter]', wrap);
      const seg = $('.seg', wrap);
      const info = $('[data-table-info]', wrap);
      const bulk = $('.bulk-bar', wrap);
      let segVal = 'all';
      const rows = () => $$('tbody tr:not(.table-empty)', table);

      const apply = () => {
        const q = (search ? search.value : '').trim().toLowerCase();
        const f = filter ? filter.value : 'all';
        const all = rows();
        let n = 0;
        all.forEach(r => {
          const st = r.dataset.status || '';
          const cat = r.dataset.cat || '';
          const show = r.textContent.toLowerCase().includes(q) && (f === 'all' || st === f || cat === f) && (segVal === 'all' || st === segVal);
          r.style.display = show ? '' : 'none';
          if (show) n++;
        });
        if (info) info.textContent = `Showing ${n} of ${all.length} entries`;
        let em = $('.table-empty', tbody);
        if (!n) {
          if (!em) {
            em = document.createElement('tr');
            em.className = 'table-empty';
            em.innerHTML = `<td colspan="${$$('thead th', table).length}"><i class="ri-inbox-2-line" style="font-size:28px;display:block;margin-bottom:6px"></i>No matching records found</td>`;
            tbody.appendChild(em);
          }
        } else if (em) em.remove();
      };

      if (search) search.addEventListener('input', apply);
      if (filter) filter.addEventListener('change', apply);
      if (seg) $$('button', seg).forEach(b => b.addEventListener('click', () => {
        $$('button', seg).forEach(x => x.classList.toggle('active', x === b));
        segVal = b.dataset.value;
        apply();
      }));

      const master = $('thead input[type=checkbox]', table);
      const syncBulk = () => {
        const n = rows().filter(r => { const c = $('input[type=checkbox]', r); return c && c.checked; }).length;
        if (bulk) { bulk.classList.toggle('show', n > 0); const s = $('[data-selected]', bulk); if (s) s.textContent = n; }
      };
      if (master) master.addEventListener('change', () => {
        rows().forEach(r => { const c = $('input[type=checkbox]', r); if (c && r.style.display !== 'none') c.checked = master.checked; });
        syncBulk();
      });
      table.addEventListener('change', e => { if (e.target.matches('tbody input[type=checkbox]')) syncBulk(); });
      if (bulk) bulk.addEventListener('click', e => {
        const b = e.target.closest('[data-bulk]');
        if (!b) return;
        const sel = rows().filter(r => { const c = $('input[type=checkbox]', r); return c && c.checked; });
        if (b.dataset.bulk === 'delete') sel.forEach(r => fadeRemove(r));
        else if (b.dataset.bulk === 'clear') sel.forEach(r => { $('input[type=checkbox]', r).checked = false; });
        else sel.forEach(r => setStatus(r, b.dataset.bulk, b.dataset.label, b.dataset.class));
        if (master) master.checked = false;
        setTimeout(() => { syncBulk(); apply(); }, 320);
        if (b.dataset.bulk !== 'clear') ui().toast(`${sel.length} item${sel.length !== 1 ? 's' : ''} updated`, 'success');
      });
      apply();
    });
  }

  function fadeRemove(el) {
    el.style.transition = 'opacity .3s';
    el.style.opacity = 0;
    setTimeout(() => el.remove(), 300);
  }

  function setStatus(row, status, label, cls) {
    row.dataset.status = status;
    const pill = $('.pill', row);
    if (pill) { pill.className = 'pill ' + cls; pill.textContent = label; }
  }

  /* ---------- Row actions ---------- */
  function initActions() {
    let pending = null;
    document.addEventListener('click', e => {
      const d = e.target.closest('[data-delete]');
      if (d) {
        e.preventDefault();
        pending = d.closest('tr, .list-item, .banner-item, .method-card, .review, [data-deletable]');
        const m = $('#confirmModal');
        if (m) { $('[data-confirm-text]', m).textContent = d.dataset.delete || 'This item will be permanently removed. This action cannot be undone.'; m.classList.add('open'); }
        return;
      }
      if (e.target.closest('[data-confirm-yes]')) {
        if (pending) fadeRemove(pending);
        pending = null;
        const m = $('#confirmModal');
        if (m) m.classList.remove('open');
        ui().toast('Deleted successfully', 'success');
        return;
      }
      const st = e.target.closest('[data-status-to]');
      if (st) {
        const row = st.closest('tr, .review, .list-item');
        setStatus(row, st.dataset.statusTo, st.dataset.statusLabel, st.dataset.statusClass);
        ui().toast(st.dataset.msg || `Status changed to ${st.dataset.statusLabel}`, st.dataset.statusClass === 'pill-danger' ? 'info' : 'success');
        return;
      }
      const seg = e.target.closest('[data-range] button');
      if (seg) {
        const wrap = seg.closest('[data-range]');
        $$('button', wrap).forEach(x => x.classList.toggle('active', x === seg));
        $$('.chart-bar').forEach(b => { b.style.animation = 'none'; void b.offsetHeight; b.style.animation = ''; });
        ui().toast(`Showing data for ${seg.textContent.trim().toLowerCase()}`, 'info');
      }
      const rp = e.target.closest('[data-reply]');
      if (rp) {
        const m = $('#replyModal');
        if (m) { $('[data-reply-to]', m).textContent = rp.dataset.reply; m.classList.add('open'); }
      }
    });
  }

  /* ---------- Uploads ---------- */
  function initUploads() {
    $$('[data-upload]').forEach(inp => {
      const box = $(inp.dataset.upload);
      const label = inp.closest('.upload');
      const addFiles = files => {
        [...files].slice(0, 8).forEach(f => {
          if (!f.type.startsWith('image/')) return;
          const r = new FileReader();
          r.onload = ev => {
            const d = document.createElement('div');
            d.style.background = 'var(--soft)';
            d.innerHTML = `<img src="${ev.target.result}" alt=""><button type="button" aria-label="Remove image">×</button>`;
            box.appendChild(d);
          };
          r.readAsDataURL(f);
        });
      };
      inp.addEventListener('change', () => { addFiles(inp.files); inp.value = ''; });
      if (label) {
        ['dragenter', 'dragover'].forEach(ev => label.addEventListener(ev, e => { e.preventDefault(); label.style.borderColor = 'var(--primary)'; }));
        ['dragleave', 'drop'].forEach(ev => label.addEventListener(ev, e => { e.preventDefault(); label.style.borderColor = ''; }));
        label.addEventListener('drop', e => addFiles(e.dataTransfer.files));
      }
    });
    document.addEventListener('click', e => {
      const b = e.target.closest('.previews button');
      if (b) b.parentElement.remove();
    });
  }

  /* ---------- Product form ---------- */
  function initProductForm() {
    $$('[data-add-variant]').forEach(b => b.addEventListener('click', () => {
      const list = $(b.dataset.addVariant);
      const row = $('.variant-row', list).cloneNode(true);
      $$('input', row).forEach(i => { i.value = ''; });
      list.appendChild(row);
      $('input', row).focus();
    }));
    document.addEventListener('click', e => {
      const r = e.target.closest('[data-remove-variant]');
      if (!r) return;
      const list = r.closest('.variants');
      if ($$('.variant-row', list).length > 1) r.closest('.variant-row').remove();
      else $$('input', r.closest('.variant-row')).forEach(i => { i.value = ''; });
    });

    $$('.tags-input').forEach(w => {
      const input = $('input', w);
      const add = v => {
        v = v.trim().replace(/,$/, '');
        if (!v) return;
        const chip = document.createElement('span');
        chip.className = 'tag-chip';
        chip.textContent = v;
        const x = document.createElement('button');
        x.type = 'button';
        x.innerHTML = '<i class="ri-close-line"></i>';
        x.addEventListener('click', () => chip.remove());
        chip.appendChild(x);
        w.insertBefore(chip, input);
      };
      input.addEventListener('keydown', e => {
        if (e.key === 'Enter' || e.key === ',') { e.preventDefault(); add(input.value); input.value = ''; }
        else if (e.key === 'Backspace' && !input.value) { const chips = $$('.tag-chip', w); if (chips.length) chips[chips.length - 1].remove(); }
      });
      $$('.tag-chip button', w).forEach(x => x.addEventListener('click', () => x.parentElement.remove()));
    });

    $$('[data-count]').forEach(inp => {
      const out = $(inp.dataset.count);
      const max = inp.maxLength > 0 ? inp.maxLength : 0;
      const upd = () => { out.textContent = max ? `${inp.value.length}/${max}` : inp.value.length; };
      inp.addEventListener('input', upd); upd();
    });

    // Prefill the edit form from demo data (replace with backend data later)
    const form = $('[data-prefill]');
    if (form && window.VD) {
      const p = window.VD.products.find(x => x.id === params.get('id')) || window.VD.products[0];
      const set = (n, v) => { const el = form.elements[n]; if (el) el.value = v; };
      set('name', p.name); set('category', p.category); set('price', p.price); set('comparePrice', p.old || '');
      set('stock', p.stock); set('sku', 'VD-' + p.id.toUpperCase() + '-01'); set('description', p.desc);
      set('brand', window.VD.sellers.find(s => s.id === p.seller).name);
      $$('[data-edit-name]').forEach(e => { e.textContent = p.name; });
      $$('[data-count]', form).forEach(i => i.dispatchEvent(new Event('input')));
      const prev = $('#editPreviews');
      if (prev) prev.innerHTML = `<div style="background:${p.bg}"><img class="contain" src="${p.image}" alt=""><button type="button" aria-label="Remove image">×</button></div>`;
    }
  }

  /* ---------- Live bindings ---------- */
  function initBindings() {
    $$('input[type=range][data-output]').forEach(r => {
      const out = $$(r.dataset.output);
      const upd = () => out.forEach(o => { o.textContent = r.value + (r.dataset.suffix || ''); });
      r.addEventListener('input', upd); upd();
    });
    $$('[data-bind]').forEach(inp => {
      const tgt = $(inp.dataset.bind);
      const upd = () => { tgt.textContent = inp.value || inp.placeholder; };
      inp.addEventListener('input', upd); upd();
    });
    $$('[data-bind-bg]').forEach(group => {
      const tgt = $(group.dataset.bindBg);
      group.addEventListener('change', e => { if (e.target.value) tgt.style.background = e.target.value; });
    });
    $$('[data-toggle-msg]').forEach(t => t.addEventListener('change', () => {
      window.VD_UI && window.VD_UI.toast(t.checked ? t.dataset.toggleMsg + ' enabled' : t.dataset.toggleMsg + ' disabled', t.checked ? 'success' : 'info');
    }));
    $$('[data-order-status]').forEach(sel => sel.addEventListener('change', () => {
      const pill = $(sel.dataset.orderStatus);
      const map = { pending: ['Pending', 'pill-warning'], processing: ['Processing', 'pill-info'], shipped: ['Shipped', 'pill-violet'], delivered: ['Delivered', 'pill-success'], cancelled: ['Cancelled', 'pill-danger'] };
      const [label, cls] = map[sel.value];
      if (pill) { pill.className = 'pill ' + cls; pill.textContent = label; }
    }));
  }

  document.addEventListener('DOMContentLoaded', () => {
    initSidebar();
    initTables();
    initActions();
    initUploads();
    initProductForm();
    initBindings();
  });
})();
