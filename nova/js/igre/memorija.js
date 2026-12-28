import { monster, vocka } from '../monsters.js?v=261228020505';
import { iksSvg, oksSvg, kockaSvg } from './crtezi.js?v=261228020505';
import { LIKOVI, OBOD, promesaj, proba, nivoi, krajNivoa } from './pomoc.js?v=261228020505';

const POD = { jabuka: '#1d4a37', kajsija: '#f8da48', sljiva: '#a4c2e8' }, IMENA = { jabuka: 'jabuka', kajsija: 'kajsija', sljiva: 'šljiva' };
const voce = (k, a) => `<svg viewBox="0 0 100 100">${vocka(k, a, '#1d4a37')}</svg>`;
const MOTIVI = [
  ...LIKOVI.map(k => ({ ime: `Čudovište ${IMENA[k]}`, pod: POD[k], html: () => monster(k, { bare: true }) })),
  ...LIKOVI.map(k => ({ ime: `Rolnica ${IMENA[k]}`, pod: { jabuka: '#a4d05f', kajsija: '#dd552b', sljiva: '#2650b0' }[k], html: () => `<img src="assets/rolnica-${k}.webp" alt="" decoding="sync">` })),
  { ime: 'Presek rolnice', pod: '#fbf1dc', html: () => oksSvg }, { ime: 'Ukrštene rolnice', pod: '#fff', html: () => iksSvg },
  { ime: 'Jabuka', pod: '#fff', html: () => voce('jabuka', '#7fae35') }, { ime: 'Šljiva', pod: '#f8da48', html: () => voce('sljiva', '#7429bd') },
  { ime: 'Kajsija', pod: '#a4c2e8', html: () => voce('kajsija', '#fb9234') }, { ime: 'Kocka šećera', pod: '#dd552b', html: () => `<svg viewBox="0 0 75 75">${kockaSvg(0, 0)}</svg>` },
];
const POLEDJINA = `<svg viewBox="0 0 100 100" aria-hidden="true">${[[8, 6], [54, 6], [31, 36], [77, 36], [-15, 36], [8, 66], [54, 66]].map(([x, y], i) => `<g transform="translate(${x} ${y}) scale(.36)">${vocka(LIKOVI[i % 3], '#4a78dc')}</g>`).join('')}</svg>`;
// Parovi po nivoima, pa broj poteza: prvo komotno, kasnije sve tesnije
const PAROVA = [4, 4, 6, 6, 6, 8, 8, 8, 10, 10, 10];
export const pravila = n => { const p = PAROVA[n - 1] || 12, f = Math.max(2.3, 3.4 - n * .06); return { p, pot: Math.round(p * f) }; };

export default function (telo, alat) {
  const { zvuk, poruka, skloni, prati, mirno } = alat;
  let karte = [], prva = null, cekaju = null, pot = 0, br = 1, P = pravila(1), ziv = true, z = 0, kraj = true;
  telo.innerHTML = '<div class="g-okvir"><div class="g-red"><b class="s-potezi"></b><p class="g-stanje" aria-live="polite"></p></div><div class="g-sto"></div></div>';
  const sto = telo.querySelector('.g-sto'), st = telo.querySelector('.g-stanje'), eP = telo.querySelector('.s-potezi');
  const pisi = () => { eP.textContent = `${pot} ${pot % 10 === 1 && pot % 100 !== 11 ? 'potez' : 'poteza'}`; st.textContent = `Nivo ${br}`; };
  function rasporedi() {
    const W = sto.clientWidth, H = sto.clientHeight, n = karte.length, r = 8; if (!n || !W) return;
    let naj = 0, kol = 1; for (let k = 2; k <= n; k++) { if (n % k) continue; const red = Math.ceil(n / k), a = Math.min((W - r * (k - 1)) / k, (H - r * (red - 1)) / red); if (a > naj) { naj = a; kol = k; } }
    const a = Math.floor(Math.min(naj, 190)), red = Math.ceil(n / kol), x0 = (W - a * kol - r * (kol - 1)) / 2, y0 = (H - a * red - r * (red - 1)) / 2;
    karte.forEach((k, i) => Object.assign(k.el.style, { width: a + 'px', height: a + 'px', left: x0 + (i % kol) * (a + r) + 'px', top: y0 + Math.floor(i / kol) * (a + r) + 'px' }));
  }
  const otvori = (k, da) => { k.otv = da; k.el.classList.toggle('otv', da); k.el.setAttribute('aria-label', da ? k.m.ime : `Zatvorena karta ${k.i + 1}`); };
  function kreni(n) {
    z++; skloni(); br = n; P = pravila(n); pot = P.pot; kraj = false; prva = cekaju = null; sto.replaceChildren(); const m = promesaj([...MOTIVI]).slice(0, P.p);
    karte = promesaj([...m, ...m]).map((m, i) => { const el = document.createElement('button'); el.className = 'm-karta'; el.innerHTML = `<span class="m-pol">${POLEDJINA}</span><span class="m-lice" style="background:${m.pod}">${m.html()}</span>`; const k = { m, i, el }; otvori(k, false); el.addEventListener('click', () => dodir(k)); sto.append(el); return k; });
    rasporedi(); pisi(); prati();
  }
  const vrati = () => { cekaju?.forEach(k => otvori(k, false)); cekaju = null; };
  function dodir(k) {
    if (k.otv || kraj) return; vrati(); otvori(k, true); zvuk.klik();
    if (!prva) { prva = k; return; }
    const a = prva, t = z; prva = null; pot--; pisi();
    if (a.m === k.m) { a.nadj = k.nadj = true; setTimeout(() => { if (t !== z) return; [a, k].forEach(x => x.el.classList.add('nadj')); zvuk.rolnica(Math.min(9, karte.filter(x => x.nadj).length / 2)); }, 250); }
    else { cekaju = [a, k]; setTimeout(() => { if (t === z && cekaju?.[0] === a) vrati(); }, 1000); }
    const svi = karte.every(x => x.nadj); if (!svi && pot > 0) return; kraj = true;
    setTimeout(() => {
      if (t !== z || !ziv) return; const upot = (P.pot - pot) / P.p;
      if (svi) krajNivoa(alat, { igra: 'memorija', n: br, zv: upot <= 1.9 ? 3 : upot <= 2.4 ? 2 : 1, naslov: 'SVi PAROVi SU TU', naNivo: kreni, sviNivoi: () => N0.prikazi() });
      else { zvuk.nereseno(); poruka({ naslov: 'NeMA ViŠe POTeZA', tekst: `Nivo ${br} možeš odmah da probaš ponovo.`, dugmad: [['Probaj ponovo', () => kreni(br)], ['Svi nivoi', () => N0.prikazi()]] }); }
    }, mirno ? 200 : 900);
  }
  const ro = new ResizeObserver(rasporedi); ro.observe(sto);
  const N0 = nivoi(telo, { igra: 'memorija', zvuk, tekst: 'Otvori dve karte i nađi sve parove pre nego što potrošiš poteze.', naStart: kreni });
  proba(telo, { get karte() { return karte; }, get pot() { return pot; }, kreni });
  return () => { ziv = false; z++; ro.disconnect(); };
}
