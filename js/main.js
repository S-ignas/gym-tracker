'use strict';
/* ---------- sąsajos būsena (išlieka perkrovus puslapį) ---------- */
const UI0 = { tab: 'prog', sec: 'all', pd: '', range: {}, draft: {}, day: null, open: undefined, date: null, edit: false, exd: '', more: '', hide: {}, web: false, cd: '', rest: 0, restEx: '', easy: {}, stuck: {}, cm: '', hist: '', hAll: '', sp: 'run', sv: 'spd', follow: '', fd: null, at: 0 };
const ui = { ...UI0 };
const isWide = () => innerWidth >= 1000;
const uiKeep = () => { const o = { ...ui, at: Date.now() }; delete o.edit; return o; };
let uiTimer = null;
function keepUI() { clearTimeout(uiTimer); uiTimer = setTimeout(() => { try { localStorage.setItem('gt2-ui', JSON.stringify(uiKeep())); } catch (e) {} }, 150); }
function bootUI(hot) {
  let s = hot && hot.tab ? hot : null;
  if (!s) try { s = JSON.parse(localStorage.getItem('gt2-ui') || 'null'); } catch (e) {}
  if (!s) return;
  const old = Date.now() - (s.at || 0) > 2 * 36e5;   // po dviejų valandų pradedam nuo apžvalgos
  Object.assign(ui, UI0, s, old ? { tab: 'prog', sec: 'all', pd: '', draft: {}, date: null, open: undefined, day: null, exd: '', more: '', week: null, cm: '', hist: '', hAll: '', rest: 0, cd: '', fd: null } : {});
  if (ui.gv === 'prog' && ui.tab === 'gym') { ui.tab = 'prog'; ui.sec = 'ex'; } delete ui.gv; if (ui.tab === 'home') ui.tab = 'prog'; if (ui.tab === 'cardio') ui.tab = ui.sp === 'ride' ? 'ride' : 'run'; if (!VIEWS[ui.tab]) ui.tab = 'prog'; if (OWN && ui.tab === 'rec') ui.tab = ui.sp === 'ride' ? 'ride' : 'run';
}

/* ---------- fonas: ramus be vaizdo, kita spalva, sava nuotrauka arba kalnai pagal paros laiką ---------- */
const SCENES = [['calm', 'Ramus'], ['ink', 'Juodas'], ['sea', 'Mėlynas'], ['moss', 'Žalias'], ['clay', 'Šiltas'], ['mtn', 'Kalnai']];
const lsGet = k => { try { return localStorage.getItem(k); } catch (e) { return null; } };
const sceneOf = v => v === 'own' && lsGet('gt2-photo') ? 'own' : v === 'plain' ? 'sea' : SCENES.some(x => x[0] === v) ? v : 'calm';
function setScene(now) {
  const pick = sceneOf((typeof now === 'string' && now) || lsGet('gt2-bg')), h = new Date().getHours(), r = document.documentElement, pic = pick === 'own' || pick === 'mtn', sc = pick === 'mtn' ? h >= 5 && h < 15 ? 'dawn' : h >= 15 && h < 21 ? 'dusk' : 'night' : pick;
  if (r.dataset.sc !== sc) r.dataset.sc = sc; r.toggleAttribute('data-flat', !pic); document.getElementById('bg').style.backgroundImage = pick === 'own' ? `url(${lsGet('gt2-photo')})` : '';
}
const setBg = k => { try { localStorage.setItem('gt2-bg', k); } catch (e) {} setScene(k); };
async function ownPhoto(file) {
  const b = await createImageBitmap(file), k = Math.min(1, 1500 / Math.max(b.width, b.height)), c = document.createElement('canvas'); c.width = Math.round(b.width * k); c.height = Math.round(b.height * k); c.getContext('2d').drawImage(b, 0, 0, c.width, c.height);
  let q = .8, d = c.toDataURL('image/jpeg', q); while (d.length > 9e5 && q > .35) { q -= .12; d = c.toDataURL('image/jpeg', q); }
  localStorage.setItem('gt2-photo', d); localStorage.setItem('gt2-bg', 'own'); setScene();
}

/* ---------- piešimas ---------- */
const NAV = [['swim', 'swim', 'Plaukimas'], ['run', 'run', 'Bėgimas'], ['prog', 'prog', 'Progresas'], ['ride', 'ride', 'Dviratis'], ['gym', 'gym', 'Salė']];
const VIEWS = { prog: () => viewProg(), swim: () => viewSport('swim'), run: () => viewSport('run'), ride: () => viewSport('ride'), gym: () => viewGym(), rec: () => viewRec(), chat: () => viewChat() };
const view = () => document.getElementById('view');
let late = false;
function render() {
  const v = view(); CH = []; chartRO.disconnect();
  if (!hasData()) { v.innerHTML = OWN ? viewStart() : loading(); return; }
  document.body.classList.remove('first');
  applyLook(); document.body.dataset.tab = ui.tab;
  v.innerHTML = (VIEWS[ui.tab] || VIEWS.prog)();
  document.querySelectorAll('#nav [data-d]').forEach(b => b.dataset.d === ui.tab ? b.setAttribute('aria-current', 'page') : b.removeAttribute('aria-current'));
  watchCharts(v); mapsOn(v); restBar(); keepUI();
  const a = v.querySelector('.chips [aria-pressed="true"]'); if (a) { const c = a.closest('.chips'); c.scrollLeft = a.offsetLeft - c.clientWidth / 2 + a.offsetWidth / 2; }
}
const loading = () => sync.state === 'none' ? empty('Tavo duomenų čia nematau. Atidaryk programėlę prisijungęs prie savo Claude paskyros.', '')
  : sync.state === 'offline' || sync.state === 'slow' ? empty('Nepavyksta pasiekti duomenų. Patikrink internetą, bandau toliau.') : '<div class="load" role="status"><i></i><p>Kraunu tavo treniruotes…</p></div>';
const typing = () => { const a = document.activeElement; return a && /INPUT|TEXTAREA|SELECT/.test(a.tagName) && view().contains(a); };
function onData() { if (ui.tab === 'rec') return; if (!ui.day && hasData()) ui.open = undefined; if (typing() || dlg().open || talk.busy) { late = true; return; } render(); }
function onSync() { const s = document.getElementById('sync'); if (s) s.outerHTML = syncDot(); if (!hasData()) render(); }
document.addEventListener('focusout', () => setTimeout(() => { if (late && !typing() && !dlg().open && !talk.busy) { late = false; render(); } }, 80));

/* ---------- pranešimai su atšaukimu ---------- */
let toastT = null, undoFn = null, toastN = null;
const toastEl = () => toastN || (toastN = document.getElementById('toast')); // lange perpiešus turinį elementas dingsta iš puslapio, bet lieka čia

function toast(msg, undo) {
  const el = toastEl(); undoFn = undo || null;
  el.innerHTML = `<span>${esc(msg)}</span>${undo ? '<button data-a="undo">Atšaukti</button>' : ''}`;
  const d = dlg(); (d.open ? d : document.body).appendChild(el);
  el.classList.remove('on'); void el.offsetWidth; el.classList.add('on');
  clearTimeout(toastT); toastT = setTimeout(() => { el.classList.remove('on'); undoFn = null; }, undo ? 6000 : 2600);
}

/* ---------- poilsis tarp setų: skaičiuoja atgal, pabaigoje duoda ženklą ----------
   Trukmė įsimenama pratimui (e.rest, sekundės), kol nekeista, yra 2 min. iPhone signalą duoda tik atidaryta programėlė,
   todėl poilsio metu ekranas laikomas įjungtas (gymWake). */
const RB = { ac: null, rang: 0, wl: null, wt: 0 };
const restLen = () => { const e = ui.restEx && hasData() && exOf(ui.restEx); return (e && e.rest) || 120; };
function restBar() {
  const el = document.getElementById('rest'), live = ui.rest && hasData() && look().rest, s = live ? (Date.now() - ui.rest) / 1000 : 0, len = live ? restLen() : 0, left = Math.ceil(len - s), run = live && s < len + 300, on = run && ui.tab === 'gym' && !ui.edit;
  if (run && left <= 0 && RB.rang !== ui.rest) { RB.rang = ui.rest; if (s - len < 4) { beep(RB.ac, [0, .25, .5]); if (navigator.vibrate) navigator.vibrate([180, 90, 180]); } }
  gymWake(run && s < len + 90 && ui.tab !== 'rec');
  el.hidden = !on; document.body.classList.toggle('resting', !!on); if (!on) return;
  el.classList.toggle('over', left <= 0); el.querySelector('b').textContent = left > 0 ? mmss(left) : 'Kitas setas'; el.querySelector('span').textContent = left > 0 ? 'Poilsis' : 'ilsiesi jau ' + mmss(s);
  el.style.setProperty('--p', Math.max(0, Math.min(1, 1 - s / len)));
}
function restSound() {   // kuriama paspaudus mygtuką, kitaip telefonas garso neleidžia; muzikos nenutildo
  if (RB.ac || lsGet('gt2-beep') === '0' || (!navigator.audioSession && /iP(hone|ad|od)/.test(navigator.userAgent))) return;
  try { if (navigator.audioSession) navigator.audioSession.type = 'ambient'; RB.ac = new AudioContext(); } catch (e) {}
}
async function gymWake(on) {
  if (!on) { if (RB.wl) { const w = RB.wl; RB.wl = null; w.release().catch(() => {}); } return; }
  if (RB.wl || document.hidden || !navigator.wakeLock || Date.now() < RB.wt) return; RB.wt = Date.now() + 8000;
  try { const w = await navigator.wakeLock.request('screen'); RB.wl = w; w.addEventListener('release', () => { if (RB.wl === w) { RB.wl = null; RB.wt = 0; } }); } catch (e) {}
}
setInterval(() => { if (!document.hidden) restBar(); }, 500);

/* ---------- veiksmai ---------- */
const go = (tab, o = {}) => { Object.assign(ui, { more: '' }, o, { tab }); render(); scrollTo(0, 0); };
const dayOfEx = id => S.cfg.days.find(d => d.ex.some(e => e.id === id));
const A = {
  bg: el => { setBg(el.dataset.d); sheetSettings(); },
  tab: el => { const d = el.dataset.d; if (ui.tab === d) { ui.exd = ''; if (d === 'prog') ui.sec = 'all'; } go(d, { edit: false }); },
  qm: el => { document.getElementById('c-km').value = el.dataset.d; livePace(); }, add: () => (ui.tab === 'gym' ? sheetEx() : SP[ui.tab] ? sheetCardio(ui.tab) : sheetAdd()), addAny: () => sheetAdd(), prg: el => { const k = el.dataset.d; go('prog', k === 'gym' ? { sec: 'ex', exd: '', pd: '' } : { sec: 'spd', sp: k }); },
  week: el => { const w = addDays(ui.week || week0(Date.now()), 7 * +el.dataset.d); ui.week = w >= week0(Date.now()) ? null : w; render(); },
  hide: el => { ui.hide = { ...ui.hide, [el.dataset.d]: Date.now() }; render(); },
  settings: () => sheetSettings(), goals: () => sheetGoals(), importOpen: () => sheetImport(), close: () => closeSheet(),
  undo: () => { const f = undoFn; undoFn = null; toastEl().classList.remove('on'); if (f) { f(); if (dlg().open && !['cardio', 'weight', 'meas', 'ex', 'goals'].includes(dlg().dataset.n)) dlg().close(); render(); } },
  /* salė */
  goGym: () => { dlg().close(); go('gym', { edit: false }); },
  day_: el => { ui.day = el.dataset.d; ui.open = undefined; ui.cm = ''; render(); },
  open: el => { ui.open = ui.open === el.dataset.d ? null : el.dataset.d; ui.cm = ''; ui.hist = ''; ui.hAll = ''; render(); show(ui.open); clearRest(); unfold(); },
  hist: el => { const id = el.dataset.d, on = ui.hist !== id; ui.hist = on ? id : ''; const x = el.closest('.ex'); x.classList.toggle('hs', on); el.setAttribute('aria-expanded', String(on)); keepUI(); if (on) setTimeout(() => { const r = document.getElementById('hx-' + id)?.getBoundingClientRect(), lim = innerHeight - 96; if (r && r.bottom > lim) scrollBy({ top: Math.min(r.bottom - lim, x.getBoundingClientRect().top - 12), behavior: 'smooth' }); }, 260); },
  histAll: el => { ui.hAll = el.dataset.d; render(); },
  nextEx: el => { ui.open = el.dataset.d; ui.cm = ''; ui.hist = ''; ui.hAll = ''; render(); show(ui.open); clearRest(); unfold(); },
  step: el => { const e = exOf(el.dataset.d), d = draft(e), f = el.dataset.f, s = +el.dataset.s; d[f] = f === 'w' ? stepW(e, d.w, s) : Math.max(1, d.r + s); const i = document.getElementById(`in-${e.id}-${f}`); if (i) i.value = lt(d[f]); keepUI(); },
  useSet: el => { const e = exOf(el.dataset.d), s = prevLog(e.id, logDay()).sets[+el.dataset.i], d = draft(e); d.w = s[0]; d.r = s[1]; render(); },
  useGoal: el => { const e = exOf(el.dataset.d), s = plan(e, logDay()).sets[+el.dataset.i], d = draft(e); d.w = s[0]; d.r = s[1]; render(); },
  easy: el => { const e = exOf(el.dataset.d), t = logDay(), s = stuck(e, t); if (!s || !s.to) return; ui.easy = { ...ui.easy, [e.id]: { d: day0(t), to: s.to } }; delete ui.draft[e.id]; render(); toast('Šiandien lengviau', () => { const o = { ...ui.easy }; delete o[e.id]; ui.easy = o; delete ui.draft[e.id]; }); },
  stuckNo: el => { const id = el.dataset.d; ui.stuck = { ...ui.stuck, [id]: day0(logDay()) - 1 }; render(); },
  restAdd: el => { const e = exOf(ui.restEx); if (!e) return; const s = (Date.now() - ui.rest) / 1000, d = +el.dataset.s, was = restLen(); e.rest = Math.max(15, Math.min(900, was + d)); if (d > 0 && s >= was) ui.rest = Date.now() - (e.rest - d) * 1000; RB.rang = d < 0 && s >= e.rest ? ui.rest : 0; putCfg(); restBar(); keepUI(); },
  restEnd: () => { ui.rest = 0; restBar(); keepUI(); },
  restTgl: () => { const on = look().rest; S.cfg.mods = mods().filter(m => m.id !== 'rest'); S.cfg.mods = S.cfg.mods.concat([{ id: 'rest', t: Date.now(), txt: on ? 'Poilsio laikmatis išjungtas' : 'Poilsio laikmatis įjungtas', rest: !on }]); putCfg(); sheetSettings(); restBar(); },
  cm: el => { ui.cm = el.dataset.d; render(); document.getElementById('cm-' + ui.cm)?.focus(); },
  saveSet: el => {
    const e = exOf(el.dataset.d), d = draft(e), t = logDay(), day = dayOfEx(e.id); let l = logOn(e.id, t); const fresh = !l, c = (d.c || '').trim(), was = l && isRecord(l);
    if (!(d.r > 0)) { toast('Įvesk kartus.'); return; }
    const before = l ? clone(l) : null, order = day.ex.map(x => x.id);
    if (fresh) { const n = new Set(model().gym.filter(x => sameDay(x.t, t)).map(x => x.ex)).size; l = { t: sameDay(t, Date.now()) ? Date.now() : day0(t) + 12 * 36e5 + n * 6e4, ex: e.id, sets: [], ord: n + 1 }; free('gym', l); } else l = clone(l);
    l.sets.push(c ? [d.w, d.r, c] : [d.w, d.r]); const k = put('gym', l);
    if (fresh) { // pratimas pakyla po jau pradėtų, kad sąrašas atitiktų tikrą eigą
      const i = day.ex.findIndex(x => x.id === e.id), pos = day.ex.filter(x => x.id !== e.id && logOn(x.id, t)).length; if (pos !== i) { const [x0] = day.ex.splice(i, 1); day.ex.splice(pos, 0, x0); putCfg(); }
    }
    delete ui.draft[e.id]; ui.cm = ''; ui.rest = sameDay(t, Date.now()) ? Date.now() : 0; ui.restEx = e.id; if (ui.rest) restSound();
    const top0 = el.closest('.ex')?.getBoundingClientRect().top; render(); follow(e.id, top0); clearRest();
    const nl = model().gym.find(x => x.k === k), pr = isRecord(nl) && !was;
    toast(pr ? `Rekordas! ${e.name} ${setTxt(d.w, d.r, e)}` : 'Setas išsaugotas', () => { if (before) put('gym', before); else { del('gym', k); day.ex.sort((a, b) => order.indexOf(a.id) - order.indexOf(b.id)); putCfg(); } delete ui.draft[e.id]; });
  },
  editSet: el => sheetLog(el.dataset.d),
  log: el => { const f = el.dataset.f; sheetLog(el.dataset.d, f ? () => sheetDay(+f) : null); },
  setAdd: el => { const l = clone(S.gym[el.dataset.d]), s = readSets().map(x => x[2] ? x : x.slice(0, 2)); l.sets = s.concat([(s[s.length - 1] || [20, 8]).slice(0, 2)]); draftLog(el.dataset.d, l); },
  setDel: el => { const l = clone(S.gym[el.dataset.d]), s = readSets().map(x => x[2] ? x : x.slice(0, 2)); if (s.length < 2) { toast('Paskutinį setą ištrinsi mygtuku apačioje.'); return; } s.splice(+el.dataset.i, 1); l.sets = s; draftLog(el.dataset.d, l); },
  logSave: el => { const k = el.dataset.d, l = clone(S.gym[k]), old = clone(l), s = readSets(); if (s.some(x => !(x[0] >= 0) || !(x[1] > 0))) { toast('Patikrink: kiekvienam setui reikia kg ir kartų.'); return; } l.sets = s.map(x => [x[0], Math.round(x[1]), ...(x[2] ? [x[2]] : [])]); put('gym', l); delete ui.draft[l.ex]; closeSheet(); render(); toast('Pataisyta', () => put('gym', old)); },
  day: el => sheetDay(+el.dataset.t),
  pickDate: () => openSheet('Kada treniravaisi?', `${dateRow('t-d', logDay())}<p class="how">Pasirink kitą dieną, jei pamiršai įrašyti treniruotę.</p><div class="cta">${btn('dateSave', 'Tęsti', { c: 'pri', x: 'type="button"' })}</div>`, { n: 'date' }),
  dateSave: () => { const v = V('t-d'); if (!v) return; ui.date = v === isoD(Date.now()) ? null : fromISO(v); ui.open = undefined; ui.draft = {}; closeSheet(); render(); },
  /* programa */
  editDay: () => { ui.edit = !ui.edit; render(); scrollTo(0, 0); },
  mv: el => { const d = dayOfEx(el.dataset.d), i = d.ex.findIndex(e => e.id === el.dataset.d), j = i + +el.dataset.s; if (j < 0 || j >= d.ex.length) return; [d.ex[i], d.ex[j]] = [d.ex[j], d.ex[i]]; putCfg(); render(); },
  exNew: () => { if (ui.tab !== 'gym') { const n = nextDay(); ui.day = n ? n.d.id : S.cfg.days[0].id; } sheetEx(); }, exPick: el => pickEx(el.dataset.d),
  exDay: el => { const p = document.getElementById('e-day'), d = S.cfg.days.find(x => x.id === el.dataset.d); p.dataset.v = d.id; p.querySelectorAll('button').forEach(b => b.setAttribute('aria-pressed', String(b === el))); const s = document.getElementById('e-sug'); if (s) { s.innerHTML = sugHtml(V('e-name'), d); document.querySelector('#e-go span').textContent = 'Pridėti į ' + d.name; } },
  exEdit: el => sheetEx(el.dataset.d),
  exSave: el => {
    const id = el.dataset.d, name = V('e-name'); if (!name) { bad('e-name', 'Įrašyk pavadinimą.'); return; }
    if (!id && !document.getElementById('e-more').open && model().groups.has(norm(name))) { pickEx(norm(name)); return; }
    const e = id ? exOf(id) : { id: uid() }, mn = Math.round(num(V('e-min'))), mx = Math.round(num(V('e-max'))), st = Math.round(num(V('e-sets'))), inc = num(V('e-inc'));
    e.name = name; e.min = mn > 0 ? mn : 6; e.max = Math.max(mx > 0 ? mx : 12, e.min + 1); e.sets = st > 0 ? Math.min(st, 12) : 2; e.inc = inc > 0 ? inc : 2.5;
    const sk = V('e-stack').split(/[;\s]+/).map(num).filter(x => x > 0).sort((a, b) => a - b); if (sk.length) e.stack = sk; else delete e.stack;
    if (document.getElementById('e-bw').checked) e.bw = true; else delete e.bw;
    const to = S.cfg.days.find(d => d.id === document.getElementById('e-day').dataset.v) || S.cfg.days[0], from = dayOfEx(e.id); if (from !== to) { if (from) from.ex = from.ex.filter(x => x !== e); to.ex.push(e); }
    delete ui.draft[e.id]; putCfg(); closeSheet(); if (!id) { ui.day = to.id; ui.open = e.id; ui.tab = 'gym'; } render(); if (!id && !ui.edit) show(e.id); toast(id ? 'Išsaugota' : name + ' pridėtas', id ? null : () => { to.ex = to.ex.filter(x => x !== e); ui.open = undefined; putCfg(); });
  },
  exDel: el => { const d = dayOfEx(el.dataset.d); if (!d) return; const e = d.ex.find(x => x.id === el.dataset.d), i = d.ex.indexOf(e); d.ex.splice(i, 1); S.cfg.archive = (S.cfg.archive || []).filter(a => a.id !== e.id).concat([{ ...e, day: d.name }]); putCfg(); if (ui.open === e.id) ui.open = undefined; if (dlg().open) dlg().close(); render(); toast(e.name + ' išimtas, istorija liko', () => { S.cfg.archive = S.cfg.archive.filter(a => a.id !== e.id); d.ex.splice(i, 0, e); putCfg(); }); },
  exBack: el => { const e = S.cfg.archive.find(a => a.id === el.dataset.d); S.cfg.archive = S.cfg.archive.filter(a => a !== e); const x = { ...e }; delete x.day; S.cfg.days.find(d => d.id === ui.day).ex.push(x); putCfg(); render(); toast(e.name + ' grąžintas'); },
  dayNew: () => openSheet('Nauja diena', `${field('d-name', 'Pavadinimas', { max: 24, ph: 'pvz. Upper A' })}<div class="cta">${btn('dayAdd', 'Pridėti', { c: 'pri', x: 'type="button"' })}</div>`, { n: 'dayn', focus: '#d-name' }),
  dayAdd: () => { const n = V('d-name'); if (!n) return bad('d-name', 'Įrašyk pavadinimą.'); if (S.cfg.days.some(d => d.name.toLowerCase() === n.toLowerCase())) return bad('d-name', 'Tokia diena jau yra.'); const d = { id: 'd_' + uid(), name: cap(n), ex: [] }, was = ui.day; S.cfg.days.push(d); putCfg(); closeSheet(); go('gym', { day: d.id, edit: false, open: undefined }); toast(`Diena „${d.name}“ pridėta`, () => { S.cfg.days = S.cfg.days.filter(x => x !== d); putCfg(); ui.day = was; ui.open = undefined; }); },
  dayDel: el => { const i = S.cfg.days.findIndex(d => d.id === el.dataset.d), d = S.cfg.days[i], arc = clone(S.cfg.archive || []); S.cfg.days.splice(i, 1); S.cfg.archive = arc.filter(a => !d.ex.some(e => e.id === a.id)).concat(d.ex.map(e => ({ ...e, day: d.name }))); putCfg(); ui.day = S.cfg.days[0].id; ui.edit = false; ui.open = undefined; render(); toast(`Diena „${d.name}“ ištrinta, istorija liko`, () => { S.cfg.days.splice(i, 0, d); S.cfg.archive = arc; putCfg(); ui.day = d.id; }); },
  /* progresas */
  sec: el => go('prog', { sec: el.dataset.d, exd: '' }), spk: el => { ui.sp = el.dataset.d; ui.more = ''; render(); }, pd: el => { ui.pd = el.dataset.d; ui.exd = ''; ui.more = ''; render(); }, range: el => { ui.range = { ...ui.range, [el.dataset.f]: +el.dataset.d }; ui.more = ''; render(); },
  // sąraše pratimas išsiskleidžia vietoje, iš salės atsidaro Progresas su tuo pratimu
  exd: el => {
    const id = el.dataset.d, here = ui.tab === 'prog' && ui.sec === 'ex', y0 = el.getBoundingClientRect().top; if (dlg().open) dlg().close();
    if (here && ui.exd === id && !isWide()) { ui.exd = ''; ui.more = ''; render(); const b = document.querySelector(`.exs [data-d="${CSS.escape(id)}"]`); if (b) scrollBy(0, b.getBoundingClientRect().top - y0); return; }
    if (here) { ui.exd = id; ui.more = ''; render(); } else go('prog', { sec: 'ex', exd: id, pd: '', edit: false });
    const x = document.getElementById('xsel'); if (!x || isWide()) return; const g = x.querySelector('.xd'), calm = matchMedia('(prefers-reduced-motion:reduce)').matches; if (here) scrollBy(0, x.getBoundingClientRect().top - y0);
    if (g && here && !calm) g.animate([{ opacity: 0, transform: 'translateY(-8px)' }, { opacity: 1, transform: 'none' }], { duration: 200, easing: 'cubic-bezier(.23,1,.32,1)' }); scrollBy({ top: x.getBoundingClientRect().top + 2 - (parseFloat(getComputedStyle(view()).paddingTop) || 16), behavior: here && !calm ? 'smooth' : 'auto' });
  },
  more: el => { ui.more = el.dataset.d; render(); }, mkey: el => { ui.mkey = el.dataset.d; render(); },
  /* bėgimas, dviratis, kūnas */
  cardio: el => sheetCardio(el.dataset.d || 'run'),
  weight: () => sheetWeight(), weightEdit: el => sheetWeight(model().weight.find(x => x.k === el.dataset.d)), meas: () => sheetMeas(), measEdit: el => sheetMeas(model().meas.find(x => x.k === el.dataset.d)),
  dateq: el => { document.getElementById(el.dataset.f).value = el.dataset.d; dateMarks(el.dataset.f); },
  pickv: el => { const p = document.getElementById(el.dataset.f), on = p.dataset.v !== el.dataset.d; p.dataset.v = on ? el.dataset.d : ''; p.querySelectorAll('button').forEach(b => b.setAttribute('aria-pressed', String(on && b === el))); if (p.id === 'f-q') foodPortion(); },
  wstep: el => { const i = document.getElementById('w-kg'), v = num(i.value) || 80; i.value = lt(Math.round((v + +el.dataset.s * .1) * 10) / 10); },
  cardioSave: el => {
    const sport = el.dataset.f, swim = sport === 'swim', old = el.dataset.d && S.cardio[el.dataset.d], km = num(V('c-km')) / (swim ? 1000 : 1), sec = readTime(), d = V('c-d');
    if (!(km > 0) || km > 700) return bad('c-km', 'Įvesk atstumą.'); if (!(sec > 0)) return bad('c-m', 'Įvesk laiką.');
    if (!d) return bad('c-d', 'Pasirink datą.'); const v = pace({ sport, dist: km, sec }); if (sport === 'run' ? v < 130 || v > 1200 : swim ? v < 40 || v > 600 : v > 75 || v < 4) return bad('c-km', 'Atstumas ir laikas nedera. Patikrink skaičius.');
    const gps = el.dataset.g ? REC.fin : null, r = old ? clone(old) : gps ? clone(gps) : { sport }; if (!(old || gps) || isoD((old || gps).t) !== d) r.t = stamp(d); r.dist = Math.round(km * (swim ? 1000 : 100)) / (swim ? 1000 : 100); r.sec = Math.round(sec); if (old && (Math.abs(r.dist - old.dist) > old.dist * .01 || Math.abs(r.sec - old.sec) > old.sec * .01)) ['st', 'be', 'splits'].forEach(x => { if (r[x]) r[x] = null; });   // pataisius atstumą ar laiką senos atkarpos nebetinka
    const kd = document.getElementById('c-kind'), set = (k, x) => { r[k] = x || null; }; set('kind', kd && kd.dataset.v); set('feel', document.getElementById('c-feel').dataset.v); set('note', V('c-note')); set('hr', Math.round(num(V('c-hr'))) || null); if (!swim) set('elev', Math.round(num(V('c-el'))) || null);
    let un; if (old && r.t === old.t) { const o = clone(old); put('cardio', r); un = () => put('cardio', o); } else { const u1 = old ? del('cardio', el.dataset.d) : null, k = put('cardio', free('cardio', r)); un = () => { del('cardio', k); if (u1) u1(); }; }
    if (gps) { recClear(); recOff(); ui.tab = sport; scrollTo(0, 0); }
    closeSheet(); render(); toast(`${SP[sport].name} ${swim ? kmF(sport, r.dist) : lt(r.dist) + ' km'} išsaugota`, un);
  },
  weightSave: el => { const kg = num(V('w-kg')), d = V('w-d'), old = el.dataset.d && S.weight[el.dataset.d]; if (!(kg > 25 && kg < 300)) return bad('w-kg', 'Įvesk svorį kilogramais.'); if (!d) return bad('w-d', 'Pasirink datą.'); saveBody('weight', el.dataset.d, old, { kg, note: V('w-note') || null }, d, `Svoris ${lt(kg)} kg išsaugotas`); },
  measSave: el => { const vals = {}, old = el.dataset.d && S.meas[el.dataset.d], d = V('m-d'); let err = null; dlg().querySelectorAll('[data-mk]').forEach(i => { if (!i.value.trim()) { if (old && old.vals[i.dataset.mk] != null) vals[i.dataset.mk] = null; return; } const v = num(i.value); if (v > 5 && v < 250) vals[i.dataset.mk] = v; else err = i; }); if (err) return bad(err.id, 'Patikrink skaičių, cm.'); if (!Object.values(vals).some(v => v != null)) return bad(dlg().querySelector('[data-mk]').id, 'Įvesk bent vieną apimtį.'); if (!d) return bad('m-d', 'Pasirink datą.'); saveBody('meas', el.dataset.d, old, { vals }, d, 'Apimtys išsaugotos'); },
  keyAdd: () => { const n = V('m-new'); if (!n) return; if (S.cfg.keys.some(k => k.name.toLowerCase() === n.toLowerCase())) { toast('Tokia vieta jau yra.'); return; } const keep = {}; dlg().querySelectorAll('[data-mk]').forEach(i => keep[i.dataset.mk] = i.value); S.cfg.keys.push({ id: 'k_' + uid(), name: cap(n), hint: '' }); putCfg(); const d = V('m-d'), sv = dlg().querySelector('[data-a="measSave"]').dataset.d; sheetMeas(sv ? model().meas.find(x => x.k === sv) : null); document.getElementById('m-d').value = d; Object.entries(keep).forEach(([k, v]) => { document.getElementById('m-' + k).value = v; }); },
  goalsSave: () => { const g = S.cfg.goals, p = id => { const v = num(V(id)); return v > 0 ? v : null; }; g.gym = p('g-gym') && Math.min(14, Math.round(p('g-gym'))); g.run = p('g-run'); g.ride = p('g-ride'); g.swim = p('g-swim'); S.cfg.every = { weight: Math.max(1, Math.round(p('g-w') || 7)), meas: Math.max(1, Math.round(p('g-m') || 30)) }; putCfg(); closeSheet(); render(); toast('Tikslai išsaugoti'); },
  delRec: el => { const f = el.dataset.f, un = del(f, el.dataset.d); if (f === 'gym') ui.draft = {}; closeSheet(); render(); toast('Ištrinta', un); },
  /* Claude */
  send: () => ask(V('q')), stop: () => talk.ctl && talk.ctl.abort(), askq: el => ask(el.dataset.d), web: () => { ui.web = !ui.web; ui.cd = V('q'); render(); },
  say: () => { const t = V('say'); if (!t) return; if (OWN) { const c = fromWords(t); if (c) confirmCard(c); else toast('Nesupratau. Parašyk, pvz., „nubėgau 8 km per 44 min“.'); return; } dlg().close(); ui.web = false; ask(t); },
  askSession: () => { ui.web = false; ask('Kaip sekėsi mano paskutinė treniruotė salėje? Palygink su ankstesniais kartais: kas pagerėjo, kas stringa ir ką daryti kitą kartą.', 'Kaip sekėsi paskutinė treniruotė?'); },
  askEx: el => { const g = model().groups.get(el.dataset.d); ui.web = false; ask(`Įvertink mano pratimo „${g.name}“ progresą. Pasižiūrėk visą istoriją ir pasakyk, kas vyksta ir ką keisti.`, `Kaip sekasi su ${g.name}?`); },
  chatNew: () => { const old = S.chat.msgs; S.chat.msgs = []; putChat(); render(); toast('Pokalbis išvalytas', () => { S.chat.msgs = old; putChat(); }); },
  cardOk: el => { const [i, j] = el.dataset.d.split(':').map(Number), c = S.chat.msgs[i].cards[j]; if (c.ok) return; const chg = ['look', 'prog', 'goals'].includes(c.kind), un = chg ? applyCard(c) : saveCard(c);
    if (!un) { toast('Šis pakeitimas sugadintų vaizdą, todėl jo netaikiau. Paprašyk kitaip.'); return; } c.ok = true; putChat(); render(); toast(chg ? 'Pritaikyta' : 'Įrašyta', () => { un(); c.ok = false; putChat(); }); },
  bigCopy: el => { const [i, j] = el.dataset.d.split(':').map(Number); copy(bigText(S.chat.msgs[i].cards[j].rec.u), 'Nukopijuota. Įklijuok į naują Claude pokalbį.'); },
  modsOpen: () => sheetMods(), modEx: el => { const q = document.getElementById('mod-q'); q.value = el.dataset.d; q.focus(); },
  modAsk: () => { const t = V('mod-q'); if (!t) { toast('Parašyk, ką pakeisti.'); return; } dlg().close(); ui.web = false; ask('Pakeisk programėlėje: ' + t, t); },
  modDel: el => { const m = mods().find(x => x.id === el.dataset.d); if (!m) return; dropMod(m.id); sheetMods(); toast('Pakeitimas išimtas', () => { S.cfg.mods = mods().concat([m]).sort((a, b) => a.t - b.t); putCfg(); applyLook(); }); },
  copyUrl: () => { const i = document.getElementById('app-url'); i.select(); copy(i.value, 'Adresas nukopijuotas'); },
  /* kopija */
  expJson: () => save('gym-tracker-' + isoD(Date.now()) + '.json', backup(), 'application/json'), expCsv: () => save('gym-tracker-' + isoD(Date.now()) + '.csv', csvAll(), 'text/csv'),
  macInstall: async () => { const d = await claude.use('desktop'), st = await d.install.state(); try { const r = st === 'installed' && d.install.open ? await d.install.open() : await d.install.request(); if (r === 'installed') toast('Diegiama. Programėlę rasi tarp kitų Mac programų.'); } catch (e) { toast('Nepavyko. Rinkis „Install as app“ puslapio meniu.'); } }
};
Object.assign(A, ownA, recA, mapA, foodA, actA, planA);

/* ---------- salėje tarp dienų braukiama pirštu ---------- */
const SW = { x: 0, y: 0, t: 0, on: 0, el: null, dx: 0, no: false };
const dayAt = s => { const D = S.cfg.days, i = D.findIndex(d => d.id === ui.day); return D[i + s]; };
function swipeTo(s, el, dx) {
  const d = dayAt(s), W = innerWidth, calm = matchMedia('(prefers-reduced-motion:reduce)').matches, next = () => { ui.open = undefined; ui.cm = ''; ui.hist = ''; ui.hAll = ''; ui.day = d.id; const y = scrollY; render(); scrollTo(0, Math.min(y, 0)); const n = document.querySelector('.gymgrid'); if (n && !calm) n.animate([{ transform: `translateX(${s * W * .35}px)`, opacity: 0 }, { transform: 'none', opacity: 1 }], { duration: 240, easing: 'cubic-bezier(.23,1,.32,1)' }); };
  if (calm) return next(); const a = el.animate([{ transform: `translateX(${dx}px)`, opacity: 1 }, { transform: `translateX(${-s * W * .8}px)`, opacity: 0 }], { duration: 130, easing: 'ease-out', fill: 'forwards' }); a.onfinish = next; a.oncancel = next;
}
document.addEventListener('pointerdown', ev => { SW.el = null; SW.no = false; if (ev.pointerType === 'mouse' || !ev.isPrimary || ui.tab !== 'gym' || ui.edit || dlg().open) return; const g = ev.target.closest('.gymgrid'); if (!g || isWide() || ev.target.closest('input,.chart')) return; Object.assign(SW, { x: ev.clientX, y: ev.clientY, t: Date.now(), on: 0, el: g, dx: 0, id: ev.pointerId }); });
document.addEventListener('pointermove', ev => {
  if (!SW.el || ev.pointerId !== SW.id) return; const dx = ev.clientX - SW.x, dy = ev.clientY - SW.y;
  if (!SW.on) { if (Math.abs(dx) < 12 && Math.abs(dy) < 12) return; if (Math.abs(dx) < Math.abs(dy) * 1.4) { SW.el = null; return; } SW.on = 1; SW.no = true; if (document.activeElement && document.activeElement.blur && document.activeElement !== document.body) document.activeElement.blur(); }
  SW.dx = dayAt(dx < 0 ? 1 : -1) ? dx : dx * .22; SW.el.style.transform = `translateX(${SW.dx}px)`;
});
const swEnd = ev => { const el = SW.el; SW.el = null; if (!el || !SW.on || ev.pointerId !== SW.id) return; const s = SW.dx < 0 ? 1 : -1, v = Math.abs(SW.dx) / Math.max(1, Date.now() - SW.t); el.style.transform = ''; if (ev.type === 'pointerup' && dayAt(s) && (Math.abs(SW.dx) > 70 || (v > .35 && Math.abs(SW.dx) > 24))) { swipeTo(s, el, SW.dx); return; } el.animate([{ transform: `translateX(${SW.dx}px)` }, { transform: 'none' }], { duration: 220, easing: 'cubic-bezier(.23,1,.32,1)' }); };
document.addEventListener('pointerup', swEnd); document.addEventListener('pointercancel', swEnd);
document.addEventListener('click', ev => { if (SW.no) { SW.no = false; ev.preventDefault(); ev.stopPropagation(); } }, true);
// jau darytas pratimas: grįžta su savo setais, svoriais ir istorija
function pickEx(gid) {
  const g = model().groups.get(gid), p = document.getElementById('e-day'), d = S.cfg.days.find(x => x.id === (p ? p.dataset.v : ui.day)); if (!g || !d) return;
  const have = d.ex.find(x => norm(x.name) === gid); if (have) { dlg().close(); go('gym', { day: d.id, open: have.id, edit: false }); toast('Šis pratimas čia jau yra.'); return; }
  const arc = clone(S.cfg.archive || []), a = arc.find(x => norm(x.name) === gid), e = a && !g.live ? { ...a } : { ...clone(g.ex), id: uid() }; delete e.day;
  if (a && !g.live) S.cfg.archive = arc.filter(x => x !== a); d.ex.push(e); putCfg(); dlg().close(); ui.day = d.id; ui.open = e.id; ui.hist = ''; ui.tab = 'gym'; render(); if (!ui.edit) show(e.id);
  toast(`${e.name} pridėtas`, () => { d.ex = d.ex.filter(x => x !== e); S.cfg.archive = arc; ui.open = undefined; putCfg(); });
}
function unfold() { const el = document.querySelector('.ex.open .lg'); if (el && el.animate && !matchMedia('(prefers-reduced-motion:reduce)').matches) el.animate([{ opacity: 0, transform: 'translateY(-8px)' }, { opacity: 1, transform: 'none' }], { duration: 200, easing: 'cubic-bezier(.23,1,.32,1)' }); }
function draftLog(key, l) { const old = S.gym[key]; S.gym[key] = l; bust(); const b = sheetBack; sheetLog(key, b); S.gym[key] = old; bust(); }
function saveBody(kind, key, old, data, d, msg) {
  let un; if (old && isoD(old.t) === d) { const o = clone(old); put(kind, { ...clone(old), ...data, ...(data.vals ? { vals: { ...old.vals, ...data.vals } } : {}) }); un = () => put(kind, { ...o, ...(o.vals ? { vals: { ...Object.fromEntries(Object.keys(data.vals).map(k => [k, null])), ...o.vals } } : {}) }); }
  else { const u1 = old ? del(kind, key) : null, k = put(kind, free(kind, { t: stamp(d), ...data })); un = () => { del(kind, k); if (u1) u1(); }; }
  closeSheet(); render(); toast(msg, un);
}
function bad(id, msg) { const i = document.getElementById(id); i.classList.add('bad'); i.focus(); toast(msg); setTimeout(() => i.classList.remove('bad'), 2500); }
const dateMarks = id => { const v = document.getElementById(id).value; document.querySelectorAll(`[data-pick="${id}"] button`).forEach(b => b.setAttribute('aria-pressed', String(b.dataset.d === v))); };
function show(id) { if (!id) return; const el = document.getElementById('ex-' + id); if (!el) return; const r = el.getBoundingClientRect(); if (r.top < 70 || r.bottom > innerHeight - 90) scrollBy({ top: r.top - 76, behavior: 'auto' }); }
function follow(id, top0) { const el = document.getElementById('ex-' + id); if (!el || top0 == null) return; const dy = el.getBoundingClientRect().top - top0; if (Math.abs(dy) > 2) scrollBy(0, dy); el.classList.add('flash'); show(id); }
// mažame ekrane laikmatis neturi uždengti „Išsaugoti setą“
function clearRest() { const b = document.querySelector('.ex.open .cta .pri'), r = document.getElementById('rest'); if (!b || r.hidden) return; const d = b.getBoundingClientRect().bottom - r.getBoundingClientRect().top + 10; if (d > 0) scrollBy({ top: d, behavior: 'auto' }); }
async function save(name, data, type) {
  if (OWN) {
    const f = new File([data], name, { type }), touch = matchMedia('(pointer:coarse)').matches;
    if (touch && navigator.canShare && navigator.canShare({ files: [f] })) { try { await navigator.share({ files: [f] }); } catch (e) { if (e.name !== 'AbortError') toast('Failo išsaugoti nepavyko.'); } return; }
    const a = document.createElement('a'); a.href = URL.createObjectURL(f); a.download = name; document.body.appendChild(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(a.href), 4000); return;
  }
  const d = window.claude && claude.use ? await claude.use('downloads') : null;
  if (d) { try { await d.save({ filename: name, data: new Blob([data], { type }) }); } catch (e) { if (!/declin|cancel|denied|not_granted/i.test((e && e.code) || '')) toast('Failo išsaugoti nepavyko.'); } return; }
  try { await navigator.clipboard.writeText(data); toast('Nukopijuota. Įklijuok į failą.'); } catch (e) { toast('Šioje aplinkoje failo išsaugoti negalima.'); }
}

/* ---------- įvykiai ---------- */
document.addEventListener('submit', ev => ev.preventDefault());
let held = false, holdT = null;
document.addEventListener('click', ev => {
  const b = ev.target.closest('[data-a]'); if (!b || b.disabled) return;
  if (b.dataset.a === 'step' || b.dataset.a === 'wstep') { if (held) { held = false; return; } }
  const f = A[b.dataset.a]; if (f) { if (b.tagName === 'BUTTON') ev.preventDefault(); f(b, ev); }
});
document.addEventListener('pointerdown', ev => {
  const b = ev.target.closest('[data-a="step"],[data-a="wstep"]'); held = false; clearTimeout(holdT); if (!b) return;
  const rep = () => { held = true; A[b.dataset.a](b); holdT = setTimeout(rep, 90); }; holdT = setTimeout(rep, 420);
});
['pointerup', 'pointercancel', 'pointerleave', 'blur'].forEach(n => addEventListener(n, () => clearTimeout(holdT), true));
document.addEventListener('contextmenu', ev => { if (ev.target.closest('.sp button')) ev.preventDefault(); });
document.addEventListener('input', ev => {
  const i = ev.target;
  if (i.dataset.in) { const e = exOf(i.dataset.in), v = num(i.value); if (!isNaN(v)) { draft(e)[i.dataset.f] = i.dataset.f === 'w' ? Math.max(0, v) : Math.max(1, Math.round(v)); keepUI(); } }
  else if (i.id === 'e-name') { const s = document.getElementById('e-sug'), d = S.cfg.days.find(x => x.id === document.getElementById('e-day').dataset.v); if (s) s.innerHTML = sugHtml(i.value, d); }
  else if (i.dataset.cm) { draft(exOf(i.dataset.cm)).c = i.value; keepUI(); }
  else if (/^c-(km|h|m|s)$/.test(i.id)) livePace();
  else if (i.id === 'q') { ui.cd = i.value; keepUI(); i.style.height = 'auto'; i.style.height = Math.min(140, i.scrollHeight) + 'px'; }
});
document.addEventListener('change', async ev => {
  const i = ev.target;
  if (i.type === 'date') dateMarks(i.id);
  if (i.id === 'photo' && i.files[0]) { try { await ownPhoto(i.files[0]); sheetSettings(); toast('Fonas pakeistas'); } catch (e) { toast('Šios nuotraukos atidaryti nepavyko. Bandyk JPG arba PNG.'); } return; }
  if (i.dataset.dayname) { const d = S.cfg.days.find(x => x.id === i.dataset.dayname); if (d && i.value.trim()) { d.name = i.value.trim(); putCfg(); render(); } }
  if (i.id === 'imp' && i.files[0]) {
    const st = document.getElementById('imp-s'); st.textContent = 'Skaitau failą…';
    try { const f0 = i.files[0], zp = isZip(f0) ? await zipOpen(f0) : null, cs = zp && zp.find(/(^|\/)activities\.csv$/i); if (zp && !cs) throw new Error('nocsv'); const L = stravaRecords(zp ? await zp.text(cs) : await f0.text()); if (!L.length) { st.textContent = 'Faile neradau nė vieno bėgimo, važiavimo ar plaukimo. Atsiųsk šį failą Claude, sutvarkys.'; i.value = ''; return; } const n = importStrava(L), z = Math.max(...L.map(o => o.t)); st.textContent = `Faile ${SPK.map(k => [k, L.filter(o => o.sport === k).length]).filter(x => x[1]).map(([k, q]) => cnt(q, SP[k].one, SP[k].few, SP[k].many)).join(', ')}, paskutinis ${fd(z).replace(/\.$/, '')}. ${n ? `Pridėta: ${cnt(n, 'nauja treniruotė', 'naujos treniruotės', 'naujų treniruočių')}.` : 'Naujų treniruočių nėra, visos jau įkeltos.'}`;
      if (zp) { const base = st.textContent, q = await importRoutes(zp, L, t => { st.textContent = t; }); st.textContent = base + (q.n ? ` Žemėlapyje ${cnt(q.n, 'naujas maršrutas', 'nauji maršrutai', 'naujų maršrutų')}.` : '') + (q.up ? ` ${cnt(q.up, 'treniruotė papildyta', 'treniruotės papildytos', 'treniruočių papildyta')} pulsu, aukščiu ir tempu.` : '') + (q.full ? ' Telefone baigėsi vieta, todėl paimti tik naujausi maršrutai.' : ''); } render(); }
    catch (e) { st.textContent = e.message === 'nocsv' ? 'Šiame .zip nėra activities.csv. Ar tai Strava archyvas?' : 'Failo perskaityti nepavyko. Reikia Strava archyvo .zip arba activities.csv.'; }
    i.value = '';
  }
});
document.addEventListener('focusin', ev => { if (ev.target.matches('.sp input,.bigin,[data-set]')) setTimeout(() => ev.target.select && ev.target.select(), 0); });
document.addEventListener('keydown', ev => {
  const i = ev.target;
  if (ev.key === 'Enter' && !ev.shiftKey && !ev.isComposing) {
    if (i.id === 'q') { ev.preventDefault(); A.send(); return; } if (i.id === 'say') { ev.preventDefault(); A.say(); return; } if (i.id === 'm-new') { ev.preventDefault(); A.keyAdd(); return; }
    if (i.dataset && i.dataset.in) { ev.preventDefault(); i.blur(); return; }
    if (i.tagName === 'INPUT' && dlg().open && i.type !== 'file') { ev.preventDefault(); const all = [...dlg().querySelectorAll('input.in:not([type=date]),#w-kg')], n = all[all.indexOf(i) + 1]; if (n && dlg().dataset.n === 'meas' && n.id !== 'm-new') n.focus(); else dlg().querySelector('.cta .pri')?.click(); return; }
  }
  if ((ev.key === 'Enter' || ev.key === ' ') && i.matches && i.matches('g[data-a]')) { ev.preventDefault(); A[i.dataset.a](i); return; }
  if (hasData() && !dlg().open && !/INPUT|TEXTAREA|SELECT/.test(i.tagName) && !ev.metaKey && !ev.ctrlKey && !ev.altKey) { const n = { 1: 'swim', 2: 'run', 3: 'prog', 4: 'ride', 5: 'gym' }[ev.key]; if (n) go(n, { edit: false }); else if (ev.key.toLowerCase() === 'n') { ev.preventDefault(); A.add(); } }
});
document.addEventListener('toggle', ev => { if (ev.target.dataset && ev.target.dataset.det) ui[ev.target.dataset.det] = ev.target.open; }, true);
let wide = null; addEventListener('resize', () => { const w = isWide(); if (wide !== null && w !== wide && !typing() && !dlg().open) render(); wide = w; });

/* ---------- kompiuterio programa ---------- */
function appIcon() {
  const c = document.createElement('canvas'); c.width = c.height = 256; const x = c.getContext('2d'), r = (a, b, w, h, q, f) => { x.fillStyle = f; x.beginPath(); x.roundRect(a, b, w, h, q); x.fill(); };
  r(12, 12, 232, 232, 54, '#16203a'); r(34, 119, 188, 18, 9, '#8b918c');
  [[62, 74, '#35e0c2'], [94, 126, '#6aa5ff'], [128, 156, '#ff9457']].forEach(([a, h, f]) => { r(a, 128 - h / 2, 26, h, 9, f); r(a + 18, 128 - h / 2, 8, h, 5, 'rgba(0,0,0,.22)'); }); r(172, 98, 16, 60, 6, '#d9ddd6');
  return c.toDataURL('image/png');
}
let desk = null;
async function deskInit() {
  try { desk = window.claude && claude.use ? await claude.use('desktop') : null; } catch (e) { desk = null; }
  if (!desk || !desk.app) return; document.body.classList.add('desk');
  desk.app.dock.setIcon(appIcon()).catch(() => {}); desk.window.setOptions({ width: 1240, height: 840, minWidth: 380, minHeight: 560, backgroundColor: '#0c1222' }).catch(() => {});
}
async function deskSettings() {
  const st = await (desk && desk.install ? desk.install.state().catch(() => 'unavailable') : 'unavailable'), b = document.getElementById('mac-b'), s = document.getElementById('mac-s'); if (!b) return;
  if (desk && desk.app) { s.textContent = 'Naudoji Mac programėlę.'; return; }
  if (st === 'available') { s.textContent = 'Atskira Mac programėlė su savo langu ir ikona.'; b.innerHTML = btn('macInstall', 'Įdiegti', { c: 'sm', x: 'type="button"' }); }
  else if (st === 'installed') { s.textContent = 'Programėlė jau įdiegta šiame kompiuteryje.'; if (desk.install.open) b.innerHTML = btn('macInstall', 'Atidaryti', { c: 'sm', x: 'type="button"' }); }
}

/* ---------- pradžia ---------- */
function start(hot) {
  setScene(); setInterval(() => setScene(), 6e5); loadLocal(); bootUI(hot);
  document.getElementById('nav').innerHTML = NAV.map(([d, i, n]) => `<button data-a="tab" data-d="${d}" class="${d === 'prog' ? 'mid' : ''}" ${d === 'prog' ? 'aria-label="Progresas"' : ''}>${ic(i)}<span>${n}</span></button>`).join('');
  dlg().addEventListener('cancel', ev => { ev.preventDefault(); closeSheet(); }); dlg().addEventListener('pointerdown', ev => { if (ev.target === dlg()) { sheetBack = null; dlg().close(); } });
  dlg().addEventListener('close', () => { document.body.appendChild(toastEl()); if (late) { late = false; render(); } });
  render(); wide = isWide(); connect(); if (OWN) { ownBoot(); if (recLoad()) recOpen(REC.s.sport); } else deskInit();
}
window.claude?.hot?.snapshot(() => uiKeep());
if (window.claude?.hot?.ready) window.claude.hot.ready(start); else start(window.claude?.hot?.data);
