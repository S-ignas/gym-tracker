'use strict';
/* GPS treniruotė: Start, km, laikas, tempas, kilometrų laikai ir maršrutas.
   iPhone tokiai programėlei GPS duoda tik kol ji atidaryta ir ekranas šviečia, todėl ekranas laikomas įjungtas,
   o jei vis tiek užgęsta, atkarpa sujungiama tiesia linija ir apie tai pasakoma. */
const LIM = { run: { step: 5, max: 8.5, q: 5 }, ride: { step: 12, max: 28, q: 10 } };
const rad = Math.PI / 180;
const metres = (a, b) => { const x = (b[1] - a[1]) * rad * Math.cos((a[0] + b[0]) / 2 * rad), y = (b[0] - a[0]) * rad; return Math.hypot(x, y) * 6371008; };
/* maršrutas vienoje trumpoje eilutėje (~1 m tikslumu) */
function enc(p, q) { let s = ''; for (const i of [0, 1]) { let v = Math.round(p[i] * 1e5) - (q ? Math.round(q[i] * 1e5) : 0); v = v < 0 ? ~(v << 1) : v << 1; while (v >= 32) { s += String.fromCharCode((32 | v & 31) + 63); v >>= 5; } s += String.fromCharCode(v + 63); } return s; }
function decLine(s) { const P = []; let i = 0, a = 0, b = 0; const n = () => { let r = 0, k = 0, c; do { c = s.charCodeAt(i++) - 63; r |= (c & 31) << k; k += 5; } while (c >= 32); return r & 1 ? ~(r >> 1) : r >> 1; }; while (i < s.length) { a += n(); b += n(); P.push([a / 1e5, b / 1e5]); } return P; }
const encLine = P => P.map((p, i) => enc(p, P[i - 1])).join('');
function thin(P, tol) {   // palieka tik posūkius
  if (P.length < 3) return P; const keep = new Uint8Array(P.length), st = [[0, P.length - 1]], cs = Math.cos(P[0][0] * rad); keep[0] = keep[P.length - 1] = 1;
  while (st.length) { const [a, b] = st.pop(), ax = P[a][1] * cs, ay = P[a][0], dx = P[b][1] * cs - ax, dy = P[b][0] - ay, L = dx * dx + dy * dy; let m = 0, k = -1; for (let i = a + 1; i < b; i++) { const px = P[i][1] * cs - ax, py = P[i][0] - ay, u = L ? Math.max(0, Math.min(1, (px * dx + py * dy) / L)) : 0, d = Math.hypot(px - u * dx, py - u * dy); if (d > m) { m = d; k = i; } } if (m * rad * 6371008 > tol) { keep[k] = 1; st.push([a, k], [k, b]); } }
  return P.filter((_, i) => keep[i]);
}

/* ---------- skaičiavimas (be ekrano, kad būtų galima patikrinti atskirai) ---------- */
const recNew = (sport, t) => ({ v: 1, sport, t0: t, mv: 0, on: t, d: 0, sp: [], line: '', up: 0, gap: 0, still: 0 });
const recStill = (s, now) => s.on && s.mt && s.st ? Math.max(0, now - s.mt - 4000) : 0;   // kiek dabar stovi
const recMs = (s, now) => Math.max(0, s.mv + (s.on ? now - s.on : 0) - s.still - recStill(s, now));
function recPause(s, now) { if (!s.on) return; const st = recStill(s, now); s.mv += now - s.on; s.still += st; s.on = 0; s.st = 0; s.a = null; s.k = null; s.win = []; }
function recGo(s, now) { if (s.on) return; s.on = now; s.a = null; s.k = null; s.st = 0; s.mt = 0; s.lf = 0; s.win = []; }
function recPoint(s, P, g) {   // g: { lat, lng, acc, alt, aac, spd, t }
  if (!s.on || !(g.acc <= 35)) return ''; const L = LIM[s.sport], z = [g.lat, g.lng], slow = g.spd != null && g.spd >= 0 && g.spd < .5, step = Math.max(L.step, g.acc * .7) * (slow ? 3 : 1);   // kai telefonas sako, kad stovi, GPS drebėjimas nelaikomas ėjimu
  if (s.lf && g.t <= s.lf) return '';
  const quiet = s.lf ? g.t - s.lf : 0; s.lf = g.t;
  if (!s.k || quiet > 15000) s.k = { p: z, v: g.acc * g.acc };
  else { s.k.v += quiet / 1000 * L.q * L.q; const K = s.k.v / (s.k.v + g.acc * g.acc); s.k.p = [s.k.p[0] + K * (z[0] - s.k.p[0]), s.k.p[1] + K * (z[1] - s.k.p[1])]; s.k.v *= 1 - K; }
  const p = s.k.p; if (g.alt != null && !(g.aac > 12)) { s.ea = s.ea == null ? g.alt : s.ea + .15 * (g.alt - s.ea); if (s.er == null) s.er = s.ea; if (s.ea - s.er >= 3) { s.up += s.ea - s.er; s.er = s.ea; } else if (s.er - s.ea >= 3) s.er = s.ea; }
  const add = () => { s.line += enc(p, P[P.length - 1]); P.push([Math.round(p[0] * 1e5) / 1e5, Math.round(p[1] * 1e5) / 1e5]); s.a = p; };
  if (!s.a) { if (P.length) (s.br = s.br || []).push(P.length); add(); s.mt = g.t; return ''; }
  const d = metres(s.a, p), dt = (g.t - s.mt) / 1000; let ev = '';
  if (d < step) { if (!s.st && quiet < 15000 && g.t - s.mt > (slow ? 7000 : 12000)) s.st = 1; return ''; }
  if (d / Math.max(1, dt) > L.max) { s.bad = (s.bad || 0) + 1; if (s.bad > 5) { s.bad = 0; s.a = null; } return ''; }   // GPS šuolis
  s.bad = 0;
  if (quiet > 20000) { s.gap += quiet; ev = 'gap'; (s.gs = s.gs || []).push(P.length); } else if (s.st) s.still += Math.max(0, g.t - s.mt - 4000);
  s.st = 0; const t1 = recMs({ ...s, mt: 0 }, g.t), d0 = s.d, t0 = s.lt || 0; s.d += d; s.lt = t1; s.mt = g.t; add(); const qs = s.q = s.q || [[0, 0, s.ea == null ? null : Math.round(s.ea * 2) / 2]]; if (s.d - qs[qs.length - 1][0] >= (s.sport === 'run' ? 25 : 70)) qs.push([Math.round(s.d), Math.round(t1 / 100) / 10, s.ea == null ? null : Math.round(s.ea * 2) / 2]);
  while (s.d >= (s.sp.length + 1) * 1000) { const m = (s.sp.length + 1) * 1000; s.sp.push(Math.round(t0 + (t1 - t0) * (m - d0) / d)); ev = ev || 'km'; }
  const W = s.win = s.win || []; W.push([t1, s.d]); while (W.length > 2 && t1 - W[1][0] > 30000) W.shift(); return ev;
}
const recNow = s => { const W = s.win || []; if (W.length < 2 || s.st) return 0; const a = W[0], b = W[W.length - 1], d = b[1] - a[1], t = (b[0] - a[0]) / 1000; return d > 30 && t > 5 ? pace({ sport: s.sport, dist: d / 1000, sec: t }) : 0; };
const recSplits = s => s.sp.map((t, i) => Math.round((t - (i ? s.sp[i - 1] : 0)) / 1000));

/* ---------- telefonas: GPS, ekranas, garsas, išsaugojimas ---------- */
const REC = { s: null, P: [], w: null, fix: null, err: 0, wl: null, noWl: false, dark: false, tap: 0, back: false, ac: null };
const recOn = () => !!REC.s;
const recKeep = () => { if (!REC.s) return; const { k, win, a, ...s } = REC.s; s.at = Date.now(); lsSet('gt2-rec', JSON.stringify(s)); };
function recLoad() {   // jei iPhone programėlę uždarė bėgant, treniruotė lieka
  let s; try { s = JSON.parse(lsRd('gt2-rec') || 'null'); } catch (e) {} if (!s || !s.t0 || !LIM[s.sport]) return false;
  if (s.on) { const at = Math.max(s.at || 0, s.lf || 0, s.on); s.mv += at - s.on; s.still += s.st && s.mt ? Math.max(0, at - s.mt - 4000) : 0; s.on = 0; } s.st = 0; s.a = s.k = null; s.win = []; REC.s = s; REC.P = decLine(s.line || ''); REC.back = true; return true;
}
function recWatch() {
  if (REC.w != null) navigator.geolocation.clearWatch(REC.w); if (!navigator.geolocation) { REC.err = 9; return; }
  REC.w = navigator.geolocation.watchPosition(p => {
    const c = p.coords, now = Date.now(), t = Math.abs(p.timestamp - now) < 6e4 ? p.timestamp : now; REC.err = 0; REC.fix = { acc: c.accuracy, at: now };
    if (REC.s) { const ev = recPoint(REC.s, REC.P, { lat: c.latitude, lng: c.longitude, acc: c.accuracy, alt: c.altitude, aac: c.altitudeAccuracy, spd: c.speed, t }); if (ev === 'km') recKm(); if (ev === 'gap') REC.msg = [Date.now(), `Ekranas buvo užgesęs ${mmss(REC.s.gap / 1000)}. Tą atkarpą sujungiau tiesia linija.`]; }
    recPaint();
  }, e => { if (e.code === 1) REC.err = 1; else if (!REC.fix) REC.err = e.code; recPaint(); }, { enableHighAccuracy: true, maximumAge: 0, timeout: 20000 });
}
async function recWake() { if (REC.wl || document.hidden || !(ui.tab === 'rec')) return; if (!navigator.wakeLock) { REC.noWl = true; return; } try { const l = await navigator.wakeLock.request('screen'); if (ui.tab !== 'rec') { l.release(); return; } REC.wl = l; REC.noWl = false; l.addEventListener('release', () => { REC.wl = null; }); } catch (e) { REC.noWl = true; } }
function recSound() { if (REC.ac || lsRd('gt2-beep') === '0' || !navigator.audioSession) return; try { navigator.audioSession.type = 'ambient'; REC.ac = new AudioContext(); } catch (e) {} }   // nenutildo muzikos
function recKm() {
  const s = REC.s, n = s.sp.length, x = recSplits(s)[n - 1]; REC.msg = [Date.now(), `${n} km. ${s.sport === 'run' ? mmss(x) + ' min/km' : lt(3600 / x, 1) + ' km/h'}`]; recKeep();
  beep(REC.ac, [0, .22]);
}
function beep(c, at) {
  if (!c) return; try { c.resume(); at.forEach(d => { const o = c.createOscillator(), g = c.createGain(), t = c.currentTime + d; o.frequency.value = 880; g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(.35, t + .02); g.gain.exponentialRampToValueAtTime(.001, t + .18); o.connect(g).connect(c.destination); o.start(t); o.stop(t + .2); }); } catch (e) {}
}
let recT = 0, recN = 0;
function recTick() { clearInterval(recT); recT = setInterval(() => { if (ui.tab !== 'rec') { recOff(); return; } recPaint(); if (++recN % 10 === 0) { recKeep(); recWake(); } const s = REC.s; if (s && s.on && !REC.dark && Date.now() - REC.tap > 45000 && !dlg().open) recDark(true); }, 500); }
function recOff() { clearInterval(recT); if (REC.w != null) navigator.geolocation.clearWatch(REC.w); REC.w = null; REC.fix = null; if (REC.wl) REC.wl.release().catch(() => {}); REC.wl = null; }
const recClear = () => { REC.s = null; REC.P = []; REC.back = false; REC.msg = null; REC.dark = false; lsSet('gt2-rec', null); };

/* ---------- maršruto piešinys ---------- */
function routePath(P, W, H, br, also) {   // also: suplanuotas maršrutas tame pačiame mastelyje
  const own = P; if (also) P = P.concat(also); if (P.length < 2) return ''; const cs = Math.cos(P[0][0] * rad); let a = 1e9, b = -1e9, c = 1e9, d = -1e9; P.forEach(p => { const x = p[1] * cs; a = Math.min(a, x); b = Math.max(b, x); c = Math.min(c, p[0]); d = Math.max(d, p[0]); });
  const k = Math.min((W - 24) / Math.max(b - a, 1e-5), (H - 24) / Math.max(d - c, 1e-5), 9e4), X = p => ((W - (b - a) * k) / 2 + (p[1] * cs - a) * k).toFixed(1), Y = p => ((H - (d - c) * k) / 2 + (d - p[0]) * k).toFixed(1), n = Math.max(1, Math.ceil(P.length / 700)), B = new Set(br || []); let s = '', cut = true; P = own; const g = also ? also.map((p, i) => (i ? 'L' : 'M') + X(p) + ' ' + Y(p)).join('') : ''; if (!P.length) return { d: '', g };
  P.forEach((p, i) => { if (B.has(i)) cut = true; if (i % n && i !== P.length - 1 && !cut) return; s += (cut ? 'M' : 'L') + X(p) + ' ' + Y(p); cut = false; });
  return { d: s, g, a: [X(P[0]), Y(P[0])], b: [X(P[P.length - 1]), Y(P[P.length - 1])] };
}
const gpsPart = r => (r.route ? mapBox(r.k ? 'c:' + r.k : 'fin') : '') + splitList(r);

/* ---------- ekranas ---------- */
const gpsTxt = () => REC.err === 1 ? ['bad', 'GPS neleidžiamas'] : REC.err === 9 ? ['bad', 'Šis įrenginys GPS neturi'] : !REC.fix || Date.now() - REC.fix.at > 15000 ? ['wait', REC.s && REC.fix ? 'GPS signalo nėra' : 'Ieškau GPS'] : REC.fix.acc <= 12 ? ['ok', 'GPS geras'] : REC.fix.acc <= 35 ? ['mid', 'GPS vidutinis'] : ['wait', 'GPS silpnas'];
function viewRec() {
  const s = REC.s, sp = s ? s.sport : ui.sp === 'ride' ? 'ride' : 'run', run = sp === 'run', top = `<div class="rtop"><span class="gps" id="r-g"></span>${s ? '' : `<button class="ib gl" data-a="recShut" aria-label="Uždaryti">${ic('x')}</button>`}</div>`;
  if (!s) return `<div class="rec">${top}<h1 class="rh">${ic(sp)}${SP[sp].name}</h1>
    ${followed(sp) ? `<p class="fol">Seksi maršrutą „${esc(followed(sp).name)}“</p>` : ''}<div class="rgo"><button class="start" data-a="recStart" style="--c:${SP[sp].col}">Start</button><p id="r-h"></p></div>
    <ul class="rtip"><li>Ekranas liks įjungtas pats. Nespausk šoninio mygtuko ir neišeik į kitą programėlę: tada iPhone sustabdo GPS.</li><li>Po 45 sekundžių ekranas patamsėja ir nebereaguoja į prisilietimus, todėl telefoną gali laikyti rankoje ar dėkle.</li></ul></div>`;
  return `<div class="rec go${s.on ? '' : ' pz'}">${top}<div class="rbig"><b id="r-d"></b><span>km</span></div>
    <div class="rq"><div><b id="r-t"></b><span>Laikas</span></div><div><b id="r-n"></b><span>${run ? 'Tempas dabar' : 'Greitis dabar'}</span></div><div><b id="r-a"></b><span>${run ? 'Vid. tempas' : 'Vid. greitis'}</span></div><div><b id="r-l"></b><span>Paskutinis km</span></div></div>
    <svg class="trk live" id="r-r" viewBox="0 0 340 190" aria-hidden="true"><path class="fol"/><path style="stroke:${SP[sp].col}"/><circle r="5" class="s"/><circle r="6" style="fill:${SP[sp].col}"/></svg><p class="rmsg" id="r-m" role="status"></p>
    <div class="rbar">${s.on ? `<button class="rbtn" data-a="recDark" aria-label="Kišenės ekranas">${ic('lock')}</button><button class="rbtn big" data-a="recPause" aria-label="Pauzė">${ic('pause')}</button><span class="rbtn x"></span>` : `<button class="btn pri" data-a="recPlay">${ic('play')}<span>Tęsti</span></button><button class="btn sec" data-a="recEnd">${ic('flag')}<span>Baigti</span></button>`}</div></div>
    <div class="dark" id="r-k" ${REC.dark ? '' : 'hidden'}><div class="rbig"><b id="k-d"></b><span>km</span></div><div class="rq"><div><b id="k-t"></b><span>Laikas</span></div><div><b id="k-n"></b><span>${run ? 'Tempas' : 'Greitis'}</span></div></div><p id="k-m"></p><button class="hold" id="r-u"><i></i><span>Laikyk, kad atrakintum</span></button></div>`;
}
let drawn = 0;
const followed = sport => routes().find(r => r.id === ui.follow && r.sport === sport);
function recPaint() {
  if (ui.tab !== 'rec') return; const set = (id, v) => { const e = document.getElementById(id); if (e && e.textContent !== v) e.textContent = v; }, s = REC.s, g = document.getElementById('r-g'), [c, t] = gpsTxt(); if (g) { g.className = 'gps ' + c; g.textContent = t; }
  if (!s) { set('r-h', REC.err === 1 ? 'iPhone: Settings, Privacy & Security, Location Services, Safari Websites. Pasirink „While Using“ ir įjunk „Precise Location“, tada grįžk čia.' : c === 'ok' || c === 'mid' ? 'Paruošta' : 'Išeik į lauką ir palauk, kol GPS taps geras. Pradėti gali ir dabar.'); return; }
  const now = Date.now(), ms = recMs(s, now), km = s.d / 1000, run = s.sport === 'run', n = recNow(s), L = recSplits(s), f = v => v ? paceF(s.sport, v) : '–', av = km > .05 ? pace({ sport: s.sport, dist: km, sec: ms / 1000 }) : 0, l = L[L.length - 1], D = lt(Math.floor(km * 100) / 100, 2).replace(/^(\d+)$/, '$1,00').replace(/^(\d+,\d)$/, '$10');
  set('r-d', D); set('k-d', D); set('r-t', hms(Math.floor(ms / 1000))); set('k-t', hms(Math.floor(ms / 1000))); set('r-n', f(n)); set('k-n', f(n || av)); set('r-a', f(av)); set('r-l', l ? run ? mmss(l) : lt(3600 / l, 1) : '–');
  const m = REC.err === 1 ? 'GPS išjungtas. Įjunk vietos leidimą iPhone nustatymuose.' : REC.msg && now - REC.msg[0] < 9000 ? REC.msg[1] : REC.back && !s.on ? 'Radau nebaigtą treniruotę. Tęsk arba baik.' : !s.on ? 'Pauzė' : s.st ? 'Stovi, laikas sustabdytas' : c !== 'ok' && c !== 'mid' ? t : REC.noWl ? 'Ekranas gali užgesti pats. Kartais paliesk.' : ''; set('r-m', m); set('k-m', m);
  if (REC.P.length !== drawn || !document.querySelector('#r-r path+path').getAttribute('d')) { drawn = REC.P.length; const fo = followed(s.sport), r = routePath(REC.P, 340, 190, s.br, fo && decLine(fo.line)), v = document.getElementById('r-r'); if (r && v) { v.children[0].setAttribute('d', r.g || ''); v.children[1].setAttribute('d', r.d); if (r.a) [[2, r.a], [3, r.b]].forEach(([i, q]) => { v.children[i].setAttribute('cx', q[0]); v.children[i].setAttribute('cy', q[1]); }); } }
}
function recDark(on) { REC.dark = on; REC.tap = Date.now(); const k = document.getElementById('r-k'); if (k) k.hidden = !on; recPaint(); }
function recOpen(sp) { if (sp) ui.sp = sp; REC.tap = Date.now(); go('rec'); recWatch(); recWake(); recTick(); recPaint(); }
function recEnd() {
  const s = REC.s; if (!s) return; recPause(s, Date.now()); recKeep(); render(); recPaint(); const sec = Math.round(recMs(s, Date.now()) / 1000), km = Math.floor(s.d / 10) / 100;
  if (km < .1) { openSheet('Treniruotė per trumpa', `<p class="mut">Nubėgta mažiau nei 100 m, todėl išsaugoti nėra ko.</p><div class="cta">${btn('recDrop', 'Ištrinti', { c: 'pri', x: 'type="button"' })}${btn('close', 'Grįžti', { c: 'gh', x: 'type="button"' })}</div>`, { n: 'rec' }); return; }
  REC.fin = { t: s.t0, sport: s.sport, dist: km, sec, ...(s.up >= 1 ? { elev: Math.round(s.up) } : {}), gps: 1, route: encLine(thin(REC.P, 5)), splits: recSplits(s), ...((s.q || []).length > 8 ? { st: streamOf(s.q), be: bestOf(s.q, s.sport) } : {}) }; sheetCardio(s.sport, REC.fin, true);
}
const recA = {
  recOpen: el => recOpen(el.dataset.d), recShut: () => { const k = ui.sp; recOff(); go(k === 'ride' ? 'ride' : 'run'); },
  recStart: () => { REC.P = []; REC.back = false; REC.msg = null; REC.s = recNew(ui.sp === 'ride' ? 'ride' : 'run', Date.now()); REC.tap = Date.now(); if (REC.w == null || REC.err) recWatch(); recWake(); recSound(); recKeep(); render(); recPaint(); },
  recPause: () => { recPause(REC.s, Date.now()); recKeep(); render(); recPaint(); }, recPlay: () => { REC.back = false; REC.tap = Date.now(); recGo(REC.s, Date.now()); recWatch(); recWake(); recSound(); recKeep(); render(); recPaint(); },
  recDark: () => recDark(true), recEnd: () => recEnd(),
  recDrop: () => { const s = REC.s, P = REC.P; if (dlg().open) dlg().close(); recClear(); recOff(); go(s.sport); toast('Treniruotė ištrinta', () => { REC.s = s; REC.P = P; REC.back = true; recKeep(); recOpen(); }); }
};
if (typeof document !== 'undefined') {
  document.addEventListener('pointerdown', e => { if (ui.tab !== 'rec') return; REC.tap = Date.now(); recWake(); const u = e.target.closest('#r-u'); if (!u) return; u.classList.add('on'); clearTimeout(REC.h); REC.h = setTimeout(() => { u.classList.remove('on'); recDark(false); }, 900); });
  ['pointerup', 'pointercancel'].forEach(n => document.addEventListener(n, () => { clearTimeout(REC.h); const u = document.getElementById('r-u'); if (u) u.classList.remove('on'); }));
  document.addEventListener('contextmenu', e => { if (e.target.closest && e.target.closest('.dark')) e.preventDefault(); });
  document.addEventListener('visibilitychange', () => { if (ui.tab !== 'rec') return; recKeep(); if (!document.hidden) { if (REC.wl) REC.wl.release().catch(() => {}); REC.wl = null; recWatch(); recWake(); recPaint(); } });
}
