'use strict';
/* ---------- formatavimas ---------- */
const num = v => parseFloat(String(v ?? '').trim().replace(/\s/g, '').replace(',', '.'));
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const p2 = n => String(n).padStart(2, '0');
const lt = (v, d) => (d == null ? String(Math.round(v * 100) / 100) : v.toFixed(d)).replace('.', ',');
const int = v => Math.round(v).toString().replace(/\B(?=(\d{3})+(?!\d))/g, '\u00a0');
const pl = (n, one, few, many) => { const a = Math.abs(n) % 100, b = a % 10; return b === 1 && a !== 11 ? one : b >= 2 && (a < 10 || a > 20) ? few : many; };
const cnt = (n, one, few, many) => int(n) + '\u00a0' + pl(n, one, few, many);
const MON = ['sausio', 'vasario', 'kovo', 'balandžio', 'gegužės', 'birželio', 'liepos', 'rugpjūčio', 'rugsėjo', 'spalio', 'lapkričio', 'gruodžio'];
const MONN = ['sausis', 'vasaris', 'kovas', 'balandis', 'gegužė', 'birželis', 'liepa', 'rugpjūtis', 'rugsėjis', 'spalis', 'lapkritis', 'gruodis'];
const MONS = ['sau', 'vas', 'kov', 'bal', 'geg', 'bir', 'lie', 'rgp', 'rgs', 'spa', 'lap', 'gru'];
const WD = ['sekmadienis', 'pirmadienis', 'antradienis', 'trečiadienis', 'ketvirtadienis', 'penktadienis', 'šeštadienis'];
const WDS = ['P', 'A', 'T', 'K', 'Pn', 'Š', 'S'];
const DAY = 864e5;
const day0 = t => { const d = new Date(t); d.setHours(0, 0, 0, 0); return d.getTime(); };
const addDays = (t, n) => { const d = new Date(t); d.setDate(d.getDate() + n); return d.getTime(); };
const sameDay = (a, b) => day0(a) === day0(b);
const week0 = t => { const d = new Date(day0(t)); d.setDate(d.getDate() - (d.getDay() + 6) % 7); return d.getTime(); };
const month0 = t => { const d = new Date(t); return new Date(d.getFullYear(), d.getMonth(), 1).getTime(); };
const isoD = t => { const d = new Date(t); return d.getFullYear() + '-' + p2(d.getMonth() + 1) + '-' + p2(d.getDate()); };
const fromISO = (v, h = 12) => { const [y, m, d] = v.split('-').map(Number); return new Date(y, m - 1, d, h).getTime(); };
const daysAgo = t => Math.round((day0(Date.now()) - day0(t)) / DAY);
function fd(t, year) { const d = new Date(t), y = d.getFullYear(); return (year || !thisYear(t) ? y + ' m. ' : '') + MON[d.getMonth()] + ' ' + d.getDate() + ' d.'; }
// metai rodomi tik tada, kai be jų būtų neaišku: šių metų ir pastarųjų 10 mėnesių datos rašomos be jų
const thisYear = t => new Date(t).getFullYear() === new Date().getFullYear() || (t < Date.now() && Date.now() - t < 300 * DAY);
const fdS = t => { const d = new Date(t); return thisYear(t) ? MONS[d.getMonth()] + ' ' + d.getDate() : isoD(t).replace(/-/g, '\u2011'); };
const agoS = t => { const n = daysAgo(t); return n > 45 ? fdS(t) : n <= 0 ? 'šiandien' : n === 1 ? 'vakar' : 'prieš\u00a0' + n + '\u00a0d.'; };
function ago(t) { const n = daysAgo(t); return n > 45 ? fd(t) : n <= 0 ? 'šiandien' : n === 1 ? 'vakar' : 'prieš ' + cnt(n, 'dieną', 'dienas', 'dienų'); }
const mmss = s => { s = Math.round(s); return Math.floor(s / 60) + ':' + p2(s % 60); };
const hms = s => { s = Math.round(s); const h = Math.floor(s / 3600); return h ? h + ':' + p2(Math.floor(s % 3600 / 60)) + ':' + p2(s % 60) : mmss(s); };

/* ---------- išvestiniai duomenys (perskaičiuojami tik pasikeitus) ---------- */
let M = null;
const bust = () => { M = null; };
const norm = n => n.toLowerCase().replace(/[^a-ząčęėįšųūž0-9 ]/g, '').split(/\s+/).filter(Boolean).map(w => w.length > 3 ? w.replace(/s$/, '') : w).join('').replace(/pullup$/, 'pullup');
function model() {
  if (M) return M;
  const cfg = S.cfg || { days: [], archive: [], goals: {}, every: {}, keys: [] };
  const m = { ex: new Map(), day: new Map(), groups: new Map() };
  const add = (e, day, live) => {
    m.ex.set(e.id, e); m.day.set(e.id, day);
    const g = norm(e.name) || e.id;
    if (!m.groups.has(g)) m.groups.set(g, { id: g, ids: new Set(), ex: e, name: e.name, day, live, logs: [] });
    const G = m.groups.get(g); G.ids.add(e.id); if (live && !G.live) { G.live = true; G.ex = e; G.name = e.name; G.day = day; }
    m.groupOf = m.groupOf || new Map(); m.groupOf.set(e.id, G);
  };
  cfg.days.forEach(d => d.ex.forEach(e => add(e, d, true)));
  (cfg.archive || []).forEach(e => { if (!m.ex.has(e.id)) add(e, { id: '', name: e.day || '' }, false); });
  const live = o => Object.entries(o).filter(([, r]) => !r.x).map(([k, r]) => Object.defineProperty(r, 'k', { value: k, enumerable: false, configurable: true, writable: true })).sort((a, b) => a.t - b.t);
  // raktas k matomas tik atmintyje, į saugyklą nepatenka
  m.gym = live(S.gym).filter(l => l.sets && l.sets.length);
  m.cardio = live(S.cardio); m.weight = live(S.weight); m.meas = live(S.meas); m.food = live(S.food || {}); m.suppSet = new Set(Object.entries(S.supp || {}).filter(([, r]) => !r.x).map(([k]) => k));
  m.run = m.cardio.filter(c => c.sport === 'run'); m.ride = m.cardio.filter(c => c.sport === 'ride'); m.swim = m.cardio.filter(c => c.sport === 'swim');
  m.gym.forEach(l => { const g = m.groupOf && m.groupOf.get(l.ex); if (g) g.logs.push(l); });
  return (M = m);
}
const exOf = id => model().ex.get(id);
const grpOf = id => model().groupOf && model().groupOf.get(id);

/* ---------- jėga ---------- */
function bwAt(t) { const W = model().weight; if (!W.length) return 90; let v = W[0].kg; for (const x of W) { if (x.t <= t + DAY) v = x.kg; else break; } return v; }
const load = (w, e, t) => e && e.bw ? w + bwAt(t) : w;
const e1 = (w, r, e, t) => load(w, e, t) * (1 + r / 30);
// 1–3 kartų testai neskaičiuojami: jie iškreiptų tendenciją
function strength(l, e) { let b = null; l.sets.forEach(([w, r]) => { if (r >= 4 && r <= 20) { const v = e1(w, r, e, l.t); if (b == null || v > b) b = v; } }); return b; }
const volume = (l, e) => l.sets.reduce((a, [w, r]) => a + load(w, e, l.t) * r, 0);
function topSet(l) { const mw = Math.max(...l.sets.map(s => s[0])); return [mw, Math.max(...l.sets.filter(s => s[0] === mw).map(s => s[1]))]; }
function bestSet(l, e) { let b = l.sets[0], v = -1; l.sets.forEach(s => { const x = s[1] >= 4 ? e1(s[0], s[1], e, l.t) : 0; if (x > v) { v = x; b = s; } }); return b; }
const setTxt = (w, r, e) => e && e.bw ? (w > 0 ? '+' + lt(w) + '\u00a0×\u00a0' + r : r + '\u00a0k.') : lt(w) + '\u00a0×\u00a0' + r;
const setsTxt = (l, e) => l.sets.map(s => setTxt(s[0], s[1], e)).join(', ');
const setsHtml = (l, e) => l.sets.map(s => `<span class="nb">${setTxt(s[0], s[1], e)}</span>`).join(' · ');

const logOn = (exId, t) => model().gym.filter(l => l.ex === exId && sameDay(l.t, t)).slice(-1)[0] || null;
function prevLog(exId, t) { const g = grpOf(exId); if (!g) return null; const d = day0(t); for (let i = g.logs.length - 1; i >= 0; i--) if (g.logs[i].t < d) return g.logs[i]; return null; }

function stepOf(e) {
  const g = grpOf(e.id), inc = e.inc > 0 ? e.inc : 2.5;
  if (!g || !g.logs.length) return inc;
  const lw = topSet(g.logs[g.logs.length - 1])[0];
  if (inc <= Math.max(5, lw * .12)) return inc;
  // neįprastai didelis žingsnis: imam mažiausią, kurį tikrai naudojai
  const ws = [...new Set(g.logs.slice(-12).flatMap(l => l.sets.map(s => s[0])))].sort((a, b) => a - b);
  const diffs = ws.slice(1).map((w, i) => w - ws[i]).filter(d => d >= 1);
  const d = diffs.length ? Math.min(5, ...diffs) : 2.5; return d < 2 && lw > 20 ? 2.5 : d;
}
function stepW(e, w, dir) {
  if (e.stack && e.stack.length) {
    const s = e.stack.slice().sort((a, b) => a - b);
    if (dir > 0) return s.find(x => x > w + 1e-9) ?? s[s.length - 1];
    const lo = s.filter(x => x < w - 1e-9); return lo.length ? lo[lo.length - 1] : s[0];
  }
  return Math.max(0, Math.round((w + dir * stepOf(e)) * 100) / 100);
}
// sunkiausias darbinis setas: 1–3 kartų testai tikslo nekeičia
const workSet = l => { const a = l.sets.filter(s => s[1] >= 4); return topSet(a.length ? { sets: a } : l); };
const planned = (e, t) => { const p = prevLog(e.id, t); return Math.max(e.sets || 2, p ? p.sets.length : 0); };
/* Tikslas kiekvienam setui atskirai, iš to, ką tikrai padarei praeitą kartą.
   Svoris kyla tik tada, kai VISI setai su didžiausiu svoriu pasiekia viršutinę kartų ribą, o iki tol kiekvienam setui +1 kartas.
   Lengvesni setai prieš sunkiausią laikomi apšilimu ir nekeičiami. */
function plan(e, t) {
  const p = prevLog(e.id, t), k = planned(e, t); if (!p) return e.start ? { kind: 'start', top: 0, sets: Array(k).fill([e.start.w, e.start.r]) } : null;
  const easy = easyOn(e, t); if (easy) return { kind: 'easy', top: 0, sets: Array(k).fill(easy) };
  const mw = workSet(p)[0], top = p.sets.findIndex(s => s[0] === mw), at = w => p.sets.filter((s, i) => i >= top && s[0] === w);
  const grow = w => { const L = at(w), r = Math.min(...L.map(s => s[1])); if (r < e.max) return null; const w2 = stepW(e, w, 1); if (w2 <= w) return [w, r + 1];
    const eq = Math.floor(30 * (e1(w, Math.min(r, 20), e, p.t) / load(w2, e, p.t) - 1)); return [w2, Math.max(e.min, Math.min(e.max - 1, eq))]; };
  const up = grow(mw), sets = p.sets.map(([w, r], i) => i < top || w > mw ? [w, r] : w === mw ? up || [w, Math.min(r + 1, e.max)] : (g => g && g[0] <= (up || [mw])[0] ? g : [w, r < e.max ? r + 1 : r])(grow(w)));
  while (sets.length < k) sets.push(sets[sets.length - 1].slice());
  return { kind: up ? up[0] > mw ? 'up' : 'max' : 'hold', top, sets, w: mw, by: up ? up[0] - mw : 0 };
}
const target = (e, t) => { const q = plan(e, t); return q ? q.sets[q.top] : null; };
/* Stovi vietoje: 3 treniruotės iš eilės su tuo pačiu svoriu, ir nei geriausias setas, nei visi kartai kartu nepagerėjo.
   Po ilgesnės nei 4 savaičių pertraukos skaičiuojama iš naujo. */
const STUCK = 3, GAP = 28 * DAY;
function stuck(e, t) {
  const g = grpOf(e.id), q = g && !easyOn(e, t) && plan(e, t); if (!q || q.kind !== 'hold') return null;
  const d = day0(t), from = (ui.stuck || {})[e.id] || 0, L = g.logs.filter(l => l.t < d && l.t > from); let i = L.length - 1; if (i < STUCK || d - L[i].t > GAP) return null;
  while (i > 0 && workSet(L[i - 1])[0] === q.w && L[i].t - L[i - 1].t <= GAP) i--;
  let n = 0, br = -1, bt = -1;
  L.slice(i).forEach((l, j) => { const S_ = l.sets.filter(s => s[0] === q.w), r = Math.max(...S_.map(s => s[1])), a = S_.reduce((x, s) => x + s[1], 0); if (!j || r > br || a > bt) n = 0; else n++; br = Math.max(br, r); bt = Math.max(bt, a); });
  return n >= STUCK ? { n, w: q.w, to: lighter(e, prevLog(e.id, t)) } : null;
}
// apie 10 % lengviau, bet tik toks svoris, kokį tikrai galima uždėti
function lighter(e, l) {
  const [w, r] = workSet(l), inc = stepOf(e), s = e.stack && e.stack.length ? e.stack.filter(x => x <= w * .92) : null;
  const w2 = s ? s.length ? Math.max(...s) : stepW(e, w, -1) : Math.max(0, Math.round((w - inc * Math.max(1, Math.round(load(w, e, l.t) * .1 / inc))) * 100) / 100);
  if (w2 >= w || load(w2, e, l.t) <= 0) return null;
  return [w2, Math.max(e.min, Math.min(e.max, Math.floor(30 * (.9 * e1(w, r, e, l.t) / load(w2, e, l.t) - 1))))];
}
// „lengviau“ galioja tik tai dienai, kurią pasirinkta
const easyOn = (e, t) => { const x = (ui.easy || {})[e.id]; return x && x.d === day0(t) ? x.to : null; };
// ar pasikeitė, palyginus su ankstesne to paties pratimo treniruote
function versus(l) {
  const e = exOf(l.ex), p = prevLog(l.ex, l.t); if (!e || !p) return null;
  if (easyOn(e, l.t)) return { dir: 0, txt: 'lengviau, kaip ir norėjai', prev: p };
  const sg = segment(grpOf(l.ex)); if (sg && p.t < sg && l.t >= sg) return { dir: 0, txt: 'kitas svoris', prev: p };
  const a = bestSet(l, e), b = bestSet(p, e), s1 = strength(l, e), s0 = strength(p, e);
  const dw = a[0] - b[0], dr = a[1] - b[1], reps = x => x.sets.reduce((q, y) => q + y[1], 0);
  if (Math.abs(dw) < 1e-9 && !dr) { // geriausias setas toks pat: lemia likę setai
    const d = l.sets.length === p.sets.length ? volume(l, { ...e, bw: false }) - volume(p, { ...e, bw: false }) || (e.bw ? reps(l) - reps(p) : 0) : 0, k = reps(l) - reps(p);
    return { dir: Math.sign(d), txt: d && k ? (k > 0 ? '+' : '−') + Math.abs(k) + ' k. iš viso' : 'tiek pat', prev: p };
  }
  const dir = s1 == null || s0 == null ? 0 : s1 > s0 * 1.002 ? 1 : s1 < s0 * .998 ? -1 : 0;
  const parts = [];
  if (Math.abs(dw) > 1e-9) parts.push((dw > 0 ? '+' : '−') + lt(Math.abs(dw)) + ' kg');
  if (dr) parts.push((dr > 0 ? '+' : '−') + Math.abs(dr) + ' k.');
  return { dir, txt: parts.join(', ') || 'tiek pat', prev: p };
}
function isRecord(l) {
  const e = exOf(l.ex), g = grpOf(l.ex), s = e && strength(l, e); if (!g || s == null) return false;
  const before = g.logs.filter(x => x.t < l.t && x !== l).map(x => strength(x, e)).filter(x => x != null);
  return before.length >= 2 && s > Math.max(...before) + .01;
}
// staigus ir išlikęs šuolis reiškia kitą treniruoklį ar salę, todėl lyginama tik nuo jo
function segment(g) {
  const m = model(); m.seg = m.seg || new Map(); if (m.seg.has(g)) return m.seg.get(g);
  const a = g.logs.map(l => ({ l, s: strength(l, g.ex) })).filter(x => x.s != null); let from = 0;
  for (let i = 1; i < a.length; i++) { const q = a[i].s / a[i - 1].s; if (q > .67 && q < 1.5) continue; const nx = a.slice(i, i + 3), stay = nx.every(x => { const k = x.s / a[i - 1].s; return q < 1 ? k < .75 : k > 1.33; }); if (stay && nx.length > 1) from = a[i].l.t; }
  m.seg.set(g, from); return from;
}
// tendencija: paskutinių dviejų treniruočių vidurkis prieš pirmąsias dvi laikotarpyje
function trend(g, since) {
  const e = g.ex, from = Math.max(since, segment(g)), a = g.logs.filter(l => l.t >= from).map(l => ({ l, s: strength(l, e) })).filter(x => x.s != null);
  if (a.length < 2) return null;
  const n = a.length >= 4 ? 2 : 1, avg = x => x.reduce((q, y) => q + y.s, 0) / x.length;
  const p = (avg(a.slice(-n)) / avg(a.slice(0, n)) - 1) * 100;
  return { pct: p, dir: p > 2 ? 1 : p < -2 ? -1 : 0, n: a.length, pts: a.map(x => x.s) };
}
function record(g) { let b = null, v = -1; const from = segment(g); g.logs.forEach(l => { if (l.t < from) return; const s = strength(l, g.ex); if (s != null && s > v) { v = s; b = l; } }); return b; }

/* ---------- treniruotės ---------- */
function sessionsByDay() {
  const m = model(); if (m.byDay) return m.byDay;
  const o = new Map(), get = t => { const k = day0(t); if (!o.has(k)) o.set(k, { t: k, gym: [], run: [], ride: [], swim: [] }); return o.get(k); };
  m.gym.forEach(l => get(l.t).gym.push(l)); m.run.forEach(c => get(c.t).run.push(c)); m.ride.forEach(c => get(c.t).ride.push(c)); m.swim.forEach(c => get(c.t).swim.push(c));
  return (m.byDay = o);
}
function gymName(logs) {
  const c = {}; logs.forEach(l => { const d = model().day.get(l.ex); if (d && d.name) c[d.name] = (c[d.name] || 0) + 1; });
  const b = Object.entries(c).sort((x, y) => y[1] - x[1])[0]; return b ? b[0] : 'Salė';
}
const lastTrained = dayId => { const d = S.cfg.days.find(x => x.id === dayId), ids = new Set(d.ex.map(e => e.id)); const g = model().gym; for (let i = g.length - 1; i >= 0; i--) if (ids.has(g[i].ex)) return g[i].t; return null; };
// kita treniruotė: iš tų dienų, kurias tikrai darai (per 28 d.), ta, kuri seniausiai daryta
function nextDay() {
  const now = Date.now(), ds = S.cfg.days.filter(d => d.ex.length).map(d => ({ d, t: lastTrained(d.id) }));
  if (!ds.length) return null;
  const today = ds.filter(x => x.t && sameDay(x.t, now)).sort((a, b) => b.t - a.t)[0];
  if (today) return { ...today, today: true };
  const act = ds.filter(x => x.t && now - x.t < 28 * DAY).sort((a, b) => a.t - b.t);
  return act[0] || ds[0];
}
function weekStats(w) {
  const end = addDays(w, 7), inW = t => t >= w && t < end, m = model();
  const gym = new Set(m.gym.filter(l => inW(l.t)).map(l => day0(l.t))).size;
  const s = a => a.filter(c => inW(c.t)).reduce((q, c) => ({ n: q.n + 1, km: q.km + c.dist, sec: q.sec + c.sec }), { n: 0, km: 0, sec: 0 });
  return { gym, run: s(m.run), ride: s(m.ride), swim: s(m.swim) };
}

/* ---------- plaukimas, bėgimas ir dviratis (atstumas visur laikomas km) ---------- */
const SP = {
  run: { name: 'Bėgimas', one: 'bėgimas', few: 'bėgimai', many: 'bėgimų', min: 3, unit: '/km', col: 'var(--run)', bests: [5, 10, 21] },
  ride: { name: 'Dviratis', one: 'važiavimas', few: 'važiavimai', many: 'važiavimų', min: 15, unit: 'km/h', col: 'var(--ride)', bests: [40, 80, 120] },
  swim: { name: 'Plaukimas', one: 'plaukimas', few: 'plaukimai', many: 'plaukimų', min: .3, unit: '/100 m', col: 'var(--swim)', bests: [.5, 1, 2] }
};
const SPK = ['swim', 'run', 'ride'];
const pace = c => c.sport === 'run' ? c.sec / c.dist : c.sport === 'swim' ? c.sec / c.dist / 10 : c.dist / (c.sec / 3600);   // min/km, min/100 m arba km/h
const paceF = (sport, v) => sport === 'ride' ? lt(v, 1) : mmss(v);
const paceU = { run: 'min/km', ride: 'km/h', swim: 'min/100 m' };
const kmF = (sport, d) => sport === 'swim' ? int(d * 1000) + '\u00a0m' : lt(d, 1) + '\u00a0km';
const paceTxt = c => paceF(c.sport, pace(c)) + '\u00a0' + (c.sport === 'run' ? '/km' : c.sport === 'swim' ? '/100\u00a0m' : 'km/h');
/* Sudegintos kalorijos: iš Strava, jei yra, kitaip apytiksliai. Bėgimas ~1 kcal kilogramui kilometre, dviratis ir plaukimas pagal MET (Compendium of Physical Activities). */
function burn(c) {
  if (c.cal > 0) return c.cal; const W = model().weight; if (!W.length) return 0; const kg = bwAt(c.t), h = c.sec / 3600, v = c.dist / h;
  return c.sport === 'run' ? kg * c.dist : c.sport === 'swim' ? 7 * kg * h : (v < 16 ? 4 : v < 19.3 ? 6.8 : v < 22.5 ? 8 : v < 25.7 ? 10 : v < 32 ? 12 : 15.8) * kg * h;
}
const KINDS_RUN = ['Lengvas', 'Tempas', 'Intervalai', 'Ilgas', 'Varžybos'];
const FEEL = ['Labai lengva', 'Lengva', 'Vidutiniškai', 'Sunku', 'Labai sunku'];

/* ---------- ko trūksta: programėlė pati paprašo ---------- */
function asks() {
  const m = model(), ev = S.cfg.every, out = [], lw = m.weight[m.weight.length - 1], lm = m.meas[m.meas.length - 1], lr = m.run[m.run.length - 1];
  if (!lm || daysAgo(lm.t) >= ev.meas) out.push({ id: 'meas', icon: 'tape', t: lm ? 'Laikas pasimatuoti apimtis' : 'Įvesk pirmas apimtis', s: lm ? 'Paskutinį kartą ' + ago(lm.t) : 'Krūtinė, juosmuo, žastas ir kt.', a: 'meas', b: 'Įvesti' });
  if (!lw || daysAgo(lw.t) >= ev.weight) out.push({ id: 'weight', icon: 'scale', t: 'Pasisverk', s: lw ? 'Paskutinis: ' + lt(lw.kg) + ' kg, ' + ago(lw.t) : 'Dar nėra nė vieno įrašo', a: 'weight', b: 'Įvesti' });
  if (!lr || daysAgo(lr.t) >= 8) out.push({ id: 'run', icon: 'run', t: 'Įrašyk bėgimą', s: lr ? 'Paskutinis ' + ago(lr.t) : 'Dar nėra nė vieno įrašo', a: 'cardio', d: 'run', b: 'Įrašyti' });
  if (!S.cfg.goals.run) out.push({ id: 'goal', icon: 'flag', t: 'Bėgimo tikslas', s: 'Kiek km per savaitę?', a: 'goals', b: 'Nustatyti' });
  const sh = shoeNow(), sk = sh && shoeKm(sh); if (sh && sk >= sh.max * .92) out.push({ id: 'shoe', icon: 'shoe', t: 'Bėgimo batai jau padėvėti', s: `${esc(sh.name)}: ${int(sk)} iš ${int(sh.max)} km`, a: 'shoeEdit', d: sh.id, b: 'Žiūrėti' });
  const sl = suppList().filter(s => !suppOn(s.id, Date.now())); if (sl.length) out.push({ id: 'supp', icon: 'pill', t: 'Papildai', s: 'Liko: ' + sl.map(s => esc(s.name)).join(', '), a: 'sec', d: 'food', b: 'Žymėti' });
  const hid = ui.hide || {}; return out.filter(x => !(hid[x.id] && Date.now() - hid[x.id] < 20 * 36e5));
}
