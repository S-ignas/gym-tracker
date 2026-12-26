'use strict';
/* ---------- piktogramos ---------- */
const IC = {
  home: '<path d="M4 11.5 12 5l8 6.5M6.5 10v9h11v-9"/>',
  gym: '<path d="M3 12h18M6.5 7v10M9.5 5v14M14.5 5v14M17.5 7v10"/>',
  plus: '<path d="M12 5v14M5 12h14"/>',
  prog: '<path d="M4 19h16M7 15.5V11M12 15.5V6M17 15.5V9"/>',
  chat: '<path d="M5 5.5h14v10h-7.5L7.5 19v-3.500H5z"/>',
  gear: '<path d="M4 7h9M17 7h3M4 17h3M11 17h9"/><circle cx="15" cy="7" r="2"/><circle cx="9" cy="17" r="2"/>',
  run: '<circle cx="15" cy="4.8" r="1.8"/><path d="m7 9.5 4-2 3.5 2-2.5 4 3 2.5-1 4.500M12 13.5 9.5 17H5.500M14.5 9.5 16.5 12H19.5"/>',
  ride: '<circle cx="6" cy="16" r="3.7"/><circle cx="18" cy="16" r="3.7"/><path d="M6 16 9.5 9h6L18 16M9.5 9l3.5 7M8 7h3M15.5 9 14.5 6H17"/>',
  scale: '<rect x="4" y="4.5" width="16" height="15" rx="3"/><path d="M8.5 11a3.5 3.5 0 0 1 7 0zM12 11l1.2-2.2"/>',
  tape: '<circle cx="9.5" cy="10" r="5.5"/><circle cx="9.5" cy="10" r="1.8"/><path d="M9.5 15.500H20v4H9.500a5 5 0 0 1-5-5M13 19.500v-2M16.5 19.500v-2"/>',
  flag: '<path d="M6 20V5M6 5.500h11l-2 3.5 2 3.500H6"/>',
  down1: '<path d="m7 9.500 5 5 5-5"/>', up: '<path d="M12 18V6M7 11l5-5 5 5"/>', down: '<path d="M12 6v12M7 13l5 5 5-5"/>',
  x: '<path d="m7 7 10 10M17 7 7 17"/>', check: '<path d="m5.5 12.5 4.2 4.200L18.5 8"/>',
  edit: '<path d="M5 19h3.500L18.5 9 15 5.5 5 15.500z"/>', back: '<path d="M14.5 6 8.5 12l6 6"/>', next: '<path d="m9.5 6 6 6-6 6"/>',
  send: '<path d="M12 19V6M6.5 11.5 12 6l5.5 5.5"/>', stop: '<rect x="7.5" y="7.5" width="9" height="9" rx="1.5"/>',
  web: '<circle cx="12" cy="12" r="7.5"/><path d="M4.5 12h15M12 4.500c4.5 5 4.5 10 0 15M12 4.500c-4.5 5-4.5 10 0 15"/>',
  trash: '<path d="M5 7.500h14M9.5 7.500V5h5v2.500M7 7.5 8 19h8l1-11.5"/>', cal: '<rect x="4.5" y="6" width="15" height="13" rx="2.5"/><path d="M4.5 10.500h15M8.5 4v4M15.5 4v4"/>',
  mac: '<rect x="4" y="5" width="16" height="10.5" rx="2"/><path d="M9 19h6M12 15.500V19"/>', phone: '<rect x="7" y="3.5" width="10" height="17" rx="2.5"/><path d="M11 17.500h2"/>',
  img: '<rect x="4" y="5" width="16" height="14" rx="3"/><path d="m4.500 16 4.500-5 3.500 4 2-2.200 5 5"/><circle cx="15.500" cy="9" r="1.300"/>',
  file: '<path d="M7 4h7l4 4v12H7zM14 4v4h4"/>'
};
const ic = (n, c = '') => `<svg class="ic ${c}" viewBox="0 0 24 24" aria-hidden="true">${IC[n]}</svg>`;
const arrow = d => d > 0 ? `<span class="tr up">${ic('up')}</span>` : d < 0 ? `<span class="tr dn">${ic('down')}</span>` : '<span class="tr eq">=</span>';
const btn = (a, txt, o = {}) => `<button class="btn ${o.c || ''}" data-a="${a}" ${o.d != null ? `data-d="${esc(o.d)}"` : ''} ${o.x || ''}>${o.i ? ic(o.i) : ''}<span>${txt}</span></button>`;

/* ---------- antraštė: vienas sakinys, kas vyksta ---------- */
const head = (a, b, sub, act = '') => `<header class="hd"><div>${sub ? `<p>${sub}</p>` : ''}<h1>${a}${b ? ` <span class="ac">${b}</span>` : ''}</h1></div>${act ? `<div class="act">${act}</div>` : ''}</header>`;

/* ---------- kortelė: visur ta pati tvarka – pavadinimas, šalia smulkmena, tada skaičius ir turinys ---------- */
const card = (cls, title, side, body) => `<section class="${cls}"><div class="ct"><h3>${title}</h3>${side ? (side[0] === '<' ? side : `<span class="pill">${side}</span>`) : ''}</div>${body}</section>`;
const big = (n, unit, sub = '') => `<div class="big"><b>${n}${unit ? `<i>${unit}</i>` : ''}</b>${sub ? `<span>${sub}</span>` : ''}</div>`;

/* ---------- Šiandien ---------- */
const roomy = () => isWide() && innerHeight >= 900;
const HOME = {
  week() {
    const w = ui.week || week0(Date.now()), cur = w === week0(Date.now()), st = weekStats(w), g = S.cfg.goals;
    const meter = (k, v, goal, unit) => `<div class="meter"><span class="k"><i class="sw ${k}"></i>${{ gym: 'Salė', run: 'Bėgimas', ride: 'Dviratis' }[k]}</span><span class="v"><b>${v}</b>${goal ? ' / ' + lt(goal) : ''} ${unit}</span><span class="bar"><i class="${k}" style="width:${goal ? Math.min(100, num(v) / goal * 100) : num(v) > 0 ? 100 : 0}%"></i></span></div>`;
    return card('week', cur ? 'Ši savaitė' : fdS(w) + ' – ' + fdS(addDays(w, 6)), `<span class="wk"><button class="ib s" data-a="week" data-d="-1" aria-label="Ankstesnė savaitė">${ic('back')}</button><button class="ib s" data-a="week" data-d="1" ${cur ? 'disabled' : ''} aria-label="Kita savaitė">${ic('next')}</button></span>`,
      `${chart((el, W) => barbell(el, W, w, isWide() && !roomy()))}<div class="meters">${meter('gym', st.gym, g.gym, g.gym ? '' : 'k.')}${meter('run', lt(st.run.km, st.run.km % 1 ? 1 : 0), g.run, 'km')}${meter('ride', lt(st.ride.km, 0), g.ride, 'km')}</div>`);
  },
  next() {
    const n = nextDay(), now = Date.now(); if (!n) return '';
    const left = n.today ? n.d.ex.filter(e => !logOn(e.id, now)) : n.d.ex, done = n.d.ex.length - left.length, k = roomy() ? 5 : 3;
    const row = e => { const t = target(e, now); return `<li><span>${esc(e.name)}</span><b>${t ? setTxt(t[0], t[1], e) : '–'}</b></li>`; };
    return card('next', n.today ? 'Šiandien pradėta' : 'Kita treniruotė', n.today ? `${done} iš ${n.d.ex.length}` : n.t ? cap(ago(n.t)) : '',
      `<div class="nx">${big(esc(n.d.name), '', '')}${btn('startDay', n.today ? 'Tęsti' : 'Pradėti', { c: 'pri', d: n.d.id })}</div><ul class="plan">${left.slice(0, k).map(row).join('')}${left.length > k ? `<li class="mut"><span>ir dar ${cnt(left.length - k, 'pratimas', 'pratimai', 'pratimų')}</span></li>` : ''}</ul>`);
  },
  body() {
    const W = model().weight, l = W[W.length - 1], Y = W.filter(x => x.t > Date.now() - 365 * DAY), d = Y.length > 1 ? l.kg - Y[0].kg : 0;
    return card('bod', 'Kūno svoris', btn('weight', 'Įvesti', { c: 'xs' }), l ? big(lt(l.kg), 'kg', d ? `${d > 0 ? '+' : '−'}${lt(Math.abs(d))} kg nuo ${fd(Y[0].t)}` : cap(ago(l.t))) + (Y.length > 1 ? chart((el, w) => trace(el, w, Y.map(x => ({ t: x.t, y: x.kg })), 'var(--body)')) : '') : '<p class="mut">Dar nėra nė vieno įrašo.</p>');
  },
  miss() {
    const A = asks(); if (!A.length) return '';
    return card('miss', 'Ko trūksta', String(A.length), `<ul class="asks">${A.map(a => `<li><button data-a="${a.a}" ${a.d ? `data-d="${a.d}"` : ''}>${ic(a.icon, 'lead')}<span><b>${a.t}</b><em>${a.s}</em></span></button><button class="ib s" data-a="hide" data-d="${a.id}" aria-label="Priminti vėliau">${ic('x')}</button></li>`).join('')}</ul>`);
  },
  last() {
    const m = model(), t0 = m.gym.length ? day0(m.gym[m.gym.length - 1].t) : 0; if (!t0) return '';
    const logs = sessionsByDay().get(t0).gym, R = logs.map(l => ({ l, v: versus(l), e: exOf(l.ex) })), up = R.filter(r => r.v && r.v.dir > 0).length;
    const k = isWide() && !roomy() ? 4 : 9, row = ({ l, v, e }) => { const b = bestSet(l, e); return `<li><button data-a="log" data-d="${l.k}">${v ? arrow(v.dir) : arrow(0)}<span>${esc(e.name)}</span><b>${setTxt(b[0], b[1], e)}</b><em>${v ? v.txt : 'pirmas'}</em></button></li>`; };
    return card('lastw', 'Paskutinė treniruotė', `${esc(gymName(logs))}, ${ago(t0)}`, `<div class="nx">${big(up, `iš ${logs.length} geriau`)}${btn('askSession', 'Aptarti', { c: 'xs', i: 'chat' })}</div><ul class="res">${R.slice(0, k).map(row).join('')}${R.length > k ? `<li><button class="mr" data-a="day" data-t="${t0}">ir dar ${cnt(R.length - k, 'pratimas', 'pratimai', 'pratimų')}</button></li>` : ''}</ul>`);
  },
  sea: () => isWide() ? seasonCard(true) : ''
};
const HOME_N = { week: 'Ši savaitė', next: 'Kita treniruotė', body: 'Kūno svoris', miss: 'Ko trūksta', last: 'Paskutinė treniruotė', sea: 'Kiekviena treniruotė' };
function viewHome() {
  const now = Date.now(), n = nextDay(), ws = weekStats(week0(now)), tot = ws.gym + ws.run.n + ws.ride.n, L = look();
  const h = head(tot ? `Šią savaitę ${cnt(tot, 'treniruotė', 'treniruotės', 'treniruočių')}.` : 'Nauja savaitė, pradėk pirmas.', n ? (n.today ? `${esc(n.d.name)} jau pradėta.` : `Kita: ${esc(n.d.name)}.`) : '', `${cap(WD[new Date(now).getDay()])}, ${fd(now)}`, `${syncDot()}<button class="ib gl" data-a="tab" data-d="chat" aria-label="Klausti Claude">${ic('chat')}</button><button class="ib gl" data-a="settings" aria-label="Nustatymai">${ic('gear')}</button>`);
  const def = isWide() ? ['week', 'next', 'body', 'sea', 'last', 'miss'] : ['week', 'next', 'miss', 'body', 'last'], ord = [...L.order.filter(k => def.includes(k)), ...def.filter(k => !L.order.includes(k))].filter(k => !L.hide.includes(k));
  return h + `<div class="bento">${ord.map(k => HOME[k]()).join('')}</div>`;
}
const seasonCard = small => card('sea', 'Kiekviena treniruotė', '12 mėnesių', chart((el, W) => season(el, W, small)));
const cap = s => s[0].toUpperCase() + s.slice(1);
function syncDot() {
  if (OWN && ['local', 'ok', 'connecting'].includes(sync.state)) return '<span id="sync"></span>';   // kai viskas gerai, nerodom nieko
  const t = { connecting: 'Jungiuosi…', ok: 'Išsaugota', saving: 'Saugau…', offline: 'Neprisijungta. Išsaugota šiame įrenginyje', none: 'Išsaugota tik šiame įrenginyje', local: 'Išsaugota', badkey: 'Kopija nebeveikia', slow: 'Laukiu ryšio…' }[sync.state];
  return `<span class="sync ${sync.state}" id="sync">${t}</span>`;
}

/* ---------- Salė ---------- */
const logDay = () => ui.date && !sameDay(ui.date, Date.now()) ? ui.date : Date.now();
function prevSet(e, i, t) { const p = prevLog(e.id, t); if (!p) return null; return p.sets[i] ? [p.sets[i][0], p.sets[i][1]] : null; }
function draft(e) {
  const d = ui.draft[e.id]; if (d) return d;
  const t = logDay(), l = logOn(e.id, t), n = l ? l.sets.length : 0, p = prevLog(e.id, t); let v = prevSet(e, n, t);
  // pradžia nuo to, ką šiame sete darei praeitą kartą; kelti ar ne, sprendi pats
  if (!v && n) v = l.sets[n - 1]; if (!v && p) v = p.sets[p.sets.length - 1]; if (!v) v = e.start ? [e.start.w, e.start.r] : e.bw ? [0, 8] : [20, 8];
  return (ui.draft[e.id] = { w: v[0], r: v[1], c: '' });
}
const planned = (e, t) => { const p = prevLog(e.id, t); return Math.max(e.sets || 2, p ? p.sets.length : 0); };
function viewGym() {
  const ds = S.cfg.days, t = logDay(), day = ds.find(d => d.id === ui.day) || (nextDay() || { d: ds[0] }).d; if (!day) return empty('Dar nėra treniruočių dienų.');
  ui.day = day.id;
  const done = day.ex.filter(e => logOn(e.id, t)).length;
  let h = head(ui.edit ? 'Tavo programa.' : `${esc(day.name)}.`, ui.edit ? esc(day.name) : done ? `${done} iš ${day.ex.length} pratimų.` : cnt(day.ex.length, 'pratimas', 'pratimai', 'pratimų') + '.', 'Salė', `<button class="datebtn gl${sameDay(t, Date.now()) ? '' : ' on'}" data-a="pickDate">${ic('cal')}<span>${sameDay(t, Date.now()) ? 'Šiandien' : fdS(t)}</span></button><button class="ib gl" data-a="editDay" aria-label="${ui.edit ? 'Baigti redaguoti' : 'Redaguoti programą'}">${ic(ui.edit ? 'check' : 'edit')}</button>`) + `
    <div class="chips days" role="group" aria-label="Treniruotės diena">${ds.map(d => `<button data-a="day_" data-d="${d.id}" aria-pressed="${d.id === day.id}">${esc(d.name)}</button>`).join('')}<button class="dadd" data-a="dayNew" aria-label="Pridėti dieną">${ic('plus')}</button></div>`;
  if (ui.edit) return h + editDayView(day);
  if (!day.ex.length) return h + empty(`„${esc(day.name)}“ dar tuščia. Pridėk pirmą pratimą.`, btn('exNew', 'Pridėti pratimą', { c: 'pri', i: 'plus' }));
  if (ui.open === undefined || (ui.open && !day.ex.some(e => e.id === ui.open))) ui.open = (day.ex.find(e => !logOn(e.id, t)) || {}).id || null;
  h += `<div class="gymgrid"><div class="card gc"><div class="pbar" role="img" aria-label="${done} iš ${day.ex.length} pratimų"><i style="width:${done / day.ex.length * 100}%"></i></div><ol class="exl">${day.ex.map(e => exItem(e, t)).join('')}</ol><button class="exadd" data-a="exNew"><span class="st">${ic('plus')}</span><span>Pridėti pratimą</span></button></div>`;
  const oe = ui.open && exOf(ui.open);
  h += `<aside class="side">${oe ? exDetail(grpOf(oe.id), true) : ''}</aside></div>`;
  return h;
}
function exItem(e, t) {
  const l = logOn(e.id, t), open = ui.open === e.id, tg = target(e, t), v = l && versus(l);
  let h = `<li class="ex ${l ? 'done' : ''} ${open ? 'open' : ''} ${open && ui.hist === e.id ? 'hs' : ''}" id="ex-${e.id}"><button class="exh" data-a="open" data-d="${e.id}" aria-expanded="${open}"><span class="st">${l ? ic('check') : ''}</span><span class="nm">${esc(e.name)}</span>`;
  if (!open) h += l ? `<span class="rt">${v ? arrow(v.dir) : ''}<span class="sets">${setsHtml(l, e)}</span></span>` : `<span class="rt mut">${tg ? `<b class="tg">${setTxt(tg[0], tg[1], e)}</b>` : 'pirmas kartas'}</span>`;
  h += '</button>';
  return h + (open ? exLogger(e, t, l, tg) : '') + '</li>';
}
function exLogger(e, t, l, tg) {
  const d = draft(e), p = prevLog(e.id, t), n = l ? l.sets.length : 0, plan = planned(e, t), full = n >= plan;
  let h = '<div class="lg">';
  h += p ? `<div class="lh"><span class="mut">Praeitą kartą, ${agoS(p.t)}</span><button class="hb" data-a="hist" data-d="${e.id}" aria-expanded="${ui.hist === e.id}" aria-controls="hx-${e.id}">Istorija${ic('down1')}</button></div><div class="last"><span class="chs">${p.sets.map((s, i) => `<button class="ch ${i < n ? 'was' : i === n ? 'now' : ''}" data-a="useSet" data-d="${e.id}" data-i="${i}">${setTxt(s[0], s[1], e)}</button>`).join('')}</span></div>` : '<p class="mut first">Pirmas kartas. Įvesk, kiek darai.</p>';
  const notes = p ? p.sets.map((s, i) => s[2] ? `${i + 1}: ${s[2]}` : '').filter(Boolean) : [];
  if (notes.length) h += `<p class="pn">„${esc(notes.join('; '))}“</p>`;
  if (p) h += `<div class="hx" id="hx-${e.id}"><div>${histRows(e, t, p)}</div></div>`;
  if (l) h += `<div class="today"><span class="mut">${sameDay(t, Date.now()) ? 'Šiandien' : fdS(t)}</span><span class="chs">${l.sets.map((s, i) => `<button class="ch ok" data-a="editSet" data-d="${l.k}" data-i="${i}" aria-label="Taisyti setą ${i + 1}">${setTxt(s[0], s[1], e)}${ic('edit')}</button>`).join('')}</span></div>`;
  h += `<div class="stp">${stepper(e, 'w', d.w, e.bw ? '+ kg' : 'kg')}${stepper(e, 'r', d.r, 'kartai')}</div>`;
  if (tg) h += `<p class="goalt">${n ? '' : `Tikslas <b>${setTxt(tg[0], tg[1], e)}</b> <button class="lk" data-a="useGoal" data-d="${e.id}">Imti</button>`}</p>`;
  const after = S.cfg.days.find(x => x.id === ui.day).ex.find(x => x.id !== e.id && !logOn(x.id, t));
  h += `<div class="cta">${full && after ? btn('nextEx', 'Kitas: ' + esc(after.name), { c: 'pri', d: after.id }) + btn('saveSet', 'Dar vienas setas', { c: 'sec', d: e.id }) : btn('saveSet', `Išsaugoti setą <small>${n + 1}${n < plan ? ' iš ' + plan : ''}</small>`, { c: 'pri', d: e.id })}</div>`;
  h += `<div class="ft">${ui.cm === e.id || d.c ? `<input class="in" id="cm-${e.id}" data-cm="${e.id}" value="${esc(d.c)}" placeholder="Komentaras šiam setui" maxlength="140" autocomplete="off">` : `<button class="lk" data-a="cm" data-d="${e.id}">Komentaras</button>`}<button class="lk" data-a="exEdit" data-d="${e.id}">Keisti pratimą</button></div>`;
  return h + '</div>';
}
// ankstesnės treniruotės mažomis eilutėmis, be išėjimo iš pratimo
function histRows(e, t, p) {
  const g = grpOf(e.id), L = g.logs.filter(l => l.t < day0(t) && l !== p).reverse(), rc = record(g), rb = rc && bestSet(rc, e), n = ui.hAll === e.id ? L.length : 5;
  if (!L.length) return '<p class="hn">Anksčiau šio pratimo dar nedarei.</p>';
  const row = l => { const c = l.note || l.sets.map((s, i) => s[2] ? `${i + 1}: ${s[2]}` : '').filter(Boolean).join('; '), v = versus(l); return `<li${l === rc ? ' class="rc"' : ''}><span class="dt">${fdS(l.t)}</span><span class="ss">${setsHtml(l, e)}${c ? `<em>${esc(c)}</em>` : ''}</span>${v ? arrow(v.dir) : ''}</li>`; };
  return `<ul class="hl${yr(L.slice(0, n))}">${L.slice(0, n).map(row).join('')}</ul><div class="hf">${rb ? `<span>Rekordas <b>${setTxt(rb[0], rb[1], e)}</b>, ${fdS(rc.t)}</span>` : '<span></span>'}${L.length > n ? `<button class="lk" data-a="histAll" data-d="${e.id}">Dar ${L.length - n}</button>` : ''}<button class="lk" data-a="exd" data-d="${esc(g.id)}">Grafikas</button></div>`;
}
function stepper(e, f, v, label) {
  return `<div class="sp"><button data-a="step" data-d="${e.id}" data-f="${f}" data-s="-1" aria-label="Mažiau: ${label}">−</button><label><input id="in-${e.id}-${f}" data-in="${e.id}" data-f="${f}" type="text" inputmode="${f === 'w' ? 'decimal' : 'numeric'}" value="${lt(v)}" autocomplete="off"><span>${label}</span></label><button data-a="step" data-d="${e.id}" data-f="${f}" data-s="1" aria-label="Daugiau: ${label}">+</button></div>`;
}
function editDayView(day) {
  const arc = (S.cfg.archive || []).slice().sort((a, b) => a.name.localeCompare(b.name, 'lt'));
  return `<section class="edc"><ol class="edl">${day.ex.map((e, i) => `<li><span class="nm">${esc(e.name)}</span><button class="ib s" data-a="mv" data-d="${e.id}" data-s="-1" ${i ? '' : 'disabled'} aria-label="Aukštyn">${ic('up')}</button><button class="ib s" data-a="mv" data-d="${e.id}" data-s="1" ${i < day.ex.length - 1 ? '' : 'disabled'} aria-label="Žemyn">${ic('down')}</button><button class="ib s" data-a="exEdit" data-d="${e.id}" aria-label="Keisti">${ic('edit')}</button><button class="ib s" data-a="exDel" data-d="${e.id}" aria-label="Išimti iš programos">${ic('x')}</button></li>`).join('')}</ol>
    <div class="cta">${btn('exNew', 'Pridėti pratimą', { c: 'pri', i: 'plus' })}</div></section>
    <section><h3>Diena</h3><label class="fl">Pavadinimas<input class="in" id="day-name" data-dayname="${day.id}" value="${esc(day.name)}" maxlength="24"></label><div class="rowb">${btn('dayNew', 'Nauja diena', { c: 'sec', i: 'plus' })}${S.cfg.days.length > 1 ? btn('dayDel', 'Ištrinti šią dieną', { c: 'gh', d: day.id }) : ''}</div><p class="mut">Ištrynus dieną ar pratimą, visa istorija lieka skiltyje „Progresas“.</p></section>
    ${arc.length ? `<section><h3>Išimti pratimai</h3><ul class="arc">${arc.map(e => `<li><span>${esc(e.name)}</span>${btn('exBack', 'Grąžinti', { c: 'sm', d: e.id })}</li>`).join('')}</ul></section>` : ''}`;
}
const yr = a => a.some(x => !thisYear(x.t)) ? ' y' : '';
const empty = (t, b = '') => `<div class="empty card"><p>${t}</p>${b}</div>`;

/* ---------- Progresas ---------- */
const SECS = [['all', 'Apžvalga'], ['gym', 'Jėga'], ['body', 'Kūnas']];
const RANGES = [[91, '3 mėn.'], [182, '6 mėn.'], [365, 'Metai'], [0, 'Viskas']];
const rangeOf = s => ui.range[s] ?? { gym: 91, run: 365, ride: 365, body: 365 }[s];
const since = s => rangeOf(s) ? Date.now() - rangeOf(s) * DAY : 0;
const rangeBar = s => `<div class="rng" role="group" aria-label="Laikotarpis">${RANGES.map(([d, n]) => `<button data-a="range" data-d="${d}" data-f="${s}" aria-pressed="${rangeOf(s) === d}">${n}</button>`).join('')}</div>`;
function viewProg() {
  if (!SECS.some(s => s[0] === ui.sec)) ui.sec = 'all';
  const [a, b] = progHead(), h = head(a, b, 'Progresas') + `<div class="chips" role="group" aria-label="Skiltis">${SECS.map(([k, n]) => `<button data-a="sec" data-d="${k}" aria-pressed="${ui.sec === k}">${n}</button>`).join('')}</div>`;
  return h + ({ all: secAll, gym: secGym, body: secBody }[ui.sec])();
}
/* Kardio: bėgimas ir dviratis turi savo skiltį, kad nesimaišytų su sale */
function viewCardio() {
  const k = ui.sp === 'ride' ? 'ride' : 'run', w = weekStats(week0(Date.now()))[k], l = model()[k].slice(-1)[0], g = S.cfg.goals[k];
  return head(`${lt(w.km, w.km % 1 ? 1 : 0)}${g ? ' iš ' + lt(g) : ''} km šią savaitę.`, l ? `Paskutinį kartą ${ago(l.t).replace(/\.$/, '')}.` : '', 'Bėgimas ir dviratis') + `<div class="chips sp2" role="group" aria-label="Sportas">${['run', 'ride'].map(x => `<button data-a="sp" data-d="${x}" aria-pressed="${x === k}">${ic(x)}${SP[x].name}</button>`).join('')}</div>` + secCardio(k);
}
const spanTxt = s => ({ 91: 'per 3 mėnesius', 182: 'per 6 mėnesius', 365: 'per metus', 0: 'iš viso' })[rangeOf(s)];
function progHead() {
  const m = model(), k = ui.sec;
  if (k === 'gym') { const T = trends(rangeOf('gym')).filter(x => x.g.live), u = T.filter(x => x.tr.dir > 0).length, d = T.filter(x => x.tr.dir < 0).length; return T.length ? [`${cnt(u, 'pratimas auga', 'pratimai auga', 'pratimų auga')}.`, d ? `${cnt(d, 'pratimas krenta', 'pratimai krenta', 'pratimų krenta')}.` : 'Nė vienas nekrenta.'] : ['Jėga.', '']; }
  if (k === 'body') { const W = m.weight, l = W[W.length - 1], f = W.filter(x => x.t >= since('body'))[0], d = l && f && f !== l ? l.kg - f.kg : null; return l ? [`${lt(l.kg)} kg.`, d ? `${d > 0 ? '+' : '−'}${lt(Math.abs(d))} kg nuo ${fd(f.t).replace(/ d\.$/, '')} d.` : ''] : ['Kūnas.', 'Dar nėra įrašų.']; }
  const y = new Date().getFullYear(), n = new Set(m.gym.filter(l => new Date(l.t).getFullYear() === y).map(l => day0(l.t))).size + m.cardio.filter(c => new Date(c.t).getFullYear() === y).length, b = trends(91).filter(x => x.g.live && x.tr.dir > 0 && x.tr.n > 5).sort((a, c) => c.tr.pct - a.tr.pct)[0];
  return [`${cnt(n, 'treniruotė', 'treniruotės', 'treniruočių')} ${y} metais.`, b ? `Labiausiai auga ${esc(b.g.name)}.` : ''];
}
function trends(days) {
  const from = days ? Date.now() - days * DAY : 0;
  return [...model().groups.values()].map(g => ({ g, tr: trend(g, from) })).filter(x => x.tr);
}
function secAll() {
  const m = model(), y = new Date().getFullYear(), inY = t => new Date(t).getFullYear() === y, gd = new Set(m.gym.filter(l => inY(l.t)).map(l => day0(l.t))).size, rn = m.run.filter(c => inY(c.t)), rd = m.ride.filter(c => inY(c.t)), km = a => a.reduce((q, c) => q + c.dist, 0);
  const T = trends(91), up = T.filter(x => x.tr.dir > 0).sort((a, b) => b.tr.pct - a.tr.pct), eq = T.filter(x => !x.tr.dir), dn = T.filter(x => x.tr.dir < 0).sort((a, b) => a.tr.pct - b.tr.pct);
  const row = x => `<li><button data-a="exd" data-d="${esc(x.g.id)}">${arrow(x.tr.dir)}<span>${esc(x.g.name)}</span>${spark(x.tr.pts, 'var(--gym)')}<b>${(x.tr.pct > 0 ? '+' : '−') + lt(Math.abs(x.tr.pct), 0)} %</b></button></li>`;
  const W1 = m.weight.filter(x => x.t > Date.now() - 365 * DAY), stale = k => { const l = m[k][m[k].length - 1]; return l && daysAgo(l.t) > 30 ? `<p class="how">Nuo ${fd(l.t)} įrašų nėra. Įrašyk pats arba įkelk iš Strava.</p>` : ''; };
  let h = card('yr', `${y} metai`, 'Diena po dienos', `<div class="big3"><div><i class="sw gym"></i><b>${gd}</b><span>${pl(gd, 'treniruotė', 'treniruotės', 'treniruočių')} salėje</span></div><div><i class="sw run"></i><b>${int(km(rn))}<i>km</i></b><span>${cnt(rn.length, 'bėgimas', 'bėgimai', 'bėgimų')}</span></div><div><i class="sw ride"></i><b>${int(km(rd))}<i>km</i></b><span>${cnt(rd.length, 'važiavimas', 'važiavimai', 'važiavimų')}</span></div></div>${chart(calendar, 'cal')}<p class="how">Taškas yra viena diena. Paspausk, kad pamatytum, ką darei.</p>`);
  h = `<div class="two">${seasonCard()}${h}</div><div class="grid2">`;
  h += `<section><h3>Jėga per 3 mėnesius</h3>${T.length ? `<div class="split" role="img" aria-label="${up.length} auga, ${eq.length} stovi, ${dn.length} krenta">${[[up, 'up'], [eq, 'eq'], [dn, 'dn']].filter(x => x[0].length).map(([a, k]) => `<i class="${k}" style="flex:${a.length}"></i>`).join('')}</div><p class="splt"><span>${arrow(1)}${up.length} auga</span><span>${arrow(0)}${eq.length} stovi</span><span>${arrow(-1)}${dn.length} krenta</span></p><ul class="res tight">${up.slice(0, 3).map(row).join('')}${dn.slice(0, 3).map(row).join('')}</ul>${btn('sec', 'Visi pratimai', { c: 'gh', d: 'gym' })}` : '<p class="mut">Per 3 mėnesius dar per mažai įrašų.</p>'}</section>`;
  h += `<section><h3>Bėgimas, km per mėnesį</h3>${kmMonths('run', 12)}${stale('run')}${btn('sec', 'Tempas ir visi bėgimai', { c: 'gh', d: 'run' })}</section>`;
  h += `<section><h3>Dviratis, km per mėnesį</h3>${kmMonths('ride', 12)}${stale('ride')}${btn('sec', 'Greitis ir visi važiavimai', { c: 'gh', d: 'ride' })}</section>`;
  h += `<section><h3>Kūno svoris</h3>${W1.length > 1 ? weightChart(W1) : '<p class="mut">Reikia bent dviejų įrašų.</p>'}${btn('sec', 'Svoris ir apimtys', { c: 'gh', d: 'body' })}</section>`;
  return h + '</div>';
}
function kmMonths(sport, n) {
  const list = model()[sport], bars = [], now = new Date();
  for (let i = n - 1; i >= 0; i--) {
    const a = new Date(now.getFullYear(), now.getMonth() - i, 1), b = new Date(a.getFullYear(), a.getMonth() + 1, 1), L = list.filter(c => c.t >= a && c.t < b), km = L.reduce((q, c) => q + c.dist, 0);
    bars.push({ v: km, tick: a.getMonth() === 0 ? String(a.getFullYear()) : MONS[a.getMonth()], big: lt(km, km < 10 && km > 0 ? 1 : 0) + ' km', small: cap(MONN[a.getMonth()]) + (a.getFullYear() !== now.getFullYear() ? ' ' + a.getFullYear() : '') + ', ' + cnt(L.length, SP[sport].one, SP[sport].few, SP[sport].many) });
  }
  return chart((el, W) => barChart(el, W, { bars, f: v => int(v), col: SP[sport].col, label: SP[sport].name + ', km per mėnesį' }));
}
function weightChart(W, h) { return chart((el, w) => lineChart(el, w, { pts: W.map(x => ({ t: x.t, y: x.kg, big: lt(x.kg) + ' kg', small: fd(x.t) + (x.note ? ', ' + x.note : '') })), f: v => lt(v), col: 'var(--body)', gap: 120, h, label: 'Kūno svoris' })); }

/* Jėga */
function secGym() {
  const from = since('gym'), m = model();
  const G = [...m.groups.values()].filter(g => g.logs.length), T = new Map(G.map(g => [g, trend(g, from)]));
  let h = rangeBar('gym');
  const sel = ui.exd && m.groups.get(ui.exd);
  if (sel && !isWide()) return `<button class="lk bk gl" data-a="exd" data-d="">${ic('back')}Visi pratimai</button>${rangeBar('gym')}${exDetail(sel)}`;
  const row = g => { const t = T.get(g), l = g.logs[g.logs.length - 1], b = bestSet(l, g.ex); return `<li><button data-a="exd" data-d="${esc(g.id)}" ${sel === g ? 'aria-current="true"' : ''}><span class="n2"><b>${esc(g.name)}</b><em>${setTxt(b[0], b[1], g.ex)}, ${ago(l.t)}</em></span>${spark(t ? t.pts : [], 'var(--gym)')}<span class="pc">${t ? arrow(t.dir) + (Math.abs(t.pct) < .5 ? '0' : (t.pct > 0 ? '+' : '−') + lt(Math.abs(t.pct), 0)) + ' %' : '<span class="mut">–</span>'}</span></button></li>`; };
  let list = `<section>${weeksChart(from)}</section>`;
  const seen = new Set(); S.cfg.days.forEach(d => { const gs = d.ex.map(e => m.groupOf.get(e.id)).filter(g => g.logs.length && !seen.has(g) && seen.add(g)); if (gs.length) list += `<section><h3>${esc(d.name)}</h3><ul class="exs">${gs.map(row).join('')}</ul></section>`; });
  const old = G.filter(g => !g.live).sort((a, b) => b.logs[b.logs.length - 1].t - a.logs[a.logs.length - 1].t);
  if (old.length) list += `<details ${ui.oldOpen ? 'open' : ''} data-det="oldOpen"><summary>Ankstesni pratimai (${old.length})</summary><ul class="exs">${old.map(row).join('')}</ul></details>`;
  if (!isWide()) return h + list;
  const g0 = sel || G.filter(g => g.live).sort((a, b) => b.logs.length - a.logs.length)[0];
  return h + `<div class="md"><div>${list}</div><aside class="side">${g0 ? exDetail(g0) : ''}</aside></div>`;
}
function weeksChart(from) {
  const now = Date.now(), g = model().gym, first = g.length ? g[0].t : now, bars = [], nW = Math.min(isWide() ? 53 : 27, Math.ceil((now - Math.max(from, first)) / (7 * DAY)) + 1);
  const months = !from || nW > 40;
  if (months) {
    const n = Math.min(36, Math.round((now - Math.max(from, first)) / (30.4 * DAY)) + 1), d = new Date();
    for (let i = n - 1; i >= 0; i--) { const a = new Date(d.getFullYear(), d.getMonth() - i, 1), b = new Date(a.getFullYear(), a.getMonth() + 1, 1), k = new Set(g.filter(l => l.t >= a && l.t < b).map(l => day0(l.t))).size; bars.push({ v: k, tick: a.getMonth() ? MONS[a.getMonth()] : String(a.getFullYear()), big: cnt(k, 'treniruotė', 'treniruotės', 'treniruočių'), small: cap(MONN[a.getMonth()]) + ' ' + a.getFullYear() }); }
  } else {
    let pm = -1; for (let i = nW - 1; i >= 0; i--) { const w = addDays(week0(now), -7 * i), s = weekStats(w).gym, mo = new Date(w).getMonth(); bars.push({ v: s, tick: mo !== pm ? MONS[mo] : '', big: cnt(s, 'treniruotė', 'treniruotės', 'treniruočių'), small: i ? fdS(w) + ' – ' + fdS(addDays(w, 6)) : 'ši savaitė' }); pm = mo; }
  }
  return `<h3>Treniruotės salėje per ${months ? 'mėnesį' : 'savaitę'}</h3>` + chart((el, W) => barChart(el, W, { bars, f: v => String(v), whole: true, goal: months ? null : S.cfg.goals.gym, col: 'var(--gym)', h: 150, label: 'Treniruotės salėje' }));
}
function exDetail(g, compact) {
  const e = g.ex, from = compact ? Date.now() - 182 * DAY : since('gym');
  if (!g.logs.length) return `<section><h2>${esc(g.name)}</h2><p class="mut">Dar nėra įrašų.</p></section>`;
  const last = g.logs[g.logs.length - 1], rc = record(g), t = trend(g, from), tg = target(e, Date.now() + DAY), b = bestSet(last, e), rb = rc && bestSet(rc, e);
  let L = g.logs.filter(l => l.t >= from), note = ''; if (!L.length) { L = g.logs; note = '<p class="mut">Šiuo laikotarpiu įrašų nėra, todėl rodoma visa istorija.</p>'; }
  const P = L.map(l => ({ l, s: strength(l, e) })).filter(x => x.s != null), seg = segment(g);
  let h = `<section class="exd"><h2>${esc(g.name)}</h2>${note}<div class="big3"><div><b>${setTxt(b[0], b[1], e)}</b><span>dabar, ${ago(last.t)}</span></div><div><b>${rb ? setTxt(rb[0], rb[1], e) : '–'}</b><span>rekordas${rc ? ', ' + fdS(rc.t) : ''}</span></div><div><b>${tg ? setTxt(tg[0], tg[1], e) : '–'}</b><span>kitas tikslas</span></div></div>`;
  if (P.length > 1) {
    let mk = null; if (rc) { const i = P.findIndex(x => x.l === rc); if (i >= 0) mk = i; }
    h += `<h3>Jėga${t ? `: ${t.dir > 0 ? 'auga' : t.dir < 0 ? 'krenta' : 'stovi vietoje'}, ${(t.pct >= 0 ? '+' : '−') + lt(Math.abs(t.pct), 0)} %` : ''}</h3>` +
      chart((el, W) => lineChart(el, W, { pts: P.map(x => { const q = bestSet(x.l, e); return { t: x.l.t, y: x.s, big: setTxt(q[0], q[1], e).replace(/\u00a0/g, ' '), small: fd(x.l.t) + ' Prilygsta ' + lt(x.s, 0) + ' kg × 1' + (e.bw ? ' su kūno svoriu' : '') }; }), f: v => lt(v, 0), col: 'var(--gym)', mark: mk, gap: 60, cut: seg, label: 'Jėga: ' + g.name })) +
      `<p class="how">Ašyje: kiek kg pakeltum vieną kartą, apskaičiuota iš geriausio seto (4–20 kartų). Todėl <span class="nb">100 × 10</span> ir <span class="nb">110 × 7</span> galima palyginti.${seg && seg >= L[0].t ? ` ${cap(fd(seg))} svoris staiga pasikeitė, greičiausiai dėl kito treniruoklio, todėl pokytis ir rekordas skaičiuojami nuo tada.` : ''}</p>`;
    if (!compact) {
      const V = L.slice(-24).map(l => ({ v: volume(l, e), tick: MONS[new Date(l.t).getMonth()], l })); let pm = ''; V.forEach(x => { if (x.tick === pm) x.tick = ''; else pm = x.tick; });
      h += `<h3>Apimtis per treniruotę</h3>` + chart((el, W) => barChart(el, W, { bars: V.map(x => ({ v: x.v, tick: x.tick, big: int(x.v) + ' kg', small: fd(x.l.t) + ' ' + cnt(x.l.sets.length, 'setas', 'setai', 'setų') })), f: v => int(v), col: 'var(--gym2)', h: 150, label: 'Apimtis' })) + `<p class="how">Svoris × kartai, visi setai kartu${V.length < L.length ? '. Paskutinės 24 treniruotės' : ''}.</p>`;
    }
  } else h += '<p class="mut">Grafikui reikia bent dviejų treniruočių.</p>';
  const all = L.slice().reverse(), n = ui.more === g.id ? all.length : compact ? 6 : 10;
  h += `<h3>Treniruotės</h3><ul class="hist${yr(all.slice(0, n))}">${all.slice(0, n).map(l => { const c = l.note || l.sets.map((s, i) => s[2] ? `${i + 1}: ${s[2]}` : '').filter(Boolean).join('; '); const v = versus(l); return `<li><button data-a="log" data-d="${l.k}"><span class="dt">${fdS(l.t)}</span><span class="ss">${setsHtml(l, e)}${c ? `<em>${esc(c)}</em>` : ''}</span>${v ? arrow(v.dir) : ''}</button></li>`; }).join('')}</ul>`;
  if (all.length > n) h += btn('more', `Rodyti visas ${all.length}`, { c: 'gh', d: g.id });
  if (!compact) h += btn('askEx', 'Paklausti Claude apie šį pratimą', { c: 'gh', i: 'chat', d: g.id });
  return h + '</section>';
}

/* Bėgimas ir dviratis */
function secCardio(sport) {
  const s = SP[sport], all = model()[sport], from = since(sport), L = all.filter(c => c.t >= from), run = sport === 'run';
  let h = `<div class="rowb">${btn('cardio', run ? 'Įrašyti bėgimą' : 'Įrašyti važiavimą', { c: 'pri', i: 'plus', d: sport })}${btn('importOpen', 'Įkelti iš Strava', { c: 'sec', i: 'file' })}</div>${rangeBar(sport)}`;
  if (!all.length) return h + empty(`Dar nėra nė vieno įrašo.`);
  if (!L.length) return h + empty(`Šiuo laikotarpiu įrašų nėra. Paskutinis: ${fd(all[all.length - 1].t)}`);
  const km = L.reduce((a, c) => a + c.dist, 0), sec = L.reduce((a, c) => a + c.sec, 0), lg = L.reduce((b, c) => c.dist > b.dist ? c : b);
  h += `<div class="big3 four"><div><b>${int(km)}<i>km</i></b><span>${cnt(L.length, s.one, s.few, s.many)}</span></div><div><b>${run ? mmss(sec / km) + '<i>min/km</i>' : lt(km / (sec / 3600), 1) + '<i>km/h</i>'}</b><span>vid. ${run ? 'tempas' : 'greitis'}</span></div><div><b>${lt(lg.dist, 1)}<i>km</i></b><span>ilgiausias, ${fdS(lg.t)}</span></div><div><b>${int(sec / 3600)}<i>h</i></b><span>iš viso laiko</span></div></div><div class="grid2">`;
  h += `<section>${kmChart(sport, L, from)}</section>`;
  const Q = L.filter(c => c.dist >= s.min);
  if (Q.length > 1) {
    const avg = Q.map((c, i) => { const w = Q.slice(Math.max(0, i - 2), i + 3).map(pace).sort((a, b) => a - b); return w[Math.floor(w.length / 2)]; });
    const n = Math.max(1, Math.floor(Q.length / 3)), mean = a => a.reduce((q, c) => q + pace(c), 0) / a.length, a = mean(Q.slice(0, n)), b = mean(Q.slice(-n)), d = b - a;
    const better = run ? d < -3 : d > .3, worse = run ? d > 3 : d < -.3;
    h += `<section><h3>${run ? 'Ar bėgu greičiau?' : 'Ar važiuoju greičiau?'} ${better ? 'Taip' : worse ? 'Kol kas ne' : 'Panašiai'}</h3><p class="mut">Laikotarpio pradžioje vidutiniškai ${paceF(sport, a)}, pabaigoje ${paceF(sport, b)} ${run ? 'min/km' : 'km/h'}.</p>` + chart((el, W) => lineChart(el, W, { pts: Q.map(c => ({ t: c.t, y: pace(c), big: paceF(sport, pace(c)) + (run ? ' min/km' : ' km/h'), small: fd(c.t) + ' ' + lt(c.dist, 1) + ' km' })), avg, f: v => paceF(sport, v).replace(/,0$/, ''), pace: run, inv: run, pad: run ? 5 : .5, gap: 75, col: s.col, label: run ? 'Bėgimo tempas' : 'Dviračio greitis' })) + `<p class="how">Taškas yra vienas ${s.one} (nuo ${s.min} km). Linija rodo tendenciją: kuo aukščiau, tuo greičiau.</p></section>`;
  }
  h += `</div><div class="grid2"><section><h3>Rekordai</h3><ul class="pbs">${s.bests.map(k => { const f = all.filter(c => c.dist >= k); const b = f.length && f.reduce((q, c) => (run ? pace(c) < pace(q) : pace(c) > pace(q)) ? c : q); return `<li>${b ? `<button data-a="cardioEdit" data-d="${b.k}"><span>${k} km ir daugiau</span><b>${paceTxt(b)}</b><em>${lt(b.dist, 1)} km per ${hms(b.sec)}, ${fdS(b.t)}</em></button>` : `<div><span>${k} km ir daugiau</span><b>–</b><em>dar nebuvo</em></div>`}</li>`; }).join('')}</ul></section>`;
  const R = L.slice().reverse(), n = ui.more === sport ? R.length : 10;
  h += `<section><h3>${run ? 'Visi bėgimai' : 'Visi važiavimai'}</h3><ul class="hist${yr(R.slice(0, n))}">${R.slice(0, n).map(c => `<li><button data-a="cardioEdit" data-d="${c.k}"><span class="dt">${fdS(c.t)}</span><span class="ss"><span class="nb">${lt(c.dist, 1)} km</span> · <span class="nb">${hms(c.sec)}</span>${c.kind || c.note || c.desc ? `<em>${esc([c.kind, c.note || c.desc].filter(Boolean).join('. '))}</em>` : ''}</span><b class="pp">${paceTxt(c)}</b></button></li>`).join('')}</ul>${R.length > n ? btn('more', `Rodyti visus ${R.length}`, { c: 'gh', d: sport }) : ''}</section></div>`;
  return h;
}
function kmChart(sport, L, from) {
  const now = Date.now(), s = SP[sport], span = (now - Math.max(from, L[0].t)) / DAY;
  if (span > 200) { const n = Math.min(36, Math.ceil(span / 30.4) + 1); return `<h3>Km per mėnesį</h3>` + kmMonths(sport, n); }
  const nW = Math.ceil(span / 7) + 1, bars = []; let pm = -1;
  for (let i = nW - 1; i >= 0; i--) { const w = addDays(week0(now), -7 * i), v = weekStats(w)[sport], mo = new Date(w).getMonth(); bars.push({ v: v.km, tick: mo !== pm ? MONS[mo] : '', big: lt(v.km, v.km % 1 ? 1 : 0) + ' km', small: (i ? fdS(w) + ' – ' + fdS(addDays(w, 6)) : 'ši savaitė') + ', ' + cnt(v.n, s.one, s.few, s.many) }); pm = mo; }
  return `<h3>Km per savaitę</h3>` + chart((el, W) => barChart(el, W, { bars, f: v => int(v), goal: S.cfg.goals[sport], col: s.col, label: s.name + ', km per savaitę' }));
}

/* Kūnas */
function secBody() {
  const m = model(), from = since('body'), W = m.weight.filter(x => x.t >= from), A = m.weight, l = A[A.length - 1], K = S.cfg.keys;
  let h = rangeBar('body') + `<div class="rowb">${btn('weight', 'Įvesti svorį', { c: 'pri', i: 'scale' })}${btn('meas', 'Įvesti apimtis', { c: 'pri', i: 'tape' })}</div><div class="grid2"><section><h3>Kūno svoris</h3>`;
  h += W.length > 1 ? weightChart(W) : `<p class="mut">${l ? `Paskutinis įrašas: ${lt(l.kg)} kg, ${ago(l.t)}. ` : ''}Grafikui reikia bent dviejų įrašų.</p>`;
  h += `<ul class="hist${yr(A.slice(ui.more === 'w' ? 0 : -5))}">${A.slice().reverse().slice(0, ui.more === 'w' ? 999 : 5).map((x, i, a) => { const p = A[A.indexOf(x) - 1]; const d = p ? x.kg - p.kg : 0; return `<li><button data-a="weightEdit" data-d="${x.k}"><span class="dt">${fdS(x.t)}</span><span class="ss"><b>${lt(x.kg)} kg</b>${x.note ? `<em>${esc(x.note)}</em>` : ''}</span><span class="mut">${p ? (d > 0 ? '+' : d < 0 ? '−' : '') + lt(Math.abs(d)) : ''}</span></button></li>`; }).join('')}</ul>${A.length > 5 && ui.more !== 'w' ? btn('more', `Rodyti visus ${A.length}`, { c: 'gh', d: 'w' }) : ''}</section>`;
  h += `<section><h3>Apimtys, cm</h3>`;
  if (!m.meas.length) h += `<p class="mut">Pirmas matavimas bus atskaitos taškas. Programėlė primins pasimatuoti kas ${S.cfg.every.meas} d.</p><ul class="guide">${K.map(k => `<li><b>${esc(k.name)}</b><span>${esc(k.hint || '')}</span></li>`).join('')}</ul>`;
  else {
    const key = K.some(k => k.id === ui.mkey) ? ui.mkey : K[0].id;
    h += `<ul class="msr">${K.map(k => { const p = m.meas.filter(x => x.vals[k.id] != null), a = p[p.length - 1], b = p.filter(x => x.t >= from)[0], d = a && b && a !== b ? a.vals[k.id] - b.vals[k.id] : null; return `<li><button data-a="mkey" data-d="${k.id}" aria-pressed="${k.id === key}"><span>${esc(k.name)}</span><b>${a ? lt(a.vals[k.id]) : '–'}</b><em>${d == null ? '' : (d > 0 ? '+' : d < 0 ? '−' : '') + lt(Math.abs(d)) + ' cm'}</em></button></li>`; }).join('')}</ul>`;
    const pts = m.meas.filter(x => x.vals[key] != null && x.t >= from), kn = K.find(k => k.id === key).name;
    h += pts.length > 1 ? chart((el, w) => lineChart(el, w, { pts: pts.map(x => ({ t: x.t, y: x.vals[key], big: lt(x.vals[key]) + ' cm', small: kn + ', ' + fd(x.t) })), f: v => lt(v), col: 'var(--body)', gap: 200, label: kn })) : '<p class="mut">Grafikas atsiras po antro matavimo.</p>';
    h += `<ul class="hist">${m.meas.slice().reverse().map(x => `<li><button data-a="measEdit" data-d="${x.k}"><span class="dt">${fdS(x.t)}</span><span class="ss">${K.filter(k => x.vals[k.id] != null).map(k => `<span class="nb">${esc(k.name)} ${lt(x.vals[k.id])}</span>`).join(' · ')}</span></button></li>`).join('')}</ul>`;
  }
  return h + '</section></div>';
}
