import { monster } from '../monsters.js';
import { iksSvg, oksSvg } from './crtezi.js';

const LINIJE = [[0, 1, 2], [3, 4, 5], [6, 7, 8], [0, 3, 6], [1, 4, 7], [2, 5, 8], [0, 4, 8], [2, 4, 6]];
const PROTIV = { jabuka: { ime: 'Jabuka', nasumicno: .7 }, kajsija: { ime: 'Kajsija', nasumicno: .28 }, sljiva: { ime: 'Šljiva', nasumicno: 0 } };
export const pobednik = t => { const l = LINIJE.find(([a, b, c]) => t[a] && t[a] === t[b] && t[a] === t[c]); return l ? { ko: t[l[0]], l } : t.every(Boolean) ? { ko: '', l: [] } : null; };
const prazna = t => t.map((x, i) => x ? -1 : i).filter(i => i >= 0);
function oceni(t, na, dub = 0) { // minimax, „o“ je čudovište
  const p = pobednik(t); if (p) return p.ko === 'o' ? 10 - dub : p.ko === 'x' ? dub - 10 : 0;
  const v = prazna(t).map(i => { t[i] = na; const r = oceni(t, na === 'o' ? 'x' : 'o', dub + 1); t[i] = ''; return r; });
  return na === 'o' ? Math.max(...v) : Math.min(...v);
}
export function potez(t, nasumicno) {
  const p = prazna(t); if (Math.random() < nasumicno) return p[Math.random() * p.length | 0];
  const o = p.map(i => { t[i] = 'o'; const v = oceni(t, 'x', 1); t[i] = ''; return v; }), m = Math.max(...o), n = p.filter((_, i) => o[i] === m);
  return n[Math.random() * n.length | 0];
}

export default function (telo, { zvuk, masi, skok, prati, izbor }) {
  let t, na, prvi = 'x', kraj, protiv = 'jabuka', rez = { x: 0, o: 0 }, cek = 0, zeton = 0;
  telo.innerHTML = '<div class="iks-okvir"><div class="iks-strana"><div class="iks-lik"></div><p class="iks-status" aria-live="polite"></p><p class="iks-rez"></p></div><div class="iks-tabla"></div></div>';
  const $ = s => telo.querySelector(s), tabla = $('.iks-tabla');
  $('.iks-okvir').prepend(izbor([{ v: 'jabuka', lik: ['jabuka'], ime: 'Lako' }, { v: 'kajsija', lik: ['kajsija'], ime: 'Srednje' }, { v: 'sljiva', lik: ['sljiva'], ime: 'Teško' }, { v: 'dvoje', ime: 'Udvoje' }], protiv, v => { protiv = v; rez = { x: 0, o: 0 }; prvi = 'x'; lik(); nova(); }, 'Protiv koga igraš'));
  tabla.innerHTML = Array(9).fill('<button></button>').join('');
  const polja = [...tabla.children], cudo = () => $('.iks-lik .cudo'), dvoje = () => protiv === 'dvoje';
  function lik() { $('.iks-lik').innerHTML = dvoje() ? '' : monster(protiv); $('.iks-okvir').classList.toggle('dvoje', dvoje()); prati(); }
  const status = s => { $('.iks-status').textContent = s; };
  function crtaj() {
    polja.forEach((b, i) => {
      if (b.dataset.z !== t[i]) { b.dataset.z = t[i]; b.innerHTML = t[i] ? (t[i] === 'x' ? iksSvg : oksSvg) : ''; }
      b.setAttribute('aria-label', `Polje ${i + 1}, ${t[i] === 'x' ? 'iks' : t[i] === 'o' ? 'oks' : 'prazno'}`); b.classList.toggle('dobitno', !!kraj && kraj.l.includes(i));
    });
    $('.iks-rez').textContent = dvoje() ? `Iks ${rez.x} : ${rez.o} Oks` : `Ti ${rez.x} : ${rez.o} ${PROTIV[protiv].ime}`;
  }
  function nova() { clearTimeout(cek); zeton++; t = Array(9).fill(''); kraj = null; na = prvi; crtaj(); red(); }
  function red() {
    if (dvoje()) return status(na === 'x' ? 'Iks je na potezu' : 'Oks je na potezu');
    if (na === 'x') return status('Ti si na potezu');
    status(`${PROTIV[protiv].ime} razmišlja`); const z = zeton;
    cek = setTimeout(() => { if (z === zeton) odigraj(potez(t, PROTIV[protiv].nasumicno)); }, 650);
  }
  function odigraj(i) {
    t[i] = na; zvuk.pop(na === 'x' ? 0 : -5); kraj = pobednik(t);
    if (!kraj) { na = na === 'x' ? 'o' : 'x'; crtaj(); return red(); }
    if (kraj.ko) rez[kraj.ko]++; prvi = prvi === 'x' ? 'o' : 'x'; crtaj();
    if (!kraj.ko) { zvuk.nereseno(); status('Nerešeno. Dodirni tablu za novu partiju.'); }
    else if (dvoje()) { zvuk.pobeda(); status(`${kraj.ko === 'x' ? 'Iks' : 'Oks'} je pobedio. Dodirni tablu za novu partiju.`); }
    else if (kraj.ko === 'x') { zvuk.pobeda(); status('Tvoja pobeda. Dodirni tablu za novu partiju.'); setTimeout(() => cudo() && zvuk.glas(protiv, cudo(), { raspolozenje: -1 }), 500); }
    else { zvuk.glas(protiv, cudo()); skok(cudo(), 50); masi(cudo()); status(`${PROTIV[protiv].ime} je pobedila. Dodirni tablu za novu partiju.`); }
  }
  let krajU = 0;
  tabla.addEventListener('click', e => {
    if (kraj) { if (performance.now() - krajU > 500) nova(); return; }
    const i = polja.indexOf(e.target.closest('button')); if (i < 0 || t[i] || (!dvoje() && na === 'o')) return;
    odigraj(i); if (kraj) krajU = performance.now();
  });
  $('.iks-lik').addEventListener('click', () => { const c = cudo(); if (c) { zvuk.glas(protiv, c); skok(c, 40); } });
  const stariOdigraj = odigraj; // vreme kraja važi i kad poslednji potez odigra čudovište
  odigraj = i => { stariOdigraj(i); if (kraj) krajU = performance.now(); };
  lik(); nova();
  return () => { clearTimeout(cek); zeton++; };
}
