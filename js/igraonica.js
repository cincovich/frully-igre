import { monster, vocka, okice } from './monsters.js?v=261228014855';
import { zvuk } from './zvuk.js?v=261228014855';
import { kockaSvg } from './igre/crtezi.js?v=261228014855';
import { nap } from './napredak.js?v=261228014855';
import { moje } from './garderoba.js?v=261228014855';
import { postaviNalog } from './nalog.js?v=261228014855';

const IGRE = {
  trka: { ime: 'TRKA ZA ROLNiCAMA', ucitaj: () => import('./igre/trka.js?v=261228014855') },
  uhvati: { ime: 'UHVATi VOĆe', ucitaj: () => import('./igre/uhvati.js?v=261228014855') },
  memorija: { ime: 'MEMORiJA', ucitaj: () => import('./igre/memorija.js?v=261228014855') },
  rec: { ime: 'SASTAVi ReČ', ucitaj: () => import('./igre/rec.js?v=261228014855') },
  obuci: { ime: 'OBUCi ČUDOViŠTe', ucitaj: () => import('./igre/obuci.js?v=261228014855') },
  lavirint: { ime: 'LAViRiNT', ucitaj: () => import('./igre/lavirint.js?v=261228014855') },
  spoji: { ime: 'SPOJi TRi', ucitaj: () => import('./igre/spoji.js?v=261228014855') },
};
export const IKONA_ZVUKA = '<svg viewBox="0 0 48 48" aria-hidden="true"><path d="M7 18H15L26 8V40L15 30H7Z" fill="currentColor"/><g class="talasi"><path d="M32 17Q37 24 32 31M37 11Q46 24 37 37"/></g><g class="iks"><path d="M33 18L44 30M44 18L33 30"/></g></svg>';
export function dugmeZvuka(b) {
  if (!zvuk.dostupan) { b.hidden = true; return () => {}; }
  b.innerHTML = IKONA_ZVUKA; b.addEventListener('click', () => zvuk.prebaci());
  return zvuk.naPromenu(s => { b.setAttribute('aria-pressed', s === true); b.setAttribute('aria-label', s === true ? 'Isključi muziku i zvuk' : 'Uključi muziku i zvuk'); });
}

let stil; // css igara stiže tek uz prvu igru
const stilIgara = () => stil ||= new Promise((ok, ne) => { const l = document.createElement('link'); l.rel = 'stylesheet'; l.href = 'css/igre.css?v=261228014855'; l.onload = ok; l.onerror = () => { l.remove(); stil = null; ne(new Error('css')); }; document.head.append(l); });

const OB = { jabuka: '#7fae35', kajsija: '#fb9234', sljiva: '#a469ea' };
const glavica = (k, x, y, v, r = 0) => `<g transform="translate(${x} ${y}) scale(${v / 100}) rotate(${r} 50 50)">${vocka(k, OB[k], '#1d4a37')}${okice(k)}</g>`;
const platnoSvg = s => `<svg viewBox="0 0 300 300" aria-hidden="true">${s}</svg>`;
const crtez = {
  uhvati: () => platnoSvg(`${glavica('kajsija', 30, 24, 92, -14)}${glavica('sljiva', 172, 52, 96, 12)}${glavica('jabuka', 102, 138, 92, -6)}<rect x="62" y="206" width="176" height="16" fill="#0f2b6b"/><rect x="54" y="218" width="192" height="90" fill="#2650b0"/><rect x="54" y="276" width="192" height="30" fill="#dd552b"/>`),
  memorija: () => platnoSvg(`${[[26, 26, 0], [156, 26, 1], [26, 156, 2], [156, 156, 0]].map(([x, y, t]) => t ? `<g><rect x="${x}" y="${y}" width="118" height="118" fill="${t === 1 ? '#2650b0' : '#3d68c9'}"/><g transform="translate(${x + 24} ${y + 22}) scale(.7)">${vocka(t === 1 ? 'sljiva' : 'jabuka', '#a4c2e8')}</g></g>` : `<rect x="${x}" y="${y}" width="118" height="118" fill="#f8da48"/>${glavica('kajsija', x + 12, y + 10, 94)}`).join('')}`),
  lavirint: () => platnoSvg(`<rect x="24" y="24" width="252" height="252" fill="#fbf1dc"/><path d="M56 56V119H119V182H56V245H182" fill="none" stroke="#a4d05f" stroke-width="20"/><path d="M24 24H276V276H24ZM87 24V87M150 24V150H213V87M24 150H87M87 213H150V276M213 213V276M150 213H213V150M276 150H213" fill="none" stroke="#16264f" stroke-width="10" stroke-linecap="square"/>${glavica('jabuka', 30, 30, 52)}`) ,
  spoji: () => platnoSvg(`<rect x="18" y="106" width="264" height="88" fill="#fff"/>${['sljiva', 'jabuka', 'sljiva', 'kajsija', 'kajsija', 'kajsija', 'jabuka', 'sljiva', 'jabuka'].map((k, i) => glavica(k, 24 + i % 3 * 88, 22 + Math.floor(i / 3) * 88, 76)).join('')}`),
  trka: () => `<div class="c-trka">${monster('jabuka', { pose: 'stoji', cls: 'trci' })}<svg class="c-kocke" viewBox="0 0 150 150" aria-hidden="true">${kockaSvg(0, 75)}${kockaSvg(75, 75)}${kockaSvg(37, 0)}</svg></div>`,
  rec: () => platnoSvg(['F', 'R', 'U', 'L', 'I', 'C', 'A'].map((x, i) => { const g = i < 4 ? [22 + i * 66, 66] : [55 + (i - 4) * 66, 156], b = ['#dd552b', '#f8da48', '#1d4a37', '#fff'][i % 4]; return `<g transform="translate(${g}) rotate(${[-7, 5, -3, 8, 6, -6, 4][i]} 29 38)"><rect width="58" height="76" fill="${b}"/><text x="29" y="57" text-anchor="middle" font-family="Mouse Memoirs" font-size="62" fill="${i % 4 % 2 ? '#16264f' : '#fff'}">${x}</text></g>`; }).join('')),
};

export function postaviIgraonicu({ masi, skok, prati, mirno }) {
  // Crteži na karticama nastaju tek kad se strana približi igrama
  const ja = document.querySelector('.ja'), jaLik = ja.querySelector('.ja-lik'), jaIme = ja.querySelector('input'); let ziva = false;
  const crtajMoje = () => { if (!ziva) return; jaLik.innerHTML = moje({ vb: '-60 -200 560 840' }); prati(); };
  const mnozina = (n, a, b) => `${n === 1 ? a : b}`;
  function dnevno() {
    ja.querySelector('.frul b').textContent = nap.rolnice; if (document.activeElement !== jaIme) jaIme.value = nap.ime;
    karte.querySelectorAll('.karta').forEach(k => { const i = k.dataset.igra, n = ['spoji', 'memorija', 'lavirint', 'uhvati'].includes(i) ? nap.ostalo(i) : 0; k.querySelector('.k-dan').textContent = i === 'trka' ? 'Igraj koliko hoćeš' : i === 'rec' ? (nap.rec.ok ? 'Nova reč stiže sutra' : 'Današnja reč te čeka') : i === 'uhvati' ? (n ? `Frulice za još ${n} ${mnozina(n, 'partiju', 'partije')}` : 'Nove frulice sutra') : n ? `Još ${n} ${mnozina(n, 'nov nivo', 'nova nivoa')} danas` : 'Novi nivoi stižu sutra'; });
  }
  jaIme.addEventListener('input', () => nap.nazovi(jaIme.value)); jaIme.addEventListener('keydown', e => { if (e.key === 'Enter') jaIme.blur(); });
  ja.querySelectorAll('[data-obuci]').forEach(b => b.addEventListener('click', () => otvori('obuci')));
  postaviNalog(ja.querySelector('.ja-nalog'));
  const karte = document.querySelector('.karte'), uSl = new IntersectionObserver(([e]) => { if (!e.isIntersecting) return; uSl.disconnect(); karte.querySelectorAll('.karta').forEach(k => { k.querySelector('.k-crtez').innerHTML = crtez[k.dataset.igra](); }); ziva = true; crtajMoje(); }, { rootMargin: '1200px' }); uSl.observe(karte);
  dnevno(); nap.naPromenu(r => { dnevno(); if (!d.open && r !== 'ime') crtajMoje(); }); document.addEventListener('visibilitychange', () => { if (!document.hidden) dnevno(); });
  const d = document.createElement('dialog'); d.className = 'igra'; d.setAttribute('aria-labelledby', 'igra-ime');
  d.innerHTML = '<div class="i-vrh"><h2 id="igra-ime"></h2><button class="i-zvuk zvucnik"></button><button class="i-x" aria-label="Zatvori igru"><svg viewBox="0 0 48 48" aria-hidden="true"><path d="M11 11L37 37M37 11L11 37"/></svg></button></div><div class="i-telo"></div>';
  document.body.append(d);
  const telo = d.querySelector('.i-telo'); let ugasi = null, zeton = 0, vraca = 0, ceka = null, otvorena = false;
  const zatvori = () => { if (d.open) d.close(); pocisti(); };
  dugmeZvuka(d.querySelector('.i-zvuk'));

  // Poruka preko igre (kraj, pauza): naslov, tekst i dugmad
  function poruka({ naslov, tekst = '', dugmad = [], lik, moj, frulice }) {
    skloni();
    const p = document.createElement('div'); p.className = 'i-poruka'; p.innerHTML = '<div class="i-tabla"></div>';
    const t = p.firstChild; if (moj) t.innerHTML = moje({ cls: 'i-lik', vb: '-60 -200 560 840' }); else if (lik) t.innerHTML = monster(lik, { cls: 'i-lik' });
    const h = document.createElement('h3'); h.textContent = naslov; t.append(h);
    if (frulice !== undefined) { const f = document.createElement('div'); f.className = 'i-frulice'; f.setAttribute('role', 'img'); f.setAttribute('aria-label', `Frulice: ${frulice }`); f.innerHTML = Array.from({ length: Math.max(3, frulice) }, (_, i) => `<img src="assets/frulica.svg" alt="" class="${i < frulice ? '' : 'nema'}">`).join(''); t.append(f); }
    if (tekst) { const q = document.createElement('p'); q.textContent = tekst; t.append(q); }
    const r = document.createElement('div'); r.className = 'dugmad';
    dugmad.forEach(([ime, radnja], i) => { const b = document.createElement('button'); b.className = `dugme ${i ? 'linija' : 'zuto'}`; b.textContent = ime; b.addEventListener('click', () => { skloni(); zvuk.klik(); radnja(); }); r.append(b); });
    t.append(r); telo.append(p); prati(); r.firstChild?.focus({ preventScroll: true });
    return t.querySelector('.i-lik');
  }
  const skloni = () => telo.querySelector('.i-poruka')?.remove();
  const greska = () => poruka({ naslov: 'iGRA SE NiJe UČiTALA', tekst: 'Proveri internet i probaj ponovo.', dugmad: [['Zatvori', zatvori]] });
  const alat = { zvuk, masi, skok, prati, mirno, poruka, skloni, zatvori,
    otvori(ime) { zatvori(); otvori(ime); }, greska };

  async function otvori(ime) {
    if (d.open) return; if (vraca) { ceka = ime; return; } const z = ++zeton;
    zvuk.otkljucaj(); d.dataset.igra = ime; d.querySelector('#igra-ime').textContent = IGRE[ime].ime; telo.replaceChildren();
    document.documentElement.classList.add('u-igri'); d.showModal(); otvorena = true; history.pushState({ igra: ime }, '');
    try { const [m] = await Promise.all([IGRE[ime].ucitaj(), stilIgara()]); if (z !== zeton || !d.open) return; ugasi = m.default(telo, alat); prati(); }
    catch (g) { console.error(g); if (z === zeton && d.open) greska(); }
  }
  function pocisti() { // odmah, a „close“ događaj (taster Esc) samo ako već nije urađeno
    if (!otvorena || d.open) return; otvorena = false; zeton++; ugasi?.(); ugasi = null; telo.replaceChildren(); zvuk.tempo(1); document.documentElement.classList.remove('u-igri'); dnevno(); crtajMoje(); prati(); if (history.state?.igra) { vraca = setTimeout(vraceno, 700); history.back(); }
  }
  d.addEventListener('close', pocisti);
  // Dok se istorija vraća jedan korak, sledeća igra sačeka, da se ne bi vratila i cela strana
  function vraceno() { clearTimeout(vraca); vraca = 0; if (ceka) { const i = ceka; ceka = null; otvori(i); } }
  addEventListener('popstate', () => { if (vraca) return vraceno(); if (d.open && !history.state?.igra) zatvori(); });
  d.querySelector('.i-x').addEventListener('click', zatvori);
  karte.addEventListener('click', e => { const k = e.target.closest('.karta'); if (k) otvori(k.dataset.igra); });
  if (history.state?.igra) history.replaceState(null, '');
}
