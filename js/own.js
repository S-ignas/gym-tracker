'use strict';
/* Programėlė savu adresu (ne Claude lange): diegimas, duomenų perkėlimas, telefonas ir kompiuteris kartu,
   klausimai Claude ir savaiminis atsinaujinimas. Claude lange iš čia naudojamas tik duomenų supakavimas. */
const installed = () => navigator.standalone === true || matchMedia('(display-mode: standalone)').matches;
const isIOS = /iPhone|iPad|iPod/.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1), isAndroid = /Android/.test(navigator.userAgent);
const lsSet = (k, v) => { try { v == null ? localStorage.removeItem(k) : localStorage.setItem(k, v); return true; } catch (e) { return false; } };
const lsRd = k => { try { return localStorage.getItem(k); } catch (e) { return null; } };
const KINDS = ['gym', 'cardio', 'weight', 'meas', 'food', 'supp'];

/* ---------- supakavimas: visi įrašai viename tekste ---------- */
const b64 = u8 => { let s = ''; for (let i = 0; i < u8.length; i += 32768) s += String.fromCharCode.apply(null, u8.subarray(i, i + 32768)); return btoa(s); };
const un64 = s => Uint8Array.from(atob(s), c => c.charCodeAt(0));
const pipe = async (data, stream) => new Uint8Array(await new Response(new Blob([data]).stream().pipeThrough(stream)).arrayBuffer());
const snap = () => ({ cfg: S.cfg, gym: S.gym, cardio: S.cardio, weight: S.weight, meas: S.meas, food: S.food, supp: S.supp, chat: S.chat });
const packAll = async () => 'GYM1.' + b64(await pipe(JSON.stringify(snap()), new CompressionStream('gzip')));
async function unpack(txt) {
  txt = String(txt || '').trim(); const m = txt.match(/GYM1\.([A-Za-z0-9+/=\s]+)/);
  const o = JSON.parse(m ? new TextDecoder().decode(await pipe(un64(m[1].replace(/\s+/g, '')), new DecompressionStream('gzip'))) : txt);
  if (!o || typeof o !== 'object') throw new Error('bad');
  if (Array.isArray(o.strava)) return o;   // tik bėgimai ir važiavimai, pridedami prie esamų
  if (o.days && Array.isArray(o.gym) && !o.cfg) { const d = legacyDocs(o), r = { cfg: d.cfg, gym: {}, cardio: {}, weight: {}, meas: {} }; Object.entries(d).forEach(([id, x]) => { if (id.startsWith('g-')) Object.assign(r.gym, x.r); else if (id.startsWith('c-')) Object.assign(r.cardio, x.r); else if (id === 'body') { Object.assign(r.weight, x.w); Object.assign(r.meas, x.m); } }); return r; }
  KINDS.forEach(k => { if (Array.isArray(o[k])) o[k] = Object.fromEntries(o[k].map(r => [KIND[k].key(r), r])); });
  if (!o.cfg || !Array.isArray(o.cfg.days) || !o.gym) throw new Error('bad');
  return o;
}
// sulieja: laimi naujesnis įrašas, todėl tą patį galima įkelti kelis kartus ir niekas nedingsta
function mergeIn(o) {
  let n = 0, ch = false;
  if (o.cfg && Array.isArray(o.cfg.days) && (!S.cfg || (o.cfg.u || 0) > (S.cfg.u || 0))) { S.cfg = clone(o.cfg); S.cfg.goals = S.cfg.goals || {}; S.cfg.every = S.cfg.every || { weight: 7, meas: 30 }; S.cfg.keys = S.cfg.keys || clone(MEAS_KEYS); ch = true; }
  if (o.chat && Array.isArray(o.chat.msgs) && (o.chat.u || 0) > (S.chat.u || 0)) { S.chat = clone(o.chat); ch = true; }
  KINDS.forEach(k => Object.entries(o[k] || {}).forEach(([key, r]) => {
    if (!r || !(r.t > 0)) return; const mine = S[k][key]; if (mine && (mine.u || 0) >= (r.u || 0)) return;
    S[k][key] = clone(r); if (!S[k][key].u) S[k][key].u = 1; ch = true; if (!r.x) n++;
  }));
  if (ch) { bust(); saveLocalNow(); }
  return { n, ch };
}
const sums = m => `${cnt(m.gym.length, 'salės įrašas', 'salės įrašai', 'salės įrašų')}, ${cnt(m.run.length, 'bėgimas', 'bėgimai', 'bėgimų')}, ${cnt(m.ride.length, 'važiavimas', 'važiavimai', 'važiavimų')}${m.swim.length ? ', ' + cnt(m.swim.length, 'plaukimas', 'plaukimai', 'plaukimų') : ''}`;
async function takeData(txt) {
  const el = document.getElementById('own-s'), say = t => { if (el) el.textContent = t; };
  let o; try { o = await unpack(txt); } catch (e) { say(String(txt || '').trim() ? 'Čia ne programėlės duomenys. Senojoje programėlėje spausk „Kopijuoti duomenis“ ir bandyk dar kartą.' : 'Iškarpinė tuščia. Pirma nukopijuok duomenis senojoje programėlėje.'); return false; }
  if (o.strava) {
    if (!hasData()) { say('Čia tik bėgimai ir važiavimai. Pirma perkelk visą istoriją iš senosios programėlės.'); return false; }
    const n = importStrava(o.strava.filter(c => c && c.t > 0 && SP[c.sport] && c.dist > 0 && c.sec > 0)); if (dlg().open) dlg().close(); if (n) go('prog', { sec: 'all' }); toast(n ? `Pridėta: ${cnt(n, 'nauja treniruotė', 'naujos treniruotės', 'naujų treniruočių')}.` : 'Čia viskas jau yra, nieko naujo.'); return true;
  }
  const fresh = !hasData(), r = mergeIn(o), m = model(); if (!r.ch) { toast('Čia viskas jau yra, nieko naujo.'); return true; }
  if (navigator.storage && navigator.storage.persist) navigator.storage.persist().catch(() => {});
  if (dlg().open) dlg().close(); changed(); go('prog', { sec: 'all' }); toast(fresh ? `Perkelta: ${sums(m)}.` : `Pridėta naujų įrašų: ${r.n}.`);
  return true;
}

/* ---------- pirmas atidarymas ---------- */
const APP_ICON = 'icons/logo-192.png';
const iosSteps = `<ol class="steps"><li>Apačioje spausk <b>Share</b> (kvadratas su rodykle į viršų). Jei jo nematai, pirma spausk <b>tris taškus</b>.</li><li>Paslink žemyn ir rinkis <b>Add to Home Screen</b>.</li><li>Jei matai jungiklį <b>Open as Web App</b>, palik jį <b>įjungtą</b>. Išjungus atsidarys kaip paprastas puslapis.</li><li>Viršuje spausk <b>Add</b>. Ikona atsiras šalia kitų programėlių.</li></ol>`;
// Messenger, Instagram ir panašių programėlių vidinė naršyklė: iš jos į telefoną įsidėti negalima
const inApp = /FBAN|FBAV|FB_IAB|Instagram|Messenger|Line\/|Snapchat|TikTok|musical_ly|Bytedance|LinkedInApp|Twitter|; wv\)/i.test(navigator.userAgent) || (/iPhone|iPod/.test(navigator.userAgent) && !/Safari\//.test(navigator.userAgent));
const hero = (h, t) => `<img src="${APP_ICON}" alt="" width="104" height="104"><h1>${h}</h1><p>${t}</p>`;
function viewStart() {
  document.body.classList.add('first'); const br = isIOS ? 'Safari' : 'Chrome', link = btn('ownLink', 'Kopijuoti nuorodą', { c: inApp ? 'pri' : '' });
  if (!installed() && (isIOS || isAndroid) && !ui.here) {
    if (inApp) return `<div class="first">${hero('Atidaryk per ' + br, 'Čia, kitos programėlės viduje, Gym Tracker į telefoną neįsidės.')}
    <section><ol class="steps"><li>Spausk <b>Kopijuoti nuorodą</b>.</li><li>Atidaryk <b>${br}</b> ir įklijuok ją viršuje arba apačioje, adreso laukelyje.</li></ol><div class="cta">${link}</div></section>
    <button class="lk" data-a="ownHere">Tik pasižiūrėti čia</button></div>`;
    return `<div class="first">${hero('Gym Tracker', 'Įsidėk į telefoną, ir atsidarys per visą ekraną, kaip bet kuri kita programėlė.')}
    <section>${isIOS ? iosSteps : `<ol class="steps"><li>Spausk naršyklės meniu, <b>tris taškus</b> viršuje.</li><li>Rinkis <b>Install app</b> arba <b>Add to Home screen</b>.</li></ol>${prompt_ ? `<div class="cta">${btn('ownInstall', 'Įdiegti', { c: 'pri' })}</div>` : ''}`}<p class="how">Paskui atidaryk iš naujos ikonos ir spausk „Pradėti“.</p></section>
    <button class="lk" data-a="ownLink">Neranda? Nukopijuok nuorodą ir atidaryk per ${br}</button><button class="lk" data-a="ownHere">Naudoti naršyklėje</button></div>`;
  }
  return `<div class="first">${hero('Gym Tracker', 'Salė, bėgimas, dviratis ir plaukimas vienoje vietoje. Įrašai lieka tik tavo įrenginyje.')}
    <div class="cta go1">${btn('ownEmpty', 'Pradėti', { c: 'pri' })}</div>
    <details class="have"><summary>Jau turiu įrašų${ic('down1')}</summary><div class="hv"><p class="mut">Senojoje programėlėje ar kitame telefone: Nustatymai, Duomenys, kopijuoti. Tada grįžk čia.</p>
    <div class="cta">${btn('ownPaste', 'Įklijuoti duomenis', {})}</div><p class="live" id="own-s" role="status"></p>
    <div class="alt"><label class="lk fileb"><input type="file" id="own-f" accept=".json,.txt,application/json,text/plain">Įkelti iš failo</label><button class="lk" data-a="ownJoin">Prijungti prie kito įrenginio</button><a class="lk" href="${APP_URL}" target="_blank" rel="noopener">Mano senoji programėlė Claude</a></div></div></details></div>`;
}
let prompt_ = null; if (OWN) addEventListener('beforeinstallprompt', ev => { ev.preventDefault(); prompt_ = ev; if (!hasData()) render(); });

/* ---------- telefonas ir kompiuteris kartu: užrakinta kopija tavo GitHub paskyroje ---------- */
const GH = 'https://api.github.com', FILE = 'gym-tracker.txt', CL = { cfg: null, tag: '', busy: false, again: false, t: 0, at: +lsRd('gt2-sync-at') || 0, err: '' };
try { CL.cfg = JSON.parse(lsRd('gt2-sync') || 'null'); } catch (e) {}
const TOKEN_URL = 'https://github.com/settings/tokens/new?description=Gym%20Tracker&scopes=gist';
async function gh(path, o = {}) {
  const r = await fetch(GH + path, { method: o.m || 'GET', cache: 'no-store', headers: { Accept: 'application/vnd.github+json', Authorization: 'Bearer ' + (o.token || CL.cfg.token), ...(o.tag ? { 'If-None-Match': o.tag } : {}), ...(o.body ? { 'Content-Type': 'application/json' } : {}) }, body: o.body ? JSON.stringify(o.body) : undefined });
  if (r.status === 304) return { same: true }; if (!r.ok) { const e = new Error('gh'); e.status = r.status; throw e; } return { tag: r.headers.get('etag') || '', data: await r.json() };
}
const aes = k => crypto.subtle.importKey('raw', un64(k), 'AES-GCM', false, ['encrypt', 'decrypt']);
async function lock(k) { const iv = crypto.getRandomValues(new Uint8Array(12)), c = new Uint8Array(await crypto.subtle.encrypt({ name: 'AES-GCM', iv }, await aes(k), await pipe(JSON.stringify(snap()), new CompressionStream('gzip')))), out = new Uint8Array(12 + c.length); out.set(iv); out.set(c, 12); return 'GYMX1.' + b64(out); }
async function unlock(k, txt) { const u = un64(txt.replace(/^GYMX1\./, '').trim()), p = await crypto.subtle.decrypt({ name: 'AES-GCM', iv: u.subarray(0, 12) }, await aes(k), u.subarray(12)); return JSON.parse(new TextDecoder().decode(await pipe(p, new DecompressionStream('gzip')))); }
// ar čia yra ko nors, ko kopijoje dar nėra
const ahead = o => !o || (S.cfg && (S.cfg.u || 0) > ((o.cfg && o.cfg.u) || 0)) || (S.chat.u || 0) > ((o.chat && o.chat.u) || 0) || KINDS.some(k => Object.entries(S[k]).some(([key, r]) => (r.u || 0) > ((o[k] && o[k][key] && o[k][key].u) || 0)));
let last_ = null;
async function cloud() {
  if (!CL.cfg) { S.dirty = {}; setSync('local'); return; }
  if (CL.busy) { CL.again = true; return; } CL.busy = true; clearTimeout(CL.t); if (Object.keys(S.dirty).length) setSync('saving');
  try {
    const g = await gh('/gists/' + CL.cfg.id, { tag: CL.tag }); let diff = false;
    if (!g.same) { const f = g.data.files[FILE]; if (f) { const txt = f.truncated ? await (await fetch(f.raw_url, { cache: 'no-store' })).text() : f.content; last_ = await unlock(CL.cfg.key, txt); diff = mergeIn(last_).ch; } CL.tag = g.tag; }
    const stamp = { ...S.dirty };
    if (hasData() && ahead(last_)) { const now = clone(snap()), body = { files: { [FILE]: { content: await lock(CL.cfg.key) } } }; const r = await gh('/gists/' + CL.cfg.id, { m: 'PATCH', body }); last_ = now; CL.tag = r.tag; }
    Object.keys(stamp).forEach(k => { if (S.dirty[k] === stamp[k]) delete S.dirty[k]; }); saveLocal();
    CL.err = ''; CL.at = Date.now(); lsSet('gt2-sync-at', String(CL.at)); retry = 0; setSync('ok'); if (diff) onData();
  } catch (e) { CL.err = e.status === 401 || e.status === 403 ? 'key' : e.status === 404 ? 'gone' : e.name === 'OperationError' ? 'code' : ''; retry++; setSync(CL.err ? 'badkey' : 'offline'); }
  CL.busy = false;
  if (CL.again || Object.keys(S.dirty).length && !CL.err) { CL.again = false; cloudSoon(retry ? Math.min(60000, 5000 * retry) : 1500); } else if (!CL.err) cloudSoon(45000);
}
function cloudSoon(ms) { clearTimeout(CL.t); if (!CL.cfg) { cloud(); return; } CL.t = setTimeout(() => { if (!document.hidden) cloud(); }, ms); }
async function cloudOn(txt) {
  txt = String(txt || '').trim(); const st = document.getElementById('own-s'), say = t => { if (st) st.textContent = t; }; if (!txt) { say('Pirma įklijuok kodą.'); return false; }
  say('Jungiuosi…');
  try {
    let c; const m = txt.match(/GYMS1\.([A-Za-z0-9+/=]+)/);
    if (m) { c = JSON.parse(atob(m[1])); const g = await gh('/gists/' + c.id, { token: c.token }); mergeIn(await unlock(c.key, g.data.files[FILE].content)); }
    else {
      if (!/^(gh[a-z]_|github_pat_)\w{20,}$/.test(txt)) { say('Kodas neatrodo teisingas. GitHub kodas prasideda „ghp_“.'); return false; }
      if (!hasData()) { say('Pirma perkelk duomenis.'); return false; }
      const key = b64(crypto.getRandomValues(new Uint8Array(32))), g = await gh('/gists', { token: txt, m: 'POST', body: { description: 'Gym Tracker: užrakinta duomenų kopija', public: false, files: { [FILE]: { content: await lock(key) } } } }); c = { token: txt, id: g.data.id, key };
    }
    CL.cfg = c; CL.tag = ''; last_ = null; lsSet('gt2-sync', JSON.stringify(c)); if (dlg().open) dlg().close(); setSync('saving'); await cloud(); go('prog', { sec: 'all' }); toast(m ? 'Prijungta. Duomenys čia.' : 'Įjungta'); if (!m) sheetSync(); return true;
  } catch (e) { say(e.status === 401 ? 'GitHub šio kodo nepriėmė. Nukopijuok jį iš naujo.' : e.status === 403 || e.status === 404 ? 'Kodui trūksta leidimo „gist“. Sukurk naują per nuorodą viršuje.' : e.status ? 'GitHub dabar neatsako. Bandyk po minutės.' : e instanceof TypeError ? 'Nėra interneto ryšio.' : 'Kodas neteisingas arba nukopijuotas ne visas.'); return false; }
}
const syncCode = () => 'GYMS1.' + btoa(JSON.stringify(CL.cfg));

/* ---------- klausimai Claude: atsidaro Claude programėlė su paruoštu klausimu ir duomenų santrauka ---------- */
function brief(q) {
  const m = model(), now = Date.now(), out = [], sx = l => l.sets.map(s => `${lt(s[0])}x${s[1]}${s[2] ? ` (${s[2].slice(0, 40)})` : ''}`).join(', '), nq = norm(q), LIM = 3300; let len = 0;
  const add = t => { if (!t || len + t.length > LIM) return false; out.push(t); len += t.length + 1; return true; };
  add(`Šiandien ${isoD(now)}. Programa: ${S.cfg.days.map(d => d.name).join(', ')}. Tikslai per savaitę: salė ${S.cfg.goals.gym || '-'} k., bėgimas ${S.cfg.goals.run || '-'} km, dviratis ${S.cfg.goals.ride || '-'} km, plaukimas ${S.cfg.goals.swim || '-'} km.`);
  const G = [...m.groups.values()].filter(g => g.logs.length && nq.includes(norm(g.name))).sort((a, b) => b.name.length - a.name.length)[0];
  if (G) add(`${G.name}, visa istorija (naujausia pirma): ` + G.logs.slice(-22).reverse().map(l => `${isoD(l.t)} ${sx(l)}`).join('; '));
  const T = trends(91).map(({ g, tr }) => `${g.name} ${tr.pct > 0 ? '+' : ''}${lt(tr.pct, 0)}%`).join(', '); if (T) add('Jėgos pokytis per 3 mėn.: ' + T);
  SPK.forEach(k => { const L = m[k]; if (!L.length) return; const mon = new Map(); L.filter(c => c.t > now - 190 * DAY).forEach(c => { const o = mon.get(isoD(c.t).slice(0, 7)) || { n: 0, km: 0 }; o.n++; o.km += c.dist; mon.set(isoD(c.t).slice(0, 7), o); }); add(`${SP[k].name}: ${[...mon].map(([a, o]) => `${a} ${o.n} k. ${lt(o.km, k === 'swim' ? 1 : 0)} km`).join(', ')}. Paskutiniai: ${L.slice(-5).reverse().map(c => `${isoD(c.t)} ${kmF(k, c.dist)} ${hms(c.sec)}`).join('; ')}`); });
  if (m.weight.length) add('Svoris: ' + m.weight.slice(-5).map(w => `${isoD(w.t)} ${lt(w.kg)} kg`).join(', '));
  const FD = [...new Set(m.food.filter(f => f.t > now - 14 * DAY && !sameDay(f.t, now)).map(f => day0(f.t)))].map(d => foodSum(foodOn(d))); if (FD.length) add(`Mityba per 14 d. (įrašyta dienų: ${FD.length}): vid. ${Math.round(FD.reduce((a, x) => a + x[0], 0) / FD.length)} kcal, ${Math.round(FD.reduce((a, x) => a + x[1], 0) / FD.length)} g baltymų.${foodGoal().kcal ? ` Tikslas ${foodGoal().kcal} kcal.` : ''}${suppList().length ? ' Papildai: ' + suppList().map(s => s.name).join(', ') + '.' : ''}`);
  const D = [...sessionsByDay().values()].filter(d => d.gym.length).sort((a, b) => b.t - a.t).slice(0, 14); if (D.length) out.push('Treniruotės salėje:');
  for (const d of D) if (!add(`${isoD(d.t)} ${gymName(d.gym)}: ` + d.gym.map(l => `${(exOf(l.ex) || {}).name} ${sx(l)}`).join('; '))) break;
  return out.join('\n');
}
const askText = q => `${q}\n\nAtsakyk lietuviškai, trumpai ir konkrečiai, remkis skaičiais. 80x8 reiškia 80 kg ir 8 kartus.\n\nMano treniruočių duomenys:\n${brief(q)}`;
const claudeUrl = t => 'https://claude.ai/new?q=' + encodeURIComponent(t);
const openOut = u => { const a = document.createElement('a'); a.href = u; a.target = '_blank'; a.rel = 'noopener'; document.body.appendChild(a); a.click(); a.remove(); };
function askOut(q) { q = q.trim(); if (!q) { toast('Parašyk klausimą.'); return; } const c = fromWords(q); if (c) { confirmCard(c); return; } ui.cd = ''; if (ui.tab === 'chat') render(); openOut(claudeUrl(askText(q))); }
function viewAsk() {
  return head('Klausk apie savo treniruotes.', '', 'Claude', `<button class="ib gl" data-a="tab" data-d="prog" aria-label="Uždaryti">${ic('x')}</button>`) + `<div class="chat"><div class="intro"><p>Klausimas atsidarys Claude kartu su tavo naujausiais skaičiais. Tau liks paspausti siųsti.</p><p>Čia gali ir įrašyti treniruotę savais žodžiais, pvz. „nubėgau 8 km per 44 min“ arba „svoris 78,4“.</p><ul>${suggest().map(q => `<li><button data-a="askq" data-d="${esc(q)}">${esc(q)}</button></li>`).join('')}<li><button data-a="modsOpen">Pakeisti programėlę</button></li></ul></div></div>
    <div class="compose"><div class="cbox"><textarea id="q" rows="1" placeholder="Klausk apie treniruotes" enterkeyhint="send" aria-label="Klausimas">${esc(ui.cd || '')}</textarea><button class="ib go" data-a="send" aria-label="Klausti Claude">${ic('send')}</button></div></div>`;
}

/* ---------- įrašas savais žodžiais, be interneto ---------- */
const N_ = '(\\d+(?:[.,]\\d+)?)';
function fromWords(t) {
  const s = ' ' + t.toLowerCase().replace(/\s+/g, ' ') + ' ', n = x => parseFloat(String(x).replace(',', '.')); let d = isoD(Date.now()); if (/užvakar/.test(s)) d = isoD(addDays(Date.now(), -2)); else if (/vakar(?!e|o|in)/.test(s)) d = isoD(addDays(Date.now(), -1)); const iso = s.match(/\d{4}-\d\d-\d\d/); if (iso) d = iso[0];
  if (/\?| (?:kaip|kodėl|kiek|ar) /.test(s)) return null;
  try {
    const sw = /plauk/.test(s), mt = sw && s.match(/(\d[\d ]*) ?m(?:etr\S*)?(?= )/); let km = s.match(new RegExp(N_ + ' ?km\\b')); if (!km && mt) km = [mt[0], String(+mt[1].replace(/ /g, '') / 1000)]; const ride = /važ|dvira|mynia|bike|ride/.test(s), run = /bėg|run/.test(s);
    if (km && (ride || run || true)) {
      const r = s.replace(km[0], ' '), a = r.match(/(\d{1,2}):(\d\d):(\d\d)/), b = r.match(/(\d{1,3}):(\d\d)(?!:)/), h = r.match(new RegExp(N_ + ' ?(?:h|val)')), m = r.match(new RegExp(N_ + ' ?min')), sec = r.match(/(\d{1,2}) ?(?:s|sek)\b/);
      let mins = a ? +a[1] * 60 + +a[2] + a[3] / 60 : h || m ? (h ? n(h[1]) * 60 : 0) + (m ? n(m[1]) : 0) + (sec ? sec[1] / 60 : 0) : b ? (ride && +b[1] < 10 ? +b[1] * 60 + +b[2] : +b[1] + b[2] / 60) : 0;
      if (!mins) return null; const v = n(km[1]) / (mins / 60); return makeCard({ tipas: sw ? 'plaukimas' : ride || (!run && v > 21) ? 'dviratis' : 'begimas', km: n(km[1]), minutes: mins, data: d });
    }
    const sets = [...s.matchAll(new RegExp(N_ + ' ?(?:kg)? ?[x×*] ?(\\d{1,3})\\b', 'g'))];
    if (sets.length) { const nm = s.slice(0, sets[0].index + 1).replace(/šiandien|vakar|užvakar|padariau|dariau|[:,]/g, ' ').trim(); if (!nm || !findEx(nm)) return null; return makeCard({ tipas: 'pratimas', pratimas: nm, setai: sets.map(x => ({ kg: n(x[1]), kartai: +x[2] })), data: d }); }
    const kg = s.match(new RegExp('(?:sver|svor)[^\\d]*' + N_)); if (kg) return makeCard({ tipas: 'svoris', kg: n(kg[1]), data: d });
  } catch (e) {}
  return null;
}
let card_ = null;
function confirmCard(c) { card_ = c; openSheet('Įrašyti?', `<p class="cfm">${ic({ cardio: c.rec.sport, weight: 'scale', gym: 'gym' }[c.kind])}<b>${esc(cap(c.txt))}</b></p><div class="cta">${btn('cfmOk', 'Įrašyti', { c: 'pri', x: 'type="button"' })}</div>`, { n: 'cfm' }); }

/* ---------- langai ---------- */
function sheetMove() {   // senojoje programėlėje: nukopijuoja viską naujajai
  openSheet('Nauja programėlė', `<p class="mut">Ji su savo ikona, atsidaro per visą ekraną ir veikia be interneto. Perkelk duomenis vieną kartą ir toliau naudok ją.</p>
    <ol class="steps"><li><b>Nukopijuok duomenis.</b> Mygtukas čia pat.</li><li><b>Atidaryk naująją per Safari</b> ir įsidėk į telefoną: Share, tada Add to Home Screen.</li><li><b>Atidaryk ją iš ikonos</b> ir spausk „Įklijuoti“.</li></ol>
    <div class="cta">${btn('moveCopy', 'Kopijuoti duomenis', { c: 'pri', x: 'type="button" disabled id="mv-c"' })}<a class="btn" href="${OWN_URL}" target="_blank" rel="noopener">Atidaryti naująją</a></div><p class="live" id="own-s" role="status">Ruošiu…</p>
    <label class="fl">Naujosios adresas<input class="in" id="app-url" readonly value="${OWN_URL}"></label>${btn('copyUrl', 'Kopijuoti adresą', { c: 'gh', x: 'type="button"' })}`, { n: 'phone' });
  packAll().then(t => { pack_ = t; const b = document.getElementById('mv-c'), s = document.getElementById('own-s'); if (b) b.disabled = false; if (s) s.textContent = `Paruošta: ${sums(model())}.`; }).catch(() => { const s = document.getElementById('own-s'); if (s) s.textContent = 'Paruošti nepavyko. Nustatymuose spausk „JSON“ ir naujojoje rinkis „Įkelti iš failo“.'; });
}
let pack_ = '';
function sheetSync() {
  if (CL.cfg) return openSheet('Telefonas ir kompiuteris', `<p class="mut">${{ key: 'GitHub kodas nebegalioja. Atjunk ir prijunk su nauju kodu, duomenys čia liks.', gone: 'Kopijos GitHub paskyroje nebėra. Atjunk ir įjunk iš naujo, duomenys čia liks.', code: 'Kopijos atrakinti nepavyko. Atjunk ir prijunk iš naujo.' }[CL.err] || `Įjungta. Paskutinį kartą suderinta ${CL.at ? new Date(CL.at).toLocaleString('lt-LT', { month: 'long', day: 'numeric', hour: '2-digit', minute: '2-digit' }) : 'dar nebuvo'}.`}</p>
    <h3>Kitas įrenginys</h3><ol class="steps"><li>Čia spausk <b>Kopijuoti prijungimo kodą</b>.</li><li>Kitame įrenginyje atidaryk programėlę ir rinkis <b>Jau naudoju kitame įrenginyje</b>. Jei iPhone ir Mac naudoja tą pačią Apple paskyrą, kodą ten galėsi iškart įklijuoti.</li></ol><p class="how">Išsisaugok šį kodą ir užrašuose: pametus telefoną, be jo kopijos neatrakinsi. Niekam kitam jo nesiųsk.</p>
    <div class="cta">${btn('syncCopy', 'Kopijuoti prijungimo kodą', { c: 'pri', x: 'type="button"' })}${btn('syncOff', 'Atjungti šį įrenginį', { c: 'gh', x: 'type="button"' })}</div>`, { n: 'phone' });
  openSheet('Telefonas ir kompiuteris', `<p class="mut">Dabar įrašai laikomi tik čia. Įjungus, jie bus ir kitame įrenginyje. Kopija laikoma tavo GitHub paskyroje užrakinta, atidaro tik tavo kodas.</p>
    <ol class="steps"><li>Atidaryk <a href="${TOKEN_URL}" target="_blank" rel="noopener">GitHub puslapį</a>. „Expiration“ rinkis <b>No expiration</b>, apačioje spausk <b>Generate token</b>.</li><li>Nukopijuok kodą, kuris prasideda <b>ghp_</b>.</li><li>Įklijuok čia.</li></ol>
    <label class="fl">Kodas<input class="in" id="own-k" type="password" autocomplete="off" autocapitalize="off" spellcheck="false" placeholder="ghp_…"></label><div class="cta">${btn('syncOn', 'Įjungti', { c: 'pri', x: 'type="button"' })}</div><p class="live" id="own-s" role="status"></p>`, { n: 'phone' });
}
function sheetJoin() { openSheet('Prijungti šį įrenginį', `<p class="mut">Kitame įrenginyje: Nustatymai, „Telefonas ir kompiuteris“, „Kopijuoti prijungimo kodą“.</p><label class="fl">Prijungimo kodas<textarea class="in ta" id="own-k" rows="3" autocapitalize="off" spellcheck="false" placeholder="GYMS1…"></textarea></label><div class="cta">${btn('syncOn', 'Prijungti', { c: 'pri', x: 'type="button"' })}</div><p class="live" id="own-s" role="status"></p>`, { n: 'phone' }); }
function sheetData() {
  openSheet('Duomenys', `<ul class="setl"><li>${ic('file')}<div><b>Atsarginė kopija</b><span>Visi įrašai viename faile</span></div><span class="two">${btn('expJson', 'JSON', { c: 'sm', x: 'type="button"' })}${btn('expCsv', 'CSV', { c: 'sm', x: 'type="button"' })}</span></li>
    <li>${ic('phone')}<div><b>Kopijuoti viską</b><span>Perkelti į kitą įrenginį ar naują ikoną</span></div>${btn('moveCopy', 'Kopijuoti', { c: 'sm', x: 'type="button" disabled id="mv-c"' })}</li>
    <li>${ic('up')}<div><b>Įklijuoti</b><span>Pridės tik tai, ko čia dar nėra</span></div>${btn('ownPaste', 'Įklijuoti', { c: 'sm', x: 'type="button"' })}</li><li>${ic('file')}<div><b>Iš failo</b><span>JSON kopija</span></div><label class="btn sm fileb"><input type="file" id="own-f" accept=".json,.txt,application/json,text/plain">Įkelti</label></li></ul><p class="live" id="own-s" role="status"></p>`, { n: 'data', back: () => sheetSettings() });
  packAll().then(t => { pack_ = t; const b = document.getElementById('mv-c'); if (b) b.disabled = false; }).catch(() => {});
}
function sheetPaste() { openSheet('Įklijuoti duomenis', `<p class="mut">Palaikyk pirštą lauke, rinkis Paste ir spausk „Perkelti“.</p><label class="fl">Nukopijuoti duomenys<textarea class="in ta" id="own-t" rows="4" spellcheck="false"></textarea></label><div class="cta">${btn('ownTake', 'Perkelti', { c: 'pri', x: 'type="button"' })}</div><p class="live" id="own-s" role="status"></p>`, { n: 'phone', focus: '#own-t' }); }

const ownA = {
  ownHere: () => { ui.here = 1; render(); }, ownLink: () => copy(OWN_URL, 'Nuoroda nukopijuota'), ownJoin: () => sheetJoin(), syncOpen: () => sheetSync(), dataOpen: () => sheetData(), moveOpen: () => sheetMove(),
  ownEmpty: () => { S.cfg = legacyCfg({ days: [{ id: 'a', name: 'A diena', ex: [] }] }); putCfg(); go('gym', { edit: true }); },
  ownPaste: async () => { let t = null; try { t = await navigator.clipboard.readText(); } catch (e) {} if (t == null) sheetPaste(); else await takeData(t); },
  ownTake: () => takeData(V('own-t')), ownInstall: async () => { if (prompt_) { prompt_.prompt(); prompt_ = null; } },
  syncOn: el => { el.disabled = true; cloudOn(V('own-k')).then(ok => { if (!ok) el.disabled = false; }); }, syncCopy: () => copy(syncCode(), 'Kodas nukopijuotas'),
  syncOff: () => { const c = CL.cfg; CL.cfg = null; CL.err = ''; lsSet('gt2-sync', null); clearTimeout(CL.t); setSync('local'); dlg().close(); render(); toast('Atjungta. Įrašai čia liko.', () => { CL.cfg = c; lsSet('gt2-sync', JSON.stringify(c)); cloud(); }); },
  moveCopy: () => copy(pack_, OWN ? 'Nukopijuota. Kitoje programėlėje spausk „Įklijuoti“.' : 'Nukopijuota. Dabar atidaryk naująją ir spausk „Įklijuoti“.'),
  cfmOk: () => { const c = card_; card_ = null; if (!c) return; const un = saveCard(c); dlg().close(); render(); toast('Įrašyta', un); },
  part: el => { const k = el.dataset.d, on = !look().hide.includes(k); S.cfg.mods = mods().filter(m => m.id !== 'part-' + k); if (on === !look().hide.includes(k)) S.cfg.mods = S.cfg.mods.concat([{ id: 'part-' + k, t: Date.now(), txt: (on ? 'Paslėpta: ' : 'Rodoma: ') + HOME_N[k], ...(on ? { hide: [k] } : { show: [k] }) }]); putCfg(); render(); el.setAttribute('aria-pressed', String(!on)); },
  modOut: () => { const t = V('mod-q'); if (!t) { toast('Parašyk, ką pakeisti.'); return; } dlg().close(); openOut(bigUrl(t)); }, reload: () => location.reload()
};
if (typeof document !== 'undefined') document.addEventListener('change', async ev => { const i = ev.target; if (i.id !== 'own-f' || !i.files[0]) return; const t = await i.files[0].text(); i.value = ''; takeData(t); });

/* ---------- atsinaujina pati: atidarius parsiunčiama nauja versija ir iškart įsijungia; jei tuo metu kažką rašai, palaukia ---------- */
let fresh_ = false, born = Date.now();
function ownBoot() {
  if (!('serviceWorker' in navigator) || !/^https:$/.test(location.protocol) && location.hostname !== 'localhost') return;
  const idle = () => !typing() && !dlg().open && !recOn() && ui.tab !== 'rec';
  navigator.serviceWorker.addEventListener('message', ev => { if (!ev.data || ev.data.k !== 'nauja') return; fresh_ = true; if (Date.now() - born < 6000 && idle()) location.reload(); else { const el = toastEl(); toast('Programėlė atsinaujino'); el.innerHTML += '<button data-a="reload">Įjungti</button>'; clearTimeout(toastT); toastT = setTimeout(() => el.classList.remove('on'), 9000); } });
  const check = () => navigator.serviceWorker.ready.then(r => { r.update().catch(() => {}); r.active && r.active.postMessage({ k: 'tikrink' }); }).catch(() => {});
  navigator.serviceWorker.register('sw.js').then(check).catch(() => {});
  document.addEventListener('visibilitychange', () => { if (document.hidden) return; if (fresh_ && idle()) { location.reload(); return; } born = Date.now(); check(); });
}
