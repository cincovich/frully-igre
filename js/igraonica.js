import { monster, vocka, ikona, okice } from './monsters.js';
import { zvuk } from './zvuk.js';
import { iksSvg, oksSvg, kockaSvg } from './igre/crtezi.js';

const IGRE = {
  trka: { ime: 'TRKA ZA ROLNiCAMA', ucitaj: () => import('./igre/trka.js') },
  iksoks: { ime: 'iKS-OKS', ucitaj: () => import('./igre/iksoks.js') },
  puzle: { ime: 'PUZLe', ucitaj: () => import('./igre/puzle.js') },
};
export const IKONA_ZVUKA = '<svg viewBox="0 0 48 48" aria-hidden="true"><path d="M7 18H15L26 8V40L15 30H7Z" fill="currentColor"/><g class="talasi"><path d="M32 17Q37 24 32 31M37 11Q46 24 37 37"/></g><g class="iks"><path d="M33 18L44 30M44 18L33 30"/></g></svg>';
export function dugmeZvuka(b) {
  if (!zvuk.dostupan) { b.hidden = true; return () => {}; }
  b.innerHTML = IKONA_ZVUKA; b.addEventListener('click', () => zvuk.prebaci());
  return zvuk.naPromenu(s => { b.setAttribute('aria-pressed', s === true); b.setAttribute('aria-label', s === true ? 'Isključi muziku i zvuk' : 'Uključi muziku i zvuk'); });
}

const crtez = {
  trka: () => `<div class="c-trka">${monster('jabuka', { pose: 'stoji', cls: 'trci' })}<svg class="c-kocke" viewBox="0 0 150 150" aria-hidden="true">${kockaSvg(0, 75)}${kockaSvg(75, 75)}${kockaSvg(37, 0)}</svg></div>`,
  iksoks: () => `<div class="c-iks">${['x', 'o', 'x', '', 'x', 'o', 'o', '', ''].map(z => `<i>${z === 'x' ? iksSvg : z ? oksSvg : ''}</i>`).join('')}</div>`,
  puzle: () => `<svg class="c-puzle" viewBox="0 0 300 300" aria-hidden="true"><defs><path id="cp" d="M0 0H140V48C180 28 180 112 140 92V140H92C112 180 28 180 48 140H0Z"/><clipPath id="cpk"><use href="#cp"/></clipPath></defs>
    <path d="M150 10H290V290H10V150H58C38 190 122 190 102 150H150V102C190 122 190 38 150 58Z" fill="#a4d05f"/><g transform="translate(118 118) scale(1.75)">${vocka('jabuka', '#1d4a37')}${okice('jabuka')}</g>
    <g transform="rotate(-9) translate(-14 -2)"><g clip-path="url(#cpk)"><rect width="190" height="190" fill="#f8da48"/><g transform="translate(14 8) scale(1.12)">${vocka('kajsija', '#dd552b', '#1d4a37')}${okice('kajsija')}</g></g></g></svg>`,
};

export function postaviIgraonicu({ masi, skok, prati, mirno }) {
  document.querySelectorAll('.karta').forEach(k => { k.querySelector('.k-crtez').innerHTML = crtez[k.dataset.igra](); });
  const d = document.createElement('dialog'); d.className = 'igra'; d.setAttribute('aria-labelledby', 'igra-ime');
  d.innerHTML = '<div class="i-vrh"><h2 id="igra-ime"></h2><button class="i-zvuk zvucnik"></button><button class="i-x" aria-label="Zatvori igru"><svg viewBox="0 0 48 48" aria-hidden="true"><path d="M11 11L37 37M37 11L11 37"/></svg></button></div><div class="i-telo"></div>';
  document.body.append(d);
  const telo = d.querySelector('.i-telo'); let ugasi = null, zeton = 0;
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
  const alat = { zvuk, masi, skok, prati, mirno, poruka, skloni, zatvori: () => d.close(),
    izbor(stavke, izabran, naIzbor, oznaka) { // red dugmadi za izbor lika, slike ili težine
      const r = document.createElement('div'); r.className = 'i-izbor'; r.setAttribute('role', 'group'); r.setAttribute('aria-label', oznaka);
      r.innerHTML = stavke.map(s => `<button data-v="${s.v}" aria-pressed="${s.v === izabran}" ${s.lik ? `aria-label="${s.opis || s.ime || s.v}"` : ''}>${s.lik ? s.lik.map(l => ikona(l, { jabuka: '#7fae35', kajsija: '#fb9234', sljiva: '#a469ea' }[l])).join('') : ''}${s.ime ? `<span>${s.ime}</span>` : ''}</button>`).join('');
      r.addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; r.querySelectorAll('button').forEach(x => x.setAttribute('aria-pressed', x === b)); zvuk.klik(); naIzbor(b.dataset.v); });
      return r;
    } };

  async function otvori(ime) {
    if (d.open) return; const z = ++zeton;
    zvuk.otkljucaj(); d.dataset.igra = ime; d.querySelector('#igra-ime').textContent = IGRE[ime].ime; telo.replaceChildren();
    document.documentElement.classList.add('u-igri'); d.showModal(); history.pushState({ igra: ime }, '');
    try { const m = await IGRE[ime].ucitaj(); if (z !== zeton || !d.open) return; ugasi = m.default(telo, alat); prati(); }
    catch (g) { console.error(g); if (z === zeton && d.open) poruka({ naslov: 'iGRA SE NiJe UČiTALA', tekst: 'Proveri internet i probaj ponovo.', dugmad: [['Zatvori', () => d.close()]] }); }
  }
  d.addEventListener('close', () => { zeton++; ugasi?.(); ugasi = null; telo.replaceChildren(); zvuk.tempo(1); document.documentElement.classList.remove('u-igri'); prati(); if (history.state?.igra) history.back(); });
  addEventListener('popstate', () => { if (d.open && !history.state?.igra) d.close(); });
  d.querySelector('.i-x').addEventListener('click', () => d.close());
  document.querySelector('.karte').addEventListener('click', e => { const k = e.target.closest('.karta'); if (k) otvori(k.dataset.igra); });
  if (history.state?.igra) history.replaceState(null, '');
}
