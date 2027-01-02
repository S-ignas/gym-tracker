'use strict';
/* Žemėlapis. Gatvės iš OpenStreetMap (vienintelis išorinis dalykas programėlėje, leidžiamas CSP img-src), linijos piešiamos čia pat.
   Be interneto matosi tik linijos. OpenStreetMap taisyklės: nuoroda „© OpenStreetMap“ visada matoma, paveikslėlių nekaupiam ir iš anksto nesiunčiam. */
const TILE = 'https://tile.openstreetmap.org/', WORLD = 256;
const wx = b => (b + 180) / 360, wy = a => { const s = Math.sin(a * rad); return .5 - Math.log((1 + s) / (1 - s)) / (4 * Math.PI); };
const PCOL = { run: [[62, 108, 206], [232, 243, 255]], ride: [[18, 138, 120], [222, 255, 247]] };   // lėčiau, greičiau
const TR = new Map();
function trackOf(c) {
  let t = TR.get(c.route); if (t) return { ...t, c }; const P = decLine(c.route), W = new Float64Array(P.length * 2), b = [9, 9, -9, -9];
  P.forEach((p, i) => { const x = W[i * 2] = wx(p[1]), y = W[i * 2 + 1] = wy(p[0]); b[0] = Math.min(b[0], x); b[1] = Math.min(b[1], y); b[2] = Math.max(b[2], x); b[3] = Math.max(b[3], y); });
  t = { W, b, P }; TR.set(c.route, t); return { ...t, c };
}
const tracks = (sport, from) => model()[sport].filter(c => c.route && c.t >= from).map(trackOf).filter(t => t.P.length > 1);
// pradžioje rodoma vieta, kur treniruotasi paskutinį kartą, o ne visas pasaulis
function homeBox(T) { const l = T[T.length - 1].P[0], R = T[0].c.sport === 'run' ? 15000 : 50000; return boxOf(T.filter(t => metres(t.P[0], l) < R)); }
const boxOf = T => T.reduce((b, t) => [Math.min(b[0], t.b[0]), Math.min(b[1], t.b[1]), Math.max(b[2], t.b[2]), Math.max(b[3], t.b[3])], [9, 9, -9, -9]);

// vieno maršruto atkarpos su spalva pagal kilometrų tempą
function paceParts(t) {
  const c = t.c, S_ = c.splits || [], P = t.P, C = [0]; for (let i = 1; i < P.length; i++) C.push(C[i - 1] + metres(P[i - 1], P[i])); const L = C[C.length - 1], k = L / Math.max(1, c.dist * 1000), lo = Math.min(...S_), hi = Math.max(...S_), on = S_.length > 1 && hi / lo > 1.03;
  const col = j => { const s = S_[Math.min(j, S_.length - 1)], f = Math.max(0, Math.min(1, (hi - s) / (hi - lo))), [a, b] = PCOL[c.sport]; return `rgb(${a.map((v, i) => Math.round(v + (b[i] - v) * f))})`; };
  const at = m => { let i = 1; while (i < C.length - 1 && C[i] < m) i++; const f = (m - C[i - 1]) / Math.max(1e-9, C[i] - C[i - 1]); return [i, t.W[i * 2 - 2] + (t.W[i * 2] - t.W[i * 2 - 2]) * f, t.W[i * 2 - 1] + (t.W[i * 2 + 1] - t.W[i * 2 - 1]) * f]; };
  const n = Math.floor(c.dist + .001), step = c.dist > 60 ? 20 : c.dist > 24 ? 10 : c.dist > 12 ? 5 : 1, marks = []; for (let j = step; j <= n && j < c.dist - .15; j += step) { const [, x, y] = at(j * 1000 * k); marks.push([x, y, j]); }
  if (!on) return { on, marks, parts: [{ w: t.W, col: '' }] };
  const parts = []; let prev = [1, t.W[0], t.W[1]]; for (let j = 0; j < Math.ceil(c.dist); j++) { const m = Math.min(L, (j + 1) * 1000 * k), q = m >= L ? [P.length, t.W[P.length * 2 - 2], t.W[P.length * 2 - 1]] : at(m), w = [prev[1], prev[2]]; for (let i = prev[0]; i < q[0]; i++) w.push(t.W[i * 2], t.W[i * 2 + 1]); w.push(q[1], q[2]); parts.push({ w, col: col(j) }); prev = q; if (m >= L) break; }
  return { on, marks, parts };
}

function mapView(el, T, o = {}) {
  const tl = document.createElement('div'), cv = document.createElement('canvas'), g = cv.getContext('2d'), img = new Map(), v = { x: .5, y: .5, z: 4 }, one = T.length === 1 && o.one, sp = o.sport || T[0].c.sport, pp = one && paceParts(T[0]), css = getComputedStyle(document.documentElement), base = css.getPropertyValue('--' + sp).trim(); let W = 0, H = 0, tt = 0, raf = 0, sel = null, anim = 0, pr = -1, pf = 0;
  tl.className = 'mtl'; el.prepend(tl, cv);
  const S_ = () => WORLD * 2 ** v.z, X = x => (x - v.x) * S_() + W / 2, Y = y => (y - v.y) * S_() + H / 2;
  const fit = (b, pad = o.pad || [26, 26, 26, 26]) => { const w = W - pad[1] - pad[3], h = H - pad[0] - pad[2]; v.z = Math.max(2, Math.min(16.5, Math.log2(Math.min(w / Math.max(b[2] - b[0], 1e-9), h / Math.max(b[3] - b[1], 1e-9)) / WORLD))); const s = S_(); v.x = (b[0] + b[2]) / 2 + (pad[1] - pad[3]) / 2 / s; v.y = (b[1] + b[3]) / 2 + (pad[2] - pad[0]) / 2 / s; };
  const home = () => T.length ? fit(one ? o.hi ? boxOf([o.hi]) : T[0].b : homeBox(T)) : (v.z = 14.2, v.x = wx(o.center[1]), v.y = wy(o.center[0]));
  function tiles(load) {
    const z = Math.max(0, Math.min(19, Math.ceil(v.z - (devicePixelRatio > 1 ? .3 : .5)))), n = 2 ** z, s = S_() / n, x0 = Math.floor((v.x - W / 2 / S_()) * n), x1 = Math.floor((v.x + W / 2 / S_()) * n), y0 = Math.max(0, Math.floor((v.y - H / 2 / S_()) * n)), y1 = Math.min(n - 1, Math.floor((v.y + H / 2 / S_()) * n)), need = new Set();
    for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) { const k = z + '/' + x + '/' + y; need.add(k); if (load && !img.has(k)) { const i = new Image(); i.referrerPolicy = 'strict-origin-when-cross-origin'; i.alt = ''; i.decoding = 'async'; i.draggable = false; i.onload = () => { i.className = 'on'; i.ok = 1; clean(); }; i.onerror = () => { i.remove(); i.ok = 2; clean(); }; i.src = `${TILE}${z}/${(x % n + n) % n}/${y}.png`; img.set(k, i); tl.appendChild(i); } }
    img.forEach((i, k) => { const [a, b, c] = k.split('/').map(Number), q = S_() / 2 ** a; i.style.zIndex = a === z ? 1 : 0; i.style.width = i.style.height = Math.ceil(q + .5) + 'px'; i.style.transform = `translate(${X(b / 2 ** a).toFixed(1)}px,${Y(c / 2 ** a).toFixed(1)}px)`; });
    clean.need = need;
  }
  function clean() { const N = clean.need; if (!N || ![...N].every(k => img.has(k) && img.get(k).ok)) return; img.forEach((i, k) => { if (!N.has(k)) { i.remove(); img.delete(k); } }); }
  const path = w => { g.beginPath(); for (let i = 0; i < w.length; i += 2) { const x = X(w[i]), y = Y(w[i + 1]); i ? g.lineTo(x, y) : g.moveTo(x, y); } };
  const dot = (x, y, r, f, s) => { g.beginPath(); g.arc(X(x), Y(y), r, 0, 7); g.fillStyle = f; g.fill(); if (s) { g.lineWidth = 2.5; g.strokeStyle = s; g.stroke(); } };
  function lines() {
    const d = Math.min(3, devicePixelRatio || 1); if (cv.width !== Math.round(W * d) || cv.height !== Math.round(H * d)) { cv.width = Math.round(W * d); cv.height = Math.round(H * d); } g.setTransform(d, 0, 0, d, 0, 0); g.clearRect(0, 0, W, H); g.lineJoin = g.lineCap = 'round';
    const s = S_(), a = [v.x - W / 2 / s, v.y - H / 2 / s, v.x + W / 2 / s, v.y + H / 2 / s], seen = t => t.b[0] < a[2] && t.b[2] > a[0] && t.b[1] < a[3] && t.b[3] > a[1];
    if (one) { const t = T[0], w = t.W, e = w.length; path(w); g.lineWidth = 9; g.strokeStyle = 'rgba(8,12,24,.72)'; g.stroke(); if (o.hi) { path(w); g.lineWidth = 4; g.strokeStyle = base; g.globalAlpha = .55; g.stroke(); g.globalAlpha = 1; path(o.hi.W); g.lineWidth = 6; g.strokeStyle = '#fff'; g.stroke(); dot(o.hi.W[0], o.hi.W[1], 6.5, '#fff', 'rgba(8,12,24,.8)'); dot(o.hi.W[o.hi.W.length - 2], o.hi.W[o.hi.W.length - 1], 6.5, base, '#fff'); return; }
      if (pr >= 0) { path(w); g.lineWidth = 4; g.strokeStyle = base; g.globalAlpha = .35; g.stroke(); g.globalAlpha = 1; const C = cum(), m = C[C.length - 1] * pr, h = [w[0], w[1]]; let i = 1; while (i < C.length - 1 && C[i] < m) { h.push(w[i * 2], w[i * 2 + 1]); i++; } const f = clamp((m - C[i - 1]) / Math.max(1e-9, C[i] - C[i - 1]), 0, 1), x = w[i * 2 - 2] + (w[i * 2] - w[i * 2 - 2]) * f, y = w[i * 2 - 1] + (w[i * 2 + 1] - w[i * 2 - 1]) * f; h.push(x, y); path(h); g.lineWidth = 5; g.strokeStyle = '#fff'; g.stroke(); dot(x, y, 8, base, '#fff'); return; }
      pp.parts.forEach(q => { path(q.w); g.lineWidth = 4.5; g.strokeStyle = q.col || base; g.stroke(); });
      if (o.live) { g.font = '600 11px "Hanken Grotesk",system-ui,sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; let lx = -99, ly = -99; pp.marks.forEach(([x, y, n]) => { const px = X(x), py = Y(y); if (Math.hypot(px - lx, py - ly) < 26) return; lx = px; ly = py; dot(x, y, 9.5, '#0d111b', 'rgba(255,255,255,.75)'); g.fillStyle = '#fff'; g.fillText(n, px, py + .5); }); }
      dot(w[e - 2], w[e - 1], 6.5, base, '#fff'); dot(w[0], w[1], 6.5, '#fff', 'rgba(8,12,24,.8)'); return; }
    if (o.over) { o.over(g, X, Y, dot, base); return; }
    // dažniau bėgtos vietos šviesesnės, nes linijos dedasi viena ant kitos
    g.globalCompositeOperation = 'lighter'; g.lineWidth = v.z > 13 ? 3.5 : 2.5; g.strokeStyle = base; g.globalAlpha = T.length > 60 ? .4 : T.length > 12 ? .5 : .75; T.forEach(t => { if (t === sel || !seen(t)) return; path(t.W); g.stroke(); });
    g.globalCompositeOperation = 'source-over'; g.globalAlpha = 1; if (sel) { path(sel.W); g.lineWidth = 9; g.strokeStyle = 'rgba(8,12,24,.8)'; g.stroke(); g.lineWidth = 4.5; g.strokeStyle = '#fff'; g.stroke(); dot(sel.W[0], sel.W[1], 6, '#fff', 'rgba(8,12,24,.8)'); }
  }
  let CU = null; const cum = () => { if (!CU) { const P = T[0].P; CU = [0]; for (let i = 1; i < P.length; i++) CU.push(CU[i - 1] + metres(P[i - 1], P[i])); } return CU; };
  // maršruto peržiūra: taškas juda tokiu greičiu, kokiu bėgai
  function play() { cancelAnimationFrame(pf); if (pr >= 0 && pr < 1) { pr = -1; o.tick && o.tick(-1); draw(); return; } const c = T[0].c, S_ = Math.min(16000, 6000 + c.dist * 500), t0 = performance.now(), L = c.dist * 1000, N = 200, A = Array.from({ length: N + 1 }, (_, i) => secAt(c, L * i / N)), end = A[N]; const f = t => { if (!el.isConnected) return; const p = Math.min(1, (t - t0) / S_), s = p * end; let i = 1; while (i < N && A[i] < s) i++; pr = (i - 1 + clamp((s - A[i - 1]) / Math.max(1e-6, A[i] - A[i - 1]), 0, 1)) / N; o.tick && o.tick(pr, s); draw(); if (p < 1) pf = requestAnimationFrame(f); else setTimeout(() => { if (pr === 1 || p === 1) { pr = -1; o.tick && o.tick(-1); draw(); } }, 1200); }; pf = requestAnimationFrame(f); }
  const draw = now => { cancelAnimationFrame(raf); raf = requestAnimationFrame(() => { if (!el.isConnected) return; tiles(now === true); lines(); }); clearTimeout(tt); if (now !== true) tt = setTimeout(() => { if (el.isConnected) { tiles(true); } }, 140); };
  const zoom = (k, px = W / 2, py = H / 2) => { const s = S_(), ax = v.x + (px - W / 2) / s, ay = v.y + (py - H / 2) / s; v.z = Math.max(2, Math.min(18.5, v.z + k)); const q = S_(); v.x = ax - (px - W / 2) / q; v.y = ay - (py - H / 2) / q; };
  const glide = (k, px, py) => { cancelAnimationFrame(anim); if (matchMedia('(prefers-reduced-motion:reduce)').matches) { zoom(k, px, py); draw(); return; } const t0 = performance.now(); let done = 0; const f = t => { const p = Math.min(1, (t - t0) / 200), e = 1 - (1 - p) ** 3; zoom(k * (e - done), px, py); done = e; draw(); if (p < 1 && el.isConnected) anim = requestAnimationFrame(f); }; anim = requestAnimationFrame(f); };
  const size = () => { const w = el.clientWidth, h = el.clientHeight; if (!w || !h || (w === W && h === H)) return; const first = !W; W = w; H = h; if (first || !o.live) home(); draw(first); };
  new ResizeObserver(size).observe(el); size();
  if (o.live) {
    const pt = new Map(); let mv = 0, tap = 0, tx = 0, ty = 0; const pos = e => { const r = el.getBoundingClientRect(); return [e.clientX - r.left, e.clientY - r.top]; };
    cv.addEventListener('pointerdown', e => { cancelAnimationFrame(anim); try { cv.setPointerCapture(e.pointerId); } catch (x) {} if (!pt.size) mv = 0; pt.set(e.pointerId, pos(e)); if (pt.size > 1) mv = 99; });
    cv.addEventListener('pointermove', e => { const a = pt.get(e.pointerId); if (!a) return; const b = pos(e), s = S_(); if (pt.size === 1) { mv += Math.hypot(b[0] - a[0], b[1] - a[1]); if (mv < 6) return; v.x -= (b[0] - a[0]) / s; v.y -= (b[1] - a[1]) / s; } else { const c = [...pt].find(([k]) => k !== e.pointerId)[1], d0 = Math.hypot(a[0] - c[0], a[1] - c[1]), d1 = Math.hypot(b[0] - c[0], b[1] - c[1]), m0 = [(a[0] + c[0]) / 2, (a[1] + c[1]) / 2], m1 = [(b[0] + c[0]) / 2, (b[1] + c[1]) / 2]; v.x -= (m1[0] - m0[0]) / s; v.y -= (m1[1] - m0[1]) / s; if (d0 > 8 && d1 > 8) zoom(Math.log2(d1 / d0), m1[0], m1[1]); } v.y = Math.max(0, Math.min(1, v.y)); pt.set(e.pointerId, b); draw(); });
    const up = e => { if (!pt.delete(e.pointerId) || e.type !== 'pointerup' || pt.size || mv >= 6) return; const [x, y] = pos(e), n = Date.now(); if (!o.tap && n - tap < 320 && Math.hypot(x - tx, y - ty) < 30) { tap = 0; glide(1, x, y); return; } tap = n; tx = x; ty = y; if (o.tap) { const s = S_(), a = v.x + (x - W / 2) / s, b = v.y + (y - H / 2) / s; o.tap(Math.atan(Math.sinh(Math.PI * (1 - 2 * b))) / rad, a * 360 - 180); } if (o.pick && !one) { sel = near(x, y); o.pick(sel); draw(); } };
    cv.addEventListener('pointerup', up); cv.addEventListener('pointercancel', up);
    el.addEventListener('wheel', e => { e.preventDefault(); const [x, y] = pos(e); zoom(Math.max(-.6, Math.min(.6, -e.deltaY * (e.ctrlKey ? .012 : .003))), x, y); draw(); }, { passive: false });
  }
  const near = (x, y) => { let best = null, d = 20; for (let i = T.length - 1; i >= 0; i--) { const w = T[i].W; for (let j = 2; j < w.length; j += 2) { const ax = X(w[j - 2]), ay = Y(w[j - 1]), bx = X(w[j]), by = Y(w[j + 1]), L = (bx - ax) ** 2 + (by - ay) ** 2, u = L ? Math.max(0, Math.min(1, ((x - ax) * (bx - ax) + (y - ay) * (by - ay)) / L)) : 0, q = Math.hypot(x - ax - u * (bx - ax), y - ay - u * (by - ay)); if (q < d - .5) { d = q; best = T[i]; } } } return best; };
  return { play, draw: () => draw(), go: p => { v.x = wx(p[1]); v.y = wy(p[0]); v.z = Math.max(v.z, 14.5); draw(); }, center: () => [Math.atan(Math.sinh(Math.PI * (1 - 2 * v.y))) / rad, v.x * 360 - 180], fitP: P => { const X_ = P.map(p => wx(p[1])), Y_ = P.map(p => wy(p[0])); fit([Math.min(...X_), Math.min(...Y_), Math.max(...X_), Math.max(...Y_)]); draw(); }, zoom: k => glide(k), home: () => { sel = null; o.pick && o.pick(null); home(); draw(); } };
}

/* ---------- mažas žemėlapis puslapyje: paspaudus atsidaro didelis ---------- */
const OSM = '<a class="osm" href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener">© OpenStreetMap</a>';
const mapBox = (d, cls = '') => `<div class="map ${cls}" data-map="${esc(d)}">${d.startsWith('sg:') ? '' : `<button type="button" class="mopen" data-a="mapOpen" data-d="${esc(d)}"><span>${ic('map')}Atidaryti</span></button>`}${OSM}</div>`;
// „all:run“ – visi, „c:<raktas>“ – vienas, „fin“ – ką tik baigta treniruotė
// „rt:<id>“ – suplanuotas maršrutas, „sl:<id>“ – atkarpa, „sg:<raktas>:<nuo>:<iki>“ – atkarpos kūrimas
const lineTrack = (line, sport, m) => trackOf({ route: line, sport, dist: m / 1000, sec: 1 });
const mapTracks = d => d.startsWith('rt:') ? (r => r ? [lineTrack(r.line, r.sport, r.km * 1000)] : [])(routes().find(r => r.id === d.slice(3))) : d.startsWith('sl:') ? (s => s ? [lineTrack(s.line, s.sport, s.m)] : [])(segs().find(s => s.id === d.slice(3))) : d.startsWith('sg:') ? [trackOf(recOf(d.split(':')[1]))] : d.startsWith('all:') ? tracks(d.slice(4), since(d.slice(4))) : d === 'fin' ? REC.fin && REC.fin.route ? [trackOf(REC.fin)] : [] : (c => c && c.route ? [trackOf(c)] : [])(model().cardio.find(c => c.k === d.slice(2)));
function mapsOn(root) { root.querySelectorAll('.map[data-map]').forEach(el => { const T = mapTracks(el.dataset.map); const d = el.dataset.map, [, k, a, b] = d.split(':'); if (T.length) mapView(el, T, { one: !d.startsWith('all:'), ...(d.startsWith('sg:') ? { hi: lineTrack(encLine(cutLine(recOf(k), +a, +b)), T[0].c.sport, 1) } : {}) }); else el.remove(); }); }
const mapd = () => document.getElementById('mapd');
let MV = null;
function openMap(d) {
  const T = mapTracks(d), all = d.startsWith('all:'), m = mapd(); if (!T.length) return; const s = SP[T[0].c.sport], km = T.reduce((a, t) => a + t.c.dist, 0);
  const real = !all && /^(c:|fin)/.test(d), info = c => `<b>${fd(c.t)}</b><span>${kmF(c.sport, c.dist)}, ${hms(c.sec)}, ${paceTxt(c)}</span>`;
  m.innerHTML = `<div class="map"></div><button type="button" class="ib mx" data-a="mapClose" aria-label="Uždaryti žemėlapį">${ic('x')}</button><div class="mz"><button type="button" data-a="mapZ" data-s="1" aria-label="Priartinti">${ic('plus')}</button><button type="button" data-a="mapZ" data-s="-1" aria-label="Atitolinti">${ic('minus')}</button><button type="button" data-a="mapHome" aria-label="Rodyti visą maršrutą">${ic('fit')}</button>${real ? `<button type="button" data-a="mapPlay" aria-label="Peržiūrėti judėjimą">${ic('play')}</button>` : ''}</div><div class="mcard" role="status"></div>${OSM}`;
  const card = m.querySelector('.mcard'), base = all ? `<div><b>${cnt(T.length, s.one, s.few, s.many)}, ${int(km)} km</b><span>${T.length > 1 ? 'Kur šviesiau, ten buvai dažniau. Paliesk liniją.' : 'Paliesk liniją.'}</span></div>` : !real ? `<div><b>${esc((d.startsWith('rt:') ? routes() : segs()).find(x => x.id === d.slice(3)).name)}</b><span>${lt(T[0].c.dist, 1)} km</span></div>` : `<div>${info(T[0].c)}${paceParts(T[0]).on ? `<span class="pleg">lėčiau<i style="background:linear-gradient(90deg,rgb(${PCOL[T[0].c.sport][0]}),rgb(${PCOL[T[0].c.sport][1]}))"></i>greičiau</span>` : ''}</div>`;
  card.innerHTML = base; if (!m.open) m.showModal();
  MV = mapView(m.querySelector('.map'), T, { live: 1, one: !all, pad: [84, 34, 120, 34], tick: (p, s) => { if (p < 0) { card.innerHTML = base; return; } card.innerHTML = `<div><b>${lt(T[0].c.dist * p, 2)} km</b><span>${hms(s)}</span></div>`; }, pick: t => { card.innerHTML = t ? `<div>${info(t.c)}</div>${t.c.k ? btn('mapGo', 'Atidaryti', { c: 'sm', d: t.c.k, x: 'type="button"' }) : ''}` : base; } });
}
const mapA = { mapOpen: el => openMap(el.dataset.d), mapClose: () => mapd().close(), mapZ: el => MV && MV.zoom(+el.dataset.s), mapHome: () => MV && MV.home(), mapGo: el => { mapd().close(); A.cardioEdit(el); } };
