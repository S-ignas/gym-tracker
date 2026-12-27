'use strict';
/* Grafikai: vienas grafikas atsako į vieną klausimą ir turi vieną ašį.
   Viršuje visada parašyta, ką matai; palietus rodomas pasirinktas taškas. */
let CH = [];
const chart = (fn, cls = '') => { CH.push(fn); return `<div class="chart ${cls}" data-ch="${CH.length - 1}"></div>`; };
const drawAll = root => (root || document).querySelectorAll('[data-ch]').forEach(el => { const w = el.clientWidth; if (w > 40 && el._w !== w) { el._w = w; CH[+el.dataset.ch]?.(el, w); } });
const chartRO = new ResizeObserver(es => es.forEach(e => { const el = e.target; if (el.isConnected) drawAll(el.parentNode); }));
const watchCharts = root => { drawAll(root); root.querySelectorAll('[data-ch]').forEach(el => chartRO.observe(el)); };

function ticks(lo, hi, n = 4, steps = [1, 2, 2.5, 5, 10]) {
  if (hi - lo < 1e-9) { hi += 1; lo -= 1; }
  const raw = (hi - lo) / n, mag = Math.pow(10, Math.floor(Math.log10(raw))), st = steps.map(s => s * mag).find(s => s >= raw) || 10 * mag;
  const a = Math.floor(lo / st + 1e-9) * st, out = []; for (let v = a; v < hi + st * .999; v += st) out.push(+v.toFixed(6));
  return out;
}
const paceTicks = (lo, hi) => { const st = [10, 15, 20, 30, 60, 120].find(s => (hi - lo) / s <= 4) || 300, out = []; for (let v = Math.floor(lo / st) * st; v < hi + st; v += st) out.push(v); return out; };
function readout(el, big, small) {
  let r = el.querySelector('.read'); if (!r) { el.innerHTML = '<div class="read"><b></b><span></span></div><div class="plot"></div>'; r = el.querySelector('.read'); }
  const m = String(big).match(/^([\d\s.,:+−×%\u00a0-]*[\d%])(.*)$/); r.children[0].textContent = m ? m[1] : big;
  if (m && m[2].trim()) { const u = document.createElement('i'); u.textContent = m[2].trim(); r.children[0].append(u); }
  r.children[1].textContent = small;
}
const txtW = s => String(s).length * 6.6;

/* Linija laike. pts: [{t, y, big, small}], avg: [y...] išlyginta linija */
function lineChart(el, W, o) {
  const P = o.pts, H = o.h || (W > 560 ? 230 : 190), last = P[P.length - 1];
  readout(el, last.big, last.small);
  const vals = P.map(p => p.y).concat(o.avg || [], o.goal != null ? [o.goal] : []);
  let lo = Math.min(...vals), hi = Math.max(...vals); const pad = Math.max((hi - lo) * .08, o.pad || .5); lo -= pad; hi += pad;
  const T = o.pace ? paceTicks(lo, hi) : ticks(lo, hi, 3), y0 = T[0], y1 = T[T.length - 1];
  const L = Math.max(...T.map(v => txtW(o.f(v)))) + 10, R = 14, top = 14, bot = 24, iw = W - L - R, ih = H - top - bot;
  const t0 = P[0].t, t1 = Math.max(last.t, t0 + DAY), X = t => L + 6 + (t - t0) / (t1 - t0) * (iw - 12);
  const Y = v => { const q = (v - y0) / (y1 - y0); return top + (o.inv ? q : 1 - q) * ih; };
  let s = '';
  T.forEach(v => { s += `<line class="gr" x1="${L}" x2="${W - R}" y1="${Y(v)}" y2="${Y(v)}"/><text class="ax" x="${L - 8}" y="${Y(v) + 4}" text-anchor="end">${o.f(v)}</text>`; });
  s += timeAxis(t0, t1, X, H, L, W - R);
  const gap = (o.gap || 50) * DAY;
  const path = ys => { let d = ''; P.forEach((p, i) => { d += (i && p.t - P[i - 1].t <= gap && !(o.cut && P[i - 1].t < o.cut && p.t >= o.cut) ? 'L' : 'M') + X(p.t).toFixed(1) + ' ' + Y(ys[i]).toFixed(1); }); return d; };
  const main = o.avg || P.map(p => p.y);
  const D = path(main); s += `<path class="ln gw" style="stroke:${o.col}" d="${D}"/><path class="ln gw2" style="stroke:${o.col}" d="${D}"/><path class="ln" style="stroke:${o.col}" d="${D}"/>`;
  const r = P.length > 70 ? 2 : P.length > 35 ? 2.6 : 3.4;
  P.forEach((p, i) => { s += `<circle class="pt${o.avg ? ' soft' : ''}" cx="${X(p.t).toFixed(1)}" cy="${Y(p.y).toFixed(1)}" r="${i === P.length - 1 ? 5 : r}" style="fill:${o.col}"/>`; });
  if (o.mark != null && P[o.mark] && P.length > 3) {
    const p = P[o.mark], x = X(p.t), above = Y(p.y) > top + 18, w = txtW('rekordas') / 2;
    s += `<circle class="rg" cx="${x}" cy="${Y(p.y)}" r="7.5"/><text class="lb" x="${Math.max(L + w, Math.min(W - R - w, x))}" y="${above ? Y(p.y) - 13 : Y(p.y) + 22}" text-anchor="middle">${o.markTxt || 'rekordas'}</text>`;
  }
  s += `<g class="cur" hidden><line y1="${top}" y2="${H - bot}"/><circle r="6" style="fill:${o.col}"/></g>`;
  const box = el.querySelector('.plot'); box.innerHTML = `<svg width="${W}" height="${H}" role="img" aria-label="${esc(o.label || '')}">${s}</svg>`;
  hover(el, box, x => { let b = 0, d = 1e9; P.forEach((p, i) => { const q = Math.abs(X(p.t) - x); if (q < d) { d = q; b = i; } }); return b; }, i => {
    const g = box.querySelector('.cur'); if (i == null) { g.setAttribute('hidden', ''); readout(el, last.big, last.small); return; }
    const p = P[i]; g.removeAttribute('hidden'); g.firstChild.setAttribute('x1', X(p.t)); g.firstChild.setAttribute('x2', X(p.t)); g.lastChild.setAttribute('cx', X(p.t)); g.lastChild.setAttribute('cy', Y(p.y));
    readout(el, p.big, p.small);
  });
}
function timeAxis(t0, t1, X, H, L, Rr) {
  const days = (t1 - t0) / DAY; let s = '', prev = -99;
  if (days < 45) {
    const n = Math.max(2, Math.min(5, Math.floor((Rr - L) / 70)));
    for (let i = 0; i < n; i++) { const t = t0 + (t1 - t0) * i / (n - 1), x = X(t); s += `<text class="ax" x="${x}" y="${H - 6}" text-anchor="${i === 0 ? 'start' : i === n - 1 ? 'end' : 'middle'}">${MONS[new Date(t).getMonth()]} ${new Date(t).getDate()}</text>`; }
    return s;
  }
  const max = Math.max(3, Math.floor((Rr - L) / 62)), months = days / 30.4, st = [1, 2, 3, 6, 12].find(k => months / k <= max) || 12;
  const d = new Date(t0); d.setDate(1); d.setHours(0, 0, 0, 0); d.setMonth(d.getMonth() + 1);
  while (d.getMonth() % st) d.setMonth(d.getMonth() + 1);
  for (; d.getTime() <= t1; d.setMonth(d.getMonth() + st)) {
    const x = X(d.getTime()), y = d.getMonth() === 0, tx = y ? String(d.getFullYear()) : MONS[d.getMonth()];
    if (x - prev < 34 || x > Rr - 10) continue; prev = x;
    s += `<text class="ax${y ? ' yr' : ''}" x="${x}" y="${H - 6}" text-anchor="middle">${tx}</text>`;
  }
  return s;
}
/* Stulpeliai. bars: [{v, tick, big, small, now}] */
function barChart(el, W, o) {
  const B = o.bars, H = o.h || (W > 560 ? 210 : 172), def = o.def != null ? o.def : B.length - 1;
  readout(el, B[def].big, B[def].small);
  const hi = Math.max(1, ...B.map(b => b.v), o.goal || 0), T = ticks(0, hi, 3, o.whole ? [1, 2, 5, 10] : undefined).filter(v => !o.whole || Number.isInteger(v)), y1 = Math.max(T[T.length - 1], 1);
  const L = Math.max(...T.map(v => txtW(o.f(v)))) + 10, R = 4, top = 16, bot = 24, iw = W - L - R, ih = H - top - bot, bw = iw / B.length, w = Math.max(2, Math.min(24, bw - Math.max(2, bw * .28)));
  const Y = v => top + (1 - v / y1) * ih; let s = '', prev = -99;
  T.forEach(v => { s += `<line class="gr" x1="${L}" x2="${W - R}" y1="${Y(v)}" y2="${Y(v)}"/><text class="ax" x="${L - 8}" y="${Y(v) + 4}" text-anchor="end">${o.f(v)}</text>`; });
  const gid = 'g' + Math.random().toString(36).slice(2, 8); s += `<linearGradient id="${gid}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" style="stop-color:${o.col}"/><stop offset="1" style="stop-color:${o.col};stop-opacity:.5"/></linearGradient>`;
  let mx = 0; B.forEach((b, i) => { if (b.v > B[mx].v) mx = i; });
  B.forEach((b, i) => {
    const x = L + bw * i + (bw - w) / 2, y = Y(b.v), h = Y(0) - y, r = Math.min(4, w / 2, h);
    if (b.v > 0) s += `<path class="bar" data-i="${i}" fill="url(#${gid})" d="M${x} ${y + h}V${y + r}Q${x} ${y} ${x + r} ${y}H${x + w - r}Q${x + w} ${y} ${x + w} ${y + r}V${y + h}Z"/>`;
    if (b.v > 0 && (i === mx || (i === B.length - 1 && Math.abs(i - mx) * bw > 30))) s += `<text class="lb" x="${Math.min(W - R - txtW(o.f(b.v)) / 2, x + w / 2)}" y="${y - 6}" text-anchor="middle">${o.f(b.v)}</text>`;
    if (b.tick) { const cx = x + w / 2; if (cx - prev > Math.max(30, txtW(b.tick) + 6)) { prev = cx; s += `<text class="ax${/^\d{4}$/.test(b.tick) ? ' yr' : ''}" x="${Math.min(cx, W - R - txtW(b.tick) / 2)}" y="${H - 6}" text-anchor="middle">${b.tick}</text>`; } }
  });
  if (o.goal) s += `<line class="goal" x1="${L}" x2="${W - R}" y1="${Y(o.goal)}" y2="${Y(o.goal)}"/><text class="gl" x="${L + 4}" y="${Y(o.goal) - 6}">tikslas ${o.f(o.goal)}</text>`;
  const box = el.querySelector('.plot'); box.innerHTML = `<svg width="${W}" height="${H}" role="img" aria-label="${esc(o.label || '')}">${s}</svg>`;
  hover(el, box, x => Math.max(0, Math.min(B.length - 1, Math.floor((x - L) / bw))), i => {
    box.querySelectorAll('.bar').forEach(p => p.classList.toggle('dim', i != null && +p.dataset.i !== i));
    const b = B[i == null ? def : i]; readout(el, b.big, b.small);
  });
}
function hover(el, box, pick, show) {
  const at = ev => show(pick(ev.clientX - box.getBoundingClientRect().left));
  box.onpointerdown = at; box.onpointermove = ev => { if (ev.pointerType === 'mouse' || ev.buttons) at(ev); };
  box.onpointerleave = ev => { if (ev.pointerType === 'mouse') show(null); };
}
function spark(ys, col, w = 64, h = 26) {
  if (ys.length < 2) return `<svg class="spark" width="${w}" height="${h}" aria-hidden="true"></svg>`;
  const lo = Math.min(...ys), hi = Math.max(...ys), k = hi - lo || 1, X = i => 3 + i / (ys.length - 1) * (w - 8), Y = v => 4 + (1 - (v - lo) / k) * (h - 8);
  return `<svg class="spark" width="${w}" height="${h}" aria-hidden="true"><path d="${ys.map((v, i) => (i ? 'L' : 'M') + X(i).toFixed(1) + ' ' + (hi === lo ? h / 2 : Y(v)).toFixed(1)).join('')}" style="stroke:${col}"/><circle cx="${X(ys.length - 1)}" cy="${hi === lo ? h / 2 : Y(ys[ys.length - 1])}" r="3" style="fill:${col}"/></svg>`;
}

/* Savaitė kaip štanga: kiekviena treniruotė yra diskas, didesnė treniruotė – didesnis diskas */
function barbell(el, W, w, low) {
  const days = sessionsByDay(), now = day0(Date.now()), vol = d => d.gym.reduce((a, l) => a + volume(l, exOf(l.ex) || {}), 0);
  const all = [...days.values()].filter(d => d.t > now - 120 * DAY), mv = Math.max(1, ...all.map(vol));
  const big = W > 600, H = low ? 122 : big ? 226 : 168, full = low ? 86 : big ? 176 : 126, x0 = big ? 40 : 20, cw = (W - x0 * 2) / 7, cy = full / 2 + 4, pw = Math.max(16, Math.min(38, cw * .42));
  let s = `<rect x="4" y="${cy - 5}" width="${W - 8}" height="10" rx="5" class="rod"/><rect x="4" y="${cy - 5}" width="${W - 8}" height="3" rx="1.5" class="rodl"/><rect x="0" y="${cy - 14}" width="10" height="28" rx="4" class="cap"/><rect x="${W - 10}" y="${cy - 14}" width="10" height="28" rx="4" class="cap"/>`;
  for (let i = 0; i < 7; i++) {
    const t = addDays(w, i), d = days.get(day0(t)), cx = x0 + cw * (i + .5), items = [];
    if (d) {
      if (d.gym.length) items.push(['gym', .55 + .45 * Math.min(1, vol(d) / mv)]);
      if (d.run.length) items.push(['run', .4 + .6 * Math.min(1, d.run.reduce((a, c) => a + c.dist, 0) / 18)]);
      if (d.ride.length) items.push(['ride', .4 + .6 * Math.min(1, d.ride.reduce((a, c) => a + c.dist, 0) / 110)]);
      if (d.swim.length) items.push(['swim', .4 + .6 * Math.min(1, d.swim.reduce((a, c) => a + c.dist, 0) / 3)]);
    }
    const q0 = items.length > 1 ? Math.min(pw, (cw - 8) / items.length - 3) : pw, tw = items.length * q0 + (items.length - 1) * 3; let g = '';
    items.forEach(([k, q], j) => { const h = full * q, x = cx - tw / 2 + j * (q0 + 3), y = cy - h / 2, sw = q0 * .3; g += `<g class="plate ${k}"><rect x="${x}" y="${y}" width="${q0}" height="${h}" rx="${q0 * .26}"/><path class="sh" d="M${x + q0 - sw} ${y}h${sw - q0 * .26}q${q0 * .26} 0 ${q0 * .26} ${q0 * .26}V${y + h - q0 * .26}q0 ${q0 * .26} ${-q0 * .26} ${q0 * .26}h${-(sw - q0 * .26)}z"/><rect class="hi" x="${x + q0 * .17}" y="${y + 9}" width="${Math.max(2, q0 * .11)}" height="${h - 18}" rx="1.5"/></g>`; });
    const td = t === now;
    if (!items.length) g = `<circle cx="${cx}" cy="${cy}" r="${td ? 9 : 3}" class="${td ? 'tod' : 'rest'}"/>`;
    const lbl = items.length ? `${WD[new Date(t).getDay()]}: ${items.map(x => ({ gym: 'salė', run: 'bėgimas', ride: 'dviratis', swim: 'plaukimas' })[x[0]]).join(', ')}` : '';
    s += `<g ${items.length ? `class="hit" data-a="day" data-t="${t}" role="button" tabindex="0" aria-label="${lbl}"` : ''}><rect x="${cx - cw / 2}" y="0" width="${cw}" height="${H}" fill="transparent"/>${g}<text x="${cx}" y="${H - 8}" text-anchor="middle" class="${td ? 'dl td' : 'dl'}">${WDS[i]}</text></g>`;
  }
  el.innerHTML = `<svg class="barbell" width="${W}" height="${H}" role="group" aria-label="Savaitės treniruotės">${s}</svg>`;
}
/* Kalendorius: stulpelis yra savaitė, langelis yra diena */
function calendar(el, W) {
  const cell = W > 700 ? 15 : 14, g = 3, L = 22, n = Math.min(53, Math.floor((W - L) / (cell + g))), days = sessionsByDay(), now = day0(Date.now()), w1 = week0(now), start = addDays(w1, -7 * (n - 1));
  let s = '', glow = '', pm = -1, px = -99;
  [0, 2, 4, 6].forEach(i => { s += `<text class="ax" x="0" y="${22 + i * (cell + g) + cell - 3}">${WDS[i]}</text>`; });
  for (let c = 0; c < n; c++) for (let r = 0; r < 7; r++) {
    const t = day0(addDays(start, c * 7 + r)); if (t > now) continue;
    const x = L + c * (cell + g), y = 20 + r * (cell + g), d = days.get(t), dt = new Date(t);
    if (r === 0 && dt.getMonth() !== pm) { pm = dt.getMonth(); if (x - px > 30 && x < W - 24) { px = x; s += `<text class="ax${pm === 0 ? ' yr' : ''}" x="${x}" y="11">${pm === 0 ? dt.getFullYear() : MONS[pm]}</text>`; } }
    const k = d ? ['gym', 'run', 'ride', 'swim'].filter(q => d[q].length) : [], r0 = cell / 2 - .5, X = x + cell / 2, Y = y + cell / 2;
    if (!k.length) { s += `<circle cx="${X}" cy="${Y}" r="${r0 - 2.5}" class="cc"/>`; continue; }
    glow += `<circle cx="${X}" cy="${Y}" r="${r0 + 2.5}" class="f-${k[0]}"/>`;
    let c1 = `<circle cx="${X}" cy="${Y}" r="${r0}" class="f-${k[0]}"/>`;
    if (k.length > 1) c1 += `<path d="M${X - r0} ${Y}a${r0} ${r0} 0 0 0 ${2 * r0} 0z" class="f-${k[1]}"/>`;
    s += `<g class="hit" data-a="day" data-t="${t}"><title>${fd(t)}</title><rect x="${x - 1}" y="${y - 1}" width="${cell + 2}" height="${cell + 2}" fill="transparent"/>${c1}</g>`;
  }
  el.innerHTML = `<svg width="${W}" height="${20 + 7 * (cell + g)}" role="img" aria-label="Treniruočių kalendorius"><g class="gwc">${glow}</g>${s}</svg>`;
}

/* Maža linija be ašių: tik kryptis */
function trace(el, W, P, col) {
  const H = 64, a = P[0].t, b = P[P.length - 1].t, ys = P.map(p => p.y), lo = Math.min(...ys), hi = Math.max(...ys), X = t => 5 + (t - a) / Math.max(1, b - a) * (W - 12), Y = v => hi === lo ? H / 2 : H - 8 - (v - lo) / (hi - lo) * (H - 18), d = P.map((p, i) => (i ? 'L' : 'M') + X(p.t).toFixed(1) + ' ' + Y(p.y).toFixed(1)).join('');
  el.innerHTML = `<svg width="${W}" height="${H}" aria-hidden="true" style="display:block"><path class="ln" style="stroke:${col}" d="${d}"/><circle cx="${X(b)}" cy="${Y(ys[ys.length - 1])}" r="4" style="fill:${col}"/></svg>`;
}

/* Metai: kiekviena treniruotė yra švytintis taškas. Kuo daugiau padarei, tuo jis didesnis ir aukščiau */
function season(el, W, small) {
  const now = Date.now(), t0 = day0(addDays(now, -365)), m = model(), P = [], big = W > 700, H = small ? 168 : big ? 380 : 330, L = small ? 84 : 0, R = 0, bot = 24, lane = (H - bot) / 4;
  const push = (k, i, a, v, txt) => { const L_ = a.filter(x => x.t >= t0), mx = Math.max(1, ...L_.map(v).sort((x, y) => x - y).slice(0, Math.max(1, Math.ceil(L_.length * .97)))); L_.forEach(x => { const q = Math.min(1, v(x) / mx); P.push({ k, i, t: x.t, q, x: L + 14 + (x.t - t0) / (now - t0) * (W - L - R - 28), y: small ? lane * i + lane - 10 - q * (lane - 20) : lane * i + lane - 15 - q * (lane - 50), txt: txt(x) }); }); return L_.length; };
  const G = [...sessionsByDay().values()].filter(d => d.gym.length);
  const n = [push('swim', 0, m.swim, c => c.dist, c => [kmF('swim', c.dist), 'plaukimas, ' + paceTxt(c)]), push('run', 1, m.run, c => c.dist, c => [lt(c.dist, 1) + ' km', 'bėgimas, ' + paceTxt(c)]), push('ride', 2, m.ride, c => c.dist, c => [lt(c.dist, 0) + ' km', 'dviratis, ' + paceTxt(c)]),
    push('gym', 3, G, d => d.gym.reduce((a, l) => a + volume(l, exOf(l.ex) || {}), 0), d => [gymName(d.gym), cnt(d.gym.length, 'pratimas', 'pratimai', 'pratimų')])];
  const tot = n[0] + n[1] + n[2] + n[3], def = () => readout(el, cnt(tot, 'treniruotė', 'treniruotės', 'treniruočių'), 'Kuo daugiau padarei, tuo taškas didesnis ir aukščiau');
  def(); if (!tot) return;
  const pad = 28, box = el.querySelector('.plot'), dpr = Math.min(2, devicePixelRatio || 1), cv = document.createElement('canvas'); cv.width = (W + 2 * pad) * dpr; cv.height = (H + 2 * pad) * dpr; cv.style.cssText = `width:${W + 2 * pad}px;height:${H + 2 * pad}px;position:absolute;left:-${pad}px;top:-${pad}px;pointer-events:none`; cv.setAttribute('role', 'img'); cv.setAttribute('aria-label', `Per metus: ${n[3]} salės, ${n[1]} bėgimo, ${n[2]} dviračio, ${n[0]} plaukimo treniruočių`);
  const x = cv.getContext('2d'), css = getComputedStyle(el), col = k => css.getPropertyValue('--' + k).trim(), rgb = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16)).join(','), C = { swim: rgb(col('swim')), run: rgb(col('run')), ride: rgb(col('ride')), gym: rgb(col('gym')) };
  const dens = Object.fromEntries(Object.keys(C).map((k, i) => [k, n[i] > 30 && W < 700 ? .40 : .58]));
  const font = css.fontFamily, paint = sel => {
    x.setTransform(dpr, 0, 0, dpr, pad * dpr, pad * dpr); x.globalCompositeOperation = 'source-over'; x.clearRect(-pad, -pad, W + 2 * pad, H + 2 * pad);
    ['Plaukimas', 'Bėgimas', 'Dviratis', 'Salė'].forEach((nm, i) => { x.fillStyle = 'rgba(255,255,255,.10)'; x.fillRect(0, lane * (i + 1) - .5, W, 1); x.font = `500 13px ${font}`; x.fillStyle = 'rgba(255,255,255,.80)'; x.textAlign = 'left'; x.fillText(`${nm} ${n[i]}`, 0, small ? lane * (i + .5) + 5 : lane * i + 17); });
    x.font = `400 13px ${font}`; x.fillStyle = 'rgba(255,255,255,.66)'; x.textAlign = 'center'; const d = new Date(t0); d.setDate(1); d.setMonth(d.getMonth() + 1); const st = big ? 1 : 2; let j = 0;
    for (; d.getTime() < now; d.setMonth(d.getMonth() + 1), j++) { if (j % st) continue; const X = L + 14 + (d.getTime() - t0) / (now - t0) * (W - L - 28); if (X > L + 14 && X < W - 16) x.fillText(d.getMonth() ? MONS[d.getMonth()] : String(d.getFullYear()), X, H - 6); }
    x.globalCompositeOperation = 'lighter';
    P.forEach(p => { const r = (big ? 3 : 2.4) + p.q * (big ? 5.5 : 4.2), g = r * 3.6, a = sel && sel !== p ? .35 : 1, q = x.createRadialGradient(p.x, p.y, 0, p.x, p.y, g); q.addColorStop(0, `rgba(${C[p.k]},${dens[p.k] * a})`); q.addColorStop(.3, `rgba(${C[p.k]},${dens[p.k] * .42 * a})`); q.addColorStop(1, `rgba(${C[p.k]},0)`); x.fillStyle = q; x.beginPath(); x.arc(p.x, p.y, g, 0, 7); x.fill(); });
    x.globalCompositeOperation = 'source-over';
    P.forEach(p => { const r = (big ? 3 : 2.4) + p.q * (big ? 5.5 : 4.2), a = sel && sel !== p ? .4 : 1; x.fillStyle = `rgba(${C[p.k]},${a})`; x.beginPath(); x.arc(p.x, p.y, r * .72, 0, 7); x.fill(); x.fillStyle = `rgba(255,255,255,${(.35 + .5 * p.q) * a})`; x.beginPath(); x.arc(p.x, p.y, r * .3, 0, 7); x.fill(); });
    if (sel) { x.strokeStyle = '#fff'; x.lineWidth = 1.5; x.beginPath(); x.arc(sel.x, sel.y, 11, 0, 7); x.stroke(); }
  };
  box.style.cssText = `position:relative;height:${H}px`; box.replaceChildren(cv); paint(null); document.fonts && document.fonts.status !== 'loaded' && document.fonts.ready.then(() => cv.isConnected && paint(null));
  const at = ev => { const b = box.getBoundingClientRect(), X = ev.clientX - b.left, Y = ev.clientY - b.top; let s = null, d = 1200; P.forEach(p => { const q = (p.x - X) ** 2 + (p.y - Y) ** 2; if (q < d) { d = q; s = p; } }); paint(s); if (s) readout(el, s.txt[0], fd(s.t) + ' ' + s.txt[1]); else def(); };
  box.onpointerdown = at; box.onpointermove = ev => { if (ev.pointerType === 'mouse' || ev.buttons) at(ev); }; box.onpointerleave = ev => { if (ev.pointerType === 'mouse') { paint(null); def(); } };
}
