import * as D from './data.js';

const C = D.calcular();
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const SERIES = ['var(--s1)', 'var(--s2)', 'var(--s3)', 'var(--s4)', 'var(--s5)'];
const reduceMotion = matchMedia('(prefers-reduced-motion: reduce)').matches;

// ---------- formato ----------
const mxn = (n, d = 0) => n.toLocaleString('es-MX', { style: 'currency', currency: 'MXN', minimumFractionDigits: d, maximumFractionDigits: d });
const num = (n, d = 0) => n.toLocaleString('es-MX', { minimumFractionDigits: d, maximumFractionDigits: d });
const pct = (n, d = 1) => `${num(n * 100, d)}%`;
const compact = (n) => {
  const a = Math.abs(n), s = n < 0 ? '−' : '';
  if (a >= 1e6) return `${s}$${num(a / 1e6, 2)} M`;
  if (a >= 1e3) return `${s}$${num(a / 1e3, a >= 1e5 ? 0 : 1)} k`;
  return `${s}$${num(a)}`;
};
const NS = 'http://www.w3.org/2000/svg';
function svgEl(tag, attrs = {}, parent) {
  const e = document.createElementNS(NS, tag);
  for (const k in attrs) e.setAttribute(k, attrs[k]);
  if (parent) parent.appendChild(e);
  return e;
}
const niceMax = (v) => {
  const p = Math.pow(10, Math.floor(Math.log10(v)));
  const m = v / p;
  return (m <= 1 ? 1 : m <= 2 ? 2 : m <= 2.5 ? 2.5 : m <= 5 ? 5 : 10) * p;
};

// ---------- tooltip ----------
const tip = $('#tooltip');
function showTip(html, x, y) {
  tip.innerHTML = html;
  tip.classList.add('show');
  const r = tip.getBoundingClientRect();
  let tx = x + 16, ty = y - r.height - 12;
  if (tx + r.width > innerWidth - 8) tx = x - r.width - 16;
  if (ty < 8) ty = y + 18;
  tip.style.transform = `translate(${tx}px, ${ty}px)`;
}
const hideTip = () => tip.classList.remove('show');
const row = (label, value, color) => `<div class="row"><span>${color ? `<i style="background:${color}"></i>` : ''}${label}</span><span>${value}</span></div>`;

// =====================================================================
//  3D
// =====================================================================
let scene3d = null;
document.body.classList.add('loading');
const loaderEl = $('#loader');
const finishLoading = () => {
  loaderEl.classList.add('done');
  document.body.classList.remove('loading');
  setTimeout(() => $$('#inicio [data-reveal]').forEach((e, i) => { e.style.setProperty('--d', `${i * 120}ms`); e.classList.add('in'); }), 250);
};
// etiquetas de las piezas del vaso (vista despiezada)
const labelsEl = $('#part-labels');
const partLabels = $$('.plabel', labelsEl);
function updateLabels(f) {
  const show = f.explode > 0.05;
  labelsEl.style.opacity = show ? Math.min(1, (f.explode - 0.05) * 2) : 0;
  if (!show) return;
  const mobile = isMobile();
  partLabels.forEach((el) => {
    const [x, y] = f[el.dataset.part];
    const off = f.unit * (mobile ? 0.55 : 0.95);
    el.style.transform = `translate(${x + off}px, ${y}px) translateY(-50%)`;
    el.style.setProperty('--lead', `${Math.max(16, off * 0.45)}px`);
  });
}

(async () => {
  try {
    const { createScene } = await import('./scene.js');
    scene3d = createScene($('#scene'));
    await Promise.race([scene3d.ready, new Promise((r) => setTimeout(r, 4000))]);
    scene3d.start();
    scene3d.onFrame(updateLabels);
    updateActive(true);
  } catch (err) {
    console.warn('WebGL no disponible, se muestra versión sin 3D.', err);
  }
  setTimeout(finishLoading, 350);
})();

// =====================================================================
//  Interacciones generales
// =====================================================================
// palabras animadas
$$('.split').forEach((el) => {
  let i = 0;
  const walk = (node) => {
    [...node.childNodes].forEach((n) => {
      if (n.nodeType === 3) {
        const frag = document.createDocumentFragment();
        n.textContent.split(/(\s+)/).forEach((part) => {
          if (!part) return;
          if (/^\s+$/.test(part)) return frag.appendChild(document.createTextNode(part));
          const w = document.createElement('span');
          w.className = 'w';
          const inner = document.createElement('span');
          inner.textContent = part;
          inner.style.setProperty('--i', i++);
          w.appendChild(inner);
          frag.appendChild(w);
        });
        n.replaceWith(frag);
      } else if (n.nodeType === 1) walk(n);
    });
  };
  walk(el);
});

// numeración automática de secciones
$$('.sec-num').forEach((n, i) => (n.textContent = String(i + 1).padStart(2, '0')));

// riel de progreso
const sections = $$('main > section');
$('#rail').innerHTML = sections.map((s) => `<li><a href="#${s.id}"><span>${s.dataset.label}</span><i></i></a></li>`).join('');
const railLinks = $$('#rail a');

let activeIdx = 0;
const poseAnchors = $$('[data-pose]');
const stages = $$('[data-stage]');
const mqMobile = matchMedia('(max-width: 860px)');
function isMobile() { return mqMobile.matches; }
function updateActive(force) {
  const mid = innerHeight * 0.5;
  let idx = 0;
  sections.forEach((s, i) => { if (s.getBoundingClientRect().top <= mid) idx = i; });
  if (isMobile()) {
    // el vaso se dibuja dentro del escenario más visible
    let best = null, bestVis = 0;
    stages.forEach((st) => {
      const r = st.getBoundingClientRect();
      const vis = Math.min(r.bottom, innerHeight) - Math.max(r.top, 0);
      if (vis > bestVis) { bestVis = vis; best = st; }
    });
    if (best && bestVis > 40) scene3d?.setPose(best.dataset.stage, best);
    else scene3d?.setPose('back', null);
  } else {
    let pose = 'hero';
    poseAnchors.forEach((a) => { if (a.getBoundingClientRect().top <= mid) pose = a.dataset.pose; });
    // en el cierre el vaso va anclado a su espacio para que se desplace con el contenido
    scene3d?.setPose(pose, pose === 'center' ? $('.stage-outro') : null);
  }
  if (idx !== activeIdx || !updateActive.init || force === true) {
    updateActive.init = true;
    activeIdx = idx;
    railLinks.forEach((a, i) => a.classList.toggle('active', i === idx));
  }
}
addEventListener('scroll', updateActive, { passive: true });
addEventListener('resize', updateActive);
setInterval(updateActive, 500);

// reveal + contadores
const io = new IntersectionObserver((entries) => {
  entries.forEach((e) => {
    if (!e.isIntersecting) return;
    e.target.classList.add('in');
    $$('[data-count]', e.target).forEach(countUp);
    if (e.target.matches('[data-count]')) countUp(e.target);
    io.unobserve(e.target);
  });
}, { threshold: 0.15, rootMargin: '0px 0px -6% 0px' });

function observeReveals(root = document) {
  // stagger dentro de cada contenedor
  const groups = new Map();
  $$('[data-reveal]', root).forEach((el) => {
    if (el.closest('#inicio')) return;
    const p = el.parentElement;
    const n = groups.get(p) || 0;
    groups.set(p, n + 1);
    el.style.setProperty('--d', `${Math.min(n, 6) * 90}ms`);
    io.observe(el);
  });
  $$('.split', root).forEach((el) => { if (!el.matches('[data-reveal]')) io.observe(el); });
}

function countUp(el) {
  if (el.dataset.done) return;
  el.dataset.done = 1;
  const to = parseFloat(el.dataset.count);
  const dec = +(el.dataset.decimals || 0);
  const pre = el.dataset.prefix || '', suf = el.dataset.suffix || '';
  const dur = reduceMotion ? 0 : 1600;
  const t0 = performance.now();
  const step = (t) => {
    const k = dur ? Math.min(1, (t - t0) / dur) : 1;
    const e = 1 - Math.pow(1 - k, 4);
    el.textContent = pre + num(to * e, dec) + suf;
    if (k < 1) requestAnimationFrame(step);
  };
  requestAnimationFrame(step);
}

// tilt 3D en tarjetas
if (matchMedia('(hover: hover)').matches && !reduceMotion) {
  $$('[data-tilt]').forEach((card) => {
    card.addEventListener('pointermove', (e) => {
      const r = card.getBoundingClientRect();
      const x = (e.clientX - r.left) / r.width - 0.5, y = (e.clientY - r.top) / r.height - 0.5;
      card.style.transform = `perspective(900px) rotateX(${-y * 7}deg) rotateY(${x * 9}deg) translateZ(6px)`;
    });
    card.addEventListener('pointerleave', () => (card.style.transform = ''));
  });
  const glow = $('.cursor-glow');
  addEventListener('pointermove', (e) => {
    glow.style.setProperty('--mx', `${e.clientX}px`);
    glow.style.setProperty('--my', `${e.clientY}px`);
  }, { passive: true });
}

// teclado: presentar sección por sección
addEventListener('keydown', (e) => {
  if (e.target.closest('input, textarea, select')) return;
  if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') {
    e.preventDefault();
    const next = Math.max(0, Math.min(sections.length - 1, activeIdx + (e.key === 'ArrowRight' ? 1 : -1)));
    sections[next].scrollIntoView({ behavior: reduceMotion ? 'auto' : 'smooth' });
  }
});

// =====================================================================
//  04 · Precios
// =====================================================================
(() => {
  const P = D.producto;
  $('#price-card').innerHTML = `
    <div class="pc-main">
      <span class="pc-label">${P.nombre}</span>
      <span class="pc-price"><small>$</small>${P.precio}</span>
      <span class="pc-cur">MXN</span>
    </div>
    <ul class="pc-specs">
      <li><b>${P.oz} oz</b><span>${P.ml} ml</span></li>
      <li><b>${P.shots} shots</b><span>de espresso</span></li>
      <li><b>Caliente</b><span>o frío (+$5)</span></li>
    </ul>`;
})();
$('#extras').innerHTML = D.extras.map((e) => `<li><span>${e.nombre}</span><b>+$${e.precio}</b></li>`).join('').replace('+$59', '$59');

(() => {
  const med = D.producto;
  const costo = D.costoUnitario.reduce((a, b) => a + b.monto, 0);
  const margen = med.precio - costo;
  const max = Math.max(...D.costoUnitario.map((c) => c.monto), margen);
  const rowH = (label, v, cls = '') => `<div class="cost-row ${cls}"><span>${label}</span><div><div class="bar" style="width:${(v / max) * 100}%"></div></div><b>${mxn(v, 2)}</b></div>`;
  $('#cost-breakdown').innerHTML =
    D.costoUnitario.map((c) => rowH(c.concepto, c.monto)).join('') +
    `<div class="cost-row total"><span>Costo total por vaso</span><span></span><b>${mxn(costo, 2)}</b></div>` +
    rowH(`Margen de contribución (${pct(margen / med.precio)})`, margen, 'margin') +
    `<div class="cost-row total"><span>Precio de venta</span><span></span><b>${mxn(med.precio, 2)}</b></div>`;
})();

// =====================================================================
//  05 · Inversión (dona)
// =====================================================================
(() => {
  const wrap = $('#donut-inversion');
  const S = 360, cx = 180, cy = 180, R = 150, r = 104;
  const svg = svgEl('svg', { viewBox: `0 0 ${S} ${S}`, role: 'img', 'aria-label': `Inversión inicial total ${mxn(C.inversionTotal)}` }, wrap);
  const total = C.inversionTotal;
  const gap = 0.012; // separación entre segmentos (rad)
  let a0 = -Math.PI / 2;
  const arc = (s, e) => {
    const p = (ang, rad) => [cx + rad * Math.cos(ang), cy + rad * Math.sin(ang)];
    const large = e - s > Math.PI ? 1 : 0;
    const [x1, y1] = p(s, R), [x2, y2] = p(e, R), [x3, y3] = p(e, r), [x4, y4] = p(s, r);
    return `M${x1} ${y1}A${R} ${R} 0 ${large} 1 ${x2} ${y2}L${x3} ${y3}A${r} ${r} 0 ${large} 0 ${x4} ${y4}Z`;
  };
  const vLabel = svgEl('text', { x: cx, y: cy + 6, 'text-anchor': 'middle', class: 'donut-center-v' }, svg);
  const lLabel = svgEl('text', { x: cx, y: cy - 26, 'text-anchor': 'middle', class: 'donut-center-l' }, svg);
  const sLabel = svgEl('text', { x: cx, y: cy + 30, 'text-anchor': 'middle' }, svg);
  const reset = () => { vLabel.textContent = mxn(total); lLabel.textContent = 'Inversión total'; sLabel.textContent = `${D.inversion.length} conceptos`; };
  reset();
  const paths = D.inversion.map((it, i) => {
    const sweep = (it.monto / total) * Math.PI * 2;
    const p = svgEl('path', { d: arc(a0 + gap / 2, a0 + sweep - gap / 2), fill: SERIES[i], tabindex: 0, 'aria-label': `${it.concepto}: ${mxn(it.monto)}` }, svg);
    a0 += sweep;
    return p;
  });
  const table = $('#tabla-inversion');
  table.innerHTML = `<thead><tr><th>Concepto</th><th class="num">Monto</th><th class="num">%</th></tr></thead><tbody>${D.inversion.map((it, i) => `
    <tr data-i="${i}"><td><span class="key" style="background:${SERIES[i]}"></span>${it.concepto}<span class="sub">${it.detalle}</span></td><td class="num">${mxn(it.monto)}</td><td class="num">${pct(it.monto / total)}</td></tr>`).join('')}
    </tbody><tfoot><tr><td>Total</td><td class="num">${mxn(total)}</td><td class="num">100%</td></tr></tfoot>`;
  const rows = $$('tbody tr', table);
  const on = (i) => {
    wrap.classList.add('hovering');
    paths.forEach((p, j) => p.classList.toggle('on', i === j));
    rows.forEach((rw, j) => rw.classList.toggle('on', i === j));
    const it = D.inversion[i];
    vLabel.textContent = mxn(it.monto); lLabel.textContent = it.concepto; sLabel.textContent = `${pct(it.monto / total)} del total`;
  };
  const off = () => { wrap.classList.remove('hovering'); paths.forEach((p) => p.classList.remove('on')); rows.forEach((rw) => rw.classList.remove('on')); reset(); };
  paths.forEach((p, i) => { p.addEventListener('pointerenter', () => on(i)); p.addEventListener('focus', () => on(i)); p.addEventListener('pointerleave', off); p.addEventListener('blur', off); });
  rows.forEach((rw, i) => { rw.addEventListener('pointerenter', () => on(i)); rw.addEventListener('pointerleave', off); });
})();

// =====================================================================
//  Gráfica de barras genérica
// =====================================================================
const chartW = (el) => Math.max(280, Math.round(el.clientWidth || 760));
const narrow = (W) => W < 560;
function barChart(container, { labels, labelsShort, values, color = 'var(--s1)', ref, refLabel, yFmt = compact, tipFn, height = 320 }) {
  container.innerHTML = '';
  const W = chartW(container), H = narrow(W) ? Math.min(height, 260) : height, m = { l: narrow(W) ? 46 : 62, r: 8, t: 26, b: 30 };
  const iw = W - m.l - m.r, ih = H - m.t - m.b;
  const ymax = niceMax(Math.max(...values, ref || 0) * 1.08);
  const svg = svgEl('svg', { viewBox: `0 0 ${W} ${H}`, role: 'img' }, container);
  const y = (v) => m.t + ih - (v / ymax) * ih;
  const g = svgEl('g', { class: 'grid' }, svg);
  for (let i = 0; i <= 4; i++) {
    const v = (ymax / 4) * i;
    svgEl('line', { x1: m.l, x2: W - m.r, y1: y(v), y2: y(v) }, g);
    svgEl('text', { x: m.l - 10, y: y(v) + 4, 'text-anchor': 'end', class: 'axis-label' }, svg).textContent = yFmt(v);
  }
  const band = iw / values.length, bw = Math.min(42, band * 0.58);
  const bars = values.map((v, i) => {
    const x = m.l + band * i + (band - bw) / 2, yt = y(v), y0 = y(0), rr = Math.min(4, (y0 - yt) / 2);
    const p = svgEl('path', { class: 'bar', fill: color, d: `M${x} ${y0}V${yt + rr}Q${x} ${yt} ${x + rr} ${yt}H${x + bw - rr}Q${x + bw} ${yt} ${x + bw} ${yt + rr}V${y0}Z` }, svg);
    svgEl('text', { x: x + bw / 2, y: H - 10, 'text-anchor': 'middle', class: 'axis-label' }, svg).textContent = band < 34 && labelsShort ? labelsShort[i] : labels[i];
    if (!reduceMotion && !container.dataset.grown) {
      p.style.transformOrigin = `${x}px ${y0}px`;
      p.style.transform = 'scaleY(0)';
      p.style.transition = `transform 1s cubic-bezier(.2,.8,.2,1) ${i * 50}ms, opacity .2s`;
    }
    return p;
  });
  if (ref) {
    svgEl('line', { x1: m.l, x2: W - m.r, y1: y(ref), y2: y(ref), stroke: 'var(--cream)', 'stroke-width': 1.5, 'stroke-dasharray': '6 5', opacity: 0.8 }, svg);
    const t = svgEl('text', { x: W - m.r, y: y(ref) - 8, 'text-anchor': 'end', style: 'fill:var(--cream);font-weight:700' }, svg);
    t.textContent = refLabel;
  }
  values.forEach((v, i) => {
    const hit = svgEl('rect', { class: 'hit', x: m.l + band * i, y: m.t, width: band, height: ih }, svg);
    hit.addEventListener('pointermove', (e) => {
      container.classList.add('hovering');
      bars.forEach((b, j) => b.classList.toggle('on', i === j));
      showTip(tipFn(i), e.clientX, e.clientY);
    });
    hit.addEventListener('pointerleave', () => { container.classList.remove('hovering'); bars.forEach((b) => b.classList.remove('on')); hideTip(); });
  });
  const grow = () => { container.dataset.grown = 1; bars.forEach((b) => (b.style.transform = 'scaleY(1)')); };
  return { grow };
}

// =====================================================================
//  Gráfica de líneas genérica (con crosshair)
// =====================================================================
function lineChart(container, { xs, series, xFmt, xFmtShort, yFmt = compact, tipFn, markers = [], height = 300, xTicks = 6, area = false }) {
  container.innerHTML = '';
  const W = chartW(container), nar = narrow(W), H = nar ? Math.min(height, 250) : height, m = { l: nar ? 46 : 62, r: 18, t: 22, b: 30 };
  if (nar) { xTicks = Math.min(xTicks, 5); if (xFmtShort) xFmt = xFmtShort; }
  const iw = W - m.l - m.r, ih = H - m.t - m.b;
  const ymax = niceMax(Math.max(...series.flatMap((s) => s.values)) * 1.05);
  const xmin = xs[0], xmax = xs[xs.length - 1];
  const x = (v) => m.l + ((v - xmin) / (xmax - xmin)) * iw;
  const y = (v) => m.t + ih - (Math.max(0, v) / ymax) * ih;
  const svg = svgEl('svg', { viewBox: `0 0 ${W} ${H}`, role: 'img' }, container);
  const g = svgEl('g', { class: 'grid' }, svg);
  for (let i = 0; i <= 4; i++) {
    const v = (ymax / 4) * i;
    svgEl('line', { x1: m.l, x2: W - m.r, y1: y(v), y2: y(v) }, g);
    svgEl('text', { x: m.l - 10, y: y(v) + 4, 'text-anchor': 'end', class: 'axis-label' }, svg).textContent = yFmt(v);
  }
  for (let i = 0; i <= xTicks; i++) {
    const v = xmin + ((xmax - xmin) / xTicks) * i;
    svgEl('text', { x: x(v), y: H - 10, 'text-anchor': i === 0 ? 'start' : i === xTicks ? 'end' : 'middle', class: 'axis-label' }, svg).textContent = xFmt(v);
  }
  series.forEach((s) => {
    const d = s.values.map((v, i) => `${i ? 'L' : 'M'}${x(xs[i])} ${y(v)}`).join('');
    if (area) svgEl('path', { d: `${d}L${x(xmax)} ${y(0)}L${x(xmin)} ${y(0)}Z`, fill: s.color, opacity: 0.12 }, svg);
    const p = svgEl('path', { d, fill: 'none', stroke: s.color, 'stroke-width': 2.5, 'stroke-linejoin': 'round', 'stroke-linecap': 'round' }, svg);
    if (s.label) {
      const lv = s.values[s.values.length - 1];
      svgEl('text', { x: x(xmax) - 4, y: y(lv) + (s.labelBelow ? 18 : -10), 'text-anchor': 'end', style: 'fill:var(--cream);font-weight:700' }, svg).textContent = s.label;
    }
    if (!reduceMotion && !container.dataset.drawn) {
      const L = p.getTotalLength();
      p.style.strokeDasharray = L; p.style.strokeDashoffset = L;
      p.style.transition = 'stroke-dashoffset 1.6s cubic-bezier(.2,.8,.2,1)';
      p.dataset.anim = 1;
    }
  });
  markers.forEach((mk) => {
    if (mk.type === 'vline') {
      svgEl('line', { x1: x(mk.x), x2: x(mk.x), y1: m.t, y2: m.t + ih, stroke: 'var(--cream)', 'stroke-width': 1.5, 'stroke-dasharray': '5 5', opacity: 0.7 }, svg);
      svgEl('text', { x: x(mk.x) + (mk.x > (xmin + xmax) / 2 ? -8 : 8), y: m.t + 12, 'text-anchor': mk.x > (xmin + xmax) / 2 ? 'end' : 'start', style: 'fill:var(--cream);font-weight:700' }, svg).textContent = mk.label;
    } else if (mk.type === 'dot') {
      svgEl('circle', { cx: x(mk.x), cy: y(mk.y), r: 7, fill: 'var(--gold)', stroke: 'var(--card-solid)', 'stroke-width': 2 }, svg);
      svgEl('text', { x: x(mk.x), y: y(mk.y) + 26, 'text-anchor': 'middle', style: 'fill:var(--gold);font-weight:800' }, svg).textContent = mk.label;
    }
  });
  // crosshair
  const cross = svgEl('line', { y1: m.t, y2: m.t + ih, stroke: 'var(--text-3)', 'stroke-width': 1, opacity: 0 }, svg);
  const dots = series.map((s) => svgEl('circle', { r: 5, fill: s.color, stroke: 'var(--card-solid)', 'stroke-width': 2, opacity: 0 }, svg));
  const hit = svgEl('rect', { class: 'hit', x: m.l, y: m.t, width: iw, height: ih }, svg);
  hit.addEventListener('pointermove', (e) => {
    const r = svg.getBoundingClientRect();
    const px = ((e.clientX - r.left) / r.width) * W;
    let i = 0, best = Infinity;
    xs.forEach((v, j) => { const d = Math.abs(x(v) - px); if (d < best) { best = d; i = j; } });
    cross.setAttribute('x1', x(xs[i])); cross.setAttribute('x2', x(xs[i])); cross.setAttribute('opacity', 1);
    dots.forEach((dt, k) => { dt.setAttribute('cx', x(xs[i])); dt.setAttribute('cy', y(series[k].values[i])); dt.setAttribute('opacity', 1); });
    showTip(tipFn(i), e.clientX, e.clientY);
  });
  hit.addEventListener('pointerleave', () => { cross.setAttribute('opacity', 0); dots.forEach((dt) => dt.setAttribute('opacity', 0)); hideTip(); });
  const draw = () => { container.dataset.drawn = 1; $$('path[data-anim]', svg).forEach((p) => (p.style.strokeDashoffset = 0)); };
  if (container.dataset.drawn) draw();
  return { draw };
}

// re-dibujar gráficas cuando cambia el ancho (rotar el cel, etc.)
const resizers = [];
let lastW = innerWidth, rzT;
addEventListener('resize', () => {
  clearTimeout(rzT);
  rzT = setTimeout(() => { if (Math.abs(innerWidth - lastW) > 30) { lastW = innerWidth; resizers.forEach((f) => f()); } }, 180);
});
function revealChart(el) {
  el.dataset.grown = 1; el.dataset.drawn = 1;
  $$('.bar', el).forEach((b) => { b.style.transform = 'none'; b.style.opacity = 1; });
  $$('path[data-anim]', el).forEach((pa) => (pa.style.strokeDashoffset = 0));
}

// dispara animaciones de gráficas al entrar en pantalla
function whenVisible(el, fn) {
  const o = new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) { fn(); o.disconnect(); } }), { threshold: 0.3 });
  o.observe(el);
}

// =====================================================================
//  06 · Ventas
// =====================================================================
(() => {
  const best = C.ventas[C.ventas.length - 1];
  $('#ventas-lead').textContent = `Arrancamos con ~${num(C.ventas[0].porDia)} vasos diarios y cerramos el año con ~${num(best.porDia)}. Precio por vaso: ${mxn(C.precioProm)}.`;
  $('#kpis-ventas').innerHTML = `
    <div class="kpi"><span>Vasos vendidos en el año</span><strong>${num(C.vasosAno)}</strong><small>${num(C.vasosAno / 360)} vasos/día en promedio</small></div>
    <div class="kpi hl"><span>Ingresos anuales</span><strong>${mxn(C.ingresosAno)}</strong><small>${compact(C.ingresosAno / 12)} al mes en promedio</small></div>
    <div class="kpi"><span>Crecimiento ene → dic</span><strong>+${pct(best.vasos / C.ventas[0].vasos - 1, 0)}</strong><small>por recompra y marketing</small></div>`;
  const renderVentas = () => barChart($('#chart-ventas'), {
    labels: C.ventas.map((v) => v.mes),
    labelsShort: C.ventas.map((v) => v.mes[0]),
    values: C.ventas.map((v) => v.ingresos),
    ref: C.equilibrioPesosMes,
    refLabel: `Equilibrio ${compact(C.equilibrioPesosMes)}/mes`,
    tipFn: (i) => { const v = C.ventas[i]; return `<b>${v.mes}</b>${row('Ingresos', mxn(v.ingresos), 'var(--s1)')}${row('Vasos', num(v.vasos))}${row('Vasos por día', num(v.porDia))}${row('vs. equilibrio', (v.ingresos >= C.equilibrioPesosMes ? '+' : '') + compact(v.ingresos - C.equilibrioPesosMes))}`; },
  });
  renderVentas();
  resizers.push(renderVentas);
  whenVisible($('#chart-ventas'), () => revealChart($('#chart-ventas')));
  $('#tabla-ventas').innerHTML = `<thead><tr><th>Mes</th><th class="num">Vasos</th><th class="num">Vasos/día</th><th class="num">Ingresos</th><th class="num">Costo de ventas</th></tr></thead><tbody>${C.ventas.map((v) => `<tr><td>${v.mes}</td><td class="num">${num(v.vasos)}</td><td class="num">${num(v.porDia)}</td><td class="num">${mxn(v.ingresos)}</td><td class="num">${mxn(v.costo)}</td></tr>`).join('')}</tbody><tfoot><tr><td>Total</td><td class="num">${num(C.vasosAno)}</td><td class="num">${num(C.vasosAno / 360)}</td><td class="num">${mxn(C.ingresosAno)}</td><td class="num">${mxn(C.costoVentas)}</td></tr></tfoot>`;
})();

// =====================================================================
//  07 · Financiamiento
// =====================================================================
(() => {
  const F = C.fuentes;
  $('#stack-fin').innerHTML = F.map((f, i) => `<div style="flex:${f.pct};background:${SERIES[i]};transition-delay:${i * 150}ms" title="${f.fuente}">${pct(f.pct, 0)}</div>`).join('');
  $('#fuentes').innerHTML = F.map((f, i) => `<div class="fuente"><h4><i style="background:${SERIES[i]}"></i>${f.fuente}</h4><strong>${mxn(f.monto)}</strong><p>${f.detalle}</p></div>`).join('');
  const FI = D.financiamiento;
  $('#fin-note').innerHTML = `El <b>capital social</b> del acta constitutiva es de <b>${mxn(C.capitalSocial)}</b>; el resto de la inversión (<b>${mxn(C.montoCredito)}</b>) se cubre con un <b>${FI.producto} de ${FI.banco}</b>. ¿Por qué no un crédito PyME? El Crédito Simple PyME de BBVA pide 4 años de antigüedad (2 si ya eres cliente) y el Crédito PyME de Banorte pide de 2 a 4 años y presta desde $200,000: una empresa nueva no califica. Por eso el préstamo lo contrata el administrador único como persona física y lo presta a la sociedad, que cubre los pagos.`;
  const totPct = D.accionistas.reduce((a, b) => a + b.pct, 0);
  $('#admin-unico').textContent = `Administrador único: ${D.administradorUnico}`;
  $('#tabla-accionistas').innerHTML = `<thead><tr><th>Accionista</th><th class="num">% de acciones</th><th class="num">Aportación</th></tr></thead>
    <tbody>${D.accionistas.map((a) => `<tr><td>${a.nombre}</td><td class="num">${num(a.pct * 100, 2)}%</td><td class="num">${mxn(C.capitalSocial * a.pct)}</td></tr>`).join('')}</tbody>
    <tfoot><tr><td>Capital social</td><td class="num">${num(totPct * 100, 2)}%</td><td class="num">${mxn(C.capitalSocial * totPct)}</td></tr></tfoot>`;
  $('#kpis-credito').innerHTML = `
    <div class="kpi"><span>Monto del crédito</span><strong>${mxn(C.montoCredito)}</strong></div>
    <div class="kpi"><span>Tasa fija anual</span><strong>${pct(FI.tasaAnual, 0)} + IVA</strong><small>Plazo: ${FI.plazoMeses} meses</small></div>
    <div class="kpi hl"><span>Pago mensual fijo</span><strong>${mxn(C.pago)}</strong></div>
    <div class="kpi"><span>Intereses con IVA (24 meses)</span><strong>${mxn(C.interesTotal)}</strong><small>+ comisión de contratación ${mxn(C.comision)}</small></div>`;
  $('#credito-fuente').innerHTML = `Condiciones oficiales del ${FI.producto} (${FI.banco}): tasa ${FI.rangoTasa} según el perfil, ${FI.cat}, plazo de 6 a 72 meses, comisión por contratación de 2.75% + IVA. Usamos 32%, un punto intermedio del rango. Fuente: <a href="${FI.fuenteUrl}" target="_blank" rel="noopener">bbva.mx</a>.`;
  const xs = [0, ...C.amort.map((a) => a.mes)];
  const saldos = [C.montoCredito, ...C.amort.map((a) => a.saldo)];
  const renderCredito = () => lineChart($('#chart-credito'), {
    xs, height: 260, xTicks: 4, area: true,
    series: [{ name: 'Saldo', color: 'var(--s1)', values: saldos }],
    xFmt: (v) => `Mes ${Math.round(v)}`,
    xFmtShort: (v) => `M${Math.round(v)}`,
    tipFn: (i) => i === 0 ? `<b>Inicio</b>${row('Saldo', mxn(saldos[0]), 'var(--s1)')}` : `<b>Mes ${i}</b>${row('Saldo', mxn(saldos[i]), 'var(--s1)')}${row('Pago a capital', mxn(C.amort[i - 1].capital))}${row('Intereses + IVA', mxn(C.amort[i - 1].interes))}`,
  });
  renderCredito();
  resizers.push(renderCredito);
  whenVisible($('#chart-credito'), () => revealChart($('#chart-credito')));
})();

// =====================================================================
//  08 · Marketing
// =====================================================================
(() => {
  const max = D.embudo[0].meta;
  $('#funnel').innerHTML = D.embudo.map((e, i) => {
    const w = 100 - i * 18;
    return `<div class="funnel-row"><div class="funnel-bar" style="--w:${w}%;--a:${0.95 - i * 0.17};--d:${i * 150}ms"><b>${e.etapa}</b><span>${num(e.meta)}</span></div><div class="funnel-desc">${e.desc} · ${pct(e.meta / max, e.meta / max < 0.05 ? 1 : 0)} del alcance</div></div>`;
  }).join('');
  const total = D.marketingMensual.reduce((a, b) => a + b.monto, 0);
  const mx = Math.max(...D.marketingMensual.map((c) => c.monto));
  $('#mk-budget').innerHTML = D.marketingMensual.map((c) => `<div class="cost-row"><span>${c.canal}</span><div><div class="bar" style="width:${(c.monto / mx) * 100}%"></div></div><b>${mxn(c.monto)}</b></div>`).join('') +
    `<div class="cost-row total"><span>Total mensual</span><span></span><b>${mxn(total)}</b></div>` +
    `<p class="muted" style="font-size:.86rem;margin:14px 0 0">Equivale a ${pct((total * 12) / C.ingresosAno)} de las ventas anuales, más ${mxn(D.inversion.find((i) => /marketing/i.test(i.concepto))?.monto || 0)} de lanzamiento.</p>`;
})();

// =====================================================================
//  09 · Liquidez
// =====================================================================
(() => {
  const gauges = [
    { t: 'Razón circulante', v: C.razonCirculante, max: 3, ideal: 1.5, f: 'Activo circulante ÷ pasivo circulante', d: 'Por cada $1 de deuda a corto plazo tenemos' },
    { t: 'Prueba ácida', v: C.pruebaAcida, max: 3, ideal: 1.0, f: '(Activo circulante − inventario) ÷ pasivo circulante', d: 'Sin vender inventario, por cada $1 de deuda tenemos' },
    { t: 'Razón de efectivo', v: C.razonEfectivo, max: 2, ideal: 0.5, f: 'Caja y bancos ÷ pasivo circulante', d: 'Solo con efectivo, por cada $1 de deuda tenemos' },
  ];
  const R = 100, cx = 130, cy = 120, L = Math.PI * R;
  $('#gauges').innerHTML = gauges.map((g, i) => {
    const k = Math.min(1, g.v / g.max), ki = g.ideal / g.max;
    const st = g.v >= g.ideal ? ['good', '✓ Saludable'] : g.v >= g.ideal * 0.7 ? ['warn', '! Aceptable'] : ['bad', '✕ En riesgo'];
    const ang = Math.PI * (1 - ki);
    const tx = cx + Math.cos(ang) * (R + 16), ty = cy - Math.sin(ang) * (R + 16);
    const ix1 = cx + Math.cos(ang) * (R - 12), iy1 = cy - Math.sin(ang) * (R - 12);
    const ix2 = cx + Math.cos(ang) * (R + 10), iy2 = cy - Math.sin(ang) * (R + 10);
    return `<div class="gauge glass" data-reveal>
      <svg viewBox="0 -24 260 164" role="img" aria-label="${g.t}: ${num(g.v, 2)}">
        <path d="M${cx - R} ${cy}A${R} ${R} 0 0 1 ${cx + R} ${cy}" fill="none" stroke="rgba(243,231,214,.1)" stroke-width="16" stroke-linecap="round"/>
        <path class="gauge-arc" d="M${cx - R} ${cy}A${R} ${R} 0 0 1 ${cx + R} ${cy}" fill="none" stroke="var(--s1)" stroke-width="16" stroke-linecap="round" stroke-dasharray="${L}" stroke-dashoffset="${L}" data-off="${L * (1 - k)}"/>
        <line x1="${ix1}" y1="${iy1}" x2="${ix2}" y2="${iy2}" stroke="var(--cream)" stroke-width="2.5"/>
        <text x="${tx}" y="${ty}" text-anchor="middle" style="fill:var(--text-2);font:600 11px Manrope">ideal ${num(g.ideal, 1)}</text>
      </svg>
      <div class="g-val">${num(g.v, 2)}</div>
      <h3>${g.t}</h3>
      <p>${g.d} <b>${mxn(g.v, 2)}</b>.</p>
      <span class="status ${st[0]}">${st[1]}</span>
      <p class="formula">${g.f}</p>
    </div>`;
  }).join('');
  $$('#gauges .gauge').forEach((el) => whenVisible(el, () => { const a = $('.gauge-arc', el); a.style.strokeDashoffset = a.dataset.off; }));
  const B = D.balance;
  $('#tabla-ac').innerHTML = `<tbody>
    <tr><td>Caja y bancos<span class="sub">Resultado del flujo de efectivo del año 1</span></td><td class="num">${mxn(C.caja)}</td></tr>
    <tr><td>Cuentas por cobrar<span class="sub">Ventas con tarjeta pendientes de depósito</span></td><td class="num">${mxn(B.cuentasPorCobrar)}</td></tr>
    <tr><td>Inventario<span class="sub">Café en grano, vasos e insumos</span></td><td class="num">${mxn(B.inventario)}</td></tr>
    <tr class="total"><td>Total activo circulante</td><td class="num">${mxn(C.activoCirculante)}</td></tr></tbody>`;
  $('#tabla-flujo').innerHTML = `<tbody>${C.flujo.map((f) => `<tr><td>${f.concepto}</td><td class="num">${mxn(f.monto)}</td></tr>`).join('')}
    <tr class="total"><td>= Caja y bancos al cierre del año 1</td><td class="num">${mxn(C.caja)}</td></tr></tbody>`;
  $('#tabla-pc').innerHTML = `<tbody>
    <tr><td>Proveedores</td><td class="num">${mxn(B.proveedores)}</td></tr>
    <tr><td>ISR por pagar<span class="sub">Pago provisional de diciembre (se paga en enero)</span></td><td class="num">${mxn(C.isrPorPagar)}</td></tr>
    <tr><td>Porción circulante del crédito<span class="sub">Capital que se paga en los próximos 12 meses</span></td><td class="num">${mxn(C.capitalAno2)}</td></tr>
    <tr class="total"><td>Total pasivo circulante</td><td class="num">${mxn(C.pasivoCirculante)}</td></tr>
    <tr class="total"><td>Capital de trabajo neto</td><td class="num">${mxn(C.capitalTrabajo)}</td></tr></tbody>`;
})();

// =====================================================================
//  10 · Rentabilidad
// =====================================================================
(() => {
  $('#kpis-rent').innerHTML = `
    <div class="kpi hl"><span>Utilidad neta año 1</span><strong>${compact(C.utilidadNeta)}</strong><small>${mxn(C.utilidadNeta)}</small></div>
    <div class="kpi"><span>Margen bruto</span><strong>${pct(C.margenBruto)}</strong><small>Ventas − costo de ventas</small></div>
    <div class="kpi"><span>Margen neto</span><strong>${pct(C.margenNeto)}</strong><small>Utilidad neta ÷ ventas</small></div>
    <div class="kpi"><span>ROI año 1</span><strong>${pct(C.roi, 0)}</strong><small>Utilidad neta ÷ inversión</small></div>
    <div class="kpi"><span>Inversión recuperada en el año 1</span><strong>${pct(C.recuperadoAno1, 0)}</strong><small>(Utilidad neta + depreciación) ÷ inversión</small></div>`;

  // Cascada (estado de resultados)
  const steps = [
    { l: 'Ventas', v: C.ingresosAno, t: 'total' },
    { l: 'Costo ventas', v: -C.costoVentas },
    { l: 'Ut. bruta', v: C.utilidadBruta, t: 'total' },
    { l: 'Gastos op.', v: -C.gastosOperacion },
    { l: 'Depreciación', v: -C.depAnual },
    { l: 'Gastos fin.', v: -C.interesAno1 },
    { l: `ISR ${pct(D.tasaISR, 0)}`, v: -C.isr },
    { l: 'Ut. neta', v: C.utilidadNeta, t: 'total' },
  ];
  const cont = $('#chart-waterfall');
  const shortL = ['Ventas', 'Costo', 'Bruta', 'Gastos', 'Dep.', 'Fin.', 'ISR', 'Neta'];
  function renderWaterfall() {
  cont.innerHTML = '';
  const W = chartW(cont), nar = narrow(W), H = nar ? 280 : 330, m = { l: nar ? 46 : 62, r: 6, t: 26, b: 30 };
  const iw = W - m.l - m.r, ih = H - m.t - m.b;
  const ymax = niceMax(C.ingresosAno * 1.05);
  const y = (v) => m.t + ih - (v / ymax) * ih;
  const svg = svgEl('svg', { viewBox: `0 0 ${W} ${H}`, role: 'img', 'aria-label': 'Cascada del estado de resultados' }, cont);
  const g = svgEl('g', { class: 'grid' }, svg);
  for (let i = 0; i <= 4; i++) { const v = (ymax / 4) * i; svgEl('line', { x1: m.l, x2: W - m.r, y1: y(v), y2: y(v) }, g); svgEl('text', { x: m.l - 10, y: y(v) + 4, 'text-anchor': 'end', class: 'axis-label' }, svg).textContent = compact(v); }
  const band = iw / steps.length, bw = Math.min(56, band * 0.62);
  let run = 0;
  const bars = [];
  steps.forEach((s, i) => {
    let top, bot;
    if (s.t === 'total') { run = s.v; top = s.v; bot = 0; } else { top = run; bot = run + s.v; run = bot; }
    const x = m.l + band * i + (band - bw) / 2;
    const r = svgEl('rect', { class: 'bar', x, y: y(top), width: bw, height: Math.max(2, y(bot) - y(top)), rx: 4, fill: s.t === 'total' ? 'var(--s1)' : 'var(--s4)' }, svg);
    if (!reduceMotion && !cont.dataset.grown) { r.style.opacity = 0; r.style.transform = 'translateY(12px)'; r.style.transition = `opacity .6s ${i * 110}ms, transform .8s cubic-bezier(.2,.8,.2,1) ${i * 110}ms`; }
    bars.push(r);
    if (i < steps.length - 1) svgEl('line', { x1: x + bw, x2: x + band, y1: y(run), y2: y(run), stroke: 'var(--text-3)', 'stroke-dasharray': '3 3' }, svg);
    if (!nar || s.t === 'total') svgEl('text', { x: x + bw / 2, y: y(top) - 8, 'text-anchor': 'middle', style: `fill:var(--cream);font-weight:${s.t === 'total' ? 800 : 600}${nar ? ';font-size:10px' : ''}` }, svg).textContent = (s.v < 0 ? '−' : '') + compact(Math.abs(s.v));
    svgEl('text', { x: x + bw / 2, y: H - 10, 'text-anchor': 'middle', class: 'axis-label', style: nar ? 'font-size:10px' : '' }, svg).textContent = nar ? shortL[i] : s.l;
    const hit = svgEl('rect', { class: 'hit', x: m.l + band * i, y: m.t, width: band, height: ih }, svg);
    hit.addEventListener('pointermove', (e) => {
      cont.classList.add('hovering'); bars.forEach((b, j) => b.classList.toggle('on', j === i));
      showTip(`<b>${s.l}</b>${row(s.t === 'total' ? 'Total' : 'Deducción', mxn(s.v), s.t === 'total' ? 'var(--s1)' : 'var(--s4)')}${row('% de ventas', pct(Math.abs(s.v) / C.ingresosAno))}`, e.clientX, e.clientY);
    });
    hit.addEventListener('pointerleave', () => { cont.classList.remove('hovering'); bars.forEach((b) => b.classList.remove('on')); hideTip(); });
  });
  }
  renderWaterfall();
  resizers.push(renderWaterfall);
  whenVisible(cont, () => revealChart(cont));
  $('#tabla-er').innerHTML = `<tbody>${[
    ['Ventas netas', C.ingresosAno], ['(−) Costo de ventas', -C.costoVentas], ['= Utilidad bruta', C.utilidadBruta, 1],
    ['(−) Gastos de operación', -C.gastosOperacion], ['(−) Depreciación', -C.depAnual], ['= Utilidad de operación', C.utilidadOperacion, 1],
    ['(−) Gastos financieros (intereses + IVA + comisión)', -C.interesAno1], ['= Utilidad antes de impuestos', C.uai, 1], [`(−) ISR ${pct(D.tasaISR, 0)}`, -C.isr], ['= Utilidad neta', C.utilidadNeta, 1],
  ].map(([l, v, t]) => `<tr class="${t ? 'total' : 'neg'}"><td>${l}</td><td class="num">${mxn(v)}</td><td class="num">${pct(v / C.ingresosAno)}</td></tr>`).join('')}</tbody>`;

  // Simulador
  const sV = $('#s-vasos'), sP = $('#s-precio'), sC = $('#s-costo');
  sV.value = Math.round(C.vasosAno / 360);
  sP.value = (Math.round(C.precioProm * 2) / 2).toFixed(1);
  sC.value = (Math.round(C.costoProm * 2) / 2).toFixed(1);
  const fijo = C.fijoTotalMensual;
  const chartEl = $('#chart-equilibrio');
  let drawn = false;
  function sim() {
    const v = +sV.value, p = +sP.value, c = +sC.value;
    $('#o-vasos').textContent = num(v);
    $('#o-precio').textContent = mxn(p, 2);
    $('#o-costo').textContent = mxn(c, 2);
    const mu = p - c;
    const util = v * D.diasPorMes * mu - fijo;
    const eqDia = mu > 0 ? fijo / mu / D.diasPorMes : Infinity;
    $('#sim-result').innerHTML = `
      <div class="muted" style="font-size:.8rem;font-weight:700;letter-spacing:.1em;text-transform:uppercase">Utilidad mensual antes de impuestos</div>
      <div class="big ${util >= 0 ? 'pos' : 'neg'}">${util >= 0 ? '▲ ' : '▼ '}${mxn(util)}</div>
      <p>${mu <= 0 ? 'El precio no cubre el costo variable: cada vaso genera pérdida.' : `Punto de equilibrio: <b>${num(Math.ceil(eqDia))} vasos/día</b> (${mxn(eqDia * D.diasPorMes * p)} al mes). Costos fijos: ${mxn(fijo)}/mes.`}</p>`;
    const xs = Array.from({ length: 26 }, (_, i) => i * 10);
    const ing = xs.map((x) => x * D.diasPorMes * p);
    const cos = xs.map((x) => fijo + x * D.diasPorMes * c);
    const markers = [{ type: 'vline', x: v, label: `Tú: ${num(v)} vasos/día` }];
    if (mu > 0 && eqDia <= 250) markers.push({ type: 'dot', x: eqDia, y: fijo + eqDia * D.diasPorMes * c, label: `Equilibrio ${num(Math.ceil(eqDia))}` });
    const ch = lineChart(chartEl, {
      xs, xTicks: 5, height: 330, markers,
      series: [
        { name: 'Ingresos', color: 'var(--s1)', values: ing, label: 'Ingresos' },
        { name: 'Costos totales', color: 'var(--s2)', values: cos, label: 'Costos', labelBelow: true },
      ],
      xFmt: (x) => `${Math.round(x)} vasos/día`,
      xFmtShort: (x) => `${Math.round(x)}`,
      tipFn: (i) => `<b>${xs[i]} vasos/día</b>${row('Ingresos', mxn(ing[i]), 'var(--s1)')}${row('Costos totales', mxn(cos[i]), 'var(--s2)')}${row('Resultado', mxn(ing[i] - cos[i]))}`,
    });
    if (drawn) ch.draw();
    return ch;
  }
  sim();
  resizers.push(sim);
  whenVisible(chartEl, () => { drawn = true; revealChart(chartEl); });
  [sV, sP, sC].forEach((s) => s.addEventListener('input', () => { drawn = true; sim(); }));
})();

// =====================================================================
//  Menú
// =====================================================================
(() => {
  const TAG = { firma: 'De la casa', nuevo: 'Nuevo', favorito: 'Favorito', vegano: 'Vegano' };
  const price = (it) => (it.precios ? it.precios.map((x) => `$${x}`).join(' / ') : `$${it.precio}`);
  $('#menu-board').innerHTML = D.menu.map((c) => `
    <article class="menu-cat glass" data-reveal>
      <p class="kicker">${c.kicker || ''}</p>
      <h3>${c.categoria}</h3>
      <ul>${c.items.map((it) => `
        <li class="${it.tags?.includes('firma') ? 'star' : ''}">
          <span class="mi-name">${it.nombre}${(it.tags || []).map((t) => ` <em class="tag tag-${t}">${TAG[t] || t}</em>`).join('')}${it.desc ? `<small>${it.desc}</small>` : ''}</span>
          <b>${price(it)}</b>
        </li>`).join('')}
      </ul>
    </article>`).join('');
  if (D.menuPdf) { const a = $('#menu-pdf'); a.href = D.menuPdf; a.hidden = false; }
})();

// =====================================================================
//  QR para abrir en el celular
// =====================================================================
(() => {
  const url = location.href.split('#')[0];
  const make = (el, cell) => {
    if (!window.qrcode || !el) return false;
    const qr = window.qrcode(0, 'M');
    qr.addData(url);
    qr.make();
    el.innerHTML = qr.createSvgTag({ cellSize: cell, margin: 2, scalable: true });
    return true;
  };
  const tryMake = () => make($('#qr-cierre'), 4) && make($('#qr-big'), 8);
  if (!tryMake()) addEventListener('load', tryMake);
  $('#qr-url').textContent = url.replace(/^https?:\/\//, '').replace(/\/$/, '');
  const dlg = $('#qr-dialog');
  $('#qr-fab').addEventListener('click', () => { tryMake(); dlg.showModal(); });
  dlg.addEventListener('click', (e) => { if (e.target === dlg) dlg.close(); });
})();

observeReveals();
updateActive();
