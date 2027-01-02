'use strict';
/* Maršrutai iš Strava archyvo: activities/*.gpx, .tcx, .fit (ir .gz). Kiekvienam jau įrašytam bėgimui ar važiavimui
   pridedama trumpa maršruto eilutė (route, kaip GPS įrašuose), kilometrų laikai (splits), greičiausios atkarpos
   (be: { metrai: sekundės }) ir eiga (st: { n, t, e, h } – laikas, aukštis po 0,5 m ir pulsas lygiais atstumais). Kiti įrašo laukai nekeičiami. */

/* ---------- zip: skaitomas dalimis, kad ir didelis archyvas telefone neužstrigtų ---------- */
const isZip = f => /\.zip$/i.test(f.name) || /zip/.test(f.type);
async function zipOpen(file) {
  const td = new TextDecoder(), n = file.size, tail = new DataView(await file.slice(Math.max(0, n - 66000)).arrayBuffer()), E = new Map(); let p = -1;
  for (let i = tail.byteLength - 22; i >= 0; i--) if (tail.getUint32(i, true) === 0x06054b50) { p = i; break; }
  if (p < 0) throw new Error('zip');
  const cs = tail.getUint32(p + 12, true), co = tail.getUint32(p + 16, true), cd = new DataView(await file.slice(co, co + cs).arrayBuffer());
  for (let i = 0; i + 46 <= cd.byteLength && cd.getUint32(i, true) === 0x02014b50;) {
    const nl = cd.getUint16(i + 28, true), name = td.decode(new Uint8Array(cd.buffer, i + 46, nl));
    if (!/^__MACOSX|\/$/.test(name)) E.set(name, { m: cd.getUint16(i + 10, true), sz: cd.getUint32(i + 20, true), off: cd.getUint32(i + 42, true) });
    i += 46 + nl + cd.getUint16(i + 30, true) + cd.getUint16(i + 32, true);
  }
  const find = w => { if (typeof w === 'string') return E.has(w) ? w : [...E.keys()].find(k => k.endsWith('/' + w)); return [...E.keys()].filter(k => w.test(k)).sort((a, b) => a.length - b.length)[0]; };
  const open = async k => { const e = E.get(k), lh = new DataView(await file.slice(e.off, e.off + 30).arrayBuffer()), st = e.off + 30 + lh.getUint16(26, true) + lh.getUint16(28, true), blob = file.slice(st, st + e.sz); return e.m === 0 ? blob.stream() : blob.stream().pipeThrough(new DecompressionStream('deflate-raw')); };
  return { find, text: async k => new Response(await open(k)).text(), bytes: async k => { let s = await open(k); if (/\.gz$/i.test(k)) s = s.pipeThrough(new DecompressionStream('gzip')); return new Uint8Array(await new Response(s).arrayBuffer()); } };
}

/* ---------- failas -> taškai [platuma, ilguma, laikas ms arba 0, aukštis arba null, pulsas arba 0] ---------- */
const f_ = s => { const v = parseFloat(s); return isNaN(v) ? null : v; };
const okPt = (a, b) => Math.abs(a) <= 85 && Math.abs(b) <= 180 && (a || b);
function gpxPts(x) {
  const P = [], re = /<trkpt\b([^>]*?)(?:\/>|>([\s\S]*?)<\/trkpt>)/g; let m;
  while ((m = re.exec(x))) { const a = parseFloat((m[1].match(/\blat\s*=\s*["']([^"']+)/) || [])[1]), b = parseFloat((m[1].match(/\blon\s*=\s*["']([^"']+)/) || [])[1]), q = m[2] || '', t = q.match(/<time>([^<]+)/), e = q.match(/<ele>([^<]+)/), h = q.match(/<(?:\w+:)?hr>(\d+)/); if (okPt(a, b)) P.push([a, b, t ? Date.parse(t[1]) || 0 : 0, e ? f_(e[1]) : null, h ? +h[1] : 0]); } return P;
}
function tcxPts(x) {
  const P = [], re = /<Trackpoint\b[^>]*>([\s\S]*?)<\/Trackpoint>/g, g = (s, k) => (s.match(new RegExp('<' + k + '>([^<]+)')) || [])[1]; let m;
  while ((m = re.exec(x))) { const a = parseFloat(g(m[1], 'LatitudeDegrees')), b = parseFloat(g(m[1], 'LongitudeDegrees')); if (okPt(a, b)) P.push([a, b, Date.parse(g(m[1], 'Time')) || 0, f_(g(m[1], 'AltitudeMeters')), +((m[1].match(/<HeartRateBpm[^>]*>\s*<Value>(\d+)/) || [])[1] || 0)]); } return P;
}
// FIT (Garmin ir kiti laikrodžiai): imamos tik taško žinutės (20), iš jų vieta ir laikas
function fitPts(u8) {
  const D = new DataView(u8.buffer, u8.byteOffset, u8.byteLength), P = [], defs = {}; let i = D.getUint8(0), last = 0; const end = Math.min(D.byteLength, i + D.getUint32(4, true));
  if (D.getUint32(8, true) !== 0x5449462e) throw new Error('fit');
  // kai kuriuose failuose (pvz., Strava Android) trūksta baito: surandam kitą tvarkingą tašką ir skaitom toliau
  const fine = k => { const d = defs[D.getUint8(k)]; return d && d.rec && d.t >= 0 && k + 1 + d.sz <= D.byteLength && Math.abs(D.getUint32(k + 1 + d.t, d.le) - last) < 600; };
  const skip = k => { if (!last) return end; while (k < end && !fine(k)) k++; return k; };
  while (i < end) {
    const s0 = i, h = D.getUint8(i++); let l, ts = 0;
    if (h & 128) { l = h >> 5 & 3; if (last) { const o = h & 31; last += (o - (last & 31) + 32) % 32; ts = last; } }
    else if (h & 64) {
      l = h & 15; const le = D.getUint8(i + 1) === 0, g = D.getUint16(i + 2, le), n = D.getUint8(i + 4), F = []; i += 5; let sz = 0;
      for (let k = 0; k < n; k++, i += 3) { const s = D.getUint8(i + 1); F.push([D.getUint8(i), sz, s]); sz += s; }
      if (h & 32) { const d = D.getUint8(i++); for (let k = 0; k < d; k++, i += 3) sz += D.getUint8(i + 1); }
      const at = (f, s) => { const q = F.find(z => z[0] === f && z[2] === s); return q ? q[1] : -1; }; defs[l] = { le, sz, rec: g === 20, t: at(253, 4), a: at(0, 4), b: at(1, 4), e4: at(78, 4), e2: at(2, 2), h: at(3, 1) }; continue;
    } else l = h & 15;
    const d = defs[l]; if (!d) { i = skip(s0 + 1); continue; } if (i + d.sz > D.byteLength) break;
    if (d.t >= 0) { const v = D.getUint32(i + d.t, d.le); if (d.rec && last && Math.abs(v - last) > 864e3) { i = skip(s0 + 1); continue; } if (v !== 0xffffffff) ts = last = v; }
    if (d.rec && d.a >= 0 && d.b >= 0) { const a = D.getInt32(i + d.a, d.le), b = D.getInt32(i + d.b, d.le); if (a !== 0x7fffffff && b !== 0x7fffffff) { const y = a * 180 / 2147483648, x = b * 180 / 2147483648; const e4 = d.e4 >= 0 ? D.getUint32(i + d.e4, d.le) : 0xffffffff, e2 = d.e2 >= 0 ? D.getUint16(i + d.e2, d.le) : 65535, hr = d.h >= 0 ? D.getUint8(i + d.h) : 255; if (okPt(y, x)) P.push([y, x, ts ? (ts + 631065600) * 1000 : 0, e4 !== 0xffffffff ? e4 / 5 - 500 : e2 !== 65535 ? e2 / 5 - 500 : null, hr < 255 ? hr : 0]); } }
    i += d.sz;
  }
  return P;
}
function trackPts(name, u8) { const n = name.toLowerCase().replace(/\.gz$/, ''); if (n.endsWith('.fit')) return fitPts(u8); const x = new TextDecoder().decode(u8); return n.endsWith('.tcx') ? tcxPts(x) : n.endsWith('.gpx') ? gpxPts(x) : []; }

/* ---------- eiga: skaičių eilė trumpa eilute ---------- */
const encN = A => { let s = '', p = 0; for (const x of A) { let v = x - p; p = x; v = v < 0 ? ~(v << 1) : v << 1; while (v >= 32) { s += String.fromCharCode((32 | v & 31) + 63); v >>= 5; } s += String.fromCharCode(v + 63); } return s; };
const decN = s => { const A = []; let i = 0, p = 0; while (i < s.length) { let r = 0, k = 0, c; do { c = s.charCodeAt(i++) - 63; r |= (c & 31) << k; k += 5; } while (c >= 32); p += r & 1 ? ~(r >> 1) : r >> 1; A.push(p); } return A; };
// A: [[metrai, sekundės, aukštis, pulsas]] didėjančiu atstumu -> lygūs tarpai
function streamOf(A) {
  const L = A[A.length - 1][0], n = Math.max(12, Math.min(120, Math.round(L / 50))), t = [], e = [], h = []; let j = 1, a = 0, b = 0; const hasE = A.filter(x => x[2] != null).length > A.length * .8, hasH = A.filter(x => x[3] > 30).length > A.length * .6;
  for (let i = 0; i <= n; i++) {
    const m = L * i / n; while (j < A.length - 1 && A[j][0] < m) j++; const p = A[j - 1], q = A[j], f = Math.max(0, Math.min(1, (m - p[0]) / Math.max(1e-6, q[0] - p[0]))); t.push(Math.round(p[1] + (q[1] - p[1]) * f));
    const w = Math.max(40, L / n * .8); while (a < A.length - 1 && A[a][0] < m - w) a++; while (b < A.length - 1 && A[b + 1][0] <= m + w) b++; let se = 0, ne = 0, sh = 0, nh = 0; for (let k = Math.min(a, b); k <= b; k++) { if (A[k][2] != null) { se += A[k][2]; ne++; } if (A[k][3] > 30) { sh += A[k][3]; nh++; } }
    e.push(ne ? Math.round(se / ne * 2) : e[e.length - 1] ?? 0); h.push(nh ? Math.round(sh / nh) : h[h.length - 1] ?? 0);
  }
  return { n, t: encN(t), ...(hasE ? { e: encN(e) } : {}), ...(hasH ? { h: encN(h) } : {}) };
}
const EFF = { run: [400, 1000, 5000, 10000, 21097, 42195], ride: [5000, 10000, 20000, 40000, 80000, 100000] };
// greičiausios atkarpos bet kurioje treniruotės vietoje; A: [[metrai, sekundės]]
function bestOf(A, sport) {
  const o = {}, lim = sport === 'run' ? 7.6 : 23, L = A[A.length - 1][0]; for (const D of EFF[sport] || []) { if (L < D) break; let j = 0, best = 1e9; for (let i = 1; i < A.length; i++) { const x = A[i][0] - D; if (x < 0) continue; while (j < i - 1 && A[j + 1][0] <= x) j++; const p = A[j], q = A[j + 1], t = A[i][1] - (p[1] + (q[1] - p[1]) * (x - p[0]) / Math.max(1e-6, q[0] - p[0])); if (t > 0 && D / t < lim && t < best) best = t; } if (best < 1e9) o[D] = Math.round(best); } return o;
}

/* ---------- taškai -> trumpa eilutė ir kilometrų laikai ---------- */
function trackPack(P, sport, km) {
  const max = LIM[sport].max * 1.6, Q = []; let d = 0, mv = 0; const C = [];
  for (const p of P) { const q = Q[Q.length - 1]; if (q) { const m = metres(q, p), s = (p[2] - q[2]) / 1000; if (m < 1) continue; if (p[2] && q[2] && m > 60 && m / Math.max(1, s) > max) continue; d += m; if (p[2] && q[2] && m / Math.max(.5, s) > .4) mv += s; } Q.push(p); C.push([d, mv]); }
  if (Q.length < 8 || d < 200) return null;
  let tol = 6, s = ''; do { s = encLine(thin(Q, tol)); tol *= 1.6; } while (s.length > (sport === 'run' ? 1000 : 1600) && tol < 600);
  const o = { route: s }, k = km * 1000 / d, sp = [], ok = k > .85 && k < 1.18, t0 = Q[0][2];
  if (mv > 60 && ok) { o.st = streamOf(Q.map((p, i) => [C[i][0] * k, C[i][1], p[3] ?? null, p[4] || 0])); const be = bestOf(Q.map((p, i) => [C[i][0] * k, (p[2] - t0) / 1000]), sport); if (Object.keys(be).length) o.be = be; }
  if (mv > 60 && ok) { let n = 1, t0 = 0; for (let i = 1; i < C.length; i++) while (C[i][0] * k >= n * 1000) { const a = C[i - 1][0] * k, b = C[i][0] * k, t = C[i - 1][1] + (C[i][1] - C[i - 1][1]) * (n * 1000 - a) / Math.max(1e-6, b - a); sp.push(Math.round(t - t0)); t0 = t; n++; } if (sp.length && sp.every(x => x > 20 && x < 3600)) o.splits = sp; }
  return o;
}

/* ---------- įkėlimas: naujausi pirma; jei telefone baigiasi vieta, sustoja ir nieko nesugadina ---------- */
const fits = () => { try { localStorage.setItem(LS, JSON.stringify(S)); return true; } catch (e) { return false; } };
const sameAct = o => model().cardio.filter(c => c.sport === o.sport && (Math.abs(c.t - o.t) < 9e5 || (sameDay(c.t, o.t) && Math.abs(c.dist - o.dist) < Math.max(.3, o.dist * .05)))).sort((a, b) => Math.abs(a.t - o.t) - Math.abs(b.t - o.t))[0];
async function importRoutes(z, L, say) {
  const T = L.filter(o => o.file && o.sport !== 'swim').sort((a, b) => b.t - a.t), todo = T.map(o => [o, sameAct(o)]).filter(([, r]) => r && (!r.route || !r.st) && r.nr !== 1); let n = 0, up = 0, bad = 0, full = false, back = [];
  for (let i = 0; i < todo.length; i++) {
    const [o, r] = todo[i], f = z.find(o.file); if (!f) { bad++; continue; }
    try { const k = r.k, x = trackPack(trackPts(f, await z.bytes(f)), o.sport, r.dist); if (x) { back.push([k, S.cardio[k], S.dirty['cardio|' + k]]); const had = !!r.route; put('cardio', { ...clone(S.cardio[k]), route: r.route || x.route, ...(x.st ? { st: x.st } : { nr: 1 }), ...(x.be ? { be: x.be } : {}), ...(!r.splits && x.splits ? { splits: x.splits } : {}), ...(!r.hr && x.st && x.st.h ? (h => ({ hr: Math.round(h.reduce((p, q) => p + q, 0) / h.length) }))(decN(x.st.h)) : {}) }); if (had) up++; else n++; } } catch (e) { bad++; }
    if (i % 12 === 11 || i === todo.length - 1) {
      if (!fits()) { back.forEach(([k, old, d]) => { S.cardio[k] = old; if (d) S.dirty['cardio|' + k] = d; else delete S.dirty['cardio|' + k]; }); n = Math.max(0, n - back.length); bust(); fits(); full = true; break; }
      back = []; say(`Skaitau maršrutus: ${i + 1} iš ${todo.length}…`); await new Promise(f => setTimeout(f));
    }
  }
  return { n, up, bad, full, all: T.length };
}
