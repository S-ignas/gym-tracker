'use strict';
/* ---------------------------------------------------------------
   Duomenys: vietinė kopija šiame įrenginyje + Claude duomenų bazė.
   Kiekvienas įrašas saugomas atskirai (raktas -> įrašas su laiku "u"),
   todėl telefonas ir kompiuteris vienas kito duomenų neperrašo.
   Dokumentai kolekcijoje data/users/<id>:
     cfg            programa, tikslai, nustatymai
     g-YYYY-MM      salės įrašai        { r: { key: rec } }
     c-YYYY         bėgimas ir dviratis { r: { key: rec } }
     body           svoris ir apimtys   { w: {...}, m: {...} }
     chat           pokalbis su Claude
     tracker        senoji versija: tik skaitoma, niekada nekeičiama
   --------------------------------------------------------------- */
const OWN = 'own' in document.documentElement.dataset;   // true: programėlė savu adresu, false: atidaryta Claude lange
const OWN_URL = 'https://s-ignas.github.io/gym-tracker/';
const LS = 'gt2', LS_OLD = 'training-log-v1';
const S = { cfg: null, gym: {}, cardio: {}, weight: {}, meas: {}, food: {}, supp: {}, chat: { u: 0, msgs: [] }, dirty: {} };

const MEAS_KEYS = [
  { id: 'chest', name: 'Krūtinė', hint: 'per plačiausią vietą, ramiai iškvėpus' },
  { id: 'waist', name: 'Juosmuo', hint: 'ties bamba, neįtraukus pilvo' },
  { id: 'hips', name: 'Klubai', hint: 'per plačiausią sėdmenų vietą' },
  { id: 'arm', name: 'Žastas', hint: 'įtemptas, per storiausią vietą' },
  { id: 'thigh', name: 'Šlaunis', hint: 'stovint, per storiausią vietą' },
  { id: 'calf', name: 'Blauzda', hint: 'stovint, per storiausią vietą' }
];
const OLD_MEAS = { Waist: 'waist', Chest: 'chest', Arm: 'arm', Thigh: 'thigh', Calf: 'calf' };

const KIND = {
  gym: { key: r => r.t + '_' + r.ex, doc: r => 'g-' + new Date(r.t).toISOString().slice(0, 7), f: 'r' },
  cardio: { key: r => r.t + '_' + r.sport, doc: r => 'c-' + new Date(r.t).toISOString().slice(0, 4), f: 'r' },
  weight: { key: r => String(r.t), doc: () => 'body', f: 'w' },
  meas: { key: r => String(r.t), doc: () => 'body', f: 'm' },
  food: { key: r => String(r.t), doc: r => 'f-' + new Date(r.t).toISOString().slice(0, 7), f: 'r' },
  supp: { key: r => isoD(r.t) + '_' + r.s, doc: r => 'f-' + new Date(r.t).toISOString().slice(0, 7), f: 's' }
};
const clone = o => JSON.parse(JSON.stringify(o));
const uid = () => Math.random().toString(36).slice(2, 9);

/* ---------- senos versijos duomenų perkėlimas ---------- */
const looksBodyweight = n => /pull\s*-?\s*up|chin\s*-?\s*up|\bdips?\b|prisitrauk|lygiagret/i.test(n);
function legacyCfg(old) {
  const used = new Set((old.gym || []).map(l => l.ex));
  const ex = e => {
    const o = { id: e.id, name: e.name, inc: e.inc > 0 ? e.inc : 2.5, min: e.repMin || 6, max: e.repMax || 12, sets: e.sets || 2 };
    if (e.stack && e.stack.length) o.stack = e.stack.slice();
    if (e.start) o.start = e.start;
    if (e.bw || looksBodyweight(e.name)) o.bw = true;
    return o;
  };
  // tušti "New exercise" likučiai: senoje versijoje ištrynimo mygtukas neveikė
  const junk = e => /^new exercise$/i.test(e.name) && !used.has(e.id);
  return {
    v: 1, u: 1,
    days: (old.days || []).map(d => ({ id: d.id, name: d.name, ex: d.ex.filter(e => !junk(e)).map(ex) })),
    archive: (old.archive || []).map(e => ({ ...ex(e), day: e.day || '' })),
    goals: { gym: 4, run: null, ride: null, swim: null }, every: { weight: 7, meas: 30 }, keys: clone(MEAS_KEYS)
  };
}
function legacyRecords(old) {
  const out = { gym: [], cardio: [], weight: [], meas: [] };
  (old.gym || []).forEach(l => {
    const r = { t: l.t, ex: l.ex, sets: (l.sets && l.sets.length ? l.sets : [[l.w, l.r]]).map(s => s.slice()), u: 1 };
    if (l.note) r.note = l.note;
    if (l.ord) r.ord = l.ord;
    if (l.hist) r.hist = true;
    if (!l.sets && l.n) r.n = l.n;
    out.gym.push(r);
  });
  (old.cardio || []).forEach(c => {
    if (c.sport !== 'run' && c.sport !== 'bike') return;
    const r = { ...c, u: 1 }; if (r.sport === 'bike') r.sport = 'ride';
    out.cardio.push(r);
  });
  const b = old.body || {};
  (b.weight || []).forEach(w => out.weight.push({ ...w, u: 1 }));
  (b.meas || []).forEach(m => {
    const vals = {}; Object.entries(m.vals || {}).forEach(([k, v]) => { vals[OLD_MEAS[k] || k] = v; });
    out.meas.push({ t: m.t, vals, u: 1 });
  });
  return out;
}
// visi dokumentai, į kuriuos virsta senoji būsena (naudojama ir tikrinant perkėlimą)
function legacyDocs(old) {
  const docs = { cfg: legacyCfg(old) }, recs = legacyRecords(old);
  Object.entries(recs).forEach(([k, list]) => list.forEach(r => {
    const K = KIND[k], id = K.doc(r); docs[id] = docs[id] || {}; docs[id][K.f] = docs[id][K.f] || {}; docs[id][K.f][K.key(r)] = r;
  }));
  return docs;
}

/* ---------- vietinė kopija ---------- */
function loadLocal() {
  try { const s = JSON.parse(localStorage.getItem(LS) || 'null'); if (s && s.gym) Object.assign(S, s); } catch (e) {}
}
let lsTimer = null;
function saveLocal() {
  clearTimeout(lsTimer);
  lsTimer = setTimeout(saveLocalNow, 120);
}
let noRoom = 0;   // telefonas programėlei duoda apie 5 MB; jei nebetelpa, pasakom, o ne tyliai prarandam
function saveLocalNow() { try { localStorage.setItem(LS, JSON.stringify(S)); noRoom = 0; } catch (e) { if (S.cfg && !noRoom && typeof toast === 'function') { noRoom = 1; toast('Telefone baigėsi vieta įrašams. Nustatymuose išsisaugok atsarginę kopiją.'); } } }

/* ---------- keitimai ---------- */
function put(kind, rec) {
  const k = KIND[kind].key(rec);
  rec.u = Math.max(Date.now(), (S[kind][k]?.u || 0) + 1);
  S[kind][k] = rec; S.dirty[kind + '|' + k] = rec.u;
  changed();
  return k;
}
// grąžina funkciją, kuri atšaukia ištrynimą
function del(kind, key) {
  const old = S[kind][key]; if (!old || old.x) return () => {};
  const copy = clone(old);
  S[kind][key] = { t: old.t, ...(old.ex ? { ex: old.ex } : {}), ...(old.sport ? { sport: old.sport } : {}), ...(old.s ? { s: old.s } : {}), x: 1, u: Math.max(Date.now(), old.u + 1) };
  S.dirty[kind + '|' + key] = S[kind][key].u; changed();
  return () => { delete copy.x; put(kind, { ...copy, x: 0 }); };
}
function putCfg() { S.cfg.u = Math.max(Date.now(), S.cfg.u + 1); S.dirty.cfg = S.cfg.u; changed(); }
function putChat() {
  S.chat.msgs = S.chat.msgs.slice(-40);
  S.chat.u = Date.now(); S.dirty.chat = S.chat.u; saveLocal(); flushSoon();
}
function changed() { bust(); saveLocal(); flushSoon(); }

/* ---------- sinchronizacija ---------- */
let col = null, serverSeen = false, flushing = false, flushTimer = null, retry = 0;
const known = new Set(), seenDocs = new Map();
const sync = { state: 'connecting' };   // connecting | ok | saving | offline | none | slow | local | badkey
function setSync(s) { if (sync.state !== s) { sync.state = s; window.onSync && onSync(); } }
const hasData = () => !!S.cfg;

async function connect() {
  if (OWN) { cloud(); return; }
  if (!window.claude || !claude.use) { setSync('none'); return; }
  let db = null, id = null;
  try {
    const [d, user] = await Promise.all([claude.use('db'), claude.use('user')]);
    db = d; id = user ? await user.id() : null;
  } catch (e) {}
  if (!db || !id) { setSync('none'); return; }
  col = db.collection('data/users/' + id);
  const slow = setTimeout(() => { if (!serverSeen) setSync('slow'); }, 10000);
  col.onSnapshot(snap => {
    const live = !snap.metadata.fromCache;
    let diff = false;
    const byId = {};
    snap.docs.forEach(d => {
      byId[d.id] = d; if (live) known.add(d.id);
      if (seenDocs.get(d.id) === d) return;
      seenDocs.set(d.id, d);
      if (d.id !== 'tracker') diff = ingest(d.id, d.data()) || diff;
    });
    if (live) {
      clearTimeout(slow);
      if (!serverSeen) { serverSeen = true; diff = adoptLegacy(byId.tracker && byId.tracker.data()) || diff; }
      if (!Object.keys(S.dirty).length) setSync('ok');
    }
    if (diff) { bust(); saveLocal(); window.onData && onData(); }
    if (live) flushSoon(50);
  }, () => { clearTimeout(slow); setSync('offline'); });
}
function ingest(id, data) {
  let diff = false;
  if (id === 'cfg') {
    if (!S.cfg || data.u > S.cfg.u) { S.cfg = clone(data); delete S.dirty.cfg; diff = true; }
    return diff;
  }
  if (id === 'chat') {
    if ((data.u || 0) > (S.chat.u || 0)) { S.chat = clone(data); delete S.dirty.chat; diff = true; }
    return diff;
  }
  const take = (kind, map) => Object.entries(map || {}).forEach(([k, r]) => {
    const mine = S[kind][k];
    if (mine && mine.u >= r.u) return;
    S[kind][k] = clone(r); delete S.dirty[kind + '|' + k]; diff = true;
  });
  if (id.startsWith('g-')) take('gym', data.r);
  else if (id.startsWith('c-')) take('cardio', data.r);
  else if (id === 'body') { take('weight', data.w); take('meas', data.m); }
  return diff;
}
// jei senojoje versijoje yra įrašų, kurių čia dar nėra, paimam juos
function adoptLegacy(old) {
  let diff = false;
  const add = o => {
    const recs = legacyRecords(o);
    Object.entries(recs).forEach(([kind, list]) => list.forEach(r => {
      const k = KIND[kind].key(r); if (S[kind][k]) return;
      S[kind][k] = r; S.dirty[kind + '|' + k] = r.u; diff = true;
    }));
  };
  let newest = 0;
  if (old && old.gym) {
    if (!S.cfg) { S.cfg = legacyCfg(old); S.dirty.cfg = S.cfg.u; diff = true; }
    add(clone(old));
    newest = Math.max(0, ...old.gym.map(l => l.t));
  }
  try {
    const loc = JSON.parse(localStorage.getItem(LS_OLD) || 'null');
    if (loc && loc.gym && !localStorage.getItem('gt2-old')) {
      add({ gym: loc.gym.filter(l => l.app && l.t > newest), cardio: (loc.cardio || []).filter(c => !c.strava && c.t > newest) });
      localStorage.setItem('gt2-old', '1');
    }
  } catch (e) {}
  if (!S.cfg) { S.cfg = legacyCfg({ days: [{ id: 'a', name: 'A diena', ex: [] }] }); S.cfg.u = Date.now(); S.dirty.cfg = S.cfg.u; diff = true; }
  return diff;
}
function flushSoon(ms = 500) { clearTimeout(flushTimer); flushTimer = setTimeout(flush, ms); }
async function flush() {
  if (OWN) { cloudSoon(CL.cfg ? 2500 : 0); return; }
  if (!col || !serverSeen || flushing) return;
  const keys = Object.keys(S.dirty); if (!keys.length) { setSync('ok'); return; }
  flushing = true; setSync('saving');
  const jobs = new Map(), stamp = {};
  keys.forEach(dk => {
    stamp[dk] = S.dirty[dk];
    if (dk === 'cfg' || dk === 'chat') { jobs.set(dk, { full: clone(S[dk]), dks: [dk] }); return; }
    const i = dk.indexOf('|'), kind = dk.slice(0, i), k = dk.slice(i + 1), r = S[kind][k], K = KIND[kind];
    if (!r) { delete S.dirty[dk]; return; }
    const id = K.doc(r), j = jobs.get(id) || { part: {}, dks: [] };
    (j.part[K.f] = j.part[K.f] || {})[k] = clone(r); j.dks.push(dk); jobs.set(id, j);
  });
  let ok = true;
  for (const [id, j] of jobs) {
    try {
      const ref = col.doc(id);
      if (j.full) await ref.set(j.full);
      else if (known.has(id)) await ref.update(j.part);
      else { const cur = await ref.get(); if (cur.exists) await ref.update(j.part); else await ref.set(j.part); }
      known.add(id);
      j.dks.forEach(dk => { if (S.dirty[dk] === stamp[dk]) delete S.dirty[dk]; });
    } catch (e) { ok = false; if (e && (e.code === 'revoked' || e.code === 'not_granted')) break; }
  }
  flushing = false; saveLocal();
  if (ok) { retry = 0; setSync('ok'); if (Object.keys(S.dirty).length) flushSoon(300); }
  else { retry++; setSync('offline'); flushSoon(Math.min(60000, 4000 * retry)); }
}
if (typeof window !== 'undefined') {
  addEventListener('online', () => flushSoon(200));
  document.addEventListener('visibilitychange', () => { if (document.hidden) { saveLocalNow(); if (OWN) { if (CL.cfg && Object.keys(S.dirty).length) cloud(); } else flush(); } else flushSoon(200); });
  addEventListener('pagehide', saveLocalNow);
}
