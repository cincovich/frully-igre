import { ikona } from '../monsters.js?v=261228011025';
import { komp } from '../uredjaj.js?v=261228011025';
import { oksSvg } from './crtezi.js?v=261228011025';
import { LIKOVI, OBOD, slucajno, rekord, uURL, mestoNa, proba } from './pomoc.js?v=261228011025';

const N = 7, POTEZA = 25;
const PISTAC = '<svg viewBox="0 0 100 100"><g transform="rotate(24 50 50)"><path d="M50 5C88 14 92 66 50 95C8 66 12 14 50 5Z" fill="#c98a3c"/><path d="M50 5C10 12 4 68 50 95C30 66 30 30 50 5Z" fill="#f0d49a"/><path d="M50 5C90 12 96 68 50 95C70 66 70 30 50 5Z" fill="#e2b45c"/><path d="M50 12C69 32 69 64 50 88C31 64 31 32 50 12Z" fill="#6c9a2e"/><path d="M47 24C38 38 38 58 46 72" fill="none" stroke="#b8dd72" stroke-width="6" stroke-linecap="round"/></g></svg>';
const VRSTE = [...LIKOVI.map(k => uURL(ikona(k, OBOD[k], '#1d4a37'))), uURL(oksSvg), uURL(PISTAC)];
export function parovi(t) { // polja koja su u nizu od tri ili više
  const s = new Set();
  for (let r = 0; r < N; r++) for (let c = 0; c < N; c++) { const v = t[r * N + c]; if (v == null) continue;
    if (c < N - 2 && t[r * N + c + 1] === v && t[r * N + c + 2] === v) for (let k = c; k < N && t[r * N + k] === v; k++) s.add(r * N + k);
    if (r < N - 2 && t[(r + 1) * N + c] === v && t[(r + 2) * N + c] === v) for (let k = r; k < N && t[k * N + c] === v; k++) s.add(k * N + c); }
  return s;
}
const susedi = (a, b) => Math.abs(a % N - b % N) + Math.abs((a / N | 0) - (b / N | 0)) === 1;
export function imaPotez(t) { for (let i = 0; i < N * N; i++) for (const j of [i + 1, i + N]) if (j < N * N && susedi(i, j)) { const k = [...t]; [k[i], k[j]] = [k[j], k[i]]; if (parovi(k).size) return [i, j]; } return null; }

export default function (telo, { zvuk, poruka, skloni, mirno }) {
  telo.innerHTML = '<div class="g-okvir"><div class="g-red"><p class="g-stanje" aria-live="polite"></p></div><div class="g-sto"><div class="s-tabla"></div></div></div>';
  const st = telo.querySelector('.g-stanje'), sto = telo.querySelector('.g-sto'), tab = telo.querySelector('.s-tabla'), rek = rekord('spoji');
  let P = [], a = 40, zauzet = false, poeni = 0, potezi = POTEZA, bira = -1, z = 0;
  const cekaj = ms => new Promise(r => setTimeout(r, mirno ? 30 : ms)), v = () => P.map(p => p?.v);
  const pisi = d => { st.textContent = d || `Poeni: ${poeni}, još ${potezi} poteza`; };
  const stavi = (p, i, r = i / N | 0) => { p.el.style.transform = `translate(${i % N * a}px,${r * a}px)`; };
  function napravi(vr, i, r) { const el = document.createElement('div'); el.className = 's-voce'; el.innerHTML = `<img src="${VRSTE[vr]}" alt="" draggable="false">`; const p = { v: vr, el }; el.style.width = el.style.height = a + 'px'; stavi(p, i, r); tab.append(el); return p; }
  function popuni() { let t; do { t = []; for (let i = 0; i < N * N; i++) { let k; do k = slucajno(5); while ((i % N > 1 && t[i - 1] === k && t[i - 2] === k) || (i >= 2 * N && t[i - N] === k && t[i - 2 * N] === k)); t.push(k); } } while (!imaPotez(t)); tab.replaceChildren(); P = t.map((k, i) => napravi(k, i)); }
  function mere() { const n = Math.floor(Math.min(sto.clientWidth, sto.clientHeight, 640) / N); if (!n) return; a = n; tab.style.width = tab.style.height = a * N + 'px'; P.forEach((p, i) => { if (p) { p.el.style.width = p.el.style.height = a + 'px'; stavi(p, i); } }); }
  function nova() { z++; skloni(); poeni = 0; potezi = POTEZA; zauzet = false; biraj(-1); popuni(); pisi(); }
  const biraj = i => { P[bira]?.el.classList.remove('bira'); bira = i; P[i]?.el.classList.add('bira'); };
  const zameni = (i, j) => { [P[i], P[j]] = [P[j], P[i]]; stavi(P[i], i); stavi(P[j], j); };
  async function potez(i, j) {
    if (zauzet || i === j || !P[i] || !P[j] || !susedi(i, j)) return; const t = z; zauzet = true; biraj(-1); zameni(i, j); zvuk.klik(); await cekaj(200); if (t !== z) return;
    if (!parovi(v()).size) { zameni(i, j); await cekaj(200); if (t === z) zauzet = false; return; }
    potezi--; let lanac = 0;
    for (let s; (s = parovi(v())).size;) {
      lanac++; poeni += s.size * 10 * lanac; pisi(); zvuk.rolnica(lanac - 1); s.forEach(k => { P[k].el.classList.add('nema'); }); await cekaj(190); if (t !== z) return;
      s.forEach(k => { P[k].el.remove(); P[k] = null; }); const novi = [];
      for (let c = 0; c < N; c++) { let dno = N - 1; for (let r = N - 1; r >= 0; r--) { const p = P[r * N + c]; if (p) { P[r * N + c] = null; P[dno * N + c] = p; stavi(p, dno * N + c); dno--; } } const fali = dno + 1; for (let r = dno; r >= 0; r--) { const k = r * N + c; P[k] = napravi(slucajno(5), k, r - fali); novi.push(k); } }
      tab.getBoundingClientRect(); novi.forEach(k => stavi(P[k], k)); await cekaj(290); if (t !== z) return;
    }
    if (potezi <= 0) { const nov = rek.probaj(poeni); nov ? zvuk.pobeda() : zvuk.nereseno(); poruka({ naslov: `${poeni} POeNA`, tekst: nov ? 'Novi rekord.' : `Rekord je ${rek.v}.`, dugmad: [['Još jednom', nova]] }); return; }
    if (!imaPotez(v())) { pisi('Nema više poteza, mešam tablu'); await cekaj(900); if (t !== z) return; popuni(); }
    pisi(); zauzet = false;
  }
  let od = null; const polje = e => { const [x, y] = mestoNa(tab, e), c = Math.floor(x / a), r = Math.floor(y / a); return c >= 0 && c < N && r >= 0 && r < N ? r * N + c : -1; };
  tab.addEventListener('pointerdown', e => { if (zauzet) return; e.preventDefault(); const i = polje(e); if (i < 0) return; if (bira >= 0 && susedi(bira, i)) return potez(bira, i); od = { i, x: e.clientX, y: e.clientY }; biraj(i); try { tab.setPointerCapture(e.pointerId); } catch {} });
  tab.addEventListener('pointermove', e => { if (!od) return; const dx = e.clientX - od.x, dy = e.clientY - od.y; if (Math.max(Math.abs(dx), Math.abs(dy)) < a * .4) return; const i = od.i, c = i % N, r = i / N | 0; od = null; const vod = Math.abs(dx) > Math.abs(dy), nc = c + (vod ? Math.sign(dx) : 0), nr = r + (vod ? 0 : Math.sign(dy)); if (nc >= 0 && nc < N && nr >= 0 && nr < N) potez(i, nr * N + nc); });
  const pusti = () => { od = null; }; tab.addEventListener('pointerup', pusti); tab.addEventListener('pointercancel', pusti);
  const ro = new ResizeObserver(mere); mere(); ro.observe(sto); nova(); pisi(`${komp ? 'Povuci' : 'Prevuci'} voće da spojiš tri ista. Imaš ${POTEZA} poteza.`);
  proba(telo, { v, potez, get zauzet() { return zauzet; }, get potezi() { return potezi; }, savet: () => imaPotez(v()) });
  return () => { z++; ro.disconnect(); };
}
