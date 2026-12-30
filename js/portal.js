/* Portal CONVIVE 360° r3 · Interacción. Sin librerías. El portal se puede leer completo sin este archivo. */
(() => {
  const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const norma = s => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
  const num = v => v.toLocaleString('es-CO', { maximumFractionDigits: v < 1000 ? 1 : 0, minimumFractionDigits: v < 1000 ? 1 : 0 });
  const pag = ($('main') || {}).dataset || {};

  /* ── Direcciones de la versión anterior (#etapa-4/4-8) ── */
  if (pag.p === 'inicio' && location.hash) {
    const [k, s] = location.hash.slice(1).split('/');
    if ($(`.sub a[href="${CSS.escape(k)}.html"], footer a[href="${CSS.escape(k)}.html"]`)) location.replace(k + '.html' + (s ? '#' + s : ''));
  }

  /* ── Enlace directo a una sección: la abre y la muestra ── */
  function destino() {
    const d = location.hash.length > 1 && document.getElementById(decodeURIComponent(location.hash.slice(1)));
    if (!d || d.id === 'contenido') return;
    if (d.hidden) { const b = $('[data-filtro] [data-f=todo]'); if (b) b.click(); }
    for (let e = d; e; e = e.parentElement) if (e.tagName === 'DETAILS') e.open = true;
    d.scrollIntoView(); ($('summary', d) || d).focus({ preventScroll: true });
  }

  /* ── Menú de cinco módulos ── */
  const nav = $('#nav'), hm = $('#hm');
  function cerrarMenus(todo) {
    $$('.mn > button').forEach(b => b.setAttribute('aria-expanded', 'false'));
    if (todo && nav) { nav.classList.remove('ab'); hm.setAttribute('aria-expanded', 'false'); }
  }
  $$('.mn > button').forEach(b => b.onclick = () => { const a = b.getAttribute('aria-expanded') === 'true'; cerrarMenus(); b.setAttribute('aria-expanded', String(!a)); });
  if (hm) hm.onclick = () => hm.setAttribute('aria-expanded', String(nav.classList.toggle('ab')));
  document.addEventListener('click', e => { if (!e.target.closest('.top')) cerrarMenus(true); });
  document.addEventListener('keydown', e => { if (e.key === 'Escape') { const b = $('.mn > button[aria-expanded=true]'); cerrarMenus(true); if (b) b.focus(); } });

  /* ── Anillo de etapas ── */
  $$('[data-anillo]').forEach(r => {
    const c = $('.centro', r), L = $$('a[data-e]', r);
    const R = ['I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII'], ver = x => { r.style.setProperty('--c', x.style.getPropertyValue('--c')); $('b', c).textContent = R[x.dataset.e] + '. ' + x.dataset.n; $('span', c).textContent = x.dataset.p; L.forEach(a => a.classList.toggle('on', a === x)); };
    L.forEach(a => { a.onmouseenter = a.onfocus = () => ver(a); }); ver(L[0]);
  });

  /* ── Mapa de tasas por localidad ── */
  const MC = ['#DCE6EE', '#F9CFA8', '#E36414', '#9B3A0E'], clase = x => x >= 2 ? 3 : x >= 1.25 ? 2 : x >= .8 ? 1 : 0;
  if (window.CV_MAPA) $$('[data-mapa]').forEach(m => {
    const { i: IN, d: D } = window.CV_MAPA, chips = $('.chips', m), det = $('.md', m), tb = $('tbody', m); let ind = 0, loc = 4;
    IN.forEach((n, q) => { const b = document.createElement('button'); b.type = 'button'; b.textContent = n; b.onclick = () => { ind = q; pintar(); }; chips.append(b); });
    function pintar() {
      const bog = D[0].v[ind], v = D[loc].v[ind], x = v / bog, dif = Math.round(Math.abs(x - 1) * 100);
      $$('button', chips).forEach((b, q) => b.setAttribute('aria-pressed', String(q === ind)));
      $$('path', m).forEach(p => { p.style.fill = MC[clase(D[p.dataset.l].v[ind] / bog)]; p.classList.toggle('on', +p.dataset.l === loc); });
      det.innerHTML = `<h3>${D[loc].n}</h3><p class="cif">${num(v)}</p><p>${IN[ind].toLowerCase()} por cada 100.000 habitantes</p><p class="cmp">${dif < 1 ? 'Igual que' : dif + ' % ' + (x > 1 ? 'más que' : 'menos que')} la tasa de Bogotá (${num(bog)})</p>`;
      if (tb) {
        const F = Object.keys(D).filter(k => k !== '0').sort((a, b) => D[b].v[ind] - D[a].v[ind]), mx = D[F[0]].v[ind];
        tb.innerHTML = F.map(k => `<tr class="${+k === loc ? 'on' : ''}"><th scope="row"><button type="button" data-l="${k}">${D[k].n}</button></th><td><i style="width:${D[k].v[ind] / mx * 100}%;background:${MC[clase(D[k].v[ind] / bog)]}"></i></td><td>${num(D[k].v[ind])}</td></tr>`).join('');
      }
    }
    $$('path', m).forEach(p => { const t = document.createElementNS('http://www.w3.org/2000/svg', 'title'); t.textContent = D[p.dataset.l].n; p.append(t); });
    m.addEventListener('click', e => { const t = e.target.closest('[data-l]'); if (!t) return; const foco = t.tagName === 'BUTTON'; loc = +t.dataset.l; pintar(); if (foco) $(`button[data-l="${loc}"]`, m).focus(); });
    m.addEventListener('mouseover', e => { if (e.target.tagName === 'path' && +e.target.dataset.l !== loc) { loc = +e.target.dataset.l; pintar(); } });
    pintar();
  });

  /* ── Filtros (indicadores y biblioteca) y glosario ── */
  $$('[data-filtro]').forEach(f => {
    const caja = f.parentElement;
    $$('button', f).forEach(b => b.onclick = () => {
      $$('button', f).forEach(x => x.setAttribute('aria-pressed', String(x === b)));
      $$('li[data-f], details[data-f]', caja).forEach(x => { x.hidden = b.dataset.f !== 'todo' && x.dataset.f !== b.dataset.f; });
      $$('.kg', caja).forEach(g => { g.hidden = !$('.kf:not([hidden])', g); });
    });
  });
  $$('[data-glosario]').forEach(c => c.oninput = () => { const t = norma(c.value.trim()); $$('.dt tbody tr', c.closest('.cue')).forEach(r => { r.hidden = !!t && !norma(r.textContent).includes(t); }); });
  $$('[data-abrir]').forEach(b => b.onclick = () => { const L = $$('.sc', b.closest('section')), a = L.some(d => !d.open); L.forEach(d => { d.open = a; }); b.textContent = a ? 'Cerrar todas las secciones' : 'Abrir todas las secciones'; });

  /* ── Buscador: el índice se descarga la primera vez que se abre ── */
  const bq = $('#bq'), q = $('#q'), rs = $('#rs'), nr = $('#nr'); let IDX = null;
  const cargar = () => IDX ? Promise.resolve() : new Promise((ok, mal) => { const e = document.createElement('script'); e.src = 'datos/busqueda.js'; e.onload = () => { IDX = window.CV_BUS.map(x => [...x, norma(x[0] + ' ' + x[2]) + ' ' + x[3]]); ok(); }; e.onerror = mal; document.head.append(e); });
  function buscar() {
    if (!IDX) return;
    const t = norma(q.value).split(/\s+/).filter(Boolean), pts = x => t.filter(w => norma(x[0]).includes(w)).length;
    const r = t.length ? IDX.filter(x => t.every(w => x[4].includes(w))).sort((a, b) => pts(b) - pts(a)).slice(0, 20) : IDX.slice(0, 6);
    rs.innerHTML = r.length ? r.map(x => `<li><a href="${x[1]}"${/^http/.test(x[1]) ? ' target="_blank" rel="noopener"' : ''}><b>${x[0]}</b>${x[2]}</a></li>`).join('') : '<li class="nada">No hay resultados. Pruebe con otra palabra, por ejemplo «reporte» o «plan».</li>';
    nr.textContent = t.length ? (r.length === 20 ? '20 resultados o más' : r.length + (r.length === 1 ? ' resultado' : ' resultados')) : '';
  }
  if (bq) {
    const abrir = () => { q.value = ''; rs.innerHTML = '<li class="nada">Cargando…</li>'; cerrarMenus(true); bq.showModal(); q.focus(); cargar().then(buscar, () => { rs.innerHTML = '<li class="nada">No se pudo cargar el buscador. Revise la conexión.</li>'; }); };
    $$('[data-buscar]').forEach(b => { b.onclick = abrir; });
    q.oninput = buscar; rs.onclick = e => { if (e.target.closest('a')) bq.close(); };
    q.onkeydown = e => { if (e.key === 'Escape') { e.preventDefault(); bq.close(); } if (e.key === 'Enter') { e.preventDefault(); const a = $('a', rs); if (a && q.value.trim()) a.click(); } };
    bq.onclick = e => { if (e.target === bq) bq.close(); };
  }

  /* ── Imágenes ampliadas y video ── */
  const zo = $('#zo');
  $$('[data-z]').forEach(b => b.onclick = () => { const p = $('picture', b).cloneNode(true), im = $('img', p), s = $('source', p); if (s) s.sizes = '1600px'; im.loading = 'eager'; $('b', zo).textContent = im.alt.replace(/\. El contenido está en texto.*/, ''); $('div', zo).replaceChildren(p); zo.showModal(); });
  if (zo) zo.onclick = e => { if (e.target === zo) zo.close(); };
  $$('[data-v]').forEach(a => a.onclick = e => {   // el video solo se incrusta cuando el portal está publicado
    if (!location.protocol.startsWith('http')) return; e.preventDefault();
    const f = document.createElement('iframe'); f.src = `https://www.youtube-nocookie.com/embed/${a.dataset.v}?autoplay=1`; f.allow = 'autoplay; fullscreen'; f.title = 'Video del modelo'; a.replaceChildren(f);
  });

  if (innerWidth < 1000) $$('.toc').forEach(d => { d.open = false; });
  addEventListener('hashchange', destino); destino();
})();
