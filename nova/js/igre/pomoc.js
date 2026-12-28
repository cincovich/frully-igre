// Zajedničko za igre: sličice, rekord, početna tabla, izbor nivoa i platno sa petljom.
import { ikona } from '../monsters.js?v=261228020059';
import { moje, vrhGlave, VB, VB_GLAVA } from '../garderoba.js?v=261228020059';
import { nap } from '../napredak.js?v=261228020059';
import { uSliku, uSlikuFajl, kockaSvg } from './crtezi.js?v=261228020059';

export const LIKOVI = ['jabuka', 'kajsija', 'sljiva'];
export const OBOD = { jabuka: '#7fae35', kajsija: '#fb9234', sljiva: '#a469ea' };
export const slucajno = n => Math.random() * n | 0;
export const promesaj = n => { for (let i = n.length - 1; i > 0; i--) { const j = slucajno(i + 1); [n[i], n[j]] = [n[j], n[i]]; } return n; };
export const uURL = svg => 'data:image/svg+xml,' + encodeURIComponent(svg.replace('<svg', '<svg xmlns="http://www.w3.org/2000/svg"'));
export const frulica = n => `${n} ${n % 10 === 1 && n % 100 !== 11 ? 'frulicu' : n % 10 >= 2 && n % 10 <= 4 && (n % 100 < 12 || n % 100 > 14) ? 'frulice' : 'frulica'}`;

const kes = {};
const jednom = (k, f) => kes[k] ||= f().catch(e => { delete kes[k]; throw e; });
export const slVoce = k => jednom('v' + k, () => uSliku(ikona(k, OBOD[k], '#59b332'), 160, 160));
export const slRolnica = () => jednom('r', () => uSlikuFajl('assets/frulica.svg'));
export const slKocka = () => jednom('k', () => uSliku(`<svg viewBox="0 0 75 75">${kockaSvg(0, 0)}</svg>`, 160, 160));
export const poLiku = async f => Object.fromEntries(await Promise.all(LIKOVI.map(async k => [k, await f(k)])));
// Igračevo obučeno čudovište kao slika; o.vb daje mere u kojima je nacrtano
export async function slMoj(bare) { const vb = bare ? VB_GLAVA : VB, i = await uSliku(moje({ bare, pose: 'stoji' }), bare ? 330 : 360, (bare ? 330 : 360) * vb[3] / vb[2]); return { i, vb }; }
export function crtajMoj(g, m, x, tlo, k) { const [vx, vy, vw, vh] = m.vb; g.drawImage(m.i, x + (vx - 220) * k, tlo + (vy - (m.vb === VB ? 632 : 456)) * k, vw * k, vh * k); }
export function imeIznad(g, x, y, vel) { if (!nap.ime) return; g.font = `800 ${vel}px "Work Sans",sans-serif`; g.textAlign = 'center'; g.textBaseline = 'alphabetic'; g.lineJoin = 'round'; g.lineWidth = vel * .32; g.strokeStyle = '#16264f'; g.fillStyle = '#fff'; g.strokeText(nap.ime, x, y); g.fillText(nap.ime, x, y); }
export const imeNaGlavi = (g, x, tlo, k, vel, bare) => imeIznad(g, x, tlo + (vrhGlave(nap.izgled) - (bare ? 456 : 632)) * k, vel);

export function rekord(ime) {
  const kljuc = 'frully-' + ime; let v = 0; try { v = Math.max(0, +localStorage.getItem(kljuc) || 0); } catch {}
  return { get v() { return v; }, probaj(n) { if (!n || n <= v) return false; v = n; try { localStorage.setItem(kljuc, n); } catch {} return true; } };
}
export function pocetak(telo, { tekst, naStart, dugme = 'Kreni' }) {
  const p = document.createElement('div'); p.className = 't-pocetak';
  const q = document.createElement('p'); q.textContent = tekst; const b = document.createElement('button'); b.className = 'dugme zuto'; b.textContent = dugme;
  b.addEventListener('click', () => { p.hidden = true; naStart(); }); p.append(q, b); telo.append(p); return p;
}
export function nivoi(telo, { igra, tekst, naStart, zvuk }) {
  const p = document.createElement('div'); p.className = 't-pocetak nivoi'; p.innerHTML = '<p></p><div class="nv-red" role="group" aria-label="Nivoi"></div><button class="dugme zuto"></button>';
  const [q, red, b] = p.children, kreni = n => { if (!nap.moze(igra, n)) return; zvuk.klik(); p.hidden = true; telo.classList.remove('bira-nivo'); naStart(n); };
  red.addEventListener('click', e => { const d = e.target.closest('button'); if (d) kreni(+d.dataset.n); }); b.addEventListener('click', () => kreni(nap.predjeno(igra) + 1));
  function prikazi() {
    const pr = nap.predjeno(igra), ost = nap.ostalo(igra), svi = Math.max(10, Math.ceil((pr + 3) / 5) * 5);
    q.textContent = ost ? `${tekst} Danas ${ost === 1 ? 'te čeka još jedan nov nivo' : `te čekaju ${ost === 3 ? '' : 'još '}${ost} nova nivoa`}.` : 'Novi nivoi stižu sutra. Pređene možeš da igraš koliko hoćeš.';
    red.innerHTML = Array.from({ length: svi }, (_, i) => { const n = i + 1, z = nap.zvezde(igra, n), m = nap.moze(igra, n); return `<button data-n="${n}" class="${z ? 'ima' : m ? 'sad' : ''}" ${m ? '' : 'disabled'} aria-label="Nivo ${n}${z ? `, osvojeno ${frulica(z)}` : m ? '' : ', zaključan'}"><b>${n}</b><i>${z ? '<s></s>'.repeat(z) : ''}</i></button>`; }).join('');
    b.hidden = !ost; b.textContent = `Igraj nivo ${pr + 1}`; p.hidden = false; telo.classList.add('bira-nivo'); red.querySelector('.sad,.ima:last-of-type')?.scrollIntoView({ block: 'nearest' });
  }
  telo.append(p); prikazi(); return { prikazi, p, dugme: b };
}
export function krajNivoa({ poruka, zvuk, otvori, skok, masi }, { igra, n, zv, naslov, tekst = '', naNivo, sviNivoi }) {
  const nov = nap.nivo(igra, n, zv), dalje = nap.moze(igra, n + 1); zvuk.pobeda();
  const l = poruka({ naslov, moj: true, frulice: zv, tekst: [tekst, nov ? `Dobijaš ${frulica(nov)}.` : 'Nagradu za ovaj nivo već imaš.', dalje ? '' : 'Novi nivoi stižu sutra.'].filter(Boolean).join(' '), dugmad: dalje ? [['Sledeći nivo', () => naNivo(n + 1)], ['Svi nivoi', sviNivoi]] : [['Obuci čudovište', () => otvori('obuci')], ['Svi nivoi', sviNivoi]] });
  setTimeout(() => { if (l) { skok(l, 40); masi(l); } }, 400);
}
export function platno(telo, { meri, korak, crtaj }) {
  const c = document.createElement('canvas'), g = c.getContext('2d'); c.className = 't-platno'; telo.prepend(c);
  let raf = 0, pre = 0, radi = false, V = { w: 0, h: 0 };
  const slikaj = () => { if (!V.w) return; g.setTransform(V.dpr, 0, 0, V.dpr, 0, 0); crtaj(g, V); };
  const mera = () => { const w = telo.clientWidth, h = telo.clientHeight; if (!w || !h || (w === V.w && h === V.h)) return; const dpr = Math.min(devicePixelRatio || 1, 2); V = { w, h, dpr }; c.width = w * dpr; c.height = h * dpr; meri(V); slikaj(); };
  const kadar = t => { if (!radi) return; raf = requestAnimationFrame(kadar); const dt = Math.min(.05, pre ? (t - pre) / 1000 : 0); pre = t; korak(dt); slikaj(); };
  const ro = new ResizeObserver(mera); mera(); ro.observe(telo);
  return { c, slikaj, korakni(dt) { korak(dt); slikaj(); }, get V() { return V; }, kreni() { cancelAnimationFrame(raf); radi = true; pre = 0; raf = requestAnimationFrame(kadar); }, stani() { radi = false; cancelAnimationFrame(raf); }, ugasi() { radi = false; cancelAnimationFrame(raf); ro.disconnect(); } };
}
export const mestoNa = (el, e) => { const r = el.getBoundingClientRect(); return [e.clientX - r.left, e.clientY - r.top]; };
export const proba = (telo, t) => { if (/[?&]proba/.test(location.search)) telo._t = t; };
