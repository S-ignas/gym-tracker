'use strict';
/* Langai, kurie iškyla iš apačios (kompiuteryje – viduryje) */
const dlg = () => document.getElementById('sheet');
let sheetBack = null;
function openSheet(title, body, o = {}) {
  const d = dlg(); sheetBack = o.back || null;
  d.innerHTML = `<form method="dialog" class="shf" novalidate><div class="shh"><h2>${title}</h2><button type="button" class="ib" data-a="close" aria-label="Uždaryti">${ic('x')}</button></div><div class="shb">${body}</div></form>`;
  d.dataset.n = o.n || ''; if (!d.open) d.showModal();
  d.querySelector('.shb').scrollTop = 0;
  if (o.focus && matchMedia('(hover:hover)').matches) d.querySelector(o.focus)?.focus();
}
function closeSheet() { const b = sheetBack; sheetBack = null; if (b) { b(); return; } const d = dlg(); if (d.open) d.close(); }
const V = id => (document.getElementById(id)?.value || '').trim();
const field = (id, label, o = {}) => `<label class="fl ${o.c || ''}">${label}<input class="in ${o.big ? 'bigin' : ''}" id="${id}" type="${o.type || 'text'}" ${o.mode ? `inputmode="${o.mode}"` : ''} value="${esc(o.v ?? '')}" placeholder="${esc(o.ph ?? '')}" ${o.max ? `maxlength="${o.max}"` : ''} autocomplete="off">${o.hint ? `<span class="hint">${o.hint}</span>` : ''}</label>`;
const dateRow = (id, t) => { const v = isoD(t), a = isoD(Date.now()), b = isoD(addDays(Date.now(), -1)); return `<div class="dater"><div class="pick" data-pick="${id}"><button type="button" data-a="dateq" data-d="${a}" data-f="${id}" aria-pressed="${v === a}">Šiandien</button><button type="button" data-a="dateq" data-d="${b}" data-f="${id}" aria-pressed="${v === b}">Vakar</button></div><input class="in" type="date" id="${id}" value="${v}" max="${a}" aria-label="Data"></div>`; };
const pick = (id, opts, v) => `<div class="pick wrap" id="${id}" data-v="${esc(v ?? '')}">${opts.map(o => `<button type="button" data-a="pickv" data-f="${id}" data-d="${esc(o)}" aria-pressed="${o === v}">${o}</button>`).join('')}</div>`;
// įrašo laikas: šiandien – dabar, kitą dieną – vidurdienis
const stamp = iso => iso === isoD(Date.now()) ? Date.now() : fromISO(iso);
const free = (kind, r) => { while (S[kind][KIND[kind].key(r)] && !S[kind][KIND[kind].key(r)].x) r.t++; return r; };

function sheetAdd() {
  const o = (a, i, t, sub, d) => `<button type="button" class="opt ${d || a}" data-a="${a}" ${d ? `data-d="${d}"` : ''}>${ic(i)}<span>${t}${sub ? `<em>${sub}</em>` : ''}</span></button>`, n = nextDay();
  openSheet('Įrašyti', `<h3>Salė</h3><div class="opts">${o('goGym', 'gym', n && n.today ? 'Tęsti' : 'Treniruotė', n ? esc(n.d.name) : '')}${o('exNew', 'plus', 'Naujas pratimas')}</div>
    <h3>Kitas sportas</h3><div class="opts t">${['swim', 'run', 'ride'].map(k => o('cardio', k, SP[k].name, '', k)).join('')}</div>
    <h3>Kūnas</h3><div class="opts">${o('weight', 'scale', 'Svoris')}${o('meas', 'tape', 'Apimtys')}</div>
    <label class="fl">Arba parašyk savais žodžiais<span class="ask1"><input class="in" id="say" placeholder="nubėgau 8 km per 44 min" autocomplete="off" enterkeyhint="send"><button type="button" class="ib go" data-a="say" aria-label="${OWN ? 'Įrašyti' : 'Siųsti Claude'}">${ic('send')}</button></span><span class="hint">${OWN ? 'Tinka ir „svoris 78,4“ arba „bench press 80x8, 80x7“.' : 'Claude supras ir paruoš įrašą, tau liks patvirtinti.'}</span></label>`, { n: 'add' });
}
function sheetCardio(sport, r, fin) {
  const s = SP[sport], run = sport === 'run', swim = sport === 'swim', last = model()[sport].slice(-1)[0], sec = r ? r.sec : 0;
  openSheet(fin ? 'Baigta' : r ? { run: 'Bėgimas', ride: 'Važiavimas', swim: 'Plaukimas' }[sport] : { run: 'Naujas bėgimas', ride: 'Naujas važiavimas', swim: 'Naujas plaukimas' }[sport], `
    ${r && (r.route || r.splits) ? gpsPart({ ...r, sport }) : ''}${dateRow('c-d', r ? r.t : Date.now())}
    <div class="trio">${field('c-km', swim ? 'Atstumas, m' : 'Atstumas, km', { mode: swim ? 'numeric' : 'decimal', big: 1, v: r ? swim ? Math.round(r.dist * 1000) : lt(r.dist) : '', ph: last ? swim ? Math.round(last.dist * 1000) : lt(last.dist, 1) : { run: '8', ride: '40', swim: '1500' }[sport] })}
      <div class="fl">Laikas<div class="hms"><label><input class="in bigin" id="c-h" inputmode="numeric" value="${sec >= 3600 ? Math.floor(sec / 3600) : ''}" placeholder="0" autocomplete="off"><span>h</span></label><label><input class="in bigin" id="c-m" inputmode="numeric" value="${r ? Math.floor(sec % 3600 / 60) : ''}" placeholder="00" autocomplete="off"><span>min</span></label><label><input class="in bigin" id="c-s" inputmode="numeric" value="${r ? Math.round(sec % 60) : ''}" placeholder="00" autocomplete="off"><span>s</span></label></div></div></div>
    ${swim && !r ? `<div class="chips qm" role="group" aria-label="Atstumas metrais">${[500, 1000, 1500, 2000].map(m => `<button type="button" data-a="qm" data-d="${m}">${int(m)} m</button>`).join('')}</div>` : ''}
    <p class="live" id="c-live"></p>
    ${run ? `<div class="fl">Kokia treniruotė${pick('c-kind', KINDS_RUN, r && r.kind)}</div>` : ''}
    <div class="fl">Kaip jautėsi${pick('c-feel', FEEL, r && r.feel)}</div>
    <div class="duo">${field('c-hr', 'Vid. pulsas', { mode: 'numeric', v: r && r.hr || '', ph: 'nebūtina' })}${swim ? '' : field('c-el', 'Pakilimas, m', { mode: 'numeric', v: r && r.elev || '', ph: 'nebūtina' })}</div>
    ${field('c-note', 'Pastaba', { v: r && r.note || '', max: 200, ph: 'nebūtina' })}
    <div class="cta">${btn('cardioSave', 'Išsaugoti', { c: 'pri', d: r && !fin ? r.k : '', x: `type="button" data-f="${sport}"${fin ? ' data-g="1"' : ''}` })}${fin ? btn('recDrop', 'Ištrinti', { c: 'gh', x: 'type="button"' }) : r ? btn('delRec', 'Ištrinti', { c: 'gh', d: r.k, x: 'type="button" data-f="cardio"' }) : ''}</div>`, { n: 'cardio', focus: r ? '' : '#c-km' });
  livePace(sport);
}
function readTime() { return (num(V('c-h')) || 0) * 3600 + (num(V('c-m')) || 0) * 60 + (num(V('c-s')) || 0); }
function livePace(sport) {
  const el = document.getElementById('c-live'); if (!el) return; sport = sport || document.querySelector('[data-a="cardioSave"]').dataset.f; const km = num(V('c-km')) / (sport === 'swim' ? 1000 : 1), s = readTime();
  if (!(km > 0) || !(s > 0)) { el.textContent = sport === 'ride' ? 'Greitį apskaičiuosiu iš atstumo ir laiko.' : 'Tempą apskaičiuosiu iš atstumo ir laiko.'; return; }
  const v = pace({ sport, dist: km, sec: s }), L = model()[sport].filter(c => c.dist >= SP[sport].min).slice(-10); let t = `${sport === 'ride' ? 'Greitis' : 'Tempas'} ${paceF(sport, v)} ${paceU[sport]}`;
  if (L.length > 2) { const a = L.reduce((q, c) => q + pace(c), 0) / L.length, d = v - a; if (Math.abs(d) >= ({ run: 3, ride: .4, swim: 1 })[sport]) t += `, ${(sport === 'ride' ? d > 0 : d < 0) ? 'greičiau' : 'lėčiau'} nei vidutiniškai (${paceF(sport, a)})`; }
  el.textContent = t;
}
function sheetWeight(r) {
  const W = model().weight, l = W[W.length - 1], v = r ? r.kg : l ? l.kg : 80;
  openSheet(r ? 'Svorio įrašas' : 'Kūno svoris', `${dateRow('w-d', r ? r.t : Date.now())}
    <div class="stp one"><div class="sp"><button type="button" data-a="wstep" data-s="-1" aria-label="Mažiau">−</button><label><input id="w-kg" type="text" inputmode="decimal" value="${lt(v)}" autocomplete="off"><span>kg</span></label><button type="button" data-a="wstep" data-s="1" aria-label="Daugiau">+</button></div></div>
    ${field('w-note', 'Pastaba', { v: r && r.note || '', max: 140, ph: 'pvz. ryte, prieš valgį' })}<p class="how">Tiksliausia svertis ryte, prieš valgį. Salėje pasvertas svoris su rytiniu nesilygina.</p>
    <div class="cta">${btn('weightSave', 'Išsaugoti', { c: 'pri', d: r ? r.k : '', x: 'type="button"' })}${r ? btn('delRec', 'Ištrinti', { c: 'gh', d: r.k, x: 'type="button" data-f="weight"' }) : ''}</div>`, { n: 'weight' });
}
function sheetMeas(r) {
  const M_ = model().meas, K = S.cfg.keys, lastOf = id => { for (let i = M_.length - 1; i >= 0; i--) if (M_[i].vals[id] != null) return M_[i].vals[id]; return null; };
  openSheet(r ? 'Matavimas' : 'Apimtys, cm', `${dateRow('m-d', r ? r.t : Date.now())}
    <div class="mf">${K.map(k => { const l = lastOf(k.id); return `<label class="mrow"><span><b>${esc(k.name)}</b><em>${esc(k.hint || '')}</em></span><input class="in bigin" data-mk="${k.id}" id="m-${k.id}" inputmode="decimal" autocomplete="off" value="${r && r.vals[k.id] != null ? lt(r.vals[k.id]) : ''}" placeholder="${l != null ? lt(l) : '–'}" enterkeyhint="next"></label>`; }).join('')}</div>
    <div class="ask1 addk"><input class="in" id="m-new" placeholder="Pridėti kitą vietą, pvz. kaklas" maxlength="24" autocomplete="off"><button type="button" class="ib go" data-a="keyAdd" aria-label="Pridėti">${ic('plus')}</button></div>
    <p class="how">Užpildyk tik tas, kurias matavai. Matuok tą pačią pusę ir tuo pačiu paros metu.</p>
    <div class="cta">${btn('measSave', 'Išsaugoti', { c: 'pri', d: r ? r.k : '', x: 'type="button"' })}${r ? btn('delRec', 'Ištrinti', { c: 'gh', d: r.k, x: 'type="button" data-f="meas"' }) : ''}</div>`, { n: 'meas', focus: '.mf input' });
}
function sheetDay(t) {
  const d = sessionsByDay().get(day0(t)); if (!d) { closeSheet(); return; }
  let h = '';
  if (d.gym.length) h += `<section><h3>${ic('gym')}${esc(gymName(d.gym))}</h3><ul class="hist">${d.gym.map(l => { const e = exOf(l.ex) || { name: '?' }, v = versus(l), c = l.note || l.sets.map((s, i) => s[2] ? `${i + 1}: ${s[2]}` : '').filter(Boolean).join('; '); return `<li><button type="button" data-a="log" data-d="${l.k}" data-f="${t}"><span class="ss"><b>${esc(e.name)}</b><br>${setsHtml(l, e)}${c ? `<em>${esc(c)}</em>` : ''}</span>${v ? arrow(v.dir) : ''}</button></li>`; }).join('')}</ul></section>`;
  SPK.forEach(k => d[k].forEach(c => { h += `<section><h3>${ic(k)}${SP[k].name}</h3><ul class="hist"><li><button type="button" data-a="cardioEdit" data-d="${c.k}"><span class="ss"><b>${kmF(k, c.dist)}</b> per ${hms(c.sec)}${c.note || c.desc || c.name ? `<em>${esc(c.note || c.desc || c.name)}</em>` : ''}</span><b class="pp">${paceTxt(c)}</b></button></li></ul></section>`; }));
  openSheet(cap(WD[new Date(t).getDay()]) + ', ' + fd(t), h, { n: 'day' });
}
// vienos treniruotės pratimas: visi setai redaguojami
function sheetLog(key, back) {
  const l = S.gym[key]; if (!l || l.x) return closeSheet(); const e = exOf(l.ex) || { name: '?' };
  openSheet(esc(e.name), `<p class="mut">${fd(l.t)}${e.bw ? '. Svoris: kiek pridėta prie kūno svorio' : ''}</p><ol class="sed">${l.sets.map((s, i) => `<li><span class="sn">${i + 1}</span><label><input class="in" data-set="${i}" data-f="0" inputmode="decimal" value="${lt(s[0])}" aria-label="${i + 1} setas, kg" autocomplete="off"><span>kg</span></label><label><input class="in" data-set="${i}" data-f="1" inputmode="numeric" value="${s[1]}" aria-label="${i + 1} setas, kartai" autocomplete="off"><span>k.</span></label><button type="button" class="ib s" data-a="setDel" data-d="${key}" data-i="${i}" aria-label="Ištrinti ${i + 1} setą">${ic('x')}</button><input class="in cmt" data-set="${i}" data-f="2" value="${esc(s[2] || '')}" placeholder="Komentaras" maxlength="140" aria-label="${i + 1} seto komentaras" autocomplete="off"></li>`).join('')}</ol>
    ${l.note ? `<p class="pn">„${esc(l.note)}“</p>` : ''}${btn('setAdd', 'Pridėti setą', { c: 'gh', i: 'plus', d: key, x: 'type="button"' })}
    <div class="cta">${btn('logSave', 'Išsaugoti', { c: 'pri', d: key, x: 'type="button"' })}${btn('delRec', 'Ištrinti', { c: 'gh', d: key, x: 'type="button" data-f="gym"' })}</div>`, { n: 'log', back });
}
const readSets = () => { const o = []; dlg().querySelectorAll('[data-set]').forEach(i => { const k = +i.dataset.set, f = +i.dataset.f; (o[k] = o[k] || [])[f] = f === 2 ? i.value.trim() : num(i.value); }); return o; };
function sheetEx(id) {
  const e = id ? exOf(id) : { name: '', min: 6, max: 12, sets: 2, inc: 2.5 }, d = id && S.cfg.days.find(x => x.ex.some(y => y.id === id)), to = d || S.cfg.days.find(x => x.id === ui.day) || (nextDay() || { d: S.cfg.days[0] }).d;
  const more = `<div class="quad">${field('e-min', 'Kartai nuo', { mode: 'numeric', v: e.min })}${field('e-max', 'iki', { mode: 'numeric', v: e.max })}${field('e-sets', 'Setai', { mode: 'numeric', v: e.sets })}${field('e-inc', 'Žingsnis, kg', { mode: 'decimal', v: lt(e.inc || 2.5) })}</div>
    ${field('e-stack', 'Treniruoklio svoriai, kg', { v: (e.stack || []).map(x => lt(x)).join('; '), ph: '5; 10; 15; 20; 25; 30; 37,5', hint: 'Tuščia: svoris keliamas nurodytu žingsniu.' })}
    <label class="ck"><input type="checkbox" id="e-bw" ${e.bw ? 'checked' : ''}><span>Su kūno svoriu (prisitraukimai, dips). Įvedi tik pridėtą svorį.</span></label>`;
  openSheet(id ? 'Keisti pratimą' : 'Naujas salės pratimas', `${field('e-name', 'Pavadinimas', { v: e.name, max: 40, ph: 'pvz. Romanian deadlift' })}
    <div class="fl">Diena<div class="pick wrap" id="e-day" data-v="${to.id}">${S.cfg.days.map(x => `<button type="button" data-a="exDay" data-d="${x.id}" aria-pressed="${x.id === to.id}">${esc(x.name)}</button>`).join('')}</div></div>
    ${id ? more : `<div id="e-sug">${sugHtml('', to)}</div><details class="dm" id="e-more"><summary>Setai, kartai ir svoris</summary>${more}</details>`}
    <div class="cta">${btn('exSave', id ? 'Išsaugoti' : `Pridėti į ${esc(to.name)}`, { c: 'pri', d: id || '', x: 'type="button" id="e-go"' })}${id ? btn('exDel', 'Išimti', { c: 'gh', d: id, x: 'type="button"' }) : ''}</div>`, { n: 'ex', focus: id || matchMedia('(pointer:coarse)').matches ? '' : '#e-name' });
}
// pratimai, kuriuos jau darei, bet šioje dienoje jų nėra: pridedami vienu paspaudimu su visa istorija
function sugHtml(q, day) {
  const k = norm(q), G = [...model().groups.values()].filter(g => !day.ex.some(e => norm(e.name) === g.id) && (!k || g.id.includes(k))), at = g => g.logs.length ? g.logs[g.logs.length - 1].t : 0;
  const L = G.sort((a, b) => at(b) - at(a)).slice(0, k ? 5 : 4); if (!L.length) return '';
  return `<h3>${k ? 'Tokius jau darei' : 'Jau darei kitomis dienomis'}</h3><ul class="sug">${L.map(g => { const l = g.logs[g.logs.length - 1], b = l && bestSet(l, g.ex); return `<li><button type="button" data-a="exPick" data-d="${esc(g.id)}"><span><b>${esc(g.name)}</b><em>${l ? `${setTxt(b[0], b[1], g.ex)}, ${ago(l.t)}` : 'dar be įrašų'}</em></span>${ic('plus')}</button></li>`; }).join('')}</ul>`;
}
function sheetGoals() {
  const g = S.cfg.goals, ev = S.cfg.every, w = [...Array(4)].map((_, i) => weekStats(addDays(week0(Date.now()), -7 * (i + 1)))), a = k => w.reduce((q, x) => q + (k === 'gym' ? x.gym : x[k].km), 0) / 4;
  openSheet('Savaitės tikslai', `<div class="duo">${SPK.map(k => field('g-' + k, SP[k].name + ', km', { mode: 'decimal', v: g[k] ? lt(g[k]) : '', ph: '–' })).join('')}${field('g-gym', 'Salė, kartai', { mode: 'numeric', v: g.gym || '', ph: '–' })}</div>
    <p class="how">Per paskutines 4 savaites vidutiniškai: plaukimas ${lt(a('swim'), a('swim') % 1 ? 1 : 0)} km, bėgimas ${lt(a('run'), 0)} km, dviratis ${lt(a('ride'), 0)} km, salė ${lt(a('gym'), a('gym') % 1 ? 1 : 0)} k. per savaitę.</p>
    <h3>Priminti įvesti</h3><div class="duo">${field('g-w', 'Svorį kas, d.', { mode: 'numeric', v: ev.weight })}${field('g-m', 'Apimtis kas, d.', { mode: 'numeric', v: ev.meas })}</div>
    <div class="cta">${btn('goalsSave', 'Išsaugoti', { c: 'pri', x: 'type="button"' })}</div>`, { n: 'goals' });
}
function sheetImport() {
  openSheet('Įkelti iš Strava', `<ol class="steps"><li>Naršyklėje atidaryk <a href="https://www.strava.com/account" target="_blank" rel="noopener">Strava paskyrą</a> ir prie „Download your account“ spausk <b>Get Started</b>.</li><li>Spausk <b>Request download</b>. „Delete“ nelieski. Nuoroda ateis el. paštu, kartais tik po kelių valandų.</li><li>Parsisiųsk <b>.zip</b> ir pasirink jį čia. Jei telefone trūksta vietos, užtenka jame esančio <b>activities.csv</b>.</li></ol>
    <label class="filebtn"><input type="file" id="imp" accept=".zip,.csv,text/csv,application/zip"><span>${ic('file')}Pasirinkti failą</span></label><p class="live" id="imp-s">Pridėsiu tik tuos bėgimus, važiavimus ir plaukimus, kurių dar nėra.</p>`, { n: 'imp' });
}
function sheetSettings() {
  const cur = sceneOf(lsGet('gt2-bg')), ph = lsGet('gt2-photo');
  openSheet('Nustatymai', `<h3 class="bgh">Fonas</h3><div class="bgs">${ph ? `<button type="button" class="bgt" data-a="bg" data-d="own" aria-pressed="${cur === 'own'}"><i style="background-image:url(${ph})"></i><span>Mano nuotrauka</span></button>` : ''}<label class="bgt"><input type="file" id="photo" accept="image/*"><i>${ic('img')}</i><span>${ph ? 'Kita nuotrauka' : 'Tavo nuotrauka'}</span></label>${SCENES.map(([k, n]) => `<button type="button" class="bgt" data-a="bg" data-d="${k}" aria-pressed="${cur === k}"><i class="b-${k}"></i><span>${n}</span></button>`).join('')}</div><ul class="setl">
    <li>${ic('edit')}<div><b>Pakeisti programėlę</b><span>Parašyk, ką keisti${mods().length && !OWN ? `. Pritaikyta: ${mods().length}` : ''}</span></div>${btn('modsOpen', 'Rašyti', { c: 'sm', x: 'type="button"' })}</li>
    <li>${ic('flag')}<div><b>Tikslai ir priminimai</b><span>Salė ${S.cfg.goals.gym || '–'} k., bėgimas ${S.cfg.goals.run ? lt(S.cfg.goals.run) + ' km' : 'nenustatyta'}</span></div>${btn('goals', 'Keisti', { c: 'sm', x: 'type="button"' })}</li>
    <li>${ic('time')}<div><b>Poilsio laikmatis</b><span>${look().rest ? 'Po kiekvieno seto skaičiuoja atgal' : 'Išjungtas'}</span></div>${btn('restTgl', look().rest ? 'Išjungti' : 'Įjungti', { c: 'sm', x: 'type="button"' })}</li>
    <li>${ic('run')}<div><b>Strava</b><span>Bėgimai, važiavimai ir plaukimai iš failo</span></div>${btn('importOpen', 'Įkelti', { c: 'sm', x: 'type="button"' })}</li>
    ${OWN ? `<li>${ic('phone')}<div><b>Telefonas ir kompiuteris</b><span>${CL.cfg ? CL.err ? 'Reikia prijungti iš naujo' : 'Įjungta, kopija užrakinta' : 'Dabar įrašai tik šiame įrenginyje'}</span></div>${btn('syncOpen', CL.cfg ? 'Atidaryti' : 'Įjungti', { c: 'sm', x: 'type="button"' })}</li>
    <li>${ic('file')}<div><b>Duomenys</b><span>Atsarginė kopija ir perkėlimas</span></div>${btn('dataOpen', 'Atidaryti', { c: 'sm', x: 'type="button"' })}</li></ul>` : `<li id="set-mac">${ic('mac')}<div><b>Kompiuteryje</b><span id="mac-s">Claude programoje Mac kompiuteryje atsidaryk šį puslapį, spausk jo pavadinimą viršuje ir rinkis „Install as app“.</span></div><span id="mac-b"></span></li>
    <li>${ic('phone')}<div><b>Nauja programėlė</b><span>Su savo ikona, telefone ir kompiuteryje</span></div>${btn('moveOpen', 'Pereiti', { c: 'sm', x: 'type="button"' })}</li>
    <li id="set-dl">${ic('file')}<div><b>Atsarginė kopija</b><span>Visi tavo įrašai viename faile</span></div><span class="two">${btn('expJson', 'JSON', { c: 'sm', x: 'type="button"' })}${btn('expCsv', 'CSV', { c: 'sm', x: 'type="button"' })}</span></li></ul>`}
    <p class="mut">${cnt(model().gym.length, 'salės įrašas', 'salės įrašai', 'salės įrašų')}, ${cnt(model().run.length, 'bėgimas', 'bėgimai', 'bėgimų')}, ${cnt(model().ride.length, 'važiavimas', 'važiavimai', 'važiavimų')}, ${cnt(model().swim.length, 'plaukimas', 'plaukimai', 'plaukimų')}. ${syncLong()}</p>`, { n: 'set' });
  if (!OWN) deskSettings();
}
const syncLong = () => ({ ok: 'Viskas išsaugota ir matoma visuose tavo įrenginiuose.', saving: 'Saugau…', connecting: 'Jungiuosi…', slow: 'Laukiu ryšio.', offline: 'Nėra ryšio. Įrašai saugomi čia ir išsisiųs, kai ryšys atsiras.', local: 'Viskas išsaugota šiame įrenginyje.', badkey: 'Įrašai išsaugoti čia, bet kopija nebeveikia.', none: 'Atidaryta ne per Claude paskyrą, todėl įrašai lieka tik šiame įrenginyje.' })[sync.state];

/* ---------- Strava failas ---------- */
async function readActivities(file) {
  const td = new TextDecoder();
  if (!/\.zip$/i.test(file.name) && !/zip/.test(file.type)) return td.decode(await file.arrayBuffer());
  // zip skaitomas dalimis, kad ir didelis archyvas telefone neužstrigtų
  const n = file.size, tail = new DataView(await file.slice(Math.max(0, n - 66000)).arrayBuffer()); let p = -1;
  for (let i = tail.byteLength - 22; i >= 0; i--) if (tail.getUint32(i, true) === 0x06054b50) { p = i; break; }
  if (p < 0) throw new Error('zip');
  const cs = tail.getUint32(p + 12, true), co = tail.getUint32(p + 16, true), cd = new DataView(await file.slice(co, co + cs).arrayBuffer());
  for (let i = 0; i + 46 <= cd.byteLength && cd.getUint32(i, true) === 0x02014b50;) {
    const m = cd.getUint16(i + 10, true), sz = cd.getUint32(i + 20, true), nl = cd.getUint16(i + 28, true), xl = cd.getUint16(i + 30, true), cl = cd.getUint16(i + 32, true), off = cd.getUint32(i + 42, true), name = td.decode(new Uint8Array(cd.buffer, i + 46, nl));
    if (/(^|\/)activities\.csv$/i.test(name)) {
      const lh = new DataView(await file.slice(off, off + 30).arrayBuffer()), st = off + 30 + lh.getUint16(26, true) + lh.getUint16(28, true), blob = file.slice(st, st + sz);
      return m === 0 ? blob.text() : new Response(blob.stream().pipeThrough(new DecompressionStream('deflate-raw'))).text();
    }
    i += 46 + nl + xl + cl;
  }
  throw new Error('nocsv');
}
function parseCSV(t) {
  const rows = []; let r = [], f = '', q = false;
  for (let i = 0; i < t.length; i++) { const c = t[i]; if (q) { if (c === '"') { if (t[i + 1] === '"') { f += '"'; i++; } else q = false; } else f += c; } else if (c === '"') q = true; else if (c === ',') { r.push(f); f = ''; } else if (c === '\n') { r.push(f.replace(/\r$/, '')); rows.push(r); r = []; f = ''; } else f += c; }
  if (f || r.length) { r.push(f); rows.push(r); } return rows;
}
// Strava datą rašo keliais būdais, o Safari ne visus supranta, todėl skaitom patys (laikas faile yra UTC)
function stravaDate(v) {
  const s = String(v || '').replace(/[\u202f\u00a0\s]+/g, ' ').trim(), M = 'janfebmaraprmayjunjulaugsepoctnovdec', T = '(\\d{1,2}):(\\d\\d)(?::(\\d\\d))? ?([ap]\\.?m\\.?)?', mon = x => M.indexOf(x.slice(0, 3).toLowerCase()) / 3;
  let m, y, mo, d, h, i, c, ap;
  if ((m = s.match(new RegExp('^([a-z]{3,9})\\.? (\\d{1,2}),? (\\d{4}),? ' + T, 'i')))) [, mo, d, y, h, i, c, ap] = m, mo = mon(mo);
  else if ((m = s.match(new RegExp('^(\\d{1,2}) ([a-z]{3,9})\\.?,? (\\d{4}),? ' + T, 'i')))) [, d, mo, y, h, i, c, ap] = m, mo = mon(mo);
  else if ((m = s.match(new RegExp('^(\\d{4})-(\\d\\d)-(\\d\\d)[t ]' + T, 'i')))) [, y, mo, d, h, i, c, ap] = m, mo = mo - 1;
  if (!m || !(mo >= 0) || mo % 1) return Date.parse(s + ' UTC');
  h = +h; if (ap) h = h % 12 + (/^p/i.test(ap) ? 12 : 0); return Date.UTC(+y, mo, +d, h, +i, +(c || 0));
}
function stravaRecords(text) {
  const R = parseCSV(text.replace(/^\uFEFF/, '')), H = R[0].map(h => h.trim()), I = n => H.indexOf(n), J = n => H.lastIndexOf(n);
  const cD = I('Activity Date'), cT = I('Activity Type'); if (cD < 0 || cT < 0 || I('Distance') < 0) throw new Error('cols');
  const N = (r, i) => i < 0 ? NaN : parseFloat(String(r[i] || '').replace(/,(?=\d{3}\b)/g, '').replace(',', '.')), out = [];
  R.slice(1).forEach(r => {
    if (r.length < 5) return; const ty = r[cT], sport = /run/i.test(ty) ? 'run' : /ride|cycl/i.test(ty) && !/velomobile/i.test(ty) ? 'ride' : /swim/i.test(ty) ? 'swim' : null; if (!sport) return;
    const t = stravaDate(r[cD]), a = N(r, I('Distance')), b = N(r, J('Distance')); let km = J('Distance') !== I('Distance') && b > 0 ? b / 1000 : a; if (!(km > 0) && a > 0) km = a; if (sport === 'swim' && km > 30) km /= 1000;
    const sec = N(r, I('Moving Time')) || N(r, I('Elapsed Time')); if (!(t > 0) || !(km > (sport === 'swim' ? .04 : .3)) || !(sec > 0)) return;
    const o = { t, sport, dist: +km.toFixed(sport === 'swim' ? 3 : 2), sec: Math.round(sec), strava: true, name: (r[I('Activity Name')] || '').slice(0, 80) };
    const set = (k, v, d = 0) => { if (v > 0) o[k] = +v.toFixed(d); };
    set('elev', N(r, I('Elevation Gain'))); set('hr', N(r, I('Average Heart Rate'))); set('cad', N(r, I('Average Cadence'))); set('watts', N(r, I('Average Watts'))); set('cal', N(r, I('Calories')));
    const ds = (r[I('Activity Description')] || '').trim(); if (ds) o.desc = ds.slice(0, 200); out.push(o);
  });
  return out;
}
function importStrava(list) {
  const have = model().cardio.slice(); let n = 0;
  list.forEach(o => { const dup = have.some(c => c.sport === o.sport && (Math.abs(c.t - o.t) < 9e5 || (sameDay(c.t, o.t) && Math.abs(c.dist - o.dist) < Math.max(o.sport === 'swim' ? .05 : .3, o.dist * .05)))); if (dup || S.cardio[KIND.cardio.key(o)]) return; put('cardio', o); have.push(o); n++; });
  return n;
}
/* ---------- atsarginė kopija ---------- */
const backup = () => JSON.stringify({ app: 'Gym Tracker', date: isoD(Date.now()), cfg: S.cfg, gym: model().gym, cardio: model().cardio, weight: model().weight, meas: model().meas }, null, 1);
function csvAll() {
  const q = v => { let s = String(v ?? ''); if (/^[=+\-@]/.test(s) && isNaN(num(s))) s = "'" + s; return /[";\n]/.test(s) ? '"' + s.replace(/"/g, '""') + '"' : s; }, r = [['Data', 'Tipas', 'Pavadinimas', 'Setas', 'kg', 'Kartai', 'km', 'Laikas', 'Tempas arba greitis', 'Pastaba']], m = model();
  m.gym.forEach(l => { const e = exOf(l.ex); l.sets.forEach((s, i) => r.push([isoD(l.t), 'Salė', e ? e.name : l.ex, i + 1, lt(s[0]), s[1], '', '', '', s[2] || (i ? '' : l.note || '')])); });
  m.cardio.forEach(c => r.push([isoD(c.t), SP[c.sport].name, c.kind || c.name || '', '', '', '', lt(c.dist), hms(c.sec), paceF(c.sport, pace(c)), c.note || c.desc || '']));
  m.weight.forEach(w => r.push([isoD(w.t), 'Svoris', '', '', lt(w.kg), '', '', '', '', w.note || '']));
  m.meas.forEach(x => S.cfg.keys.forEach(k => { if (x.vals[k.id] != null) r.push([isoD(x.t), 'Apimtis, cm', k.name, '', lt(x.vals[k.id]), '', '', '', '', '']); }));
  return '\uFEFF' + r.map(x => x.map(q).join(';')).join('\r\n');
}
