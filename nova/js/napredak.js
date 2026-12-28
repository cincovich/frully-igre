// Napredak igrača: pređeni nivoi, rolnice, garderoba i ime. Čuva se na uređaju, a uz nalog i na serveru.
const KLJUC = 'frully-napredak', NOVIH = 3;
export const POCETNI = { ko: 'jabuka', koza: 'prirodna', glava: 'kapa', oci: 'nista', lice: 'nista', vrat: 'nista', iza: 'nista', ruka: 'nista', duks: 'ljubicasta', sara: 'nista', pantalone: 'crna', cipele: 'patike', patike: 'ljubicasta', poz: 'nebo' };
const ceo = (n, max = 1e6) => Math.min(max, Math.max(0, Math.floor(+n) || 0));
// Zapis može da stigne i sa servera ili iz starije verzije, pa se svako polje proverava
export function sredi(x) {
  const o = x && typeof x === 'object' ? x : {}, zv = {}, dan = o.dan && /^\d{4}-\d\d-\d\d$/.test(o.dan.d) ? { d: o.dan.d, n: {} } : { d: '', n: {} };
  ['spoji', 'memorija', 'lavirint'].forEach(k => { zv[k] = (Array.isArray(o.zv?.[k]) ? o.zv[k] : []).slice(0, 999).map(n => ceo(n, 3) || 1); });
  ['spoji', 'memorija', 'lavirint', 'uhvati'].forEach(k => { dan.n[k] = ceo(o.dan?.n?.[k], NOVIH); });
  const izgled = { ...POCETNI }; Object.keys(POCETNI).forEach(k => { if (typeof o.izgled?.[k] === 'string') izgled[k] = o.izgled[k].slice(0, 20); });
  return { zv, uhv: ceo(o.uhv), recU: ceo(o.recU), rec: { d: typeof o.rec?.d === 'string' ? o.rec.d.slice(0, 10) : '', ok: !!o.rec?.ok, pok: ceo(o.rec?.pok, 999) }, dan, kup: [...new Set((Array.isArray(o.kup) ? o.kup : []).filter(s => typeof s === 'string' && s.length < 40))].slice(0, 300), izgled, ime: typeof o.ime === 'string' ? o.ime.slice(0, 12) : '', t: ceo(o.t, 1e14) };
}
export function spoj(a, b) { // dva zapisa istog igrača: ništa zarađeno se ne gubi
  a = sredi(a); b = sredi(b); const nov = b.t > a.t ? b : a, zv = {};
  for (const k in a.zv) zv[k] = Array.from({ length: Math.max(a.zv[k].length, b.zv[k].length) }, (_, i) => Math.max(a.zv[k][i] || 0, b.zv[k][i] || 0));
  const dan = a.dan.d === b.dan.d ? { d: a.dan.d, n: Object.fromEntries(Object.keys(a.dan.n).map(k => [k, Math.max(a.dan.n[k], b.dan.n[k])])) } : a.dan.d > b.dan.d ? a.dan : b.dan;
  return { zv, uhv: Math.max(a.uhv, b.uhv), recU: Math.max(a.recU, b.recU), rec: a.rec.d === b.rec.d ? { d: a.rec.d, ok: a.rec.ok || b.rec.ok, pok: Math.max(a.rec.pok, b.rec.pok) } : a.rec.d > b.rec.d ? a.rec : b.rec, dan, kup: [...new Set([...a.kup, ...b.kup])], izgled: nov.izgled, ime: nov.ime || a.ime || b.ime, t: nov.t };
}
let D; try { D = sredi(JSON.parse(localStorage.getItem(KLJUC))); } catch { D = sredi(); }
let cene = () => 0; const slusaoci = new Set();
const danas = () => { const d = new Date(); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`; };
const dan = () => { if (D.dan.d !== danas()) D.dan = { d: danas(), n: { spoji: 0, memorija: 0, lavirint: 0, uhvati: 0 } }; return D.dan.n; };
function upisi(razlog = 'igra') { try { localStorage.setItem(KLJUC, JSON.stringify(D)); } catch {} slusaoci.forEach(f => f(razlog)); }

export const nap = {
  get sve() { return D; }, get izgled() { return D.izgled; }, get ime() { return D.ime; },
  postaviCene(f) { cene = f; },
  naPromenu(f) { slusaoci.add(f); return () => slusaoci.delete(f); },
  predjeno: ig => D.zv[ig].length, zvezde: (ig, n) => D.zv[ig][n - 1] || 0,
  ostalo: ig => NOVIH - dan()[ig],
  moze: (ig, n) => n <= D.zv[ig].length || (n === D.zv[ig].length + 1 && NOVIH > dan()[ig]),
  nivo(ig, n, zv) { // vraća koliko je novih rolnica zarađeno; ponovljen nivo donosi samo razliku
    const pre = D.zv[ig][n - 1] || 0; if (!pre) { if (n !== D.zv[ig].length + 1) return 0; dan()[ig]++; }
    if (zv > pre) { D.zv[ig][n - 1] = zv; upisi(); return zv - pre; } return 0;
  },
  partija(r) { if (dan().uhvati >= NOVIH) return 0; dan().uhvati++; const n = Math.min(3, r); D.uhv += n; upisi(); return n; },
  get rec() { if (D.rec.d !== danas()) D.rec = { d: danas(), ok: false, pok: 0 }; return D.rec; },
  recPocni() { this.rec.pok++; upisi(); }, // pokušaj se broji čim krene, da se tajmer ne zaobiđe izlaskom
  recResi() { const r = this.rec; if (r.ok) return 0; r.ok = true; const n = r.pok > 1 ? 2 : 5; D.recU += n; upisi(); return n; },
  get rolnice() { const z = Object.values(D.zv).flat().reduce((a, b) => a + b, 0) + D.uhv + D.recU; return Math.max(0, z - D.kup.reduce((a, k) => a + cene(k), 0)); },
  ima: (id, cena) => !cena || D.kup.includes(id),
  otkljucaj(id, cena) { if (this.rolnice < cena || D.kup.includes(id)) return false; D.kup.push(id); D.t = Date.now(); upisi(); return true; },
  obuci(i) { D.izgled = { ...D.izgled, ...i }; D.t = Date.now(); upisi('izgled'); },
  nazovi(ime) { D.ime = ime.replace(/\s+/g, ' ').trimStart().slice(0, 12); D.t = Date.now(); upisi('ime'); },
  primi(x) { D = spoj(D, x); upisi('server'); }, ponovo() { D = sredi(); upisi('server'); },
};
addEventListener('storage', e => { if (e.key === KLJUC) { try { D = sredi(JSON.parse(e.newValue)); } catch { return; } slusaoci.forEach(f => f('server')); } }); // drugi tab
