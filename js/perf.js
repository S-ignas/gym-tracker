'use strict';
/* Analizė, kokią duoda mokama Strava: greičiausios atkarpos, prognozės, krūvis ir forma, zonos, tempas be kalnų,
   pasikartojantys maršrutai ir savos atkarpos. Viskas skaičiuojama čia, iš įrašų; rezultatai laikomi atmintyje M.p iki kito pakeitimo. */
const memo = (k, f) => { const m = model(); m.p = m.p || new Map(); if (!m.p.has(k)) m.p.set(k, f()); return m.p.get(k); };
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const EFN = { 400: '400 m', 1000: '1 km', 5000: '5 km', 10000: '10 km', 20000: '20 km', 21097: 'Pusmaratonis', 40000: '40 km', 42195: 'Maratonas', 80000: '80 km', 100000: '100 km' };
const ST = new WeakMap();
function streamsOf(c) { if (!c.st) return null; let s = ST.get(c); if (!s) { const n = c.st.n; s = { n, d: c.dist * 1000 / n, t: decN(c.st.t), e: c.st.e ? decN(c.st.e).map(x => x / 2) : null, h: c.st.h ? decN(c.st.h) : null }; if (s.t.length !== n + 1) return null; ST.set(c, s); } return s; }
const secAt = (c, m) => { const s = streamsOf(c); if (s) { const x = clamp(m / s.d, 0, s.n), i = Math.min(s.n - 1, Math.floor(x)); return s.t[i] + (s.t[i + 1] - s.t[i]) * (x - i); } const S_ = c.splits || []; if (S_.length) { let t = 0, i = 0; while (i < S_.length && (i + 1) * 1000 <= m) t += S_[i++]; const left = m - i * 1000, rest = c.dist * 1000 - S_.length * 1000, tr = c.sec - S_.reduce((a, b) => a + b, 0); return t + (i < S_.length ? S_[i] * left / 1000 : rest > 30 ? tr * left / rest : 0); } return c.sec * m / (c.dist * 1000); };

/* ---------- greičiausios atkarpos ir prognozės ---------- */
const EC = new WeakMap();
function effortsOf(c) {
  let o = EC.get(c); if (o) return o; o = { ...(c.be || {}) }; const S_ = c.splits || [], L = c.dist * 1000;
  for (const D of EFF[c.sport] || []) { if (o[D] || L < D * .995) continue; let b = c.sec * D / L; const k = Math.floor(D / 1000); if (D % 1000 === 0 && S_.length >= k) for (let i = 0; i + k <= S_.length; i++) b = Math.min(b, S_.slice(i, i + k).reduce((a, x) => a + x, 0)); o[D] = Math.round(b); }
  EC.set(c, o); return o;
}
const bestEff = (sport, D, from = 0) => memo('be' + sport + D + from, () => { let b = null; model()[sport].forEach(c => { if (c.t < from) return; const s = effortsOf(c)[D]; if (s && (!b || s < b.s)) b = { s, c }; }); return b; });
const RIEG = 1.06;
// iš kokių rezultatų spėjama: [metrai, sekundės, treniruotė]
function raceSrc(sport, days) { const from = Date.now() - days * DAY, min = sport === 'run' ? 3000 : sport === 'ride' ? 10000 : 400, A = []; model()[sport].forEach(c => { if (c.t < from) return; if (c.dist * 1000 >= min) A.push([c.dist * 1000, c.sec, c]); Object.entries(effortsOf(c)).forEach(([D, s]) => { if (+D >= min) A.push([+D, s, c]); }); }); return A; }
function predict() { return memo('pred', () => { let d = 84, A = raceSrc('run', d); if (A.length < 3) A = raceSrc('run', d = 182); if (!A.length) A = raceSrc('run', d = 365); if (!A.length) return null; return { days: d, r: [5000, 10000, 21097, 42195].map(T => { const near = A.filter(a => a[0] >= T / 5), b = (near.length ? near : A).map(a => a[1] * (T / a[0]) ** RIEG); return [T, Math.min(...b), near.length > 0]; }) }; }); }
// greitis, kurį išlaikytum valandą (m/s): nuo jo skaičiuojamos zonos ir krūvis
const vHour = sport => memo('vh' + sport, () => { let A = raceSrc(sport, 182); if (!A.length) A = raceSrc(sport, 3650); return A.length ? Math.max(...A.map(a => a[0] * (3600 / a[1]) ** (1 / RIEG))) / 3600 : 0; });

/* ---------- pulsas ---------- */
const hrMax = () => memo('hrm', () => { const s = S.cfg.hr && S.cfg.hr.max; if (s) return s; let m = 0; model().cardio.forEach(c => { const q = streamsOf(c); if (q && q.h) m = Math.max(m, ...q.h); if (c.hr) m = Math.max(m, c.hr * 1.08); }); return m > 150 ? Math.round(m) : 190; });
const HZ = [.6, .7, .8, .9], PZ = [1.29, 1.14, 1.06, .99], ZN = ['Labai lengvai', 'Lengvai', 'Vidutiniškai', 'Greitai', 'Labai greitai'];
function zonesOf(c) {
  const q = streamsOf(c); if (q && q.h) { const mx = hrMax(), z = [0, 0, 0, 0, 0]; for (let i = 1; i <= q.n; i++) { const p = (q.h[i] + q.h[i - 1]) / 2 / mx; z[HZ.filter(b => p >= b).length] += q.t[i] - q.t[i - 1]; } return { k: 'hr', z }; }
  if (c.sport !== 'run' || !vHour('run')) return null; const tp = 1000 / vHour('run'), z = [0, 0, 0, 0, 0], put_ = (p, s) => { z[PZ.filter(b => p < tp * b).length] += s; };
  if (q) { const w = Math.max(1, Math.round(100 / q.d)); for (let i = 0; i < q.n; i++) { const a = Math.max(0, i - w), b = Math.min(q.n, i + 1 + w); put_((q.t[b] - q.t[a]) / ((b - a) * q.d) * 1000, q.t[i + 1] - q.t[i]); } } else if (c.splits && c.splits.length) c.splits.forEach(s => put_(s, s)); else put_(c.sec / c.dist, c.sec);
  return { k: 'pace', z };
}
const zoneTxt = (k, i) => { const mx = hrMax(), tp = 1000 / (vHour('run') || 3), f = p => mmss(p * tp); return k === 'hr' ? i === 0 ? `iki ${Math.round(HZ[0] * mx)}` : i === 4 ? `nuo ${Math.round(HZ[3] * mx)}` : `${Math.round(HZ[i - 1] * mx)}–${Math.round(HZ[i] * mx)}` : i === 0 ? `lėčiau ${f(PZ[0])}` : i === 4 ? `greičiau ${f(PZ[3])}` : `${f(PZ[i])}–${f(PZ[i - 1])}`; };
const hm = s => s >= 3600 ? `${Math.floor(s / 3600)} h ${Math.round(s % 3600 / 60)} min` : s >= 60 ? Math.round(s / 60) + ' min' : Math.round(s) + ' s';
function zoneBars(z, k, sport) { const T = z.reduce((a, b) => a + b, 0) || 1, mx = Math.max(...z); return `<ol class="zn ${sport}">${z.map((s, i) => `<li><span>${ZN[i]}<em>${zoneTxt(k, i)}${k === 'hr' ? ' k./min' : ' min/km'}</em></span><i><u style="width:${(s / mx * 100).toFixed(1)}%;opacity:${.45 + i * .1375}"></u></i><b>${Math.round(s / T * 100)}%<em>${hm(s)}</em></b></li>`).reverse().join('')}</ol>`; }

/* ---------- krūvis ir forma ----------
   100 taškų = valanda didžiausiomis išlaikomomis pastangomis (kaip TSS). Forma yra 42 dienų, nuovargis 7 dienų slenkantis vidurkis. */
function loadOf(c) {
  const h = c.sec / 3600, v = c.dist * 1000 / c.sec, V_ = vHour(c.sport), f = FEEL.indexOf(c.feel); let x;
  if (c.hr > 60) x = clamp((c.hr - 50) / (.89 * hrMax() - 50), .4, 1.12); else if (V_) x = clamp(v / V_, .5, 1.08) * (c.sport === 'run' ? 1 : .96); else x = .7; if (!(c.hr > 60) && f >= 0) x = (x + [.5, .62, .75, .9, 1.02][f]) / 2;
  return Math.round(100 * h * x * x);
}
const LSET = 2.5;   // vienas setas salėje
const loadDays = () => memo('ld', () => { const D = new Map(), add = (t, v) => { const d = day0(t); D.set(d, (D.get(d) || 0) + v); }, m = model(); m.cardio.forEach(c => add(c.t, loadOf(c))); m.gym.forEach(l => add(l.t, l.sets.length * LSET)); return D; });
const fitDays = () => memo('fit', () => { const D = loadDays(); if (!D.size) return []; const out = [], end = day0(Date.now()); let f = 0, a = 0; for (let d = Math.min(...D.keys()); d <= end; d = day0(addDays(d, 1) + 36e5)) { const x = D.get(d) || 0; f += (x - f) / 42; a += (x - a) / 7; out.push({ t: d, f, a, x }); } return out; });
function formNow() {
  const F = fitDays(), l = F[F.length - 1]; if (!l || F.length < 42 || l.f < 1) return null; const p = F[Math.max(0, F.length - 29)], r = l.a / l.f * (1 - (41 / 42) ** F.length), d = l.f - p.f;
  const t = r > 1.5 ? ['Krūvis šuktelėjo.', 'Gerokai daugiau nei esi pripratęs. Duok sau lengvesnę dieną.'] : r > 1.08 ? ['Forma kyla.', 'Treniruojiesi daugiau nei įprastai, bet saikingai.'] : r > .8 ? ['Forma laikosi.', 'Krūvis toks, prie kokio esi pripratęs.'] : r > .45 ? ['Esi pailsėjęs.', 'Tinkamas metas sunkesnei treniruotei ar varžyboms.'] : ['Forma krenta.', 'Pastaruoju metu treniruojiesi mažai.'];
  return { f: l.f, a: l.a, r, d, t };
}

/* ---------- tempas be kalnų: kiek pastangų kainuoja įkalnė (Minetti ir kt., 2002), nuokalnės nauda sumažinta ---------- */
const hillK = i => { i = clamp(i, -.3, .3); return Math.max(.86, (155.4 * i ** 5 - 30.4 * i ** 4 - 43.3 * i ** 3 + 46.3 * i * i + 19.5 * i + 3.6) / 3.6); };
function gap(c, a = 0, b = c.dist * 1000) { const q = streamsOf(c); if (!q || !q.e || c.sport !== 'run') return 0; let eq = 0, i0 = Math.floor(a / q.d), i1 = Math.min(q.n, Math.ceil(b / q.d)); const w = Math.max(1, Math.round(60 / q.d)); for (let i = i0; i < i1; i++) { const x = Math.max(0, i - w), y = Math.min(q.n, i + 1 + w), m = Math.min(b, (i + 1) * q.d) - Math.max(a, i * q.d); eq += m * hillK((q.e[y] - q.e[x]) / ((y - x) * q.d)); } return eq > 0 ? (secAt(c, b) - secAt(c, a)) / eq * 1000 : 0; }

/* ---------- pasikartojantys maršrutai ---------- */
function alike(a, b) {
  const la = a.c.dist, lb = b.c.dist, lim = Math.max(140, la * 1000 * .025); if (Math.abs(la - lb) > Math.max(.35, la * .06) || metres(a.P[0], b.P[0]) > 400) return false;
  const A = fracs(a), B = fracs(b); let s = 0; for (let i = 0; i < A.length; i++) { const d = metres(A[i], B[i]); if (d > lim * 4) return false; s += d; } return s / A.length < lim;
}
const FR = new Map();
function fracs(t) { let F = FR.get(t.c.route); if (F) return F; const P = t.P, C = [0]; for (let i = 1; i < P.length; i++) C.push(C[i - 1] + metres(P[i - 1], P[i])); const L = C[C.length - 1]; F = []; let j = 1; for (let i = 0; i <= 16; i++) { const m = L * i / 16; while (j < C.length - 1 && C[j] < m) j++; const f = (m - C[j - 1]) / Math.max(1e-9, C[j] - C[j - 1]); F.push([P[j - 1][0] + (P[j][0] - P[j - 1][0]) * f, P[j - 1][1] + (P[j][1] - P[j - 1][1]) * f]); } FR.set(t.c.route, F); return F; }
const matchSets = sport => memo('ms' + sport, () => { const G = []; tracks(sport, 0).forEach(t => { const g = G.find(g => alike(g[0], t)); g ? g.push(t) : G.push([t]); }); return G.map(g => g.map(t => t.c)); });
const matchOf = c => c.route ? matchSets(c.sport).find(g => g.includes(c) || g.some(x => x.k === c.k)) : null;
const faster = c => c.sport === 'ride' ? -pace(c) : pace(c);

/* ---------- savos atkarpos: S.cfg.segs [{ id, name, sport, line, m }] ---------- */
const segs = sport => ((S.cfg && S.cfg.segs) || []).filter(s => !sport || s.sport === sport);
const segRuns = s => memo('sg' + s.id + s.line, () => {
  const Z = decLine(s.line), a = Z[0], b = Z[Z.length - 1], mid = Z[Math.floor(Z.length / 2)], out = [];
  tracks(s.sport, 0).forEach(t => {
    const P = t.P, C = [0]; for (let i = 1; i < P.length; i++) C.push(C[i - 1] + metres(P[i - 1], P[i])); const L = C[C.length - 1], k = t.c.dist * 1000 / L, near = (z, from, to) => { let best = null, d = 45; for (let i = 1; i < P.length; i++) { if (C[i] < from || C[i - 1] > to) continue; const p = P[i - 1], q = P[i], cs = Math.cos(p[0] * rad), ax = (q[1] - p[1]) * cs, ay = q[0] - p[0], n = ax * ax + ay * ay, u = n ? clamp(((z[1] - p[1]) * cs * ax + (z[0] - p[0]) * ay) / n, 0, 1) : 0, m = C[i - 1] + (C[i] - C[i - 1]) * u; if (m < from || m > to) continue; const x = metres(z, [p[0] + (q[0] - p[0]) * u, p[1] + (q[1] - p[1]) * u]); if (x < d) { d = x; best = m; } } return best; };
    let from = 0, top = null; for (let n = 0; n < 6; n++) { const s0 = near(a, from, L); if (s0 == null) break; const len = s.m / k, e = near(b, s0 + len * .88, s0 + len * 1.12); if (e != null && near(mid, s0, e) != null) { const x = secAt(t.c, e * k) - secAt(t.c, s0 * k); if (x > 0 && (!top || x < top)) top = x; } from = s0 + Math.max(60, len * .5); } if (top) out.push({ c: t.c, s: top });
  }); return out.sort((x, y) => x.s - y.s);
});

/* ---------- grafikas pagal atstumą ---------- */
function distChart(el, W, o) {
  const Y_ = o.ys, n = Y_.length - 1, H = o.h || 132; let lo = Math.min(...Y_, ...(o.ys2 || [])), hi = Math.max(...Y_, ...(o.ys2 || [])); if (o.zero) lo = 0; const pad = Math.max((hi - lo) * .08, o.pad || 1); if (!o.zero) lo -= pad; hi += pad;
  const T = o.pace ? paceTicks(lo, hi) : ticks(lo, hi, 2), y0 = T[0], y1 = T[T.length - 1], L = Math.max(...T.map(v => txtW(o.f(v)))) + 10, R = 10, top = 10, bot = 22, iw = W - L - R, ih = H - top - bot, X = i => L + i / (o.n || n) * iw, Y = v => { const q = (v - y0) / (y1 - y0 || 1); return top + (o.inv ? q : 1 - q) * ih; };
  readout(el, o.big, o.small); let s = ''; T.forEach(v => { s += `<line class="gr" x1="${L}" x2="${W - R}" y1="${Y(v)}" y2="${Y(v)}"/><text class="ax" x="${L - 8}" y="${Y(v) + 4}" text-anchor="end">${o.f(v)}</text>`; });
  const line = A => A.map((v, i) => (i ? 'L' : 'M') + X(i).toFixed(1) + ' ' + Y(v).toFixed(1)).join(''), D = line(Y_), id = 'd' + Math.random().toString(36).slice(2, 8); if (o.ys2) s += `<path class="ln" style="stroke:rgba(255,255,255,.42);stroke-dasharray:4 5" d="${line(o.ys2)}"/>`;
  s += `<linearGradient id="${id}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" style="stop-color:${o.col};stop-opacity:.42"/><stop offset="1" style="stop-color:${o.col};stop-opacity:.04"/></linearGradient><path fill="url(#${id})" d="${D}L${X(n)} ${top + ih}L${X(0)} ${top + ih}Z"/><path class="ln" style="stroke:${o.col}" d="${D}"/>`;
  (o.xt || [0, .5, 1].map(f => [f * n, (f ? lt(o.km * f, o.km < 10 ? 1 : 0) : '0') + ' km'])).forEach(([i, t], j, A) => { s += `<text class="ax" x="${X(i)}" y="${H - 4}" text-anchor="${o.mid ? 'middle' : j === 0 ? 'start' : j === A.length - 1 ? 'end' : 'middle'}">${t}</text>`; });
  s += `<g class="cur" hidden><line y1="${top}" y2="${top + ih}"/><circle r="6" style="fill:${o.col}"/></g>`; const box = el.querySelector('.plot'); box.innerHTML = `<svg width="${W}" height="${H}" role="img" aria-label="${esc(o.label || '')}">${s}</svg>`;
  hover(el, box, x => clamp(Math.round((x - L) / iw * (o.n || n)), 0, n), i => { const g = box.querySelector('.cur'); if (i == null) { g.setAttribute('hidden', ''); readout(el, o.big, o.small); return; } g.removeAttribute('hidden'); g.firstChild.setAttribute('x1', X(i)); g.firstChild.setAttribute('x2', X(i)); g.lastChild.setAttribute('cx', X(i)); g.lastChild.setAttribute('cy', Y(Y_[i])); const [a, b] = o.at(i); readout(el, a, b); });
}
