// Zajedničko za igre: sličice, rekord, početna tabla i platno sa petljom.
import { monster, ikona } from '../monsters.js?v=261228011025';
import { uSliku, uSlikuFajl, kockaSvg } from './crtezi.js?v=261228011025';

export const LIKOVI = ['jabuka', 'kajsija', 'sljiva'];
export const OBOD = { jabuka: '#7fae35', kajsija: '#fb9234', sljiva: '#a469ea' };
export const IMENA = { jabuka: 'Jabuka', kajsija: 'Kajsija', sljiva: 'Šljiva' };
export const slucajno = n => Math.random() * n | 0;
export const promesaj = n => { for (let i = n.length - 1; i > 0; i--) { const j = slucajno(i + 1); [n[i], n[j]] = [n[j], n[i]]; } return n; };
export const uURL = svg => 'data:image/svg+xml,' + encodeURIComponent(svg.replace('<svg', '<svg xmlns="http://www.w3.org/2000/svg"'));

const kes = {};
const jednom = (k, f) => kes[k] ||= f().catch(e => { delete kes[k]; throw e; });
export const slVoce = k => jednom('v' + k, () => uSliku(ikona(k, OBOD[k], '#59b332'), 160, 160));
export const slCudo = (k, bare) => jednom('c' + k + !!bare, () => uSliku(monster(k, { bare, pose: 'stoji' }), 320, 320 * (bare ? 500 / 440 : 682 / 440)));
export const slRolnica = k => jednom('r' + k, () => uSlikuFajl(`assets/rolnica-${k}.webp`));
export const slKocka = () => jednom('k', () => uSliku(`<svg viewBox="0 0 75 75">${kockaSvg(0, 0)}</svg>`, 160, 160));
export const poLiku = async f => Object.fromEntries(await Promise.all(LIKOVI.map(async k => [k, await f(k)])));

// manje = true: bolji je manji broj
export function rekord(ime, manje) {
  const kljuc = 'frully-' + ime; let v = 0; try { v = Math.max(0, +localStorage.getItem(kljuc) || 0); } catch {}
  return { get v() { return v; }, probaj(n) { if (!n || (v && (manje ? n >= v : n <= v))) return false; v = n; try { localStorage.setItem(kljuc, n); } catch {} return true; } };
}
export function pocetak(telo, { tekst, izbor, naStart }) {
  const p = document.createElement('div'); p.className = 't-pocetak'; if (izbor) p.append(izbor);
  const q = document.createElement('p'); q.textContent = tekst; const b = document.createElement('button'); b.className = 'dugme zuto'; b.textContent = 'Kreni';
  b.addEventListener('click', () => { p.hidden = true; naStart(); }); p.append(q, b); telo.append(p); return p;
}
export function platno(telo, { meri, korak, crtaj }) {
  const c = document.createElement('canvas'), g = c.getContext('2d'); c.className = 't-platno'; telo.prepend(c);
  let raf = 0, pre = 0, radi = false, V = { w: 0, h: 0 };
  const slikaj = () => { g.setTransform(V.dpr, 0, 0, V.dpr, 0, 0); crtaj(g, V); };
  const mera = () => { const w = telo.clientWidth, h = telo.clientHeight; if (!w || !h || (w === V.w && h === V.h)) return; const dpr = Math.min(devicePixelRatio || 1, 2); V = { w, h, dpr }; c.width = w * dpr; c.height = h * dpr; meri(V); slikaj(); };
  const kadar = t => { if (!radi) return; raf = requestAnimationFrame(kadar); const dt = Math.min(.05, pre ? (t - pre) / 1000 : 0); pre = t; korak(dt); slikaj(); };
  const ro = new ResizeObserver(mera); mera(); ro.observe(telo);
  return { c, slikaj, korakni(dt) { korak(dt); slikaj(); }, get V() { return V; }, kreni() { cancelAnimationFrame(raf); radi = true; pre = 0; raf = requestAnimationFrame(kadar); }, stani() { radi = false; cancelAnimationFrame(raf); }, ugasi() { radi = false; cancelAnimationFrame(raf); ro.disconnect(); } };
}
export const mestoNa = (el, e) => { const r = el.getBoundingClientRect(); return [e.clientX - r.left, e.clientY - r.top]; };
export const proba = (telo, t) => { if (/[?&]proba/.test(location.search)) telo._t = t; };
