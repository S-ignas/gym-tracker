'use strict';
/* Mityba: kalorijos, baltymai ir papildai. Įrašai S.food { t, n, kcal, p }, papildų varnelės S.supp { t, s } (viena per dieną),
   dienos tikslai S.cfg.food { kcal, p }, papildų sąrašas S.cfg.supp [{ id, name, dose }].
   Tonas neutralus: jokio barimo už viršytą ar neįvykdytą tikslą. Kalorijų tikslas ne mažesnis nei KMIN. */
const KMIN = 1200;
// apytikrės įprastos porcijos: [pavadinimas, kcal, baltymai g]
const FOODS = [['Kiaušinis', 75, 6], ['Vištienos krūtinėlė, 150 g', 250, 46], ['Varškė 5 %, 200 g', 240, 34], ['Baltymų kokteilis, 30 g', 120, 24], ['Avižinė košė, 60 g sausų', 225, 8], ['Bananas', 105, 1], ['Virti ryžiai, 200 g', 260, 5], ['Virti makaronai, 200 g', 315, 11], ['Virti grikiai, 200 g', 185, 7], ['Virtos bulvės, 300 g', 260, 6], ['Duona, 1 riekė', 90, 3], ['Sūris, 30 g', 110, 7], ['Graikiškas jogurtas 2 %, 200 g', 150, 18], ['Kefyras 2,5 %, 250 ml', 130, 8], ['Pienas 2,5 %, 250 ml', 130, 8], ['Jautiena, 150 g', 330, 39], ['Lašiša, 150 g', 310, 33], ['Tunas savo sultyse, 120 g', 140, 30], ['Obuolys', 95, 0], ['Avokadas, pusė', 160, 2], ['Migdolai, 30 g', 175, 6], ['Žemės riešutų sviestas, 30 g', 180, 7], ['Alyvuogių aliejus, 1 šaukštas', 120, 0], ['Medus, 1 šaukštas', 65, 0], ['Šokoladas, 25 g', 135, 2], ['Picos gabalėlis', 285, 12], ['Kava su pienu, 200 ml', 70, 4]];
const SUPPS = ['Kreatinas', 'Vitaminas D', 'Magnis', 'Omega-3', 'Baltymai', 'Elektrolitai'];
const foodDay = () => ui.fd || day0(Date.now());
const foodOn = d => model().food.filter(f => f.t >= d && f.t < addDays(d, 1));
const foodSum = L => L.reduce((a, f) => [a[0] + (f.kcal || 0), a[1] + (f.p || 0)], [0, 0]);
const foodGoal = () => (S.cfg && S.cfg.food) || {};
const suppList = () => (S.cfg && S.cfg.supp) || [];
const suppOn = (id, d) => model().suppSet.has(isoD(d) + '_' + id);
const flat = s => String(s).toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');
// dažniausi tavo valgiai, naujausi skaičiai; kol jų mažai, pridedami įprasti
function foodFav(n, q = '') {
  const M_ = new Map(), from = Date.now() - 90 * DAY; model().food.forEach(f => { if (!f.n || f.t < from) return; const k = flat(f.n), o = M_.get(k) || { c: 0 }; M_.set(k, { c: o.c + 1, v: [f.n, f.kcal || 0, f.p || 0] }); });
  const mine = [...M_.entries()].sort((a, b) => b[1].c - a[1].c).map(x => x[1].v), all = mine.concat(FOODS.filter(f => !M_.has(flat(f[0])))), z = flat(q).trim(); return (z ? all.filter(f => flat(f[0]).includes(z)) : all).slice(0, n);
}
const fmac = f => [f[1] ? int(f[1]) + '\u00a0kcal' : '', f[2] ? lt(f[2], f[2] % 1 ? 1 : 0) + '\u00a0g' : ''].filter(Boolean).join(', ');

function secFood() {
  const d = foodDay(), now = sameDay(d, Date.now()), L = foodOn(d), [k, p] = foodSum(L), g = foodGoal(), m = model(), bn = m.cardio.filter(c => sameDay(c.t, d)).reduce((a, c) => a + burn(c), 0);
  const line = (n, v, goal, u) => `<div class="meter"><span class="k">${n}</span><span class="v"><b>${int(v)}</b>${goal ? ' / ' + int(goal) : ''} ${u}</span><span class="bar"><i class="fd" style="width:${goal ? Math.min(100, v / goal * 100) : 0}%"></i></span></div>`;
  const nav = `<span class="wk"><button class="ib s" data-a="foodDay" data-d="-1" aria-label="Ankstesnė diena">${ic('back')}</button><button class="ib s" data-a="foodDay" data-d="1" ${now ? 'disabled' : ''} aria-label="Kita diena">${ic('next')}</button></span>`;
  let h = `<div class="grid2 food"><div class="fcol">` + card('fkc', now ? 'Šiandien' : cap(agoS(d)) === 'Vakar' ? 'Vakar' : fd(d).replace(/\.$/, ''), nav, `<div class="meters">${line('Kalorijos', k, g.kcal, g.kcal ? '' : 'kcal')}${line('Baltymai', p, g.p, 'g')}</div>${bn > 30 ? `<p class="how">Sportuodamas sudeginai apie ${int(Math.round(bn / 10) * 10)} kcal (bėgimas, dviratis, plaukimas).</p>` : ''}
    <div class="cta">${btn('foodAdd', 'Įrašyti maistą', { c: 'pri', i: 'plus' })}</div><div class="fq" role="group" aria-label="Pridėti vienu paspaudimu">${foodFav(6).map((f, i) => `<button data-a="foodQuick" data-i="${i}"><b>${esc(f[0])}</b><em>${fmac(f)}</em></button>`).join('')}</div>${btn('foodGoals', g.kcal || g.p ? 'Keisti dienos tikslą' : 'Nustatyti dienos tikslą', { c: 'gh' })}`);
  if (L.length) h += card('fls', 'Suvalgyta', '', `<ul class="hist">${L.slice().reverse().map(f => `<li><button data-a="foodEdit" data-d="${f.k}"><span class="dt">${now || new Date(f.t).getHours() !== 12 || new Date(f.t).getMinutes() ? p2(new Date(f.t).getHours()) + ':' + p2(new Date(f.t).getMinutes()) : ''}</span><span class="ss">${esc(f.n || 'Be pavadinimo')}</span><span class="mut">${fmac([0, f.kcal, f.p])}</span></button></li>`).join('')}</ul>`);
  h += '</div><div class="fcol">' + suppCard(d, now) + foodChart() + '</div></div>'; return h;
}
function suppCard(d, now) {
  const A_ = suppList(), n = A_.filter(s => suppOn(s.id, d)).length;
  if (!A_.length) return card('fsp', 'Papildai', '', `<p class="mut">Pasirink, ką vartoji, ir kasdien pažymėsi vienu paspaudimu.</p><div class="chs fch">${SUPPS.map(s => `<button class="ch" data-a="suppAdd" data-d="${s}">+ ${s}</button>`).join('')}</div>${btn('suppEdit', 'Įrašyti kitą', { c: 'gh' })}`);
  return card('fsp', `Papildai <small>${n} iš ${A_.length}</small>`, btn('suppEdit', 'Keisti', { c: 'xs', i: 'edit' }), `<ul class="sup">${A_.map(s => { const on = suppOn(s.id, d); return `<li><button data-a="suppTgl" data-d="${s.id}" aria-pressed="${on}"><i class="tk">${on ? ic('check') : ''}</i><span><b>${esc(s.name)}</b>${s.dose ? `<em>${esc(s.dose)}</em>` : ''}</span><span class="dots" aria-hidden="true">${Array.from({ length: 7 }, (_, i) => `<u class="${suppOn(s.id, addDays(d, i - 6)) ? 'on' : ''}"></u>`).join('')}</span></button></li>`; }).join('')}</ul><p class="how">Taškai rodo 7 dienas iki ${now ? 'šiandien' : 'šios dienos'}.</p>`);
}
function foodChart() {
  const t0 = day0(Date.now()), D = Array.from({ length: 14 }, (_, i) => { const d = addDays(t0, i - 13), L = foodOn(d); return [d, L.length, ...foodSum(L)]; }), F = D.filter(x => x[1] && x[2]), g = foodGoal(); if (F.length < 3) return '';
  const past = F.filter(x => x[0] !== t0), Q = past.length ? past : F, av = i => Q.reduce((a, x) => a + x[i], 0) / Q.length;
  return card('fch2', 'Kalorijos, 14 dienų', '', chart((el, W) => barChart(el, W, { bars: D.map(x => ({ v: x[2], tick: new Date(x[0]).getDate() % 2 ? String(new Date(x[0]).getDate()) : '', big: int(x[2]) + ' kcal', small: `${fdS(x[0])}, ${lt(x[3], 0)} g baltymų` })), f: int, goal: g.kcal, col: 'var(--food)', label: 'Kalorijos per dieną' })) + `<p class="how">Vidutiniškai ${int(av(2))} kcal ir ${int(av(3))} g baltymų per dieną (${cnt(Q.length, 'įrašyta diena', 'įrašytos dienos', 'įrašytų dienų')}, be šiandienos).</p>`);
}

/* ---------- langai ---------- */
const sugFood = q => foodFav(q ? 8 : 6, q).map(f => `<button type="button" class="ch" data-a="foodPick" data-n="${esc(f[0])}" data-k="${f[1]}" data-p="${f[2]}">${esc(f[0])}<small>${fmac(f)}</small></button>`).join('') || '<p class="mut">Sąraše nėra. Įrašyk kalorijas pats, kitą kartą jau pasiūlysiu.</p>';
function sheetFood(r) {
  openSheet(r ? 'Maistas' : 'Įrašyti maistą', `${field('f-n', 'Ką valgei', { v: r ? r.n : '', max: 60, ph: 'pvz. varškė' })}<div class="chs fsg" id="f-sug">${r ? '' : sugFood('')}</div>
    <div class="duo">${field('f-k', 'Kalorijos', { mode: 'numeric', big: 1, v: r && r.kcal || '', ph: '0' })}${field('f-p', 'Baltymai, g', { mode: 'decimal', big: 1, v: r && r.p ? lt(r.p) : '', ph: '0' })}</div>
    <div class="fl">Porcijų${pick('f-q', ['½', '1', '1½', '2', '3'], '1')}</div>
    <details class="dm fpk"><summary>Skaičiuoti iš pakuotės${ic('down1')}</summary><div class="quad t3">${field('f-a', 'kcal 100 g', { mode: 'decimal', ph: '0' })}${field('f-b', 'Baltymai 100 g', { mode: 'decimal', ph: '0' })}${field('f-g', 'Suvalgei, g', { mode: 'decimal', ph: '0' })}</div></details>
    ${dateRow('f-d', r ? r.t : foodDay())}
    <div class="cta">${btn('foodSave', 'Išsaugoti', { c: 'pri', d: r ? r.k : '', x: 'type="button"' })}${r ? btn('delRec', 'Ištrinti', { c: 'gh', d: r.k, x: 'type="button" data-f="food"' }) : ''}</div>`, { n: 'food', focus: '#f-n' });
  FB = r ? [r.kcal || 0, r.p || 0] : [0, 0];
}
let FB = [0, 0];   // vienos porcijos skaičiai
const portion = () => ({ '½': .5, '1½': 1.5 })[document.getElementById('f-q').dataset.v] || +document.getElementById('f-q').dataset.v || 1;
function foodPortion() { const o = document.getElementById('f-q'); if (!o.dataset.v) { o.dataset.v = '1'; o.querySelectorAll('button').forEach(x => x.setAttribute('aria-pressed', String(x.dataset.d === '1'))); } foodFill(); }
const foodFill = () => { const q = portion(), s = (id, v, d) => { document.getElementById(id).value = v ? lt(+(v * q).toFixed(d)) : ''; }; s('f-k', FB[0], 0); s('f-p', FB[1], 1); };
function foodPack() { const g = num(V('f-g')), a = num(V('f-a')), b = num(V('f-b')); if (!(g > 0)) return; FB = [a > 0 ? a * g / 100 : 0, b > 0 ? b * g / 100 : 0]; foodFill(); }
function sheetFoodGoals() {
  const g = foodGoal(), W = model().weight, kg = W.length ? W[W.length - 1].kg : 0;
  openSheet('Dienos tikslas', `<div class="duo">${field('g-kc', 'Kalorijos', { mode: 'numeric', big: 1, v: g.kcal || '', ph: '–' })}${field('g-pr', 'Baltymai, g', { mode: 'numeric', big: 1, v: g.p || '', ph: '–' })}</div>
    <p class="how">Nežinai, kiek kalorijų? Savaitę tik rašyk, ką valgai. Jei svoris laikosi, tas vidurkis ir yra tavo poreikis.</p>
    <p class="how">Sportuojantiems dažniausiai siūloma 1,4–2 g baltymų kilogramui per dieną (ISSN rekomendacija)${kg ? `. Tau tai būtų ${int(kg * 1.4)}–${int(kg * 2)} g` : ''}. Jei turi sveikatos sutrikimų, pirma pasitark su gydytoju.</p>
    <div class="cta">${btn('foodGoalsSave', 'Išsaugoti', { c: 'pri', x: 'type="button"' })}</div>`, { n: 'fgoal' });
}
function sheetSupp() {
  const A_ = suppList(), rest = SUPPS.filter(s => !A_.some(a => flat(a.name) === flat(s)));
  openSheet('Papildai', `${A_.length ? `<ul class="arc">${A_.map(s => `<li><span>${esc(s.name)}${s.dose ? `<em>${esc(s.dose)}</em>` : ''}</span>${btn('suppDel', 'Išimti', { c: 'sm', d: s.id, x: 'type="button"' })}</li>`).join('')}</ul>` : ''}
    ${rest.length ? `<div class="chs fch">${rest.map(s => `<button type="button" class="ch" data-a="suppAdd" data-d="${s}">+ ${s}</button>`).join('')}</div>` : ''}
    <div class="duo">${field('s-n', 'Kitas papildas', { max: 30, ph: 'pvz. geležis' })}${field('s-q', 'Kiek', { max: 20, ph: 'nebūtina' })}</div><p class="how">Kiekį rašyk tokį, koks nurodytas ant pakuotės arba paskirtas gydytojo.</p>
    <div class="cta">${btn('suppNew', 'Pridėti', { c: 'pri', x: 'type="button"' })}</div>`, { n: 'supp' });
}

/* ---------- bėgimo batai: kilometrai skaičiuojami patys iš bėgimų nuo pirmos dienos ---------- */
const shoes = () => (S.cfg && S.cfg.shoes) || [];
const shoeNow = () => shoes().find(s => !s.end);
const shoeKm = s => (s.km0 || 0) + model().run.filter(c => c.t >= s.from && (!s.end || c.t < s.end)).reduce((a, c) => a + c.dist, 0);
function shoeCard() {
  const s = shoeNow(), old = shoes().filter(x => x.end); if (!s) return `<section class="sho"><h3>Bėgimo batai</h3><p class="mut">Įrašyk savo batus, o kilometrus suskaičiuosiu pats. Pasakysiu, kada laikas keisti.</p><div class="rowb">${btn('shoeNew', 'Pridėti batus', { i: 'shoe' })}</div></section>`;
  const km = shoeKm(s), left = s.max - km, wk = model().run.filter(c => c.t > Date.now() - 56 * DAY).reduce((a, c) => a + c.dist, 0) / 8, till = left > 0 && wk > 3 ? Date.now() + left / wk * 7 * DAY : 0, d = new Date(till);
  return card('sho', 'Bėgimo batai', btn('shoeEdit', 'Keisti', { c: 'xs', i: 'edit', d: s.id }), `<div class="meter one"><span class="k">${esc(s.name)}</span><span class="v"><b>${int(km)}</b> / ${int(s.max)} km</span><span class="bar"><i class="run" style="width:${Math.min(100, km / s.max * 100)}%"></i></span></div><p class="how">${left <= 0 ? 'Nubėgta daugiau, nei planavai. Apžiūrėk padą ir pagalvok apie naujus.' : `Liko apie ${int(left)} km${till && till < Date.now() + 500 * DAY ? `. Bėgant kaip dabar, užteks maždaug iki ${d.getFullYear() !== new Date().getFullYear() ? d.getFullYear() + ' m. ' : ''}${MON[d.getMonth()]}` : ''}.`}</p>${old.length ? `<p class="how">Anksčiau: ${old.map(x => `${esc(x.name)} ${int(shoeKm(x))} km`).join(', ')}.</p>` : ''}`);
}
function sheetShoe(s) {
  openSheet(s ? 'Bėgimo batai' : 'Nauji batai', `${field('b-n', 'Kokie batai', { v: s ? s.name : '', max: 32, ph: 'pvz. Pegasus 41' })}<div class="fl">Nuo kada juose bėgi${dateRow('b-d', s ? s.from : Date.now())}</div>
    <div class="duo">${field('b-0', 'Jau nubėgta, km', { mode: 'numeric', v: s && s.km0 || '', ph: '0', hint: 'iki tos dienos' })}${field('b-m', 'Keisti po, km', { mode: 'numeric', v: s ? s.max : 700, hint: 'dažniausiai 500–800' })}</div>
    <div class="cta">${btn('shoeSave', 'Išsaugoti', { c: 'pri', d: s ? s.id : '', x: 'type="button"' })}${s ? btn('shoeEnd', 'Pradėti naujus batus', { c: 'gh', d: s.id, x: 'type="button"' }) + btn('shoeDel', 'Ištrinti', { c: 'gh', d: s.id, x: 'type="button"' }) : ''}</div>`, { n: 'shoe', focus: '#b-n' });
}

const foodA = {
  foodDay: el => { const d = addDays(foodDay(), +el.dataset.d); ui.fd = d >= day0(Date.now()) ? null : day0(d); render(); },
  foodAdd: () => sheetFood(), foodEdit: el => sheetFood(model().food.find(x => x.k === el.dataset.d)), foodGoals: () => sheetFoodGoals(),
  foodQuick: el => { const f = foodFav(6)[+el.dataset.i], k = put('food', free('food', { t: foodTime(), n: f[0], kcal: f[1], p: f[2] })); render(); toast(`${f[0]} pridėta`, () => del('food', k)); },
  foodPick: el => { document.getElementById('f-n').value = el.dataset.n; FB = [+el.dataset.k, +el.dataset.p]; foodFill(); dlg().querySelectorAll('#f-sug .ch').forEach(b => b.classList.toggle('now', b === el)); },
  foodSave: el => {
    const old = el.dataset.d && S.food[el.dataset.d], n = V('f-n'), kc = num(V('f-k')) || 0, p = num(V('f-p')) || 0, d = V('f-d'); if (!(kc > 0 || p > 0)) return bad('f-k', 'Įrašyk kalorijas arba baltymus.'); if (kc > 6000) return bad('f-k', 'Patikrink kalorijas.'); if (p > 400) return bad('f-p', 'Patikrink baltymus.'); if (!d) return bad('f-d', 'Pasirink datą.');
    const r = { n, kcal: Math.round(kc), p: Math.round(p * 10) / 10 }; let un; if (old && isoD(old.t) === d) { const o = clone(old); put('food', { ...clone(old), ...r }); un = () => put('food', o); } else { const u1 = old ? del('food', el.dataset.d) : null, k = put('food', free('food', { t: stamp(d), ...r })); un = () => { del('food', k); if (u1) u1(); }; }
    ui.fd = d === isoD(Date.now()) ? null : day0(fromISO(d)); closeSheet(); render(); toast('Išsaugota', un);
  },
  foodGoalsSave: () => { const k = Math.round(num(V('g-kc'))) || 0, p = Math.round(num(V('g-pr'))) || 0; if (k && k < KMIN) return bad('g-kc', `Mažiau nei ${int(KMIN)} kcal tikslą nustatyk tik su gydytoju ar dietologu.`); if (k > 9000) return bad('g-kc', 'Patikrink kalorijas.'); if (p > 500) return bad('g-pr', 'Patikrink baltymus.'); S.cfg.food = { ...(k ? { kcal: k } : {}), ...(p ? { p } : {}) }; putCfg(); closeSheet(); render(); toast('Tikslas išsaugotas'); },
  suppTgl: el => { const d = foodDay(), key = isoD(d) + '_' + el.dataset.d; if (suppOn(el.dataset.d, d)) del('supp', key); else put('supp', { t: d + 432e5, s: el.dataset.d }); const y = el.getBoundingClientRect().top; render(); const b = document.querySelector(`.sup [data-d="${el.dataset.d}"]`); if (b) { scrollBy(0, b.getBoundingClientRect().top - y); b.focus({ preventScroll: true }); } },
  suppEdit: () => sheetSupp(), suppAdd: el => suppPut(el.dataset.d, ''), suppNew: () => { const n = V('s-n'); if (!n) return bad('s-n', 'Įrašyk pavadinimą.'); if (suppList().some(s => flat(s.name) === flat(n))) return bad('s-n', 'Toks papildas jau yra.'); suppPut(cap(n), V('s-q')); },
  suppDel: el => { const was = clone(suppList()), s = was.find(x => x.id === el.dataset.d); S.cfg.supp = suppList().filter(x => x.id !== s.id); putCfg(); render(); sheetSupp(); toast(`${s.name}: išimta`, () => { S.cfg.supp = was; putCfg(); if (dlg().open) sheetSupp(); }); },
  shoeNew: () => sheetShoe(), shoeEdit: el => sheetShoe(shoes().find(s => s.id === el.dataset.d)),
  shoeSave: el => { const n = V('b-n'), d = V('b-d'), mx = num(V('b-m')), k0 = num(V('b-0')) || 0; if (!n) return bad('b-n', 'Įrašyk, kokie batai.'); if (!d) return bad('b-d', 'Pasirink datą.'); if (!(mx >= 50 && mx <= 3000)) return bad('b-m', 'Įrašyk kilometrus, pvz. 700.'); if (k0 < 0 || k0 > 5000) return bad('b-0', 'Patikrink kilometrus.'); const r = { name: n, from: day0(fromISO(d)), km0: Math.round(k0), max: Math.round(mx) }, s = shoes().find(x => x.id === el.dataset.d); S.cfg.shoes = s ? shoes().map(x => x === s ? { ...x, ...r } : x) : shoes().map(x => x.end ? x : { ...x, end: Math.max(r.from, x.from) }).concat([{ id: uid(), ...r }]); putCfg(); closeSheet(); render(); toast('Batai išsaugoti'); },
  shoeEnd: () => sheetShoe(), shoeDel: el => { const was = clone(shoes()); S.cfg.shoes = shoes().filter(x => x.id !== el.dataset.d); putCfg(); closeSheet(); render(); toast('Batai ištrinti', () => { S.cfg.shoes = was; putCfg(); }); }
};
const foodTime = () => ui.fd ? ui.fd + 432e5 : Date.now();
function suppPut(name, dose) { const s = { id: uid(), name, ...(dose ? { dose } : {}) }; S.cfg.supp = suppList().concat([s]); putCfg(); render(); if (dlg().open) sheetSupp(); toast(`${name}: pridėta`, () => { S.cfg.supp = suppList().filter(x => x.id !== s.id); putCfg(); if (dlg().open) sheetSupp(); }); }
if (typeof document !== 'undefined') {
  document.addEventListener('input', ev => { const i = ev.target; if (i.id === 'f-n') document.getElementById('f-sug').innerHTML = sugFood(i.value); else if (/^f-[abg]$/.test(i.id)) foodPack(); else if (i.id === 'f-k' || i.id === 'f-p') { const q = portion(); FB[i.id === 'f-k' ? 0 : 1] = (num(i.value) || 0) / q; } });
}
