'use strict';
/* Pakeitimai, kuriuos žmogus pasako žodžiais. Kodas nesikeičia: kiekvienas pakeitimas yra įrašas S.cfg.mods
   { id, t, txt, css, hide, show, order, rest }, todėl jį galima bet kada išimti, o duomenims jis nepavojingas. */
const APP_URL = 'https://claude.ai/artifact/8AHETqeBqyJKvtezeMRRpB';
const mods = () => (S.cfg && S.cfg.mods) || [];
const list_ = v => (Array.isArray(v) ? v : []).filter(k => k in HOME_N);
// leidžiam tik paprastą CSS: be importų, nuorodų ir <style> uždarymo
const cleanCss = s => String(s || '').slice(0, 5000).replace(/<[^>]*>?/g, '').replace(/@import[^;]*;?/gi, '').replace(/(url|image-set|expression)\s*\([^)]*\)?/gi, 'none').trim();
function look() {
  const o = { hide: [], order: [], rest: true, css: '' };
  mods().forEach(m => { o.hide = [...new Set(o.hide.concat(list_(m.hide)))].filter(k => !list_(m.show).includes(k)); if (list_(m.order).length) o.order = list_(m.order); if (typeof m.rest === 'boolean') o.rest = m.rest; if (m.css) o.css += cleanCss(m.css) + '\n'; });
  return o;
}
let lookCss = null;
function applyLook() {
  const css = look().css; if (css === lookCss) return; lookCss = css;
  let el = document.getElementById('mods'); if (!el) { el = document.createElement('style'); el.id = 'mods'; document.head.appendChild(el); } el.textContent = css;
}
// ar po pakeitimo programėlė dar naudojama: matosi meniu ir turinys
function usable() {
  const n = document.getElementById('nav'), v = view(), ok = (e, w, h) => { const r = e.getBoundingClientRect(), c = getComputedStyle(e); return r.width >= w && r.height >= h && c.display !== 'none' && c.visibility !== 'hidden' && +c.opacity > .3 && c.pointerEvents !== 'none'; };
  const r = n.getBoundingClientRect(); return ok(n, 200, 36) && ok(v, Math.min(280, innerWidth * .8), 60) && r.top < innerHeight && r.bottom > 0 && document.documentElement.scrollWidth <= innerWidth + 24 && [...n.querySelectorAll('button')].every(b => ok(b, 24, 24));
}
function addMod(m) {
  S.cfg.mods = mods().concat([{ id: uid(), t: Date.now(), ...m }]).slice(-40); putCfg(); applyLook(); render();
  if (!usable()) { dropMod(mods()[mods().length - 1].id); return false; } return true;
}
function dropMod(id) { S.cfg.mods = mods().filter(m => m.id !== id); putCfg(); applyLook(); render(); }

/* ---------- ką Claude gali pakeisti pats ---------- */
const LOOK_RULES = () => `KEITIMAI PROGRAMĖLĖJE
Jis gali paprašyti pakeisti pačią programėlę. Tada naudok įrankį, o ne aiškink, kaip tai padaryti pačiam:
- pakeisti_isvaizda: spalvos, dydžiai, „Šiandien“ blokų tvarka ir slėpimas, poilsio laikmatis, fonas.
- pakeisti_programa: pridėti, išimti, pervadinti pratimą, pakeisti setų ar kartų skaičių. Dienos: ${S.cfg.days.map(d => d.name).join(', ')}.
- pakeisti_tikslus: savaitės tikslai ir kas kiek dienų priminti pasisverti ar pasimatuoti.
- didesnis_atnaujinimas: kai reikia naujos funkcijos ar kitokio ekrano, ko kitais įrankiais nepadarysi. Aprašyk užduotį aiškiai ir pilnai.
Žmogus pats patvirtina mygtuku, todėl nerašyk, kad jau pakeista. Vienas trumpas sakinys pakanka.
CSS rašyk tik šioms klasėms (tamsus fonas, šviesus tekstas, telefonas 390 px): kintamieji :root{--gym --run --ride --body --ac --gl (kortelės fonas) --r (kampai)}; body; h1; h3; .btn; .btn.pri; .ib; #nav; #nav button; #view section (kortelė); .week .next .bod .miss .lastw .sea; .big b; .meter .v b; .ex .exh .nm .rt; .sp (kg ir kartų laukas) .sp button .sp input; .ch; .res; .plan; .chips; .read b; .ma .mu. Dabar mygtukai 48–56 px, tekstas 16 px. Niekada neslėpk #nav ir #view, nenaudok url() ir position:fixed.`;
const lookTools = cards => [
  { name: 'pakeisti_isvaizda', description: 'Paruošia išvaizdos pakeitimą, kurį žmogus pritaikys mygtuku.', inputSchema: { type: 'object', properties: { aprasymas: { type: 'string', description: 'Trumpai lietuviškai, kas pasikeis, pvz. „Didesni kg ir kartų mygtukai“' }, css: { type: 'string' }, slepti: { type: 'array', items: { type: 'string', enum: Object.keys(HOME_N) }, description: '„Šiandien“ blokai: ' + Object.entries(HOME_N).map(([k, v]) => k + ' = ' + v).join(', ') }, rodyti: { type: 'array', items: { type: 'string', enum: Object.keys(HOME_N) } }, tvarka: { type: 'array', items: { type: 'string', enum: Object.keys(HOME_N) } }, poilsio_laikmatis: { type: 'boolean' }, fonas: { type: 'string', enum: ['auto', 'dawn', 'dusk', 'night', 'plain'], description: 'auto = pagal paros laiką, plain = be kalnų' } }, required: ['aprasymas'] },
    execute: i => { const m = { css: cleanCss(i.css), hide: list_(i.slepti), show: list_(i.rodyti), order: list_(i.tvarka), ...(typeof i.poilsio_laikmatis === 'boolean' ? { rest: i.poilsio_laikmatis } : {}) }, bg = ['auto', 'dawn', 'dusk', 'night', 'plain'].includes(i.fonas) ? i.fonas : ''; if (!m.css && !m.hide.length && !m.show.length && !m.order.length && m.rest === undefined && !bg) throw new Error('Nenurodyta, ką keisti.'); Object.keys(m).forEach(k => (m[k] === '' || (Array.isArray(m[k]) && !m[k].length)) && delete m[k]); return prep(cards, { kind: 'look', rec: m, bg, txt: String(i.aprasymas || 'Išvaizdos pakeitimas').slice(0, 120) }); } },
  { name: 'pakeisti_programa', description: 'Paruošia treniruočių programos pakeitimą, kurį žmogus pritaikys mygtuku. Istorija niekada nedingsta.', inputSchema: { type: 'object', properties: { veiksmas: { type: 'string', enum: ['prideti', 'isimti', 'keisti'] }, pratimas: { type: 'string' }, diena: { type: 'string', description: 'Kurios dienos programa; būtina pridedant' }, naujas_pavadinimas: { type: 'string' }, setai: { type: 'number' }, kartai_nuo: { type: 'number' }, kartai_iki: { type: 'number' }, zingsnis_kg: { type: 'number' } }, required: ['veiksmas', 'pratimas'] }, execute: i => prep(cards, progCard(i)) },
  { name: 'pakeisti_tikslus', description: 'Paruošia savaitės tikslų ir priminimų pakeitimą. Nurodyk tik tai, kas keičiasi.', inputSchema: { type: 'object', properties: { sale: { type: 'number', description: 'kartai per savaitę' }, begimas: { type: 'number', description: 'km per savaitę' }, dviratis: { type: 'number', description: 'km per savaitę' }, sverti_kas: { type: 'number', description: 'dienos' }, matuoti_kas: { type: 'number', description: 'dienos' } } },
    execute: i => { const r = {}, T = [], p = (k, key, max, f) => { const v = Number(i[k]); if (i[k] != null && v > 0 && v <= max) { r[key] = Math.round(v); T.push(f(Math.round(v))); } }; p('sale', 'gym', 14, v => `salė ${v} k.`); p('begimas', 'run', 300, v => `bėgimas ${v} km`); p('dviratis', 'ride', 1500, v => `dviratis ${v} km`); p('sverti_kas', 'w', 90, v => `svertis kas ${v} d.`); p('matuoti_kas', 'm', 180, v => `matuotis kas ${v} d.`); if (!T.length) throw new Error('Nenurodytas nė vienas tikslas.'); return prep(cards, { kind: 'goals', rec: r, txt: 'Tikslai: ' + T.join(', ') }); } },
  { name: 'didesnis_atnaujinimas', description: 'Kai prašymui reikia keisti programėlės kodą. Parengia užduotį, kurią žmogus vienu mygtuku nusiunčia Claude, ir ta pati programėlė atsinaujina.', inputSchema: { type: 'object', properties: { uzduotis: { type: 'string', description: 'Aiški užduotis lietuviškai: ką padaryti ir kaip turi veikti' } }, required: ['uzduotis'] }, execute: i => { const u = String(i.uzduotis || '').trim().slice(0, 1200); if (!u) throw new Error('Trūksta užduoties.'); return prep(cards, { kind: 'big', rec: { u }, txt: u }); } }
];
function prep(cards, c) { cards.push(c); return 'Paruošta: ' + c.txt + '. Žmogus dabar matys mygtuką.'; }
const inProg = n => { const q = norm(String(n || '')), all = S.cfg.days.flatMap(d => d.ex); return all.find(e => norm(e.name) === q) || all.find(e => q && (norm(e.name).includes(q) || q.includes(norm(e.name)))); };
function progCard(i) {
  const e = inProg(i.pratimas), nm = String(i.pratimas || '').trim().slice(0, 48), n = (v, a, b) => { const x = Math.round(Number(v)); return v != null && x >= a && x <= b ? x : null; };
  const f = { sets: n(i.setai, 1, 12), min: n(i.kartai_nuo, 1, 99), max: n(i.kartai_iki, 2, 100), inc: Number(i.zingsnis_kg) > 0 && Number(i.zingsnis_kg) <= 50 ? Number(i.zingsnis_kg) : null }, what = [f.sets && cnt(f.sets, 'setas', 'setai', 'setų'), (f.min || f.max) && `${f.min || (e ? e.min : 6)}–${f.max || (e ? e.max : 12)} k.`, f.inc && `žingsnis ${lt(f.inc)} kg`].filter(Boolean);
  if (i.veiksmas === 'prideti') {
    const q = norm(String(i.diena || '')), d = S.cfg.days.find(x => norm(x.name) === q) || S.cfg.days.find(x => q && (norm(x.name).includes(q) || q.includes(norm(x.name)))); if (!d) throw new Error('Kuriai dienai? Yra: ' + S.cfg.days.map(x => x.name).join(', ')); if (!nm) throw new Error('Trūksta pavadinimo.'); if (d.ex.some(x => norm(x.name) === norm(nm))) throw new Error('Šis pratimas toje dienoje jau yra.');
    return { kind: 'prog', rec: { op: 'add', day: d.id, name: cap(nm), ...f }, txt: `Pridėti „${cap(nm)}“ į ${d.name}${what.length ? ': ' + what.join(', ') : ''}` };
  }
  if (!e) throw new Error('Tokio pratimo programoje nėra. Yra: ' + S.cfg.days.flatMap(d => d.ex.map(x => x.name)).join(', '));
  if (i.veiksmas === 'isimti') return { kind: 'prog', rec: { op: 'rm', id: e.id }, txt: `Išimti „${e.name}“ iš programos (istorija liks)` };
  const nn = String(i.naujas_pavadinimas || '').trim().slice(0, 48); if (nn) what.unshift(`pavadinimas „${nn}“`); if (!what.length) throw new Error('Nenurodyta, ką keisti.');
  return { kind: 'prog', rec: { op: 'set', id: e.id, ...(nn ? { name: nn } : {}), ...f }, txt: `${e.name}: ${what.join(', ')}` };
}
// pritaiko kortelę ir grąžina atšaukimą; null, jei pritaikyti nepavyko
function applyCard(c) {
  const before = clone(S.cfg), back = () => { const u = S.cfg.u; S.cfg = clone(before); S.cfg.u = u; putCfg(); applyLook(); }, r = c.rec;
  if (c.kind === 'look') {
    const bg0 = lsGet('gt2-bg'); if (c.bg) setBg(c.bg);
    if (Object.keys(r).length && !addMod({ ...clone(r), txt: c.txt })) { if (c.bg) setBg(bg0 || 'auto'); return null; }
    const id = Object.keys(r).length ? mods()[mods().length - 1].id : null; return () => { if (id) dropMod(id); if (c.bg) setBg(bg0 || 'auto'); };
  }
  if (c.kind === 'goals') { const g = S.cfg.goals, ev = S.cfg.every; ['gym', 'run', 'ride'].forEach(k => { if (r[k]) g[k] = r[k]; }); if (r.w) ev.weight = r.w; if (r.m) ev.meas = r.m; putCfg(); return back; }
  if (c.kind === 'prog') {
    const f = e => { ['sets', 'min', 'max', 'inc'].forEach(k => { if (r[k]) e[k] = r[k]; }); if (e.max <= e.min) e.max = e.min + 1; if (r.name) e.name = r.name; };
    if (r.op === 'add') { const d = S.cfg.days.find(x => x.id === r.day); if (!d) return null; const old = (S.cfg.archive || []).find(a => norm(a.name) === norm(r.name)), e = old ? { ...old } : { id: uid(), name: r.name, min: 6, max: 12, sets: 2, inc: 2.5 }; delete e.day; if (old) S.cfg.archive = S.cfg.archive.filter(a => a !== old); f(e); d.ex.push(e); }
    else { const d = S.cfg.days.find(x => x.ex.some(e => e.id === r.id)); if (!d) return null; const e = d.ex.find(x => x.id === r.id); if (r.op === 'rm') { d.ex = d.ex.filter(x => x !== e); S.cfg.archive = (S.cfg.archive || []).filter(a => a.id !== e.id).concat([{ ...e, day: d.name }]); } else { f(e); delete ui.draft[e.id]; } }
    putCfg(); return back;
  }
  return null;
}

/* ---------- didesnis atnaujinimas: užduotis nukeliauja į naują Claude pokalbį ---------- */
const bigText = u => OWN ? `Atnaujink mano Gym Tracker programėlę.\n\nKą pakeisti: ${u}\n\nKodas: GitHub projektas S-ignas/gym-tracker, adresas ${OWN_URL}. Prisijunk prie projekto, pirma perskaityk jame CLAUDE.md, pakeisk, patikrink ir išsiųsk į main. Programėlė mano telefone atsinaujins pati.` : `Atnaujink mano Gym Tracker programėlę: ${APP_URL}\n\nKą pakeisti: ${u}\n\nPirma perskaityk artefakto failą KAIP-VEIKIA.md, ten aprašyta, kaip ji sudaryta ir kaip saugiai atnaujinti. Pakeisk tą patį artefaktą, kad nuoroda liktų ta pati, ir neliesk mano įrašų duomenų bazėje.`;
const bigUrl = u => 'https://claude.ai/new?q=' + encodeURIComponent(bigText(u));
async function copy(txt, msg) {
  let ok = false; try { await navigator.clipboard.writeText(txt); ok = true; } catch (e) { const a = document.createElement('textarea'); a.value = txt; a.style.cssText = 'position:fixed;top:0;opacity:0'; (dlg().open ? dlg() : document.body).appendChild(a); a.select(); try { ok = document.execCommand('copy'); } catch (e2) {} a.remove(); }
  toast(ok ? msg : 'Nukopijuoti nepavyko. Pažymėk tekstą ir kopijuok pats.'); return ok;
}

/* ---------- langai ---------- */
function sheetMods() {
  if (OWN) return openSheet('Pakeisti programėlę', `<p class="mut">Parašyk savais žodžiais, ką keisti. Atsidarys Claude su paruošta užduotimi, tau liks paspausti siųsti. Programėlė atsinaujins pati.</p>
    <label class="fl">Ką pakeisti?<textarea class="in ta" id="mod-q" rows="3" placeholder="Pvz. padidink kg ir kartų mygtukus"></textarea></label>
    <div class="cta">${btn('modOut', 'Siųsti Claude', { c: 'pri', x: 'type="button"' })}</div>
    <h3>Pirmo ekrano dalys</h3><div class="pick wrap">${Object.entries(HOME_N).filter(([k]) => k !== 'sea' || isWide()).map(([k, n]) => `<button type="button" data-a="part" data-d="${k}" aria-pressed="${!look().hide.includes(k)}">${n}</button>`).join('')}</div>`, { n: 'mods' });
  const M_ = mods().slice().reverse();
  openSheet('Pakeisti programėlę', `<p class="mut">Parašyk savais žodžiais, ką keisti. Claude paruoš pakeitimą, o tu jį pritaikysi vienu mygtuku.</p>
    <label class="fl">Ką pakeisti?<textarea class="in ta" id="mod-q" rows="3" placeholder="Pvz. padidink kg ir kartų mygtukus"></textarea></label>
    <div class="cta">${btn('modAsk', 'Pakeisti', { c: 'pri', x: 'type="button"' })}</div>
    <h3>Pavyzdžiai</h3><ul class="exm">${['Paslėpk kūno svorį iš pirmo ekrano', 'Pridėk face pull prie Back dienos, 3 setai', 'Mano tikslas bėgti 20 km per savaitę', 'Noriu naujo ekrano su plaukimu'].map(x => `<li><button type="button" data-a="modEx" data-d="${esc(x)}">${esc(x)}</button></li>`).join('')}</ul>
    ${M_.length ? `<h3>Tavo pakeitimai</h3><ul class="arc">${M_.map(m => `<li><span>${esc(m.txt)}<em>${fd(m.t)}</em></span>${btn('modDel', 'Išimti', { c: 'sm', d: m.id, x: 'type="button"' })}</li>`).join('')}</ul>` : ''}`, { n: 'mods', focus: '#mod-q' });
}
