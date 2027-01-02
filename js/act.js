'use strict';
/* Greičiai (bėgimas, dviratis, plaukimas): Greitis, Žemėlapis, Forma, Įrašai. Ir vienos treniruotės langas (sheetAct). */
const SVS = [['spd', 'Greitis'], ['map', 'Žemėlapis'], ['form', 'Forma'], ['list', 'Įrašai']];
const svNow = () => { const k = spSel(); return ui.sv === 'map' && k === 'swim' || !SVS.some(s => s[0] === ui.sv) ? 'spd' : ui.sv; };
function secSpeed() {
  const sport = spSel(), all = model()[sport], sv = svNow(), swim = sport === 'swim', run = sport === 'run';
  let h = `<div class="ctl"><div class="rng sps3" role="group" aria-label="Sportas">${['run', 'ride', 'swim'].map(k => `<button data-a="spk" data-d="${k}" class="${k}" aria-pressed="${k === sport}">${ic(k)}${SP[k].name}</button>`).join('')}</div><div class="rng svs" role="group" aria-label="Ką rodyti">${SVS.filter(s => !(swim && s[0] === 'map')).map(([k, n]) => `<button data-a="sv" data-d="${k}" aria-pressed="${k === sv}">${n}</button>`).join('')}</div></div>`;
  if (!all.length && sv !== 'form' && sv !== 'map') return h + empty({ run: 'Dar nėra nė vieno bėgimo.', ride: 'Dar nėra nė vieno važiavimo.', swim: 'Dar nėra nė vieno plaukimo.' }[sport], btn('tab', 'Įrašyti pirmą', { c: 'pri', d: sport }));
  if (sv === 'form') return h + formView(sport);
  const from = since(sport), L = all.filter(c => c.t >= from); if (all.length) h += rangeBar(sport);
  if (sv === 'map') return h + `<div class="grid2">${mapSec(sport, L)}${routeCard(sport)}${matchCard(sport)}${segCard(sport)}</div>`;
  if (!L.length) return h + empty(`Šiuo laikotarpiu įrašų nėra. Paskutinis: ${fd(all[all.length - 1].t)}`);
  return h + `<div class="grid2">${sv === 'list' ? listView(sport, L, from, run) : (run ? predCard() : '') + paceCard(sport, L) + effCard(sport, from) + zoneCard(sport, L)}</div>`;
}
function paceCard(sport, L) {
  const s = SP[sport], run = sport === 'run', swim = sport === 'swim', slow = sport !== 'ride', Q = L.filter(c => c.dist >= s.min); if (Q.length < 2) return '';
  const avg = Q.map((c, i) => { const w = Q.slice(Math.max(0, i - 2), i + 3).map(pace).sort((a, b) => a - b); return w[Math.floor(w.length / 2)]; }), t = { run: 'Bėgimo tempas', ride: 'Dviračio greitis', swim: 'Plaukimo tempas' }[sport];
  return `<section><h3>${t}</h3>` + chart((el, W) => lineChart(el, W, { pts: Q.map(c => ({ t: c.t, y: pace(c), big: paceF(sport, pace(c)) + ' ' + paceU[sport], small: fd(c.t) + ' ' + kmF(sport, c.dist) })), avg, f: v => paceF(sport, v).replace(/,0$/, ''), pace: slow, inv: slow, pad: run ? 5 : swim ? 2 : .5, gap: 75, col: s.col, label: t })) + `<p class="how">Taškas yra vienas ${s.one} (nuo ${swim ? s.min * 1000 + ' m' : s.min + ' km'}). Kuo linija aukščiau, tuo greičiau.</p></section>`;
}
function predCard() {
  const p = predict(); if (!p) return ''; return card('prd', 'Kiek nubėgtum dabar', '', `<ul class="msr two">${p.r.map(([D, s, ok]) => `<li><div><span>${EFN[D]}</span><b>${hms(s)}</b><em>${mmss(s / D * 1000)} min/km${ok ? '' : ', spėjimas iš trumpų'}</em></div></li>`).join('')}</ul><p class="how">Spėju iš greičiausių tavo atkarpų per ${p.days < 100 ? '12 savaičių' : p.days < 200 ? 'pusmetį' : 'metus'}. Jei per jas stipriai nesistengei, varžybose gali būti ir greičiau.</p>`);
}
function effCard(sport, from) {
  const s = SP[sport], all = model()[sport], slow = sport !== 'ride';
  if (!EFF[sport]) return `<section><h3>Rekordai</h3><ul class="pbs">${s.bests.map(k => { const f = all.filter(c => c.dist >= k), b = f.length && f.reduce((q, c) => (slow ? pace(c) < pace(q) : pace(c) > pace(q)) ? c : q), nm = int(k * 1000) + ' m ir daugiau'; return `<li>${b ? `<button data-a="cardioEdit" data-d="${b.k}"><span>${nm}</span><b>${paceTxt(b)}</b><em>${kmF(sport, b.dist)} per ${hms(b.sec)}, ${fdS(b.t)}</em></button>` : `<div><span>${nm}</span><b>–</b><em>dar nebuvo</em></div>`}</li>`; }).join('')}</ul></section>`;
  const R = EFF[sport].map(D => [D, bestEff(sport, D, from), bestEff(sport, D)]).filter(x => x[1]); if (!R.length) return '';
  return card('eff', 'Greičiausios atkarpos', spanTxt(sport), `<ul class="pbs">${R.map(([D, b, a]) => `<li><button data-a="cardioEdit" data-d="${b.c.k}"><span>${EFN[D]}${b === a || b.s === a.s ? ' <small class="pr1">rekordas</small>' : ''}</span><b>${hms(b.s)}</b><em>${sport === 'run' ? mmss(b.s / D * 1000) + ' min/km' : lt(D / b.s * 3.6, 1) + ' km/h'}, ${fdS(b.c.t)}${b.s === a.s ? '' : `. Rekordas ${hms(a.s)}`}</em></button></li>`).join('')}</ul><p class="how">Greičiausiai įveiktas atstumas bet kurioje ${sport === 'run' ? 'bėgimo' : 'važiavimo'} vietoje.</p>`);
}
function zoneCard(sport, L) {
  const A = { hr: [0, 0, 0, 0, 0], pace: [0, 0, 0, 0, 0] }; L.forEach(c => { const z = zonesOf(c); if (z) z.z.forEach((v, i) => { A[z.k][i] += v; }); }); const sum = a => a.reduce((x, y) => x + y, 0), k = sum(A.hr) >= sum(A.pace) ? 'hr' : 'pace'; if (!sum(A[k])) return '';
  const z = A[k], easy = Math.round((z[0] + z[1]) / sum(z) * 100); return card('zns', k === 'hr' ? 'Pulso zonos' : 'Tempo zonos', k === 'hr' ? btn('goalL', 'Keisti', { c: 'xs', i: 'edit', d: sport }) : spanTxt(sport), zoneBars(z, k, sport) + `<p class="how">Lengvai: ${easy}\u00a0%. Ištvermei dažniausiai siūloma apie 80\u00a0% laiko treniruotis lengvai.${k === 'hr' ? ` Didžiausias pulsas: ${hrMax()}.` : ''}</p>`);
}
function listView(sport, L, from, run) {
  const s = SP[sport], swim = sport === 'swim', km = L.reduce((a, c) => a + c.dist, 0), sec = L.reduce((a, c) => a + c.sec, 0), lg = L.reduce((b, c) => c.dist > b.dist ? c : b), up = L.reduce((a, c) => a + (c.elev || 0), 0), R = L.slice().reverse(), n = ui.more === sport ? R.length : 8;
  return `<section><h3>Iš viso ${spanTxt(sport)}</h3><div class="big3 four"><div><b>${swim ? lt(km, 1) : int(km)}<i>km</i></b><span>${cnt(L.length, s.one, s.few, s.many)}</span></div><div><b>${paceF(sport, pace({ sport, dist: km, sec }))}<i>${paceU[sport]}</i></b><span>vid. ${sport === 'ride' ? 'greitis' : 'tempas'}</span></div><div><b>${swim ? int(lg.dist * 1000) : lt(lg.dist, 1)}<i>${swim ? 'm' : 'km'}</i></b><span>ilgiausias, ${fdS(lg.t)}</span></div><div><b>${sec < 7200 ? int(sec / 60) : int(sec / 3600)}<i>${sec < 7200 ? 'min' : 'h'}</i></b><span>${up > 50 ? `ir ${int(up)} m į kalną` : 'iš viso laiko'}</span></div></div></section><section>${kmChart(sport, L, from)}</section>${run ? shoeCard() : ''}<section class="full"><h3>${{ run: 'Visi bėgimai', ride: 'Visi važiavimai', swim: 'Visi plaukimai' }[sport]}</h3>${cardioList(sport, R.slice(0, n))}${R.length > n ? btn('more', `Rodyti visus ${R.length}`, { c: 'gh', d: sport }) : ''}</section>`;
}

/* ---------- žemėlapio skiltis ---------- */
function matchCard(sport) {
  const G = matchSets(sport).filter(g => g.length > 1).sort((a, b) => b.length - a.length).slice(0, 6); if (!G.length) return '';
  return card('mtc', 'Dažni maršrutai', '', `<ul class="pbs">${G.map(g => { const l = g[g.length - 1], b = g.reduce((x, c) => faster(c) < faster(x) ? c : x); return `<li><button data-a="matchOpen" data-d="${l.k}"><span>${kmF(sport, l.dist)}${l.name && !/run|ride|bėg|važ/i.test(l.name) ? ', ' + esc(l.name.slice(0, 24)) : ''}</span><b>${cnt(g.length, 'kartas', 'kartai', 'kartų')}</b><em>Greičiausiai ${paceTxt(b)}, paskutinį kartą ${paceTxt(l)}</em></button></li>`; }).join('')}</ul>`);
}
function sheetMatch(c) {
  const g = matchOf(c); if (!g) return; const s = c.sport, slow = s !== 'ride', R = g.slice().sort((a, b) => faster(a) - faster(b));
  openSheet('Tas pats maršrutas', `${mapBox('c:' + g[g.length - 1].k)}${g.length > 1 ? chart((el, W) => lineChart(el, W, { pts: g.map(x => ({ t: x.t, y: pace(x), big: paceF(s, pace(x)) + ' ' + paceU[s], small: fd(x.t) + ' ' + hms(x.sec) })), f: v => paceF(s, v).replace(/,0$/, ''), pace: slow, inv: slow, pad: slow ? 5 : .5, gap: 400, col: SP[s].col, label: 'Tempas tuo pačiu maršrutu' })) : ''}<ol class="rk">${R.slice(0, 12).map((x, i) => `<li${x.k === c.k ? ' class="me"' : ''}><button type="button" data-a="cardioEdit" data-d="${x.k}"><i>${i + 1}</i><span>${fd(x.t)}</span><b>${hms(x.sec)}</b><em>${paceTxt(x)}</em></button></li>`).join('')}</ol>`, { n: 'match' }); watchCharts(dlg());
}
function segCard(sport) {
  const A = segs(sport); if (!A.length) return `<section class="sgc"><h3>Mano atkarpos</h3><p class="mut">Pasirink maršruto dalį, pvz. įkalnę ar tiltą, ir matysi visus savo laikus joje. Sukursi atidaręs bet kurį ${sport === 'run' ? 'bėgimą' : 'važiavimą'} su žemėlapiu.</p></section>`;
  return card('sgc', 'Mano atkarpos', '', `<ul class="pbs">${A.map(s => { const R = segRuns(s); return `<li><button data-a="segOpen" data-d="${s.id}"><span>${esc(s.name)}</span><b>${R.length ? mmss(R[0].s) : '–'}</b><em>${lt(s.m / 1000, 2)} km, ${cnt(R.length, 'kartas', 'kartai', 'kartų')}</em></button></li>`; }).join('')}</ul>`);
}
function sheetSeg(s) {
  const R = segRuns(s), b = R[0], L = R.slice().sort((x, y) => x.c.t - y.c.t), ride = s.sport === 'ride', v = x => ride ? lt(s.m / x * 3.6, 1) + ' km/h' : mmss(x / s.m * 1000) + ' /km';
  openSheet(esc(s.name), `<p class="mut">${lt(s.m / 1000, 2)} km${b ? `. Rekordas ${mmss(b.s)}, ${fd(b.c.t)}` : ''}</p>${b ? mapBox(`sl:${s.id}`) : ''}${L.length > 1 ? chart((el, W) => lineChart(el, W, { pts: L.map(x => ({ t: x.c.t, y: x.s, big: mmss(x.s), small: fd(x.c.t) + ' ' + v(x.s) })), f: mmss, pace: true, inv: true, pad: 3, gap: 400, col: SP[s.sport].col, label: 'Laikas atkarpoje' })) : ''}<ol class="rk">${R.slice(0, 15).map((x, i) => `<li><button type="button" data-a="cardioEdit" data-d="${x.c.k}"><i>${i + 1}</i><span>${fd(x.c.t)}</span><b>${mmss(x.s)}</b><em>${i ? '+' + mmss(x.s - b.s) : v(x.s)}</em></button></li>`).join('')}</ol><div class="cta">${btn('segDel', 'Ištrinti atkarpą', { c: 'gh', d: s.id, x: 'type="button"' })}</div>`, { n: 'seg' }); watchCharts(dlg());
}
function sheetSegNew(c) {
  const mx = lt(Math.floor(c.dist * 10) / 10, 1); SG = c;
  openSheet('Nauja atkarpa', `<div id="sg-m">${mapBox(`sg:${c.k}:0:${Math.min(1, c.dist)}`)}</div><div class="duo">${field('sg-a', 'Nuo, km', { mode: 'decimal', big: 1, v: '0' })}${field('sg-b', 'Iki, km', { mode: 'decimal', big: 1, v: lt(Math.min(1, Math.floor(c.dist * 10) / 10)), hint: 'daugiausia ' + mx })}</div>${field('sg-n', 'Pavadinimas', { max: 32, ph: 'pvz. Panemunės įkalnė' })}<div class="cta">${btn('segSave', 'Išsaugoti', { c: 'pri', d: c.k, x: 'type="button"' })}</div>`, { n: 'segn', back: () => sheetAct(c) });
}
let SG = null;
function cutLine(c, a, b) { const t = trackOf(c), P = t.P, C = [0]; for (let i = 1; i < P.length; i++) C.push(C[i - 1] + metres(P[i - 1], P[i])); const k = C[C.length - 1] / (c.dist * 1000), at = m => { let i = 1; while (i < C.length - 1 && C[i] < m) i++; const f = clamp((m - C[i - 1]) / Math.max(1e-9, C[i] - C[i - 1]), 0, 1); return [i, [P[i - 1][0] + (P[i][0] - P[i - 1][0]) * f, P[i - 1][1] + (P[i][1] - P[i - 1][1]) * f]]; }, [i, p] = at(a * 1000 * k), [j, q] = at(b * 1000 * k); return [p, ...P.slice(i, j), q]; }

/* ---------- forma, tikslai ---------- */
function formView(sport) {
  const f = formNow(), F = fitDays(), s = SP[sport]; let h = '<div class="grid2">';
  if (!f) h += `<section><h3>Forma</h3><p class="mut">Forma atsiras, kai bus bent 6 savaitės įrašų.</p></section>`;
  else {
    const P = F.filter(x => x.t >= since('fit')), st = Math.max(1, Math.ceil(P.length / 120)), Q = P.filter((_, i) => (P.length - 1 - i) % st === 0), ms = Q.map((x, i) => [i, new Date(x.t).getMonth()]).filter(([i, m]) => i && m !== new Date(Q[i - 1].t).getMonth()), ev = Math.ceil(ms.length / 5), l = Q[Q.length - 1];
    h += `<section class="frm"><h3>Forma ir nuovargis</h3><div class="big3"><div><b>${int(f.f)}</b><span>forma, 42 d.</span></div><div><b>${int(f.a)}</b><span>nuovargis, 7 d.</span></div><div><b>${f.d >= 0 ? '+' : '−'}${int(Math.abs(f.d))}</b><span>forma per 4 sav.</span></div></div>${rangeBar('fit')}${Q.length > 3 ? chart((el, W) => distChart(el, W, { ys: Q.map(x => x.f), ys2: Q.map(x => x.a), zero: 1, pad: 2, h: 170, f: int, col: 'var(--up)', big: int(l.f) + ' forma', small: `nuovargis ${int(l.a)}, šiandien`, at: i => [int(Q[i].f) + ' forma', `nuovargis ${int(Q[i].a)}, ${fd(Q[i].t)}`], xt: ms.filter((_, i) => i % ev === 0).map(([i, m]) => [i, MONS[m]]), mid: 1, label: 'Forma ir nuovargis' })) : ''}<p class="how">Ištisinė linija yra forma, punktyrinė – nuovargis. Kai nuovargis nukrenta žemiau formos, esi pailsėjęs. Skaičiuoju iš visų treniruočių, ir salės, todėl skaičiai apytiksliai.</p></section>`;
    const w0 = week0(Date.now()), B = Array.from({ length: 12 }, (_, i) => { const w = addDays(w0, -7 * (11 - i)), e = addDays(w, 7); let v = 0; loadDays().forEach((x, d) => { if (d >= w && d < e) v += x; }); return { v, tick: i % 3 === 2 ? fdS(w).replace(' ', '\u00a0') : '', big: int(v) + ' taškų', small: i === 11 ? 'ši savaitė' : fdS(w) + ' – ' + fdS(addDays(w, 6)) }; });
    h += `<section><h3>Savaitės krūvis</h3>${chart((el, W) => barChart(el, W, { bars: B, f: int, col: 'var(--up)', label: 'Savaitės krūvis' }))}<p class="how">100 taškų yra valanda visu pajėgumu. Salėje vienas setas yra ${lt(LSET)} taško.</p></section>`;
  }
  return h + goalCard(sport) + cumCard(sport) + (sport === 'run' ? planCard() : '') + '</div>';
}
const goalsL = sport => ((S.cfg && S.cfg.goalsL) || {})[sport] || {};
function goalCard(sport) {
  const g = goalsL(sport), now = Date.now(), d = new Date(), y0 = new Date(d.getFullYear(), 0, 1).getTime(), y1 = new Date(d.getFullYear() + 1, 0, 1).getTime(), m0 = month0(now), m1 = new Date(d.getFullYear(), d.getMonth() + 1, 1).getTime(), km = a => model()[sport].filter(c => c.t >= a).reduce((x, c) => x + c.dist, 0);
  const row = (n, v, goal, a, b) => { const ex = goal * (now - a) / (b - a), df = v - ex; return `<div class="meter one"><span class="k">${n}</span><span class="v"><b>${lt(v, v < 100 && v % 1 ? 1 : 0)}</b> / ${int(goal)} km</span><span class="bar"><i class="${sport}" style="width:${Math.min(100, v / goal * 100)}%"></i><u style="left:${Math.min(100, ex / goal * 100)}%"></u></span><em>${v >= goal ? 'Tikslas pasiektas.' : Math.abs(df) < Math.max(1, goal * .01) ? 'Eini pagal planą.' : df > 0 ? `Lenki planą ${lt(df, 0)} km.` : `Iki plano trūksta ${lt(-df, 0)} km.`}</em></div>`; };
  if (!g.m && !g.y) return `<section class="glc"><h3>Mėnesio ir metų tikslas</h3><p class="mut">Nusistatyk, kiek km nori įveikti, ir matysi, ar eini pagal planą.</p><div class="rowb">${btn('goalL', 'Nustatyti tikslą', { i: 'flag', d: sport })}</div></section>`;
  return card('glc', 'Tikslai', btn('goalL', 'Keisti', { c: 'xs', i: 'edit', d: sport }), (g.m ? row(cap(MONN[d.getMonth()]), km(m0), g.m, m0, m1) : '') + (g.y ? row(d.getFullYear() + ' metai', km(y0), g.y, y0, y1) : ''));
}
function sheetGoalL(sport) {
  const g = goalsL(sport); openSheet('Tikslai ir pulsas', `<div class="duo">${field('gl-m', 'Per mėnesį, km', { mode: 'decimal', big: 1, v: g.m ? lt(g.m) : '', ph: '–' })}${field('gl-y', 'Per metus, km', { mode: 'decimal', big: 1, v: g.y ? lt(g.y) : '', ph: '–' })}</div>${field('gl-h', 'Didžiausias pulsas', { mode: 'numeric', v: (S.cfg.hr && S.cfg.hr.max) || '', ph: String(hrMax()), hint: 'Nuo jo skaičiuojamos pulso zonos. Palik tuščią, ir imsiu didžiausią iš treniruočių.' })}<div class="cta">${btn('goalLSave', 'Išsaugoti', { c: 'pri', d: sport, x: 'type="button"' })}</div>`, { n: 'goall' });
}
function cumCard(sport) {
  const now = new Date(), n = now.getDate(), M0 = k => new Date(now.getFullYear(), now.getMonth() + k, 1).getTime(), cum = (a, days) => { const A = Array(days).fill(0); model()[sport].forEach(c => { const i = Math.round((day0(c.t) - a) / DAY); if (c.t >= a && i < days) A[i] += c.dist; }); let s = 0; return A.map(x => s += x); }, pd = new Date(now.getFullYear(), now.getMonth(), 0).getDate(), a = cum(M0(0), n), b = cum(M0(-1), pd); if (!a[n - 1] && !b[pd - 1]) return '';
  if (a.length < 2) a.push(a[0]); const f = v => v < 10 && v % 1 ? lt(v, 1) : int(v), pm = MONN[(now.getMonth() + 11) % 12], same = b[Math.min(n, pd) - 1];
  return card('cum', `${cap(MONN[now.getMonth()])}, kilometrai`, '', chart((el, W) => distChart(el, W, { ys: a, ys2: b, n: 30, zero: 1, pad: 1, h: 170, f, col: SP[sport].col, big: f(a[n - 1]) + ' km', small: `${pm} tuo pačiu metu ${f(same)} km`, at: i => [f(a[i]) + ' km', `${i + 1} d., ${pm}: ${f(b[Math.min(i, pd - 1)])} km`], xt: [[0, '1'], [9, '10'], [19, '20'], [30, '31']], label: 'Kilometrai per mėnesį' })) + `<p class="how">Punktyrinė linija yra ${({ sausis: 'sausio', vasaris: 'vasario' })[pm] || MON[(now.getMonth() + 11) % 12]} mėnuo.</p>`);
}

/* ---------- bėgimo planas iki varžybų: S.cfg.tplan { d, date, days, from, base } ----------
   Atsargus: savaitė ilgėja ne daugiau kaip 7 %, kas ketvirta lengvesnė, prieš varžybas krūvis mažėja, ilgiausias bėgimas iki 38 % savaitės. */
const TP = { 5000: [45, 12], 10000: [55, 16], 21097: [65, 20], 42195: [80, 32] };
function trainPlan(p) {
  const w0 = week0(p.from), N = Math.max(1, Math.round((week0(p.date) - w0) / (7 * DAY)) + 1), [cap_, lcap] = TP[p.d], tap = p.d > 30000 ? 2 : 1, out = []; let v = Math.max(p.base, p.days * 5);
  for (let i = 0; i < N; i++) {
    const left = N - 1 - i, w = day0(addDays(w0, 7 * i) + 36e5); let km, S_; if (i && left > tap && i % 4 !== 3) v = Math.min(Math.max(cap_, p.base), v * 1.07); const r = x => Math.max(3, Math.round(x));
    if (!left) S_ = [...Array(Math.max(1, p.days - 2)).fill(['easy', 4]), ['race', p.d / 1000]];
    else { km = left <= tap ? v * (left === 1 ? .6 : .8) : i % 4 === 3 ? v * .75 : v; const L = r(Math.min(lcap, km * (p.days < 4 ? .45 : p.days < 5 ? .38 : .35))), q = clamp(r(km * .24), 4, 11), e = r((km - L - q) / Math.max(1, p.days - 2)); S_ = [[i % 2 ? 'int' : 'tempo', q], ...Array(p.days - 2).fill(['easy', e]), ['long', L]]; }
    out.push({ w, S: S_, km: S_.reduce((a, x) => a + x[1], 0) });
  }
  return out;
}
function planTxt([k, km]) {
  const v = vHour('run'), tp = v ? 1000 / v : 0, P = predict(), p5 = P ? P.r[0][1] / 5 : 0, z = (a, b) => tp ? `, ${mmss(Math.round(tp * a / 5) * 5)}–${mmss(Math.round(tp * b / 5) * 5)} min/km` : '', n = clamp(Math.round(km * .5), 3, 6);
  return { easy: ['Lengvas', `${km} km${z(1.2, 1.35)}`], long: ['Ilgas', `${km} km lėtai${z(1.2, 1.35)}`], tempo: ['Tempas', `${km} km, iš jų ${Math.max(2, km - 3)} km greičiau${z(1, 1.05)}`], int: ['Intervalai', `${n} × 800 m${p5 ? ` po ${mmss(Math.round(p5 / 5) * 5)} min/km` : ' greitai'}, tarp jų 2 min. ristele. Iš viso ${km} km`], race: ['Varžybos', lt(km, 1) + ' km'] }[k];
}
// kurie savaitės bėgimai jau atitinka planą
function planDone(W) { const R = model().run.filter(c => c.t >= W.w && c.t < addDays(W.w, 7)).map(c => c.dist).sort((a, b) => b - a), o = W.S.map(() => false); W.S.map((s, i) => [s[1], i]).sort((a, b) => b[0] - a[0]).forEach(([km, i]) => { if (R[0] >= km * .85) { o[i] = true; R.shift(); } }); return o; }
function planCard() {
  const p = S.cfg.tplan; if (!p || p.date < day0(Date.now())) return `<section class="tpl full"><h3>Bėgimo planas</h3><p class="mut">${p ? 'Varžybos praėjo. Gali pradėti naują planą.' : 'Pasirink atstumą ir datą, o aš sudėliosiu savaites iki varžybų pagal tai, kiek bėgi dabar.'}</p><div class="rowb">${btn('tpNew', 'Sudaryti planą', { i: 'cal' })}</div></section>`;
  const W = trainPlan(p), i = clamp(W.findIndex(w => Date.now() < addDays(w.w, 7)), 0, W.length - 1), w = W[i], D = planDone(w), left = Math.round((day0(p.date) - day0(Date.now())) / DAY), long = Math.max(...W.slice(0, -1).flatMap(x => x.S.filter(s => s[0] === 'long').map(s => s[1])), 0), need = { 21097: 15, 42195: 26 }[p.d];
  return card('tpl full', `Planas: ${EFN[p.d].toLowerCase()}`, btn('tpNew', 'Keisti', { c: 'xs', i: 'edit' }), `<p class="mut">Liko ${cnt(left, 'diena', 'dienos', 'dienų')}. ${w.w > Date.now() ? `Pradedi ${fd(w.w)}: pirma savaitė` : `${i + 1} savaitė`} iš ${W.length}, ${int(w.km)} km.</p><ul class="tps">${w.S.map((s, j) => { const [a, b] = planTxt(s); return `<li class="${D[j] ? 'on' : ''}"><i class="tk">${D[j] ? ic('check') : ''}</i><span><b>${a}</b><em>${b}</em></span></li>`; }).join('')}</ul><p class="how">Dienas rinkis pats, tik sunkesnės lai nebūna viena po kitos ar po kojų dienos salėje. Skauda ar labai pavargai, praleisk.</p>${need && long < need ? `<p class="how"><b>Laiko mažoka:</b> ilgiausias bėgimas iki varžybų būtų ${long} km, o ${p.d > 30000 ? 'maratonui' : 'pusmaratoniui'} reikėtų bent ${need}. Geriau rinktis vėlesnę datą.</p>` : ''}<details class="dm"><summary>Visos savaitės${ic('down1')}</summary><ol class="wks">${W.map((x, j) => `<li class="${j === i ? 'me' : ''}"><span>${fdS(x.w)}</span><b>${int(x.km)} km</b><em>${x.S.map(s => ({ easy: 'L', long: 'Ilgas', tempo: 'Tempas', int: 'Int.', race: 'Varžybos' })[s[0]] + ' ' + lt(s[1], s[1] % 1 ? 1 : 0)).join(', ')}</em></li>`).join('')}</ol></details>`);
}
// bėgimo skiltyje: kas šią savaitę dar liko pagal planą
function planLeft() {
  const p = S.cfg.tplan; if (!p || p.date < day0(Date.now())) return ''; const W = trainPlan(p), w = W[clamp(W.findIndex(x => Date.now() < addDays(x.w, 7)), 0, W.length - 1)]; if (w.w > Date.now()) return `<p class="how plf">Bėgimo planas prasideda ${fd(w.w)}.</p>`;
  const D = planDone(w), L = w.S.filter((_, i) => !D[i]).map(s => `${planTxt(s)[0].toLowerCase()} ${lt(s[1], s[1] % 1 ? 1 : 0)} km`.replace(/ /g, '\u00a0')); return `<p class="how plf">${L.length ? `Pagal planą šią savaitę liko: ${L.join(', ')}.` : 'Šios savaitės planas įvykdytas.'}</p>`;
}
function sheetPlan() {
  const p = S.cfg.tplan || {}, b = weekAvg(); openSheet('Bėgimo planas', `<div class="fl">Kam ruošiesi${pick('tp-d', Object.keys(TP).map(d => EFN[d]), EFN[p.d] || '10 km')}</div><label class="fl">Kada<input class="in" type="date" id="tp-t" min="${isoD(addDays(Date.now(), 21))}" value="${isoD(p.date > Date.now() ? p.date : addDays(Date.now(), 84))}"></label><div class="fl">Bėgimų per savaitę${pick('tp-n', ['3', '4', '5'], String(p.days || 3))}</div><p class="how">Dabar bėgi apie ${lt(b, 0)} km per savaitę. Planas prasidės nuo to ir ilgės po truputį.</p><div class="cta">${btn('tpSave', 'Sudaryti', { c: 'pri', x: 'type="button"' })}${p.d ? btn('tpDel', 'Ištrinti planą', { c: 'gh', x: 'type="button"' }) : ''}</div>`, { n: 'tplan' });
}
const weekAvg = () => model().run.filter(c => c.t > Date.now() - 28 * DAY).reduce((a, c) => a + c.dist, 0) / 4;

/* ---------- vienos treniruotės langas ---------- */
function splitList(c) {
  const Q = c.splits || []; if (!Q.length) return ''; const lo = Math.min(...Q), run = c.sport === 'run';
  return `<details class="dm spl"${Q.length <= 12 ? ' open' : ''}><summary>Kilometrai${ic('down1')}</summary><ol>${Q.map((x, i) => { const g = gap(c, i * 1000, (i + 1) * 1000); return `<li${x === lo ? ' class="best"' : ''}><span>${i + 1}</span><i><u style="width:${Math.round(lo / x * 100)}%;background:${SP[c.sport].col}"></u></i><b>${run ? mmss(x) : lt(3600 / x, 1)}${g && Math.abs(g - x) >= 4 ? `<em>be kalnų ${mmss(g)}</em>` : ''}</b></li>`; }).join('')}</ol></details>`;
}
function sheetAct(c) {
  const s = c.sport, run = s === 'run', swim = s === 'swim', q = streamsOf(c), d = new Date(c.t), tm = d.getHours() !== 12 || d.getMinutes() ? `, ${p2(d.getHours())}:${p2(d.getMinutes())}` : '', b = burn(c), z = zonesOf(c), g = gap(c), km = c.dist, col = SP[s].col;
  const T = [[swim ? int(km * 1000) : lt(km, 2), swim ? 'm' : 'km', 'atstumas'], [hms(c.sec), '', 'laikas'], [paceF(s, pace(c)), paceU[s], s === 'ride' ? 'vid. greitis' : 'vid. tempas'], g && Math.abs(g - pace(c)) >= 3 ? [mmss(g), 'min/km', 'be kalnų'] : null, c.hr ? [c.hr, 'k./min', 'vid. pulsas'] : null, c.elev ? [int(c.elev), 'm', 'pakilimas'] : null, b > 20 ? [int(Math.round(b / 10) * 10), 'kcal', c.cal ? 'sudeginta' : 'apytiksliai'] : null, [loadOf(c), '', 'krūvio taškai']].filter(Boolean);
  let h = `<p class="mut adt">${fd(c.t, !thisYear(c.t))}${tm}<span id="act-wx">${wxTxt(c)}</span></p>${c.route ? mapBox('c:' + c.k) : ''}<div class="ags">${T.map(([v, u, l]) => `<div><b>${v}${u ? `<i>${u}</i>` : ''}</b><span>${l}</span></div>`).join('')}</div>${c.note || c.desc ? `<p class="pn">„${esc(c.note || c.desc)}“</p>` : ''}`;
  const ef = EFF[s] ? EFF[s].map(D => [D, effortsOf(c)[D]]).filter(x => x[1]).map(([D, t]) => { const A = model()[s].map(x => [effortsOf(x)[D], x.t]).filter(x => x[0]), n = A.filter(x => x[0] < t || (x[0] === t && x[1] < c.t)).length + 1; return [D, t, n, A.length]; }) : [], top = ef.filter(x => x[2] <= 3 && x[3] >= x[2] * 3).sort((a, b) => a[2] - b[2] || b[0] - a[0]).slice(0, 4), m = matchOf(c), sg = c.route ? segs(s).map(x => [x, segRuns(x)]).filter(([, R]) => R.some(r => r.c.k === c.k)) : [];
  if (top.length || (m && m.length > 1) || sg.length) h += `<ul class="awd">${top.map(([D, t, n]) => `<li><i class="n${n}">${n}</i><span><b>${EFN[D]} per ${hms(t)}</b><em>${n === 1 ? 'Tavo rekordas' : n + '-as greičiausias laikas'}</em></span></li>`).join('')}${m && m.length > 1 ? (() => { const R = m.slice().sort((a, b) => faster(a) - faster(b)), n = R.findIndex(x => x.k === c.k) + 1; return `<li><button type="button" data-a="matchOpen" data-d="${c.k}"><i class="n${Math.min(n, 4)}">${n}</i><span><b>Tas pats maršrutas, ${cnt(m.length, 'kartas', 'kartai', 'kartų')}</b><em>${n === 1 ? 'Šis greičiausias' : `${n}-as pagal greitį, geriausias ${paceTxt(R[0])}`}</em></span>${ic('next')}</button></li>`; })() : ''}${sg.map(([x, R]) => { const n = R.findIndex(r => r.c.k === c.k) + 1; return `<li><button type="button" data-a="segOpen" data-d="${x.id}"><i class="n${Math.min(n, 4)}">${n}</i><span><b>${esc(x.name)}: ${mmss(R[n - 1].s)}</b><em>${n === 1 ? 'Tavo rekordas atkarpoje' : `+${mmss(R[n - 1].s - R[0].s)} nuo rekordo`}</em></span>${ic('next')}</button></li>`; }).join('')}</ul>`;
  h += splitList(c);
  if (q) {
    const w = Math.max(1, Math.round((run ? 120 : 400) / q.d)), P = []; for (let i = 0; i <= q.n; i++) { const a = Math.max(0, i - w), e = Math.min(q.n, i + w), t = Math.max(1, q.t[e] - q.t[a]), m_ = (e - a) * q.d; P.push(run ? Math.min(t / m_ * 1000, pace(c) * 1.8) : m_ / t * 3.6); } const at = i => lt(i * q.d / 1000, 1) + ' km';
    h += `<h3>${run ? 'Tempas' : 'Greitis'}</h3>${chart((el, W) => distChart(el, W, { ys: P, km, f: v => run ? mmss(v) : int(v), pace: run, inv: run, pad: run ? 6 : 1, col, big: paceF(s, pace(c)) + ' ' + paceU[s], small: 'vidutiniškai', at: i => [paceF(s, P[i]) + ' ' + paceU[s], at(i)], label: run ? 'Tempas' : 'Greitis' }))}`;
    if (q.e) h += `<h3>Aukštis</h3>${chart((el, W) => distChart(el, W, { ys: q.e, km, f: int, pad: 4, h: 112, col: 'rgba(255,255,255,.75)', big: (c.elev ? '+' + int(c.elev) : int(Math.max(...q.e) - Math.min(...q.e))) + ' m', small: `nuo ${int(Math.min(...q.e))} iki ${int(Math.max(...q.e))} m`, at: i => [int(q.e[i]) + ' m', at(i)], label: 'Aukštis' }))}`;
    if (q.h) h += `<h3>Pulsas</h3>${chart((el, W) => distChart(el, W, { ys: q.h, km, f: int, pad: 4, h: 124, col: 'var(--dn)', big: (c.hr || Math.round(q.h.reduce((a, b) => a + b, 0) / q.h.length)) + ' k./min', small: `didžiausias ${Math.max(...q.h)}`, at: i => [q.h[i] + ' k./min', at(i)], label: 'Pulsas' }))}`;
  }
  if (z) h += `<h3>${z.k === 'hr' ? 'Pulso zonos' : 'Tempo zonos'}</h3>${zoneBars(z.z, z.k, s)}`;
  if (ef.length > 1) h += `<details class="dm"><summary>Greičiausios atkarpos${ic('down1')}</summary><ul class="pbs">${ef.map(([D, t, n, N]) => `<li><div><span>${EFN[D]}</span><b>${hms(t)}</b><em>${n}-as iš ${N}</em></div></li>`).join('')}</ul></details>`;
  h += `<div class="acs">${btn('actAsk', 'Aptarti su Claude', { i: 'chat', d: c.k, x: 'type="button"' })}${c.route ? btn('segNew', 'Kurti atkarpą', { i: 'flag', d: c.k, x: 'type="button"' }) + btn('gpxAct', 'GPX failas', { i: 'file', d: c.k, x: 'type="button"' }) : ''}</div><div class="cta">${btn('cardioForm', 'Taisyti įrašą', { c: 'sec', i: 'edit', d: c.k, x: 'type="button"' })}</div>`;
  openSheet(c.kind || { run: 'Bėgimas', ride: 'Važiavimas', swim: 'Plaukimas' }[s], h, { n: 'act' }); dlg().dataset.k = c.k; watchCharts(dlg()); weather(c);
}
function actBrief(c) {
  const q = streamsOf(c), z = zonesOf(c), m = matchOf(c), g = gap(c), s = c.sport, o = [`${SP[s].name} ${isoD(c.t)}: ${kmF(s, c.dist)}, ${hms(c.sec)}, ${paceTxt(c)}`]; if (c.hr) o.push(`vid. pulsas ${c.hr} (didžiausias ${hrMax()})`); if (c.elev) o.push(`pakilimas ${c.elev} m`); if (g) o.push(`tempas be kalnų ${mmss(g)}`); if (c.wx) o.push(wxTxt(c).replace(/^, /, 'oras: ')); if (c.feel) o.push('jausmas: ' + c.feel); if (c.note) o.push('pastaba: ' + c.note.slice(0, 120));
  let t = o.join(', ') + '.'; if (c.splits && c.splits.length) t += ` Kilometrai: ${c.splits.slice(0, 45).map(x => s === 'run' ? mmss(x) : lt(3600 / x, 0)).join(' ')}.`; if (q && q.h) t += ` Pulsas eigoje: ${Array.from({ length: 8 }, (_, i) => q.h[Math.round(i * q.n / 7)]).join(' ')}.`; if (z) t += ` Zonos ${z.k === 'hr' ? 'pagal pulsą' : 'pagal tempą'}: ${z.z.map((x, i) => `${ZN[i].toLowerCase()} ${hm(x)}`).join(', ')}.`; if (m && m.length > 1) t += ` Tas pats maršrutas ${m.length} k., geriausias ${paceTxt(m.reduce((a, b) => faster(b) < faster(a) ? b : a))}.`; const f = formNow(); if (f) t += ` Krūvis ${loadOf(c)}, forma ${int(f.f)}, nuovargis ${int(f.a)}.`; return t;
}

/* ---------- oras treniruotės metu (Open-Meteo): siunčiama tik apytikrė vieta ir diena ---------- */
const WX = k => k === 0 ? 'giedra' : k < 3 ? 'mažai debesų' : k === 3 ? 'debesuota' : k < 50 ? 'rūkas' : k < 60 ? 'dulksna' : k < 70 ? 'lietus' : k < 80 ? 'sniegas' : k < 83 ? 'liūtis' : k < 90 ? 'sniegas' : 'perkūnija';
const wxTxt = c => c.wx ? `, ${c.wx[0] > 0 ? '+' : c.wx[0] < 0 ? '−' : ''}${Math.abs(c.wx[0])}\u00a0°C, ${WX(c.wx[2])}, vėjas\u00a0${lt(c.wx[1] / 3.6, 0)}\u00a0m/s` : '';
async function weather(c) {
  if (c.wx || !c.route || !navigator.onLine || !S.cardio[c.k]) return; const [a, b] = decLine(c.route)[0], m = c.t + c.sec * 500, day = new Date(m).toISOString().slice(0, 10), old = Date.now() - m > 7 * DAY;
  try { const r = await fetch(`https://${old ? 'archive-api' : 'api'}.open-meteo.com/v1/${old ? 'archive' : 'forecast'}?latitude=${a.toFixed(1)}&longitude=${b.toFixed(1)}&start_date=${day}&end_date=${day}&hourly=temperature_2m,wind_speed_10m,weather_code&timezone=UTC`); if (!r.ok) return; const h = (await r.json()).hourly, i = new Date(m).getUTCHours(); if (h.temperature_2m[i] == null || !S.cardio[c.k] || S.cardio[c.k].x) return; put('cardio', { ...clone(S.cardio[c.k]), wx: [Math.round(h.temperature_2m[i]), Math.round(h.wind_speed_10m[i] || 0), h.weather_code[i] || 0] }); const e = document.getElementById('act-wx'); if (e && dlg().dataset.n === 'act') e.textContent = wxTxt(S.cardio[c.k]); } catch (e) {}
}
const gpxOf = (name, P, t) => `<?xml version="1.0" encoding="UTF-8"?>\n<gpx version="1.1" creator="Gym Tracker" xmlns="http://www.topografix.com/GPX/1/1"><trk><name>${esc(name)}</name><trkseg>${P.map(p => `<trkpt lat="${p[0]}" lon="${p[1]}"></trkpt>`).join('')}</trkseg></trk></gpx>`;
const recOf = k => model().cardio.find(x => x.k === k);

const backAct = () => { const c = dlg().open && dlg().dataset.n === 'act' && recOf(dlg().dataset.k); return c ? () => sheetAct(c) : null; };   // iš treniruotės atidarytas langas užsidaręs grąžina į ją

const actA = {
  sv: el => { ui.sv = el.dataset.d; ui.more = ''; render(); }, cardioEdit: el => { const c = recOf(el.dataset.d); if (c) sheetAct(c); }, cardioForm: el => { const c = recOf(el.dataset.d); sheetCardio(c.sport, c); },
  matchOpen: el => { const b = backAct(); sheetMatch(recOf(el.dataset.d)); sheetBack = b; }, segOpen: el => { const s = segs().find(x => x.id === el.dataset.d), b = backAct(); if (s) { sheetSeg(s); sheetBack = b; } }, segNew: el => sheetSegNew(recOf(el.dataset.d)),
  segSave: el => { const c = recOf(el.dataset.d), a = num(V('sg-a')) || 0, b = num(V('sg-b')), n = V('sg-n'); if (!(b > a) || a < 0) return bad('sg-b', '„Iki“ turi būti daugiau nei „Nuo“.'); if (b > c.dist + .05) return bad('sg-b', `Ši treniruotė yra ${lt(c.dist, 1)} km.`); if (b - a < .15) return bad('sg-b', 'Atkarpa turi būti bent 150 m.'); if (!n) return bad('sg-n', 'Įrašyk pavadinimą.'); const s = { id: uid(), name: cap(n), sport: c.sport, line: encLine(thin(cutLine(c, a, Math.min(b, c.dist)), 4)), m: Math.round((Math.min(b, c.dist) - a) * 1000) }; S.cfg.segs = segs().concat([s]); putCfg(); sheetBack = null; render(); sheetSeg(s); toast('Atkarpa sukurta', () => { S.cfg.segs = segs().filter(x => x.id !== s.id); putCfg(); if (dlg().open) dlg().close(); }); },
  segDel: el => { const was = clone(segs()); S.cfg.segs = segs().filter(s => s.id !== el.dataset.d); putCfg(); closeSheet(); render(); toast('Atkarpa ištrinta', () => { S.cfg.segs = was; putCfg(); }); },
  goalL: el => sheetGoalL(el.dataset.d || spSel()),
  goalLSave: el => { const m = num(V('gl-m')), y = num(V('gl-y')), h = Math.round(num(V('gl-h'))) || 0; if (h && (h < 120 || h > 230)) return bad('gl-h', 'Patikrink pulsą.'); S.cfg.goalsL = { ...(S.cfg.goalsL || {}), [el.dataset.d]: { ...(m > 0 ? { m } : {}), ...(y > 0 ? { y } : {}) } }; if (h) S.cfg.hr = { max: h }; else delete S.cfg.hr; putCfg(); closeSheet(); render(); toast('Išsaugota'); },
  tpNew: () => sheetPlan(), tpDel: () => { const w = S.cfg.tplan; delete S.cfg.tplan; putCfg(); closeSheet(); render(); toast('Planas ištrintas', () => { S.cfg.tplan = w; putCfg(); }); },
  tpSave: () => { const d = +Object.keys(TP).find(k => EFN[k] === document.getElementById('tp-d').dataset.v), t = V('tp-t'), n = +document.getElementById('tp-n').dataset.v || 3; if (!d) { toast('Pasirink atstumą.'); return; } if (!t || fromISO(t) < addDays(Date.now(), 20)) return bad('tp-t', 'Planui reikia bent 3 savaičių.'); if (fromISO(t) > addDays(Date.now(), 370)) return bad('tp-t', 'Rinkis datą per artimiausius metus.'); S.cfg.tplan = { d, date: fromISO(t), days: n, from: [4, 5, 6, 0].includes(new Date().getDay()) ? addDays(week0(Date.now()), 7) + 432e5 : Date.now(), base: Math.round(weekAvg()) }; putCfg(); closeSheet(); render(); toast('Planas sudarytas'); },
  actAsk: el => { const c = recOf(el.dataset.d), q = `Įvertink šią mano treniruotę: kas pavyko, kas ne ir ką daryti kitą kartą.\n\n${actBrief(c)}`; dlg().close(); if (OWN) openOut(claudeUrl(askText(q))); else ask(q); },
  gpxAct: el => { const c = recOf(el.dataset.d); save(`${SP[c.sport].name.replace('ė', 'e')}-${isoD(c.t)}.gpx`, gpxOf(SP[c.sport].name + ' ' + isoD(c.t), decLine(c.route)), 'application/gpx+xml'); }
};
if (typeof document !== 'undefined') { let t = 0; document.addEventListener('input', ev => { if (!/^sg-[ab]$/.test(ev.target.id) || !SG) return; clearTimeout(t); t = setTimeout(() => { const a = num(V('sg-a')) || 0, b = num(V('sg-b')), m = document.getElementById('sg-m'); if (!m || !(b > a)) return; m.innerHTML = mapBox(`sg:${SG.k}:${a}:${Math.min(b, SG.dist)}`); mapsOn(m); }, 250); }); }
