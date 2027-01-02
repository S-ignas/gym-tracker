'use strict';
/* Maršruto planavimas: bakstelėjus žemėlapyje linija eina takais ir gatvėmis (FOSSGIS OSRM, routing.openstreetmap.de, ne dažniau kaip 1 užklausa per sekundę),
   be ryšio – tiesiai. Taip pat pasiūlo norimo ilgio ratą. Išsaugoti maršrutai: S.cfg.routes [{ id, name, sport, km, line }]; ui.follow – kurį sekti bėgant. */
const ROUTER = 'https://routing.openstreetmap.de/';
const PL = { sport: 'run', pts: [], legs: [], q: Promise.resolve(), t: 0, busy: 0, n: 0 };
const routes = () => (S.cfg && S.cfg.routes) || [];
const plLine = () => PL.legs.flat(), lineKm = P => P.reduce((a, p, i) => i ? a + metres(P[i - 1], p) : 0, 0) / 1000;
// viena užklausa per sekundę, eilėje
function osrm(pts, sport) {
  const job = async () => { const w = PL.t + 1100 - Date.now(); if (w > 0) await new Promise(r => setTimeout(r, w)); PL.t = Date.now(); const r = await fetch(`${ROUTER}routed-${sport === 'ride' ? 'bike' : 'foot'}/route/v1/driving/${pts.map(p => p[1].toFixed(5) + ',' + p[0].toFixed(5)).join(';')}?overview=full&geometries=polyline`, { referrerPolicy: 'strict-origin-when-cross-origin' }); const j = await r.json(); if (j.code !== 'Ok') throw new Error(j.code); const P = decLine(j.routes[0].geometry); if (P.length < 2) throw new Error('tuščia'); return { P, m: j.routes[0].distance }; };
  const p = PL.q.then(job, job); PL.q = p.catch(() => {}); return p;
}
function routeCard(sport) {
  const A = routes().filter(r => r.sport === sport), f = routes().find(r => r.id === ui.follow);
  return card('rtc', 'Mano maršrutai', '', (A.length ? `<ul class="pbs">${A.map(r => `<li><button data-a="routeOpen" data-d="${r.id}"><span>${esc(r.name)}</span><b>${lt(r.km, 1)} km</b>${f === r ? '<em>Sekamas kitą kartą paspaudus „Pradėti“</em>' : ''}</button></li>`).join('')}</ul>` : `<p class="mut">Nusibraižyk maršrutą arba leisk pasiūlyti norimo ilgio ratą.</p>`) + `<div class="rowb">${btn('planOpen', 'Planuoti maršrutą', { i: 'map', d: sport })}</div>`);
}
function sheetRoute(r) {
  const f = ui.follow === r.id; openSheet(esc(r.name), `${mapBox('rt:' + r.id)}<div class="ags"><div><b>${lt(r.km, 1)}<i>km</i></b><span>atstumas</span></div>${r.sport === 'run' && vHour('run') ? `<div><b>${hms(Math.round(r.km * 1000 / vHour('run') * 1.25 / 60) * 60)}</b><span>apie, lėtai bėgant</span></div>` : ''}</div>${field('rt-n', 'Pavadinimas', { v: r.name, max: 40 })}<div class="acs">${btn('routeFollow', f ? 'Nebesekti' : 'Sekti kitą kartą', { i: 'flag', d: r.id, x: 'type="button"' })}${btn('routeGpx', 'GPX failas', { i: 'file', d: r.id, x: 'type="button"' })}</div><p class="how">GPX failą gali įkelti į laikrodį ar kitą programėlę. Sekant linija matysis ekrane, kai įrašinėsi treniruotę.</p><div class="cta">${btn('routeSave', 'Išsaugoti', { c: 'pri', d: r.id, x: 'type="button"' })}${btn('routeDel', 'Ištrinti', { c: 'gh', d: r.id, x: 'type="button"' })}</div>`, { n: 'route' });
}
const LOOP = { run: [5, 8, 10, 15, 20], ride: [30, 50, 80, 100, 130] };
function planOpen(sport) {
  Object.assign(PL, { sport, pts: [], legs: [], busy: 0, loop: 0 }); PL.n++; const m = mapd(), T = tracks(sport, 0), last = T[T.length - 1] || tracks(sport === 'run' ? 'ride' : 'run', 0).slice(-1)[0], c = last ? last.P[0] : PL.me || [54.8985, 23.9036];
  m.innerHTML = `<div class="map"></div><button type="button" class="ib mx" data-a="mapClose" aria-label="Uždaryti">${ic('x')}</button><div class="mz"><button type="button" data-a="mapZ" data-s="1" aria-label="Priartinti">${ic('plus')}</button><button type="button" data-a="mapZ" data-s="-1" aria-label="Atitolinti">${ic('minus')}</button><button type="button" data-a="planMe" aria-label="Mano vieta">${ic('loc')}</button></div><div class="mcard pl" role="status"></div>${OSM}`;
  if (!m.open) m.showModal();
  MV = mapView(m.querySelector('.map'), [], { live: 1, sport, center: c, pad: [84, 34, 210, 34], tap: (a, b) => planAdd([a, b]), over: (g, X, Y, dot, col) => {
    PL.legs.forEach(L => { [[9, 'rgba(8,12,24,.72)'], [4.5, col]].forEach(([w, s]) => { g.beginPath(); L.forEach((p, i) => { const x = X(wx(p[1])), y = Y(wy(p[0])); i ? g.lineTo(x, y) : g.moveTo(x, y); }); g.lineWidth = w; g.strokeStyle = s; g.stroke(); }); });
    PL.pts.forEach((p, i) => dot(wx(p[1]), wy(p[0]), i ? 6 : 8, i ? '#fff' : col, i ? 'rgba(8,12,24,.8)' : '#fff')); } });
  planPaint();
}
function planPaint(msg) {
  const c = mapd().querySelector('.mcard'); if (!c) return; const P = plLine(), km = lineKm(P), n = PL.pts.length, shut = n > 2 && metres(PL.pts[0], PL.pts[n - 1]) < 5;
  c.innerHTML = `<div class="plh"><b>${n > 1 ? lt(km, 1) + ' km' : 'Bakstelėk, kur pradėsi'}</b><span>${msg || (PL.busy ? 'Ieškau kelio…' : PL.loop ? 'Prasideda ir baigiasi toje pačioje vietoje.' : n > 1 ? 'Bakstelėk toliau, kad pratęstum.' : n ? 'Dabar bakstelėk, kur bėgti arba važiuoti, arba rinkis ratą.' : 'Arba iškart rinkis, kokio ilgio rato nori.')}</span></div>${n < 2 ? `<div class="chs">${LOOP[PL.sport].map(k => `<button type="button" class="ch" data-a="planLoop" data-d="${k}">${k} km</button>`).join('')}</div>` : `<div class="plb">${btn('planUndo', 'Atgal', { x: 'type="button"' })}${PL.loop ? btn('planLoop', 'Kitas ratas', { d: PL.want, x: 'type="button"' }) : shut ? '' : btn('planHome', 'Į pradžią', { x: 'type="button"' })}${btn('planSave', 'Išsaugoti', { c: 'pri', x: 'type="button"' })}</div>`}`; if (MV) MV.draw();
}
async function planAdd(p) {
  if (PL.pts.length && metres(PL.pts[PL.pts.length - 1], p) < 12) return; const n = PL.n; PL.loop = 0; PL.pts.push(p); if (PL.pts.length < 2) { planPaint(); return; } const i = PL.pts.length - 1, a = PL.pts[i - 1], L = [a, p]; PL.legs.push(L); PL.busy++; planPaint(); let bad_ = false;
  try { const r = await osrm([a, p], PL.sport); if (PL.n === n && PL.legs.includes(L)) { L.splice(0, L.length, ...r.P); if (i === 1) PL.pts[0] = r.P[0]; PL.pts[i] = r.P[r.P.length - 1]; } } catch (e) { bad_ = true; } if (PL.n !== n) return; PL.busy--; planPaint(bad_ ? 'Kelio nepavyko rasti, todėl jungiu tiesiai.' : '');
}
// išmeta atšakas „iki taško ir atgal tuo pačiu keliu“
function noSpur(P) { const Q = []; P.forEach(p => { if (Q.length > 2 && metres(Q[Q.length - 2], p) < 2) Q.pop(); else if (!Q.length || metres(Q[Q.length - 1], p) > .5) Q.push(p); }); return Q.length > 8 ? Q : P; }
// ratas: trys taškai apskritime pro pradžią; spindulys pataisomas pagal tikrą kelio ilgį
async function planLoop(km) {
  const n = ++PL.n, s = PL.pts[0] || MV.center(); PL.busy = 1; PL.pts = [s]; PL.legs = []; PL.want = km; planPaint('Ieškau rato…'); const b = Math.random() * 2 * Math.PI, cs = Math.cos(s[0] * rad), at = (r, f) => { const x = Math.cos(b) * r + Math.cos(b + Math.PI + f) * r, y = Math.sin(b) * r + Math.sin(b + Math.PI + f) * r; return [s[0] + y / 111320, s[1] + x / (111320 * cs)]; }; let r = km * 1000 / (2 * Math.PI * 1.25), best = null;
  try { for (let k = 0; k < 4; k++) { const W = [s, at(r, Math.PI * .5), at(r, Math.PI), at(r, Math.PI * 1.5), s], x = await osrm(W, PL.sport); if (PL.n !== n) return; x.P = noSpur(x.P); x.m = lineKm(x.P) * 1000; if (!best || Math.abs(x.m - km * 1000) < Math.abs(best.m - km * 1000)) best = x; if (Math.abs(x.m / km / 1000 - 1) < .07) break; r *= clamp(km * 1000 / x.m, .5, 1.8); } } catch (e) {}
  if (PL.n !== n) return; PL.busy = 0; if (!best) { planPaint('Rato rasti nepavyko. Patikrink internetą arba pasirink kitą pradžią.'); return; } const P = best.P; PL.pts = [P[0], P[Math.floor(P.length / 2)], P[P.length - 1]]; PL.legs = [P.slice(0, Math.floor(P.length / 2) + 1), P.slice(Math.floor(P.length / 2))]; PL.pts[2] = PL.pts[0].slice(); PL.loop = 1; planPaint(); MV.fitP(P);
}
function planMe() { if (!navigator.geolocation) return; planPaint('Ieškau tavo vietos…'); navigator.geolocation.getCurrentPosition(p => { PL.me = [p.coords.latitude, p.coords.longitude]; if (MV) MV.go(PL.me); planPaint(); }, () => planPaint('Vietos nustatyti nepavyko. Patikrink, ar leidi ją naudoti.'), { enableHighAccuracy: true, timeout: 12000, maximumAge: 60000 }); }
const routeBy = id => routes().find(r => r.id === id);
const planA = {
  planOpen: el => planOpen(el.dataset.d || spSel()), planMe: () => planMe(), planLoop: el => planLoop(+el.dataset.d), planHome: () => planAdd(PL.pts[0].slice()),
  planUndo: () => { PL.n++; PL.busy = 0; if (PL.loop) { PL.pts.length = 1; PL.legs = []; PL.loop = 0; } else { PL.pts.pop(); PL.legs.pop(); } planPaint(); },
  planSave: () => { const P = plLine(), km = lineKm(P); if (km < .2) return; const loop = metres(P[0], P[P.length - 1]) < 60, r = { id: uid(), name: `${lt(km, 1)} km ${loop ? 'ratas' : 'maršrutas'}`, sport: PL.sport, km: Math.round(km * 100) / 100, line: encLine(thin(P, 3)) }; S.cfg.routes = routes().concat([r]); putCfg(); mapd().close(); ui.sp = PL.sport; render(); sheetRoute(r); toast('Maršrutas išsaugotas'); },
  routeOpen: el => { const r = routeBy(el.dataset.d); if (r) sheetRoute(r); }, routeGpx: el => { const r = routeBy(el.dataset.d); save('marsrutas-' + lt(r.km, 1).replace(',', '-') + 'km.gpx', gpxOf(r.name, decLine(r.line)), 'application/gpx+xml'); },
  routeSave: el => { const r = routeBy(el.dataset.d), n = V('rt-n'); if (!n) return bad('rt-n', 'Įrašyk pavadinimą.'); S.cfg.routes = routes().map(x => x === r ? { ...x, name: n } : x); putCfg(); closeSheet(); render(); toast('Išsaugota'); },
  routeFollow: el => { ui.follow = ui.follow === el.dataset.d ? '' : el.dataset.d; render(); closeSheet(); toast(ui.follow ? 'Linija matysis, kai pradėsi treniruotę' : 'Maršruto nebeseksi'); },
  routeDel: el => { const was = clone(routes()); S.cfg.routes = routes().filter(r => r.id !== el.dataset.d); if (ui.follow === el.dataset.d) ui.follow = ''; putCfg(); closeSheet(); render(); toast('Maršrutas ištrintas', () => { S.cfg.routes = was; putCfg(); }); },
  mapPlay: () => MV && MV.play()
};
