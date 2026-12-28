import { monster, vocka } from '../monsters.js?v=261228011025';
import { iksSvg, oksSvg } from './crtezi.js?v=261228011025';
import { LIKOVI, OBOD, IMENA, promesaj, rekord, proba } from './pomoc.js?v=261228011025';

const POD = { jabuka: '#1d4a37', kajsija: '#f8da48', sljiva: '#a4c2e8' };
const MOTIVI = [
  ...LIKOVI.map(k => ({ ime: `Čudovište ${IMENA[k].toLowerCase()}`, pod: POD[k], html: () => monster(k, { bare: true }) })),
  ...LIKOVI.map(k => ({ ime: `Rolnica ${IMENA[k].toLowerCase()}`, pod: { jabuka: '#a4d05f', kajsija: '#dd552b', sljiva: '#2650b0' }[k], html: () => `<img src="assets/rolnica-${k}.webp" alt="">` })),
  { ime: 'Presek rolnice', pod: '#fbf1dc', html: () => oksSvg }, { ime: 'Ukrštene rolnice', pod: '#fff', html: () => iksSvg },
  { ime: 'Jabuka', pod: '#fff', html: () => `<svg viewBox="0 0 100 100">${vocka('jabuka', '#7fae35', '#1d4a37')}</svg>` }, { ime: 'Šljiva', pod: '#f8da48', html: () => `<svg viewBox="0 0 100 100">${vocka('sljiva', '#7429bd', '#1d4a37')}</svg>` },
];
const POLEDJINA = `<svg viewBox="0 0 100 100" aria-hidden="true">${[[8, 6], [54, 6], [31, 36], [77, 36], [-15, 36], [8, 66], [54, 66]].map(([x, y], i) => `<g transform="translate(${x} ${y}) scale(.36)">${vocka(LIKOVI[i % 3], '#4a78dc')}</g>`).join('')}</svg>`;

export default function (telo, { zvuk, poruka, skloni, izbor, masi, skok, prati, mirno }) {
  let br = '12', karte = [], prva = null, cekaju = null, potezi = 0, ziv = true, z = 0, rek;
  telo.innerHTML = '<div class="g-okvir"><div class="g-red"><p class="g-stanje" aria-live="polite"></p></div><div class="g-sto"></div></div>';
  const sto = telo.querySelector('.g-sto'), st = telo.querySelector('.g-stanje');
  telo.querySelector('.g-red').prepend(izbor(['12', '16', '20'].map(v => ({ v, ime: v })), br, v => { br = v; nova(); }, 'Broj karata'));
  const pisi = () => { st.textContent = `Potezi: ${potezi}${rek.v ? `, rekord ${rek.v}` : ''}`; };
  function rasporedi() {
    const W = sto.clientWidth, H = sto.clientHeight, n = karte.length, r = 8; if (!n || !W) return;
    let naj = 0, kol = 1; for (let k = 2; k <= n; k++) { if (n % k) continue; const red = Math.ceil(n / k), a = Math.min((W - r * (k - 1)) / k, (H - r * (red - 1)) / red); if (a > naj) { naj = a; kol = k; } }
    const a = Math.floor(Math.min(naj, 190)), red = Math.ceil(n / kol), x0 = (W - a * kol - r * (kol - 1)) / 2, y0 = (H - a * red - r * (red - 1)) / 2;
    karte.forEach((k, i) => Object.assign(k.el.style, { width: a + 'px', height: a + 'px', left: x0 + (i % kol) * (a + r) + 'px', top: y0 + Math.floor(i / kol) * (a + r) + 'px' }));
  }
  const otvori = (k, da) => { k.otv = da; k.el.classList.toggle('otv', da); k.el.setAttribute('aria-label', da ? k.m.ime : `Zatvorena karta ${k.i + 1}`); };
  function nova() {
    z++; skloni(); rek = rekord('memorija-' + br, true); prva = cekaju = null; potezi = 0; sto.replaceChildren();
    const m = MOTIVI.slice(0, br / 2);
    karte = promesaj([...m, ...m]).map((m, i) => { const el = document.createElement('button'); el.className = 'm-karta'; el.innerHTML = `<span class="m-pol">${POLEDJINA}</span><span class="m-lice" style="background:${m.pod}">${m.html()}</span>`; const k = { m, i, el }; otvori(k, false); el.addEventListener('click', () => dodir(k)); sto.append(el); return k; });
    rasporedi(); pisi(); prati();
  }
  const vrati = () => { cekaju?.forEach(k => otvori(k, false)); cekaju = null; };
  function dodir(k) {
    if (k.otv) return; vrati(); otvori(k, true); zvuk.klik();
    if (!prva) { prva = k; return; }
    const a = prva; prva = null; potezi++; pisi();
    if (a.m === k.m) {
      a.nadj = k.nadj = true; setTimeout(() => { [a, k].forEach(x => x.el.classList.add('nadj')); zvuk.rolnica(karte.filter(x => x.nadj).length / 2); }, 250);
      if (karte.every(x => x.nadj)) { const t = z; setTimeout(() => { if (t !== z || !ziv) return; const nov = rek.probaj(potezi); zvuk.pobeda(); const l = poruka({ naslov: 'SVi PAROVi SU TU', tekst: `${potezi} poteza. ${nov ? 'Novi rekord.' : `Rekord je ${rek.v}.`}`, lik: LIKOVI[potezi % 3], dugmad: [['Još jednom', nova]] }); setTimeout(() => { skok(l, 40); masi(l); }, 400); }, mirno ? 200 : 900); }
    } else { cekaju = [a, k]; const t = z; setTimeout(() => { if (t === z && cekaju?.[0] === a) vrati(); }, 1000); }
  }
  const ro = new ResizeObserver(rasporedi); ro.observe(sto); nova();
  proba(telo, { get karte() { return karte; } });
  return () => { ziv = false; z++; ro.disconnect(); };
}
