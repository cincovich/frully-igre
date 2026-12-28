// Pravila za „Spoji tri“, bez crtanja. Polje: v voće (sp: red/kol čisti red ili kolonu), x čisti celu vrstu, s šećer (z slojeva), r rolnica.
export const N = 7;
let id = 0; const RAZ = Array.from({ length: N * N }, (_, i) => i);
const nas = n => Math.random() * n | 0, voce = v => ({ id: ++id, t: 'v', v });
export const susedi = (a, b) => Math.abs(a % N - b % N) + Math.abs((a / N | 0) - (b / N | 0)) === 1;
export function nizovi(T) {
  const n = [], v = i => T[i]?.t === 'v' ? T[i].v : null;
  for (let a = 0; a < N; a++) for (const vod of [true, false]) for (let b = 0; b < N;) {
    const na = k => vod ? a * N + k : k * N + a, x = v(na(b)); let e = b + 1; while (e < N && x != null && v(na(e)) === x) e++;
    if (x != null && e - b >= 3) n.push({ vod, v: x, i: RAZ.slice(b, e).map(na) }); b = e;
  }
  return n;
}
const pokretno = p => p && p.t !== 's';
export function vredi(T, i, j) {
  const a = T[i], b = T[j]; if (!pokretno(a) || !pokretno(b) || !susedi(i, j)) return false;
  if (a.t === 'x' || b.t === 'x') return a.t !== 'r' && b.t !== 'r'; if (a.sp && b.sp) return true;
  T[i] = b; T[j] = a; const da = nizovi(T).length > 0; T[i] = a; T[j] = b; return da;
}
export function potezi(T) { const p = []; for (const i of RAZ) for (const j of [i + 1, i + N]) if (j < N * N && vredi(T, i, j)) p.push([i, j]); return p; }
export function nova(L) {
  let T; do {
    T = Array(N * N).fill(null); (L.s || []).forEach(i => { T[i] = { id: ++id, t: 's', z: 1 }; }); (L.S || []).forEach(i => { T[i] = { id: ++id, t: 's', z: 2 }; }); (L.r || []).forEach(c => { T[c] = { id: ++id, t: 'r' }; });
    for (const i of RAZ) if (!T[i]) { let v; do v = nas(L.v); while ((i % N > 1 && T[i - 1]?.v === v && T[i - 2]?.v === v) || (i >= 2 * N && T[i - N]?.v === v && T[i - 2 * N]?.v === v)); T[i] = voce(v); }
  } while (!potezi(T).length); return T;
}
export function zameni(T, i, j) { // vraća početne pogotke kad se menja specijalno voće
  [T[i], T[j]] = [T[j], T[i]]; const a = T[i], b = T[j], h = new Set(), mir = new Set();
  if (a.t === 'x' && b.t === 'x') { RAZ.forEach(k => h.add(k)); mir.add(i).add(j); }
  else if (a.t === 'x' || b.t === 'x') { const [xi, o] = a.t === 'x' ? [i, b] : [j, a]; h.add(xi); mir.add(xi); RAZ.forEach(k => { if (T[k]?.t === 'v' && T[k].v === o.v) h.add(k); }); }
  else if (a.sp && b.sp) h.add(i).add(j);
  return { h, mir, centri: [i, j] };
}
export function talas(T, { h = new Set(), mir = new Set(), centri = [] } = {}) {
  const nz = nizovi(T).sort((a, b) => b.i.length - a.i.length); if (!nz.length && !h.size) return null;
  const brisi = new Set(h), sec = new Set(), nove = [], bio = new Set();
  nz.forEach(n => {
    n.i.forEach(k => { brisi.add(k); const c = k % N; [c && k - 1, c < N - 1 && k + 1, k - N, k + N].forEach(s => { if (s !== false && T[s]?.t === 's') sec.add(s); }); });
    if (bio.has(n)) return; const uz = nz.find(m => m !== n && !bio.has(m) && m.i.some(k => n.i.includes(k))), sve = uz ? [...n.i, ...uz.i] : n.i;
    const t = n.i.length > 4 ? 'x' : n.i.length === 4 || uz ? 'v' : ''; if (!t) return; bio.add(n); if (uz) bio.add(uz);
    const m = centri.find(c => sve.includes(c)) ?? (uz ? n.i.find(k => uz.i.includes(k)) : n.i[n.i.length >> 1]); nove.push([m, t === 'x' ? { t } : { t, v: n.v, sp: n.vod ? 'red' : 'kol' }]);
  });
  const red = [...brisi], dod = k => { if (T[k]?.t === 's') sec.add(k); else if (T[k] && T[k].t !== 'r' && !brisi.has(k)) { brisi.add(k); red.push(k); } };
  for (const k of red) { const p = T[k]; if (!p || mir.has(k)) continue;
    if (p.sp === 'red') RAZ.forEach(j => (j / N | 0) === (k / N | 0) && dod(j)); else if (p.sp === 'kol') RAZ.forEach(j => j % N === k % N && dod(j));
    else if (p.t === 'x') { const br = {}; T.forEach(q => { if (q?.t === 'v') br[q.v] = (br[q.v] || 0) + 1; }); const naj = Object.keys(br).sort((a, b) => br[b] - br[a])[0]; RAZ.forEach(j => T[j]?.t === 'v' && T[j].v === +naj && dod(j)); } }
  const r = { voce: {}, secer: 0, polja: 0 };
  brisi.forEach(k => { const p = T[k]; if (!p) return; if (p.t === 's') return sec.add(k); if (p.t === 'r') return; if (p.t === 'v') r.voce[p.v] = (r.voce[p.v] || 0) + 1; r.polja++; T[k] = null; });
  sec.forEach(k => { r.secer++; if (--T[k].z <= 0) T[k] = null; }); nove.forEach(([m, p]) => { if (!T[m]) T[m] = { id: ++id, ...p }; });
  return r;
}
export function padni(T, vrsta) { // vraća odakle upada svako novo polje, i koliko je rolnica stiglo do dna
  const odakle = new Map();
  for (let c = 0; c < N; c++) { let dno = N - 1; for (let r = N - 1; r >= 0; r--) { const p = T[r * N + c]; if (p) { T[r * N + c] = null; T[dno * N + c] = p; dno--; } } const f = dno + 1; for (let r = dno; r >= 0; r--) { const p = voce(nas(vrsta)); T[r * N + c] = p; odakle.set(p.id, r - f); } }
  return odakle;
}
export function izvadi(T) { let n = 0; for (let c = 0; c < N; c++) if (T[N * (N - 1) + c]?.t === 'r') { T[N * (N - 1) + c] = null; n++; } return n; }
export function promesaj(T) { const m = RAZ.filter(i => T[i].t !== 's' && T[i].t !== 'r'); for (let k = 0; k < 300; k++) { for (let i = m.length - 1; i > 0; i--) { const j = nas(i + 1);[T[m[i]], T[m[j]]] = [T[m[j]], T[m[i]]]; } if (!nizovi(T).length && potezi(T).length) return; } }
// Ceo potez bez čekanja (za podešavanje težine)
export function odigraj(T, L, i, j) { let z = zameni(T, i, j), r, u = { voce: {}, secer: 0, r: 0 }; for (;;) { r = talas(T, z); z = undefined; if (r) { for (const v in r.voce) u.voce[v] = (u.voce[v] || 0) + r.voce[v]; u.secer += r.secer; } else { const n = izvadi(T); if (!n) break; u.r += n; } padni(T, L.v); } if (!potezi(T).length) promesaj(T); return u; }

/* Nivoi. v: broj vrsta voća, p: potezi, c: cilj po vrsti (0 jabuka, 1 kajsija, 2 šljiva, 3 presek rolnice, 4 pistać), s i S: polja sa jednim i dva sloja šećera, r: kolone sa rolnicom.
   Potezi su podešeni proverom: svaki nivo je odigran po 120 puta, pola poteza nasumično a pola pažljivo. */
const R = (r, od = 0, d = 6) => RAZ.filter(i => (i / N | 0) === r && i % N >= od && i % N <= d), P = (...a) => a.map(([r, c]) => r * N + c);
export const NIVOI = [
  { v: 4, c: { 1: 12 } }, { v: 4, c: { 0: 12, 2: 12 } }, { v: 4, s: R(6, 2, 4) }, { v: 4, c: { 1: 18, 3: 12 } }, { v: 4, r: [3] },
  { v: 4, c: { 0: 15 }, s: P([6, 0], [6, 1], [6, 5], [6, 6]) }, { v: 5, c: { 0: 14, 1: 14 } }, { v: 4, r: [1, 5] }, { v: 4, s: R(6) }, { v: 4, c: { 1: 25, 2: 25 } },
  { v: 4, r: [3], s: R(5, 2, 4) }, { v: 4, S: P([6, 1], [6, 3], [6, 5]) }, { v: 5, c: { 0: 14, 1: 14, 2: 14 } }, { v: 4, r: [0, 3, 6] }, { v: 4, s: [...R(3, 2, 4), ...R(5, 2, 4), ...P([4, 2], [4, 4])] },
  { v: 5, c: { 4: 24 }, s: R(6, 1, 5) }, { v: 5, r: [2, 4] }, { v: 4, c: { 2: 20 }, S: P([5, 0], [5, 6], [6, 0], [6, 6]) }, { v: 5, c: { 1: 22, 3: 22 } }, { v: 4, s: [...R(5), ...R(6)] },
  { v: 5, r: [1, 5], s: R(6, 2, 4) }, { v: 5, c: { 0: 18, 1: 18, 2: 18 } }, { v: 4, S: R(6), c: { 1: 15 } }, { v: 5, r: [1, 3, 5] }, { v: 5, s: [...R(4, 0, 1), ...R(4, 5, 6), ...R(6, 2, 4)], c: { 0: 18 } },
  { v: 4, r: [0, 6], S: P([5, 0], [5, 6], [6, 3]) }, { v: 5, c: { 2: 28, 4: 28 } }, { v: 5, s: R(5, 1, 5), S: R(6, 2, 4) }, { v: 5, r: [2, 4], s: R(5), c: { 1: 15 } }, { v: 5, r: [0, 3, 6], S: R(6, 2, 4), c: { 0: 15, 2: 15 } },
];
const POT = [12, 12, 13, 13, 18, 18, 16, 23, 15, 15, 18, 16, 17, 31, 14, 20, 30, 21, 20, 17, 42, 18, 19, 40, 18, 27, 26, 23, 35, 46];
export function nivo(n) { const k = n <= NIVOI.length ? n - 1 : 15 + (n - 31) % 15, L = NIVOI[k]; return { ...L, p: POT[k] || 25, cilj: { ...L.c, ...(L.s || L.S ? { s: (L.s?.length || 0) + 2 * (L.S?.length || 0) } : {}), ...(L.r ? { r: L.r.length } : {}) } }; }
