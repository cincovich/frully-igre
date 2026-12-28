import { monster, vocka, ikona, okice } from './monsters.js?v=261228015234';
import { zvuk } from './zvuk.js?v=261228015234';
import { iksSvg, oksSvg, kockaSvg } from './igre/crtezi.js?v=261228015234';

const IGRE = {
  trka: { ime: 'TRKA ZA ROLNiCAMA', ucitaj: () => import('./igre/trka.js?v=261228015234') },
  iksoks: { ime: 'iKS-OKS', ucitaj: () => import('./igre/iksoks.js?v=261228015234') },
  puzle: { ime: 'PUZLe', ucitaj: () => import('./igre/puzle.js?v=261228015234') },
  rolnica: { ime: 'NAPRAVi ROLNiCU', ucitaj: () => import('./igre/rolnica.js?v=261228015234') },
  uhvati: { ime: 'UHVATi VOĆe', ucitaj: () => import('./igre/uhvati.js?v=261228015234') },
  memorija: { ime: 'MEMORiJA', ucitaj: () => import('./igre/memorija.js?v=261228015234') },
  obuci: { ime: 'OBUCi ČUDOViŠTe', ucitaj: () => import('./igre/obuci.js?v=261228015234') },
  melodija: { ime: 'PONOVi MELODiJU', ucitaj: () => import('./igre/melodija.js?v=261228015234') },
  viri: { ime: 'KO ViRi', ucitaj: () => import('./igre/viri.js?v=261228015234') },
  lavirint: { ime: 'LAViRiNT', ucitaj: () => import('./igre/lavirint.js?v=261228015234') },
  spoji: { ime: 'SPOJi TRi', ucitaj: () => import('./igre/spoji.js?v=261228015234') },
};
export const IKONA_ZVUKA = '<svg viewBox="0 0 48 48" aria-hidden="true"><path d="M7 18H15L26 8V40L15 30H7Z" fill="currentColor"/><g class="talasi"><path d="M32 17Q37 24 32 31M37 11Q46 24 37 37"/></g><g class="iks"><path d="M33 18L44 30M44 18L33 30"/></g></svg>';
export function dugmeZvuka(b) {
  if (!zvuk.dostupan) { b.hidden = true; return () => {}; }
  b.innerHTML = IKONA_ZVUKA; b.addEventListener('click', () => zvuk.prebaci());
  return zvuk.naPromenu(s => { b.setAttribute('aria-pressed', s === true); b.setAttribute('aria-label', s === true ? 'Isključi muziku i zvuk' : 'Uključi muziku i zvuk'); });
}

let stil; // css igara stiže tek uz prvu igru
const stilIgara = () => stil ||= new Promise((ok, ne) => { const l = document.createElement('link'); l.rel = 'stylesheet'; l.href = 'css/igre.css?v=261228015234'; l.onload = ok; l.onerror = () => { l.remove(); stil = null; ne(new Error('css')); }; document.head.append(l); });

const OB = { jabuka: '#7fae35', kajsija: '#fb9234', sljiva: '#a469ea' };
const glavica = (k, x, y, v, r = 0) => `<g transform="translate(${x} ${y}) scale(${v / 100}) rotate(${r} 50 50)">${vocka(k, OB[k], '#1d4a37')}${okice(k)}</g>`;
const platnoSvg = s => `<svg viewBox="0 0 300 300" aria-hidden="true">${s}</svg>`;
const crtez = {
  rolnica: () => platnoSvg(`<rect y="222" width="300" height="78" fill="#a4c2e8"/><path d="M-10 214H176" stroke="#3b1222" stroke-width="18"/><path d="M-10 212H176" stroke="#8a3647" stroke-width="10"/>${[...Array(11)].map((_, i) => `<circle cx="${8 + i * 13}" cy="${200 - i % 3 * 4}" r="${7 + i % 3}" fill="${['#a4d05f', '#e2b45c', '#7fae35'][i % 3]}"/>`).join('')}`) + oksSvg.replace('<svg', '<svg class="c-presek"'),
  uhvati: () => platnoSvg(`${glavica('kajsija', 30, 24, 92, -14)}${glavica('sljiva', 172, 52, 96, 12)}${glavica('jabuka', 102, 138, 92, -6)}<rect x="62" y="206" width="176" height="16" fill="#0f2b6b"/><rect x="54" y="218" width="192" height="90" fill="#2650b0"/><rect x="54" y="276" width="192" height="30" fill="#dd552b"/>`),
  memorija: () => platnoSvg(`${[[26, 26, 0], [156, 26, 1], [26, 156, 2], [156, 156, 0]].map(([x, y, t]) => t ? `<g><rect x="${x}" y="${y}" width="118" height="118" fill="${t === 1 ? '#2650b0' : '#3d68c9'}"/><g transform="translate(${x + 24} ${y + 22}) scale(.7)">${vocka(t === 1 ? 'sljiva' : 'jabuka', '#a4c2e8')}</g></g>` : `<rect x="${x}" y="${y}" width="118" height="118" fill="#f8da48"/>${glavica('kajsija', x + 12, y + 10, 94)}`).join('')}`),
  obuci: () => monster('kajsija', { pose: 'mase', glava: 'kapa', naocare: 'tamne', cls: 'c-obuci', boje: { l: '#f2795a', m: '#dd3f26', d: '#9c2212', shoe: '#1f5fc9' } }),
  melodija: () => platnoSvg(`<rect width="100" height="300" fill="#1d4a37"/><rect x="100" width="100" height="300" fill="#f8da48"/><rect x="200" width="100" height="300" fill="#dd552b"/>${glavica('jabuka', 8, 170, 84)}${glavica('sljiva', 106, 74, 88)}${glavica('kajsija', 208, 170, 84)}`),
  viri: () => platnoSvg(`${glavica('sljiva', 88, 34, 128)}<rect x="66" y="126" width="168" height="18" fill="#dcb51e"/><rect x="58" y="140" width="184" height="170" fill="#dd552b"/><g transform="translate(110 176) scale(.8)">${vocka('sljiva', '#f8da48')}</g>`),
  lavirint: () => platnoSvg(`<rect x="24" y="24" width="252" height="252" fill="#fbf1dc"/><path d="M56 56V119H119V182H56V245H182" fill="none" stroke="#a4d05f" stroke-width="20"/><path d="M24 24H276V276H24ZM87 24V87M150 24V150H213V87M24 150H87M87 213H150V276M213 213V276M150 213H213V150M276 150H213" fill="none" stroke="#16264f" stroke-width="10" stroke-linecap="square"/>${glavica('jabuka', 30, 30, 52)}`) ,
  spoji: () => platnoSvg(`<rect x="18" y="106" width="264" height="88" fill="#fff"/>${['sljiva', 'jabuka', 'sljiva', 'kajsija', 'kajsija', 'kajsija', 'jabuka', 'sljiva', 'jabuka'].map((k, i) => glavica(k, 24 + i % 3 * 88, 22 + Math.floor(i / 3) * 88, 76)).join('')}`),
  trka: () => `<div class="c-trka">${monster('jabuka', { pose: 'stoji', cls: 'trci' })}<svg class="c-kocke" viewBox="0 0 150 150" aria-hidden="true">${kockaSvg(0, 75)}${kockaSvg(75, 75)}${kockaSvg(37, 0)}</svg></div>`,
  iksoks: () => `<div class="c-iks">${['x', 'o', 'x', '', 'x', 'o', 'o', '', ''].map(z => `<i>${z === 'x' ? iksSvg : z ? oksSvg : ''}</i>`).join('')}</div>`,
  puzle: () => `<svg class="c-puzle" viewBox="0 0 300 300" aria-hidden="true"><defs><path id="cp" d="M0 0H140V48C180 28 180 112 140 92V140H92C112 180 28 180 48 140H0Z"/><clipPath id="cpk"><use href="#cp"/></clipPath></defs>
    <path d="M150 10H290V290H10V150H58C38 190 122 190 102 150H150V102C190 122 190 38 150 58Z" fill="#a4d05f"/><g transform="translate(118 118) scale(1.75)">${vocka('jabuka', '#1d4a37')}${okice('jabuka')}</g>
    <g transform="rotate(-9) translate(-14 -2)"><g clip-path="url(#cpk)"><rect width="190" height="190" fill="#f8da48"/><g transform="translate(14 8) scale(1.12)">${vocka('kajsija', '#dd552b', '#1d4a37')}${okice('kajsija')}</g></g></g></svg>`,
};

export function postaviIgraonicu({ masi, skok, prati, mirno }) {
  // Crteži na karticama nastaju tek kad se strana približi igrama
  const karte = document.querySelector('.karte'), uSl = new IntersectionObserver(([e]) => { if (!e.isIntersecting) return; uSl.disconnect(); karte.querySelectorAll('.karta').forEach(k => { k.querySelector('.k-crtez').innerHTML = crtez[k.dataset.igra](); }); prati(); }, { rootMargin: '1200px' }); uSl.observe(karte);
  const d = document.createElement('dialog'); d.className = 'igra'; d.setAttribute('aria-labelledby', 'igra-ime');
  d.innerHTML = '<div class="i-vrh"><h2 id="igra-ime"></h2><button class="i-zvuk zvucnik"></button><button class="i-x" aria-label="Zatvori igru"><svg viewBox="0 0 48 48" aria-hidden="true"><path d="M11 11L37 37M37 11L11 37"/></svg></button></div><div class="i-telo"></div>';
  document.body.append(d);
  const telo = d.querySelector('.i-telo'); let ugasi = null, zeton = 0, vraca = 0, ceka = null, otvorena = false;
  const zatvori = () => { if (d.open) d.close(); pocisti(); };
  dugmeZvuka(d.querySelector('.i-zvuk'));

  // Poruka preko igre (kraj, pauza): naslov, tekst i dugmad
  function poruka({ naslov, tekst = '', dugmad = [], lik }) {
    skloni();
    const p = document.createElement('div'); p.className = 'i-poruka'; p.innerHTML = '<div class="i-tabla"></div>';
    const t = p.firstChild; if (lik) t.innerHTML = monster(lik, { cls: 'i-lik' });
    const h = document.createElement('h3'); h.textContent = naslov; t.append(h);
    if (tekst) { const q = document.createElement('p'); q.textContent = tekst; t.append(q); }
    const r = document.createElement('div'); r.className = 'dugmad';
    dugmad.forEach(([ime, radnja], i) => { const b = document.createElement('button'); b.className = `dugme ${i ? 'linija' : 'zuto'}`; b.textContent = ime; b.addEventListener('click', () => { skloni(); zvuk.klik(); radnja(); }); r.append(b); });
    t.append(r); telo.append(p); prati(); r.firstChild?.focus({ preventScroll: true });
    return t.querySelector('.i-lik');
  }
  const skloni = () => telo.querySelector('.i-poruka')?.remove();
  const alat = { zvuk, masi, skok, prati, mirno, poruka, skloni, zatvori,
    izbor(stavke, izabran, naIzbor, oznaka) { // red dugmadi za izbor lika, slike ili težine
      const r = document.createElement('div'); r.className = 'i-izbor'; r.setAttribute('role', 'group'); r.setAttribute('aria-label', oznaka);
      r.innerHTML = stavke.map(s => `<button data-v="${s.v}" aria-pressed="${s.v === izabran}" ${s.lik ? `aria-label="${s.opis || s.ime || s.v}"` : ''}>${s.lik ? s.lik.map(l => ikona(l, { jabuka: '#7fae35', kajsija: '#fb9234', sljiva: '#a469ea' }[l])).join('') : ''}${s.ime ? `<span>${s.ime}</span>` : ''}</button>`).join('');
      r.addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; r.querySelectorAll('button').forEach(x => x.setAttribute('aria-pressed', x === b)); zvuk.klik(); naIzbor(b.dataset.v); });
      return r;
    } };

  async function otvori(ime) {
    if (d.open) return; if (vraca) { ceka = ime; return; } const z = ++zeton;
    zvuk.otkljucaj(); d.dataset.igra = ime; d.querySelector('#igra-ime').textContent = IGRE[ime].ime; telo.replaceChildren();
    document.documentElement.classList.add('u-igri'); d.showModal(); otvorena = true; history.pushState({ igra: ime }, '');
    try { const [m] = await Promise.all([IGRE[ime].ucitaj(), stilIgara()]); if (z !== zeton || !d.open) return; ugasi = m.default(telo, alat); prati(); }
    catch (g) { console.error(g); if (z === zeton && d.open) poruka({ naslov: 'iGRA SE NiJe UČiTALA', tekst: 'Proveri internet i probaj ponovo.', dugmad: [['Zatvori', zatvori]] }); }
  }
  function pocisti() { // odmah, a „close“ događaj (taster Esc) samo ako već nije urađeno
    if (!otvorena || d.open) return; otvorena = false; zeton++; ugasi?.(); ugasi = null; telo.replaceChildren(); zvuk.tempo(1); document.documentElement.classList.remove('u-igri'); prati(); if (history.state?.igra) { vraca = setTimeout(vraceno, 700); history.back(); }
  }
  d.addEventListener('close', pocisti);
  // Dok se istorija vraća jedan korak, sledeća igra sačeka, da se ne bi vratila i cela strana
  function vraceno() { clearTimeout(vraca); vraca = 0; if (ceka) { const i = ceka; ceka = null; otvori(i); } }
  addEventListener('popstate', () => { if (vraca) return vraceno(); if (d.open && !history.state?.igra) zatvori(); });
  d.querySelector('.i-x').addEventListener('click', zatvori);
  karte.addEventListener('click', e => { const k = e.target.closest('.karta'); if (k) otvori(k.dataset.igra); });
  if (history.state?.igra) history.replaceState(null, '');
}
