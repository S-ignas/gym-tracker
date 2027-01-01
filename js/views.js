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
  swim: '<circle cx="17.500" cy="8" r="2.200"/><path d="M4 14.500 12.500 10 9.500 6.500 5.500 8M3 18.500c1.500 0 1.500 1 3 1s1.500-1 3-1 1.500 1 3 1 1.500-1 3-1 1.500 1 3 1 1.500-1 3-1M8.500 14.800c1.300 0 1.700.9 3 .9s1.700-.9 3-.9 1.700.9 3 .9 1.700-.9 3-.9"/>',
  ride: '<circle cx="6" cy="16" r="3.7"/><circle cx="18" cy="16" r="3.7"/><path d="M6 16 9.5 9h6L18 16M9.5 9l3.5 7M8 7h3M15.5 9 14.5 6H17"/>',
  scale: '<rect x="4" y="4.5" width="16" height="15" rx="3"/><path d="M8.5 11a3.5 3.5 0 0 1 7 0zM12 11l1.2-2.2"/>',
  tape: '<circle cx="9.5" cy="10" r="5.5"/><circle cx="9.5" cy="10" r="1.8"/><path d="M9.5 15.500H20v4H9.500a5 5 0 0 1-5-5M13 19.500v-2M16.5 19.500v-2"/>',
  flag: '<path d="M6 20V5M6 5.500h11l-2 3.5 2 3.500H6"/>',
  play: '<path d="M8 5.500v13l10.500-6.500z"/>', pause: '<path d="M9 6v12M15 6v12"/>', lock: '<rect x="5.500" y="10.500" width="13" height="9.500" rx="2.500"/><path d="M8.500 10.500V8a3.500 3.500 0 0 1 7 0v2.500"/>', down1: '<path d="m7 9.500 5 5 5-5"/>', up: '<path d="M12 18V6M7 11l5-5 5 5"/>', down: '<path d="M12 6v12M7 13l5 5 5-5"/>',
  x: '<path d="m7 7 10 10M17 7 7 17"/>', time: '<circle cx="12" cy="13" r="7.5"/><path d="M12 9v4l2.5 1.5M10 2.5h4"/>', check: '<path d="m5.5 12.5 4.2 4.200L18.5 8"/>',
  edit: '<path d="M5 19h3.500L18.5 9 15 5.5 5 15.500z"/>', back: '<path d="M14.5 6 8.5 12l6 6"/>', next: '<path d="m9.5 6 6 6-6 6"/>',
  send: '<path d="M12 19V6M6.5 11.5 12 6l5.5 5.5"/>', stop: '<rect x="7.5" y="7.5" width="9" height="9" rx="1.5"/>',
  web: '<circle cx="12" cy="12" r="7.5"/><path d="M4.5 12h15M12 4.500c4.5 5 4.5 10 0 15M12 4.500c-4.5 5-4.5 10 0 15"/>',
  trash: '<path d="M5 7.500h14M9.5 7.500V5h5v2.500M7 7.5 8 19h8l1-11.5"/>', cal: '<rect x="4.5" y="6" width="15" height="13" rx="2.5"/><path d="M4.5 10.500h15M8.5 4v4M15.5 4v4"/>',
  mac: '<rect x="4" y="5" width="16" height="10.5" rx="2"/><path d="M9 19h6M12 15.500V19"/>', phone: '<rect x="7" y="3.5" width="10" height="17" rx="2.5"/><path d="M11 17.500h2"/>',
  img: '<rect x="4" y="5" width="16" height="14" rx="3"/><path d="m4.500 16 4.500-5 3.500 4 2-2.200 5 5"/><circle cx="15.500" cy="9" r="1.300"/>',
  file: '<path d="M7 4h7l4 4v12H7zM14 4v4h4"/>', minus: '<path d="M5 12h14"/>', fit: '<path d="M5 9V5h4M15 5h4v4M19 15v4h-4M9 19H5v-4"/>',
  map: '<path d="m4 6.5 5.500-2 5 2 5.500-2v13l-5.500 2-5-2-5.500 2zM9.500 4.500v13M14.500 6.500v13"/>', food: '<path d="M7.500 4v16M4.500 4v4.500a3 3 0 0 0 6 0V4M17 20v-6M17 14c-2.200 0-3-2-3-4.800C14 6.200 15.200 4 17 4z"/>',
  pill: '<rect x="3.500" y="8.300" width="17" height="7.400" rx="3.700" transform="rotate(-45 12 12)"/><path d="m9.400 9.400 5.200 5.200"/>', shoe: '<path d="M4 7.500v9.500h16.500v-1.500c0-2-1.500-2.700-3.500-3.200L12 7.500c-.8 1.700-2 2.500-3.800 2.500S5 9 4 7.500zM4 14h16M11.500 11l1.600-1.300M13.800 12l1.500-1.200"/>',
  all: '<rect x="4.500" y="4.500" width="6" height="6" rx="1.600"/><rect x="13.500" y="4.500" width="6" height="6" rx="1.600"/><rect x="4.500" y="13.500" width="6" height="6" rx="1.600"/><rect x="13.500" y="13.500" width="6" height="6" rx="1.600"/>',
  spd: '<circle cx="12" cy="13.500" r="6.500"/><path d="m12 13.500 2.800-2.800M10 4h4M12 4v3"/>'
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
    const meter = (k, v, goal, unit) => `<div class="meter"><span class="k"><i class="sw ${k}"></i>${k === 'gym' ? 'Salė' : SP[k].name}</span><span class="v"><b>${v}</b>${goal ? ' / ' + lt(goal) : ''} ${unit}</span><span class="bar"><i class="${k}" style="width:${goal ? Math.min(100, num(v) / goal * 100) : num(v) > 0 ? 100 : 0}%"></i></span></div>`;
    return card('week', cur ? 'Ši savaitė' : fdS(w) + ' – ' + fdS(addDays(w, 6)), `<span class="wk"><button class="ib s" data-a="week" data-d="-1" aria-label="Ankstesnė savaitė">${ic('back')}</button><button class="ib s" data-a="week" data-d="1" ${cur ? 'disabled' : ''} aria-label="Kita savaitė">${ic('next')}</button></span>`,
      `${chart((el, W) => barbell(el, W, w, isWide() && !roomy()))}<div class="meters">${meter('swim', lt(st.swim.km, st.swim.km % 1 ? 1 : 0), g.swim, 'km')}${meter('run', lt(st.run.km, st.run.km % 1 ? 1 : 0), g.run, 'km')}${meter('ride', lt(st.ride.km, 0), g.ride, 'km')}${meter('gym', st.gym, g.gym, g.gym ? '' : 'k.')}</div>`);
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
  sports() {   // po vieną langelį kiekvienam sportui: šis mėnuo, praėjęs mėnuo ir pusmečio stulpeliai
    const now = new Date(), M = [...Array(6)].map((_, i) => [new Date(now.getFullYear(), now.getMonth() - 5 + i, 1).getTime(), new Date(now.getFullYear(), now.getMonth() - 4 + i, 1).getTime()]), days = [...sessionsByDay().values()], m = model();
    const tile = (k, nm, v, f, u) => { const mx = Math.max(...v, .001), a = v[5], b = v[4]; return `<button class="tile ${k}" data-a="prg" data-d="${k}" aria-label="${nm}, progresas"><span class="tn">${ic(k)}${nm}</span><b>${f(a)}<i>${u(a)}</i></b><em>praeitą mėn. ${f(b)}</em><span class="tb" aria-hidden="true">${v.map(x => `<i style="height:${Math.max(6, x / mx * 100)}%"></i>`).join('')}</span></button>`; };
    const gym = M.map(([a, b]) => days.filter(d => d.gym.length && d.t >= a && d.t < b).length), km = k => M.map(([a, b]) => m[k].reduce((q, c) => c.t >= a && c.t < b ? q + c.dist : q, 0)), f = v => lt(v, v < 10 && v % 1 ? 1 : 0), u = () => 'km';
    return card('sps', 'Šis mėnuo', cap(MONN[now.getMonth()]), `<div class="tiles">${tile('swim', 'Plaukimas', km('swim'), f, u)}${tile('run', 'Bėgimas', km('run'), f, u)}${tile('ride', 'Dviratis', km('ride'), f, u)}${tile('gym', 'Salė', gym, String, a => pl(a, 'treniruotė', 'treniruotės', 'treniruočių'))}</div>`);
  },
  sea: () => seasonCard(isWide()),
  yr() {
    const m = model(), now = new Date().getFullYear(), y = !yearCount(now) && yearCount(now - 1) ? now - 1 : now, inY = t => new Date(t).getFullYear() === y, gd = new Set(m.gym.filter(l => inY(l.t)).map(l => day0(l.t))).size, K = SPK.map(k => { const L = m[k].filter(c => inY(c.t)); return [k, L.reduce((q, c) => q + c.dist, 0), L.length]; });
    return card('yr', `${y} metai`, 'Diena po dienos', `<div class="big3 four">${K.map(([k, d, n]) => `<div><i class="sw ${k}"></i><b>${k === 'swim' && d < 10 ? lt(d, d % 1 ? 1 : 0) : int(d)}<i>km</i></b><span>${cnt(n, SP[k].one, SP[k].few, SP[k].many)}</span></div>`).join('')}<div><i class="sw gym"></i><b>${gd}</b><span>${pl(gd, 'treniruotė', 'treniruotės', 'treniruočių')} salėje</span></div></div>${chart(calendar, 'cal')}<p class="how">Taškas yra viena diena. Paspausk, kad pamatytum, ką darei.</p>`);
  }
};
const HOME_N = { week: 'Ši savaitė', sports: 'Šis mėnuo', miss: 'Ko trūksta', yr: 'Metų kalendorius', sea: 'Kiekviena treniruotė' };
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
  const easy = easyOn(e, t), q = plan(e, t), goal = q && q.sets[n], a = n && l.sets[n - 1], b = p && p.sets[n - 1], c = p && p.sets[n];
  if (easy) v = easy;
  // pakeitei svorį ankstesniame sete: tas pats svoris ir kitame, kad nereikėtų vesti iš naujo
  else if (a && b && c && a[0] !== b[0] && c[0] === b[0]) v = [a[0], goal && goal[0] === a[0] ? goal[1] : a[1]];
  if (!v && n) v = l.sets[n - 1]; if (!v && p) v = p.sets[p.sets.length - 1]; if (!v) v = e.start ? [e.start.w, e.start.r] : e.bw ? [0, 8] : [20, 8];
  return (ui.draft[e.id] = { w: v[0], r: v[1], c: '' });
}
function viewGym() {
  const ds = S.cfg.days, t = logDay(), day = ds.find(d => d.id === ui.day) || (nextDay() || { d: ds[0] }).d; if (!day) return empty('Dar nėra treniruočių dienų.');
  ui.day = day.id;
  const done = day.ex.filter(e => logOn(e.id, t)).length;
  let h = head(ui.edit ? 'Tavo programa.' : `${esc(day.name)}.`, ui.edit ? esc(day.name) : done ? `${done} iš ${day.ex.length} pratimų.` : cnt(day.ex.length, 'pratimas', 'pratimai', 'pratimų') + '.', 'Salė', `<button class="datebtn gl${sameDay(t, Date.now()) ? '' : ' on'}" data-a="pickDate">${ic('cal')}<span>${sameDay(t, Date.now()) ? 'Šiandien' : fdS(t)}</span></button><button class="ib gl" data-a="editDay" aria-label="${ui.edit ? 'Baigti redaguoti' : 'Redaguoti programą'}">${ic(ui.edit ? 'check' : 'edit')}</button>`) + `
    <div class="chips days" role="group" aria-label="Treniruotės diena">${ds.map(d => `<button data-a="day_" data-d="${d.id}" aria-pressed="${d.id === day.id}">${esc(d.name)}</button>`).join('')}<button class="dadd" data-a="dayNew" aria-label="Pridėti dieną">${ic('plus')}</button></div>`;
  if (ui.edit) return h + editDayView(day);
  if (!day.ex.length) return h + `<div class="gymgrid">${empty(`„${esc(day.name)}“ dar tuščia. Pridėk pirmą pratimą.`, btn('exNew', 'Pridėti pratimą', { c: 'pri', i: 'plus' }))}</div>`;
  if (ui.open === undefined || (ui.open && !day.ex.some(e => e.id === ui.open))) ui.open = (day.ex.find(e => !logOn(e.id, t)) || {}).id || null;
  h += `<div class="gymgrid"><div class="card gc"><div class="pbar" role="img" aria-label="${done} iš ${day.ex.length} pratimų"><i style="width:${done / day.ex.length * 100}%"></i></div><ol class="exl">${day.ex.map(e => exItem(e, t)).join('')}</ol><button class="exadd" data-a="exNew"><span class="st">${ic('plus')}</span><span>Pridėti pratimą</span></button></div>`;
  return h + '</div>';
}
function exItem(e, t) {
  const l = logOn(e.id, t), open = ui.open === e.id, q = plan(e, t), tg = q && q.sets[q.top], v = l && versus(l);
  let h = `<li class="ex ${l ? 'done' : ''} ${open ? 'open' : ''} ${open && ui.hist === e.id ? 'hs' : ''}" id="ex-${e.id}"><button class="exh" data-a="open" data-d="${e.id}" aria-expanded="${open}"><span class="st">${l ? ic('check') : ''}</span><span class="nm">${esc(e.name)}</span>`;
  if (!open) h += l ? `<span class="rt">${v ? arrow(v.dir) : ''}<span class="sets">${setsHtml(l, e)}</span></span>` : `<span class="rt mut">${tg ? `<b class="tg">${setTxt(tg[0], tg[1], e)}</b>` : 'pirmas kartas'}</span>`;
  h += '</button>';
  return h + (open ? exLogger(e, t, l, q) : '') + '</li>';
}
// vienas sakinys, kodėl toks tikslas
function whyGoal(e, q) {
  if (!q) return ''; const up = e.max + '\u00a0k.';
  return { up: `visi setai pasiekė ${up}, todėl +${lt(q.by)}\u00a0kg`, hold: `kai visi setai bus po ${up}, kils svoris`, max: 'didžiausias svoris, todėl daugiau kartų', easy: 'lengviau, kad vėl kiltum', start: 'pradžiai' }[q.kind];
}
function stuckNote(e, t) {
  const s = stuck(e, t); if (!s) return '';
  return `<div class="stk"><p><b>Jau ${cnt(s.n, 'treniruotę', 'treniruotes', 'treniruočių')} stovi vietoje.</b> ${s.to ? 'Šiandien padaryk lengviau, o tada vėl kilk.' : 'Pabandyk pridėti vieną setą arba ilgiau pailsėti tarp setų.'}</p><div>${s.to ? `<button class="btn sm wh" data-a="easy" data-d="${e.id}">Imti ${setTxt(s.to[0], s.to[1], e)}</button>` : ''}<button class="btn sm" data-a="stuckNo" data-d="${e.id}">${s.to ? 'Ne, kaip buvo' : 'Supratau'}</button></div></div>`;
}
function exLogger(e, t, l, q) {
  const d = draft(e), p = prevLog(e.id, t), n = l ? l.sets.length : 0, k = planned(e, t), full = n >= k, now = sameDay(t, Date.now());
  let h = '<div class="lg">';
  h += p ? `<div class="lh"><span class="mut">Praeitą kartą, ${agoS(p.t)}</span><button class="hb" data-a="hist" data-d="${e.id}" aria-expanded="${ui.hist === e.id}" aria-controls="hx-${e.id}">Istorija${ic('down1')}</button></div><div class="last"><span class="chs">${p.sets.map((s, i) => `<button class="ch ${i < n ? 'was' : i === n ? 'now' : ''}" data-a="useSet" data-d="${e.id}" data-i="${i}">${setTxt(s[0], s[1], e)}</button>`).join('')}</span></div>` : '<p class="mut first">Pirmas kartas. Įvesk, kiek darai.</p>';
  const notes = p ? p.sets.map((s, i) => s[2] ? `${i + 1}: ${s[2]}` : '').filter(Boolean) : [];
  if (notes.length) h += `<p class="pn">„${esc(notes.join('; '))}“</p>`;
  if (p) h += `<div class="hx" id="hx-${e.id}"><div>${histRows(e, t, p)}</div></div>`;
  if (!n) h += stuckNote(e, t);
  // padaryti setai oranžiniai, likę rodo tikslą: eilutė visada to paties aukščio, todėl mygtukas apačioje nešokinėja
  const rows = Array.from({ length: Math.max(n, k) }, (_, i) => i < n ? `<button class="ch ok" data-a="editSet" data-d="${l.k}" data-i="${i}" aria-label="Taisyti setą ${i + 1}">${setTxt(l.sets[i][0], l.sets[i][1], e)}${ic('edit')}</button>`
    : q && q.sets[i] ? `<button class="ch gl_ ${i === n ? 'now' : ''}" data-a="useGoal" data-d="${e.id}" data-i="${i}" aria-label="Imti tikslą, ${i + 1} setas">${setTxt(q.sets[i][0], q.sets[i][1], e)}</button>` : `<span class="ch gl_ mt">${i + 1}</span>`).join('');
  h += `<div class="tdy"><p class="tdl"><b>${now ? 'Šiandien' : fdS(t)}</b>${full ? 'viskas padaryta' : whyGoal(e, q)}</p><span class="chs">${rows}</span></div>`;
  h += `<div class="stp">${stepper(e, 'w', d.w, e.bw ? '+ kg' : 'kg')}${stepper(e, 'r', d.r, 'kartai')}</div>`;
  const after = S.cfg.days.find(x => x.id === ui.day).ex.find(x => x.id !== e.id && !logOn(x.id, t));
  h += `<div class="cta">${full && after ? btn('nextEx', 'Kitas: ' + esc(after.name), { c: 'pri', d: after.id }) + btn('saveSet', 'Dar vienas setas', { c: 'sec', d: e.id }) : btn('saveSet', `Išsaugoti setą <small>${n + 1}${n < k ? ' iš ' + k : ''}</small>`, { c: 'pri', d: e.id })}</div>`;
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
    <section><h3>Diena</h3><label class="fl">Pavadinimas<input class="in" id="day-name" data-dayname="${day.id}" value="${esc(day.name)}" maxlength="24"></label><div class="rowb">${btn('dayNew', 'Nauja diena', { c: 'sec', i: 'plus' })}${S.cfg.days.length > 1 ? btn('dayDel', 'Ištrinti šią dieną', { c: 'gh', d: day.id }) : ''}</div><p class="mut">Ištrynus dieną ar pratimą, visa istorija lieka Progrese, prie pratimų.</p></section>
    ${arc.length ? `<section><h3>Išimti pratimai</h3><ul class="arc">${arc.map(e => `<li><span>${esc(e.name)}</span>${btn('exBack', 'Grąžinti', { c: 'sm', d: e.id })}</li>`).join('')}</ul></section>` : ''}`;
}
const yr = a => a.some(x => !thisYear(x.t)) ? ' y' : '';
const empty = (t, b = '') => `<div class="empty card"><p>${t}</p>${b}</div>`;

/* ---------- Progresas: čia visi grafikai ir rekordai. Sportų skiltyse tik įrašoma ---------- */
const SECS = [['all', 'Apžvalga', 'all'], ['ex', 'Pratimai', 'gym'], ['spd', 'Greičiai', 'spd'], ['food', 'Mityba', 'food'], ['w', 'Svoris', 'scale'], ['m', 'Apimtys', 'tape']];
const RANGES = [[91, '3 mėn.'], [182, '6 mėn.'], [365, 'Metai'], [0, 'Viskas']];
const rangeOf = s => ui.range[s] ?? { gym: 91, run: 365, ride: 365, swim: 365, body: 365 }[s];
const since = s => rangeOf(s) ? Date.now() - rangeOf(s) * DAY : 0;
const rangeBar = s => `<div class="rng" role="group" aria-label="Laikotarpis">${RANGES.map(([d, n]) => `<button data-a="range" data-d="${d}" data-f="${s}" aria-pressed="${rangeOf(s) === d}">${n}</button>`).join('')}</div>`;
function viewProg() {
  if (!SECS.some(s => s[0] === ui.sec)) ui.sec = { body: 'w', gym: 'ex', run: 'spd', ride: 'spd', swim: 'spd' }[ui.sec] || 'all';
  const [a, b] = PTIT[ui.sec]();
  return `<header class="hd"><div><p>Progresas</p></div><div class="act">${syncDot()}<button class="ib gl" data-a="tab" data-d="chat" aria-label="Klausti Claude">${ic('chat')}</button><button class="ib gl" data-a="settings" aria-label="Nustatymai">${ic('gear')}</button></div></header>
    <div class="pnav" role="group" aria-label="Ką rodyti">${SECS.map(([k, n, i]) => `<button data-a="sec" data-d="${k}" aria-pressed="${ui.sec === k}">${ic(i)}<span>${n}</span></button>`).join('')}</div>
    <h1 class="ptit">${a}${b ? ` <span class="ac">${b}</span>` : ''}</h1>` + { all: secAll, ex: secGym, spd: secSpeed, food: secFood, w: secWeight, m: secMeas }[ui.sec]();
}
// kiekvienos skilties antraštė iškart atsako, kaip sekasi
const PTIT = {
  all() { const ws = weekStats(week0(Date.now())), n = ws.gym + SPK.reduce((a, k) => a + ws[k].n, 0); return [n ? `Šią savaitę ${cnt(n, 'treniruotė', 'treniruotės', 'treniruočių')}.` : 'Nauja savaitė.', yearTxt()]; },
  ex() { const T = trends(rangeOf('gym')).filter(x => x.g.live), u = T.filter(x => x.tr.dir > 0).length, d = T.filter(x => x.tr.dir < 0).length; return T.length ? [`${cnt(u, 'pratimas auga', 'pratimai auga', 'pratimų auga')}.`, d ? `${cnt(d, 'pratimas krenta', 'pratimai krenta', 'pratimų krenta')}.` : 'Nė vienas nekrenta.'] : ['Pratimai.', 'Kryptis matysis po kelių treniruočių.']; },
  spd() { const k = spSel(), t = speedTrend(k), w = { run: ['Bėgi greičiau.', 'Bėgi lėčiau.', 'Bėgi panašiai.'], ride: ['Važiuoji greičiau.', 'Važiuoji lėčiau.', 'Važiuoji panašiai.'], swim: ['Plauki greičiau.', 'Plauki lėčiau.', 'Plauki panašiai.'] }[k]; return t ? [w[t.dir > 0 ? 0 : t.dir < 0 ? 1 : 2], t.dir ? `Buvo ${paceF(k, t.a)}, dabar ${paceF(k, t.b)} ${paceU[k]}.` : `Vidutiniškai ${paceF(k, t.b)} ${paceU[k]}.`] : [SP[k].name + '.', model()[k].length ? '' : 'Dar nėra įrašų.']; },
  food() { const d = foodDay(), now = sameDay(d, Date.now()), [k] = foodSum(foodOn(d)), g = foodGoal().kcal; return k ? [`${int(k)} kcal${now ? ' šiandien' : ''}.`, g ? k < g * .97 ? `Liko ${int(g - k)}.` : 'Dienos tikslas pasiektas.' : ''] : ['Mityba.', now ? 'Šiandien dar nieko neįrašei.' : 'Tą dieną nieko neįrašei.']; },
  w() { const W = model().weight, l = W[W.length - 1], f = W.filter(x => x.t >= since('body'))[0], d = l && f && f !== l ? l.kg - f.kg : null; return l ? [d == null || Math.abs(d) < .3 ? 'Svoris laikosi.' : d > 0 ? 'Svoris kyla.' : 'Svoris krenta.', d ? `${d > 0 ? '+' : '−'}${lt(Math.abs(d))}\u00a0kg nuo ${fd(f.t).replace(/ d\.$/, '')}\u00a0d.` : ''] : ['Svoris.', 'Dar nėra įrašų.']; },
  m() { const D = S.cfg.keys.map(k => [k.name, measDiff(k.id)]).filter(x => x[1]), t = D.sort((a, b) => Math.abs(b[1]) - Math.abs(a[1]))[0]; return !model().meas.length ? ['Apimtys.', 'Dar nėra matavimų.'] : t ? [`${esc(t[0])} ${t[1] > 0 ? '+' : '−'}${lt(Math.abs(t[1]))} cm.`, 'Didžiausias pokytis ' + spanTxt('body') + '.'] : ['Apimtys.', 'Pokytis matysis po kito matavimo.']; }
};
function yearCount(y) { const m = model(); return new Set(m.gym.filter(l => new Date(l.t).getFullYear() === y).map(l => day0(l.t))).size + m.cardio.filter(c => new Date(c.t).getFullYear() === y).length; }
function yearTxt() { const y = new Date().getFullYear(), n = yearCount(y), p = n ? 0 : yearCount(y - 1); return n ? `Per metus ${n}.` : p ? `Pernai ${p}.` : ''; }
function secAll() {
  const L = look(), def = isWide() ? ['week', 'sports', 'sea', 'yr', 'miss'] : ['week', 'sports', 'miss', 'yr', 'sea'], ord = [...L.order.filter(k => def.includes(k)), ...def.filter(k => !L.order.includes(k))].filter(k => !L.hide.includes(k));
  return `<div class="ov">${ord.map(k => HOME[k]()).join('')}</div>`;
}
/* ---------- Plaukimas, bėgimas, dviratis: tik pradėti, įrašyti ir pataisyti ---------- */
function viewSport(k) {
  const all = model()[k], l = all[all.length - 1], run = k === 'run', swim = k === 'swim', gps = OWN && !swim && matchMedia('(pointer:coarse)').matches, add = { run: 'Įrašyti bėgimą', ride: 'Įrašyti važiavimą', swim: 'Įrašyti plaukimą' }[k];
  let h = head(SP[k].name + '.', l ? `Paskutinį kartą ${ago(l.t).replace(/\.$/, '')}.` : '') + `<div class="rowb rgps ${k}">${gps ? btn('recOpen', recOn() ? 'Grįžti į treniruotę' : run ? 'Pradėti bėgimą' : 'Pradėti važiavimą', { c: 'pri', i: 'play', d: k }) : btn('cardio', add, { c: 'pri', i: 'plus', d: k })}</div><div class="rowb">${gps ? btn('cardio', 'Įrašyti ranka', { i: 'plus', d: k }) : ''}${btn('importOpen', 'Įkelti iš Strava', { i: 'file' })}</div>`;
  const n = ui.more === k ? all.length : 6, R = all.slice().reverse().slice(0, n);
  return h + card('rec5', { run: 'Bėgimai', ride: 'Važiavimai', swim: 'Plaukimai' }[k], all.length ? btn('prg', 'Progresas', { c: 'xs', i: 'prog', d: k }) : '', all.length ? cardioList(k, R) + (all.length > n ? btn('more', `Rodyti visus ${all.length}`, { c: 'gh', d: k }) : '') : `<p class="mut">Dar nėra nė vieno įrašo.</p>`);
}
const cardioList = (k, R) => `<ul class="hist${yr(R)}">${R.map(c => `<li><button data-a="cardioEdit" data-d="${c.k}"><span class="dt">${fdS(c.t)}</span><span class="ss"><span class="nb">${kmF(k, c.dist)}</span> · <span class="nb">${hms(c.sec)}</span>${c.kind || c.note || c.desc ? `<em>${esc([c.kind, c.note || c.desc].filter(Boolean).join('. '))}</em>` : ''}</span><b class="pp">${paceTxt(c)}</b></button></li>`).join('')}</ul>`;
const spanTxt = s => ({ 91: 'per 3 mėnesius', 182: 'per 6 mėnesius', 365: 'per metus', 0: 'iš viso' })[rangeOf(s)];
function trends(days) {
  const from = days ? Date.now() - days * DAY : 0;
  return [...model().groups.values()].map(g => ({ g, tr: trend(g, from) })).filter(x => x.tr);
}
function kmMonths(sport, n) {
  const list = model()[sport], bars = [], now = new Date();
  for (let i = n - 1; i >= 0; i--) {
    const a = new Date(now.getFullYear(), now.getMonth() - i, 1), b = new Date(a.getFullYear(), a.getMonth() + 1, 1), L = list.filter(c => c.t >= a && c.t < b), km = L.reduce((q, c) => q + c.dist, 0);
    bars.push({ v: km, tick: a.getMonth() === 0 ? String(a.getFullYear()) : MONS[a.getMonth()], big: lt(km, km < 10 && km % 1 ? 1 : 0) + ' km', small: cap(MONN[a.getMonth()]) + (a.getFullYear() !== now.getFullYear() ? ' ' + a.getFullYear() : '') + ', ' + cnt(L.length, SP[sport].one, SP[sport].few, SP[sport].many) });
  }
  return chart((el, W) => barChart(el, W, { bars, f: v => v < 10 && v % 1 ? lt(v, 1) : int(v), col: SP[sport].col, label: SP[sport].name + ', km per mėnesį' }));
}
function weightChart(W, h) { return chart((el, w) => lineChart(el, w, { pts: W.map(x => ({ t: x.t, y: x.kg, big: lt(x.kg) + ' kg', small: fd(x.t) + (x.note ? ', ' + x.note : '') })), f: v => lt(v), col: 'var(--body)', gap: 120, h, label: 'Kūno svoris' })); }

/* Pratimai: paspaudus grafikas išsiskleidžia čia pat, kitas tuo metu susiglaudžia */
function secGym() {
  const from = since('gym'), m = model(), G = [...m.groups.values()].filter(g => g.logs.length), T = new Map(G.map(g => [g, trend(g, from)]));
  if (!G.length) return empty('Čia matysi kiekvieno pratimo progresą. Pirmą setą įrašyk Salėje.', btn('tab', 'Atidaryti Salę', { c: 'pri', d: 'gym' }));
  const old = G.filter(g => !g.live).sort((a, b) => b.logs[b.logs.length - 1].t - a.logs[a.logs.length - 1].t), days = S.cfg.days.filter(d => d.ex.some(e => m.groupOf.get(e.id).logs.length));
  if (ui.pd && ui.pd !== 'old' && !days.some(d => d.id === ui.pd) || ui.pd === 'old' && !old.length) ui.pd = '';
  const sel = ui.exd && m.groups.get(ui.exd), wide = isWide();
  const row = g => { const t = T.get(g), l = g.logs[g.logs.length - 1], b = bestSet(l, g.ex), on = sel === g; return `<li class="${on && !wide ? 'on' : ''}" ${on ? 'id="xsel"' : ''}><button data-a="exd" data-d="${esc(g.id)}" ${wide ? on ? 'aria-current="true"' : '' : `aria-expanded="${on}"`}><span class="n2"><b>${esc(g.name)}</b><em>${setTxt(b[0], b[1], g.ex)}, ${agoS(l.t)}</em></span>${spark(t ? t.pts : [], 'var(--gym)')}<span class="pc">${t ? arrow(t.dir) + (Math.abs(t.pct) < .5 ? '0' : (t.pct > 0 ? '+' : '−') + lt(Math.abs(t.pct), 0)) + ' %' : '<span class="mut">–</span>'}</span></button>${on && !wide ? `<div class="xd">${exDetail(g)}</div>` : ''}</li>`; };
  const chips = `<div class="chips" role="group" aria-label="Kurios dienos pratimai">${[['', 'Visi'], ...days.map(d => [d.id, esc(d.name)]), ...(old.length ? [['old', 'Ankstesni']] : [])].map(([k, n]) => `<button data-a="pd" data-d="${k}" aria-pressed="${(ui.pd || '') === k}">${n}</button>`).join('')}</div>`;
  const seen = new Set(), blk = (n, gs) => gs.length ? `<section><h3>${n}</h3><ul class="exs">${gs.map(row).join('')}</ul></section>` : ''; let list = '';
  if (ui.pd === 'old') list = blk('Ankstesni pratimai', old);
  else days.filter(d => !ui.pd || d.id === ui.pd).forEach(d => { list += blk(esc(d.name), d.ex.map(e => m.groupOf.get(e.id)).filter(g => g.logs.length && !seen.has(g) && seen.add(g))); });
  const tail = ui.pd ? '' : `${HOME.last()}<div class="grid2"><section>${weeksChart(from)}</section><section>${tonsChart(from)}</section></div>`;
  if (!wide) return chips + rangeBar('gym') + list + tail;
  const g0 = sel || (ui.pd === 'old' ? old[0] : (days.find(d => !ui.pd || d.id === ui.pd) || days[0]).ex.map(e => m.groupOf.get(e.id)).find(g => g.logs.length));
  return `<div class="ctl">${chips}${rangeBar('gym')}</div><div class="md"><div>${list}</div><aside class="side">${g0 ? exDetail(g0) : ''}</aside></div>${tail}`;
}
// kiek kilogramų iš viso pakelta: svoris × kartai, visi setai
function tonsChart(from) {
  const now = Date.now(), g = model().gym, first = g.length ? g[0].t : now, a0 = Math.max(from, first), mon = !from || now - a0 > 200 * DAY, bars = [], sum = (a, b) => g.filter(l => l.t >= a && l.t < b).reduce((q, l) => q + volume(l, exOf(l.ex) || {}), 0) / 1000, f = v => lt(v, v < 10 && v % 1 ? 1 : 0); let pm = -1;
  if (mon) { const n = Math.min(36, Math.round((now - a0) / (30.4 * DAY)) + 1), d = new Date(); for (let i = n - 1; i >= 0; i--) { const a = new Date(d.getFullYear(), d.getMonth() - i, 1), b = new Date(a.getFullYear(), a.getMonth() + 1, 1), v = sum(a.getTime(), b.getTime()); bars.push({ v, tick: a.getMonth() ? MONS[a.getMonth()] : String(a.getFullYear()), big: f(v) + ' t', small: cap(MONN[a.getMonth()]) + ' ' + a.getFullYear() }); } }
  else for (let i = Math.min(27, Math.ceil((now - a0) / (7 * DAY))); i >= 0; i--) { const w = addDays(week0(now), -7 * i), v = sum(w, addDays(w, 7)), mo = new Date(w).getMonth(); bars.push({ v, tick: mo !== pm ? MONS[mo] : '', big: f(v) + ' t', small: i ? fdS(w) + ' – ' + fdS(addDays(w, 6)) : 'ši savaitė' }); pm = mo; }
  return `<h3>Pakelta per ${mon ? 'mėnesį' : 'savaitę'}, tonomis</h3>` + chart((el, W) => barChart(el, W, { bars, f, col: 'var(--gym2)', h: 150, label: 'Pakelta tonomis' })) + '<p class="how">Svoris × kartai, visi pratimai ir setai kartu.</p>';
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
function exDetail(g) {
  const e = g.ex, from = since('gym');
  if (!g.logs.length) return `<section><h2>${esc(g.name)}</h2><p class="mut">Dar nėra įrašų.</p></section>`;
  const last = g.logs[g.logs.length - 1], rc = record(g), t = trend(g, from), pq = plan(e, Date.now() + DAY), tg = pq && pq.sets[pq.top], b = bestSet(last, e), rb = rc && bestSet(rc, e);
  let L = g.logs.filter(l => l.t >= from), note = ''; if (!L.length) { L = g.logs; note = '<p class="mut">Šiuo laikotarpiu įrašų nėra, todėl rodoma visa istorija.</p>'; }
  const P = L.map(l => ({ l, s: strength(l, e) })).filter(x => x.s != null), seg = segment(g);
  let h = `<section class="exd"><h2>${esc(g.name)}</h2>${note}<div class="big3"><div><b>${setTxt(b[0], b[1], e)}</b><span>dabar, ${ago(last.t)}</span></div><div><b>${rb ? setTxt(rb[0], rb[1], e) : '–'}</b><span>rekordas${rc ? ', ' + fdS(rc.t) : ''}</span></div><div><b>${tg ? setTxt(tg[0], tg[1], e) : '–'}</b><span>${pq && pq.kind === 'hold' && tg[1] >= e.max ? 'tikslas visiems setams' : 'kitas tikslas'}</span></div></div>`;
  if (P.length > 1) {
    let mk = null; if (rc) { const i = P.findIndex(x => x.l === rc); if (i >= 0) mk = i; }
    h += `<h3>Jėga${t ? `: ${t.dir > 0 ? 'auga' : t.dir < 0 ? 'krenta' : 'stovi vietoje'}, ${(t.pct >= 0 ? '+' : '−') + lt(Math.abs(t.pct), 0)} %` : ''}</h3>` +
      chart((el, W) => lineChart(el, W, { pts: P.map(x => { const q = bestSet(x.l, e); return { t: x.l.t, y: x.s, big: setTxt(q[0], q[1], e).replace(/\u00a0/g, ' '), small: fd(x.l.t) + ' Prilygsta ' + lt(x.s, 0) + ' kg × 1' + (e.bw ? ' su kūno svoriu' : '') }; }), f: v => lt(v, 0), col: 'var(--gym)', mark: mk, gap: 60, cut: seg, label: 'Jėga: ' + g.name })) +
      `<p class="how">Ašyje: kiek kg pakeltum vieną kartą, apskaičiuota iš geriausio seto (4–20 kartų). Todėl <span class="nb">100 × 10</span> ir <span class="nb">110 × 7</span> galima palyginti.${seg && seg >= L[0].t ? ` ${cap(fd(seg))} svoris staiga pasikeitė, greičiausiai dėl kito treniruoklio, todėl pokytis ir rekordas skaičiuojami nuo tada.` : ''}</p>`;
    {
      const V = L.slice(-24).map(l => ({ v: volume(l, e), tick: MONS[new Date(l.t).getMonth()], l })); let pm = ''; V.forEach(x => { if (x.tick === pm) x.tick = ''; else pm = x.tick; });
      h += `<h3>Apimtis per treniruotę</h3>` + chart((el, W) => barChart(el, W, { bars: V.map(x => ({ v: x.v, tick: x.tick, big: int(x.v) + ' kg', small: fd(x.l.t) + ' ' + cnt(x.l.sets.length, 'setas', 'setai', 'setų') })), f: v => int(v), col: 'var(--gym2)', h: 150, label: 'Apimtis' })) + `<p class="how">Svoris × kartai, visi setai kartu${V.length < L.length ? '. Paskutinės 24 treniruotės' : ''}.</p>`;
    }
  } else h += '<p class="mut">Grafikui reikia bent dviejų treniruočių.</p>';
  const all = L.slice().reverse(), n = ui.more === g.id ? all.length : isWide() ? 10 : 5;
  h += `<h3>Treniruotės</h3><ul class="hist${yr(all.slice(0, n))}">${all.slice(0, n).map(l => { const c = l.note || l.sets.map((s, i) => s[2] ? `${i + 1}: ${s[2]}` : '').filter(Boolean).join('; '); const v = versus(l); return `<li><button data-a="log" data-d="${l.k}"><span class="dt">${fdS(l.t)}</span><span class="ss">${setsHtml(l, e)}${c ? `<em>${esc(c)}</em>` : ''}</span>${v ? arrow(v.dir) : ''}</button></li>`; }).join('')}</ul>`;
  if (all.length > n) h += btn('more', `Rodyti visas ${all.length}`, { c: 'gh', d: g.id });
  h += btn('askEx', 'Paklausti Claude apie šį pratimą', { c: 'gh', i: 'chat', d: g.id });
  return h + '</section>';
}

/* Greičiai: vienas sportas vienu metu, pirma greitis, tada rekordai ir kilometrai */
const spSel = () => SP[ui.sp] ? ui.sp : 'run';
const paceTrendOf = L => { const n = Math.max(1, Math.floor(L.length / 3)), mean = a => a.reduce((q, c) => q + pace(c), 0) / a.length; return [mean(L.slice(0, n)), mean(L.slice(-n))]; };
function speedTrend(k) {
  const Q = model()[k].filter(c => c.t >= since(k) && c.dist >= SP[k].min); if (Q.length < 2) return null;
  const [a, b] = paceTrendOf(Q), d = b - a, lim = { run: 3, ride: .3, swim: 1 }[k]; return { a, b, dir: Math.abs(d) <= lim ? 0 : (k === 'ride' ? d > 0 : d < 0) ? 1 : -1 };
}
function secSpeed() {
  const sport = spSel(), s = SP[sport], all = model()[sport], from = since(sport), L = all.filter(c => c.t >= from), run = sport === 'run', swim = sport === 'swim', slow = sport !== 'ride';
  const h0 = `<div class="ctl"><div class="rng sps3" role="group" aria-label="Sportas">${['run', 'ride', 'swim'].map(k => `<button data-a="spk" data-d="${k}" class="${k}" aria-pressed="${k === sport}">${ic(k)}${SP[k].name}</button>`).join('')}</div>`;
  if (!all.length) return h0 + '</div>' + empty({ run: 'Dar nėra nė vieno bėgimo.', ride: 'Dar nėra nė vieno važiavimo.', swim: 'Dar nėra nė vieno plaukimo.' }[sport], btn('tab', 'Įrašyti pirmą', { c: 'pri', d: sport }));
  let h = h0 + rangeBar(sport) + '</div>';
  if (!L.length) return h + empty(`Šiuo laikotarpiu įrašų nėra. Paskutinis: ${fd(all[all.length - 1].t)}`);
  const Q = L.filter(c => c.dist >= s.min), km = L.reduce((a, c) => a + c.dist, 0), sec = L.reduce((a, c) => a + c.sec, 0), lg = L.reduce((b, c) => c.dist > b.dist ? c : b);
  h += '<div class="grid2">';
  if (!swim) h += mapSec(sport, L);
  if (Q.length > 1) {
    const avg = Q.map((c, i) => { const w = Q.slice(Math.max(0, i - 2), i + 3).map(pace).sort((a, b) => a - b); return w[Math.floor(w.length / 2)]; });
    h += `<section><h3>${{ run: 'Bėgimo tempas', ride: 'Dviračio greitis', swim: 'Plaukimo tempas' }[sport]}</h3>` + chart((el, W) => lineChart(el, W, { pts: Q.map(c => ({ t: c.t, y: pace(c), big: paceF(sport, pace(c)) + ' ' + paceU[sport], small: fd(c.t) + ' ' + kmF(sport, c.dist) })), avg, f: v => paceF(sport, v).replace(/,0$/, ''), pace: slow, inv: slow, pad: run ? 5 : swim ? 2 : .5, gap: 75, col: s.col, label: { run: 'Bėgimo tempas', ride: 'Dviračio greitis', swim: 'Plaukimo tempas' }[sport] })) + `<p class="how">Taškas yra vienas ${s.one} (nuo ${swim ? s.min * 1000 + ' m' : s.min + ' km'}). Kuo linija aukščiau, tuo greičiau.</p></section>`;
  }
  h += `<section><h3>Rekordai</h3><ul class="pbs">${s.bests.map(k => { const f = all.filter(c => c.dist >= k), b = f.length && f.reduce((q, c) => (slow ? pace(c) < pace(q) : pace(c) > pace(q)) ? c : q), nm = (swim ? int(k * 1000) + ' m' : k + ' km') + ' ir daugiau'; return `<li>${b ? `<button data-a="cardioEdit" data-d="${b.k}"><span>${nm}</span><b>${paceTxt(b)}</b><em>${kmF(sport, b.dist)} per ${hms(b.sec)}, ${fdS(b.t)}</em></button>` : `<div><span>${nm}</span><b>–</b><em>dar nebuvo</em></div>`}</li>`; }).join('')}</ul></section>`;
  h += `<section><h3>Iš viso ${spanTxt(sport)}</h3><div class="big3 four"><div><b>${swim ? lt(km, 1) : int(km)}<i>km</i></b><span>${cnt(L.length, s.one, s.few, s.many)}</span></div><div><b>${paceF(sport, pace({ sport, dist: km, sec }))}<i>${paceU[sport]}</i></b><span>vid. ${sport === 'ride' ? 'greitis' : 'tempas'}</span></div><div><b>${swim ? int(lg.dist * 1000) : lt(lg.dist, 1)}<i>${swim ? 'm' : 'km'}</i></b><span>ilgiausias, ${fdS(lg.t)}</span></div><div><b>${sec < 7200 ? int(sec / 60) : int(sec / 3600)}<i>${sec < 7200 ? 'min' : 'h'}</i></b><span>iš viso laiko</span></div></div></section><section>${kmChart(sport, L, from)}</section>${run ? shoeCard() : ''}`;
  const R = L.slice().reverse(), n = ui.more === sport ? R.length : 5;
  return h + `<section class="full"><h3>${{ run: 'Visi bėgimai', ride: 'Visi važiavimai', swim: 'Visi plaukimai' }[sport]}</h3>${cardioList(sport, R.slice(0, n))}${R.length > n ? btn('more', `Rodyti visus ${R.length}`, { c: 'gh', d: sport }) : ''}</section></div>`;
}
function mapSec(sport, L) {
  const n = L.filter(c => c.route).length, t = sport === 'run' ? 'Kur bėgai' : 'Kur važiavai'; if (n) return card('mapc', t, `${cnt(n, 'maršrutas', 'maršrutai', 'maršrutų')}`, mapBox('all:' + sport));
  return `<section class="mapc"><h3>${t}</h3><p class="mut">Žemėlapis atsiras, kai ${sport === 'run' ? 'nubėgsi' : 'važiuosi'} su mygtuku „Pradėti“. Senus maršrutus gali įkelti iš Strava archyvo.</p><div class="rowb">${btn('importOpen', 'Įkelti iš Strava', { i: 'file' })}</div></section>`;
}
function kmChart(sport, L, from) {
  const now = Date.now(), s = SP[sport], span = (now - Math.max(from, L[0].t)) / DAY;
  if (span > 200) { const n = Math.min(36, Math.ceil(span / 30.4) + 1); return `<h3>Km per mėnesį</h3>` + kmMonths(sport, n); }
  const nW = Math.max(8, Math.ceil(span / 7) + 1), bars = []; let pm = -1;
  for (let i = nW - 1; i >= 0; i--) { const w = addDays(week0(now), -7 * i), v = weekStats(w)[sport], mo = new Date(w).getMonth(); bars.push({ v: v.km, tick: mo !== pm ? MONS[mo] : '', big: lt(v.km, v.km % 1 ? 1 : 0) + ' km', small: (i ? fdS(w) + ' – ' + fdS(addDays(w, 6)) : 'ši savaitė') + ', ' + cnt(v.n, s.one, s.few, s.many) }); pm = mo; }
  return `<h3>Km per savaitę</h3>` + chart((el, W) => barChart(el, W, { bars, f: v => v < 10 && v % 1 ? lt(v, 1) : int(v), goal: S.cfg.goals[sport], col: s.col, label: s.name + ', km per savaitę' }));
}

/* Svoris */
function secWeight() {
  const A = model().weight, W = A.filter(x => x.t >= since('body')), l = A[A.length - 1], add = `<div class="rowb">${btn('weight', 'Įvesti svorį', { c: 'pri', i: 'plus' })}</div>`, all = ui.more === 'w';
  if (!l) return add + empty('Pasisverk ryte, prieš valgį. Po antro įrašo čia atsiras grafikas.');
  return `${add}${rangeBar('body')}<div class="grid2"><section><h3>Kūno svoris</h3>${W.length > 1 ? weightChart(W) : `<p class="mut">Paskutinis įrašas: ${lt(l.kg)} kg, ${ago(l.t)}. ${A.length > 1 ? 'Šiuo laikotarpiu jis vienas, rinkis ilgesnį.' : 'Grafikui reikia bent dviejų įrašų.'}</p>`}</section>
    <section><h3>Įrašai</h3><ul class="hist${yr(A.slice(all ? 0 : -7))}">${A.slice().reverse().slice(0, all ? A.length : 7).map(x => { const p = A[A.indexOf(x) - 1], d = p ? x.kg - p.kg : 0; return `<li><button data-a="weightEdit" data-d="${x.k}"><span class="dt">${fdS(x.t)}</span><span class="ss"><b>${lt(x.kg)} kg</b>${x.note ? `<em>${esc(x.note)}</em>` : ''}</span><span class="mut">${p ? (d > 0 ? '+' : d < 0 ? '−' : '') + lt(Math.abs(d)) : ''}</span></button></li>`; }).join('')}</ul>${A.length > 7 && !all ? btn('more', `Rodyti visus ${A.length}`, { c: 'gh', d: 'w' }) : ''}</section></div>`;
}
/* Apimtys */
const measDiff = id => { const p = model().meas.filter(x => x.vals[id] != null), a = p[p.length - 1], b = p.filter(x => x.t >= since('body'))[0]; return a && b && a !== b ? a.vals[id] - b.vals[id] : null; };
function secMeas() {
  const m = model(), from = since('body'), K = S.cfg.keys, add = `<div class="rowb">${btn('meas', 'Įvesti apimtis', { c: 'pri', i: 'plus' })}</div>`;
  if (!m.meas.length) return add + `<section><h3>Kur matuoti</h3><ul class="guide">${K.map(k => `<li><b>${esc(k.name)}</b><span>${esc(k.hint || '')}</span></li>`).join('')}</ul><p class="how">Pirmas matavimas bus atskaitos taškas, po antro matysi, kiek kas auga. Priminsiu pasimatuoti kas ${S.cfg.every.meas}\u00a0d.</p></section>`;
  const key = K.some(k => k.id === ui.mkey) ? ui.mkey : K[0].id, kn = K.find(k => k.id === key).name, pts = m.meas.filter(x => x.vals[key] != null && x.t >= from);
  return `${add}${rangeBar('body')}<div class="grid2"><section><h3>${esc(kn)}, cm</h3><ul class="msr">${K.map(k => { const p = m.meas.filter(x => x.vals[k.id] != null), a = p[p.length - 1], d = measDiff(k.id); return `<li><button data-a="mkey" data-d="${k.id}" aria-pressed="${k.id === key}"><span>${esc(k.name)}</span><b>${a ? lt(a.vals[k.id]) : '–'}</b><em>${d == null ? '' : (d > 0 ? '+' : d < 0 ? '−' : '') + lt(Math.abs(d)) + ' cm'}</em></button></li>`; }).join('')}</ul>${pts.length > 1 ? chart((el, w) => lineChart(el, w, { pts: pts.map(x => ({ t: x.t, y: x.vals[key], big: lt(x.vals[key]) + ' cm', small: kn + ', ' + fd(x.t) })), f: v => lt(v), col: 'var(--body)', gap: 200, label: kn })) : '<p class="mut">Grafikas atsiras po antro matavimo.</p>'}</section>
    <section><h3>Matavimai</h3><ul class="hist${yr(m.meas)}">${m.meas.slice().reverse().map(x => `<li><button data-a="measEdit" data-d="${x.k}"><span class="dt">${fdS(x.t)}</span><span class="ss">${K.filter(k => x.vals[k.id] != null).map(k => `<span class="nb">${esc(k.name)} ${lt(x.vals[k.id])}</span>`).join(' · ')}</span></button></li>`).join('')}</ul></section></div>`;
}
