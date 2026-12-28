import { Dodirni } from './uredjaj.js?v=261228014855';
import { PRIJEM, INSTAGRAM } from './podesavanja.js?v=261228014855';

const KLJUC = 'frully-igre-porudzbina';
const cisto = s => s.replace(/\s+/g, ' ').trim();
export const telefon = s => { const t = s.replace(/[\s\-/().]/g, '').replace(/^(\+381|00381|381)0?/, '0'); return /^0[1-9]\d{7,8}$/.test(t) ? t : ''; };
const PROVERE = {
  ime: v => cisto(v).length >= 3 ? '' : 'Upiši ime i prezime.',
  telefon: v => telefon(v) ? '' : 'Upiši ispravan broj, na primer 064 123 4567.',
  adresa: v => /\d|\bbb\b/i.test(v) && cisto(v).length >= 4 ? '' : 'Upiši ulicu i broj.',
  posta: v => /^[1-3]\d{4}$/.test(v.trim()) ? '' : 'Poštanski broj ima 5 cifara.',
  mesto: v => cisto(v).length >= 2 ? '' : 'Upiši mesto.',
};
const kutija = n => n % 10 === 1 && n % 100 !== 11 ? 'kutija' : n % 10 >= 2 && n % 10 <= 4 && (n % 100 < 12 || n % 100 > 14) ? 'kutije' : 'kutija';
const noviBroj = () => {
  const a = 'ABCDEFGHJKMNPQRSTUVWXYZ23456789', d = new Date(), r = crypto.getRandomValues(new Uint8Array(5));
  return `F${String(d.getDate()).padStart(2, '0')}${String(d.getMonth() + 1).padStart(2, '0')}-${[...r].map(x => a[x % a.length]).join('')}`;
};

export function postaviPorudzbinu({ REDOSLED, UKUSI, MAX, naPromenu, uspeh = () => {} }) {
  const f = document.querySelector('.korpa'), $ = s => f.querySelector(s);
  const korpa = Object.fromEntries(REDOSLED.map(u => [u, 0]));
  const polja = Object.keys(PROVERE), dugme = $('.posalji'), ishod = document.querySelector('.ishod');
  let broj = '', salje = false;
  const napisDugmeta = PRIJEM ? 'Pošalji porudžbinu' : 'Pripremi porudžbinu';
  dugme.textContent = napisDugmeta;

  try {
    const s = JSON.parse(sessionStorage.getItem(KLJUC)) || {};
    REDOSLED.forEach(u => { const n = Math.floor(+s.korpa?.[u]); if (n > 0) korpa[u] = Math.min(n, MAX); });
    [...polja, 'napomena'].forEach(p => { if (typeof s[p] === 'string') f.elements[p].value = s[p]; });
  } catch { /* privatni režim ili oštećen zapis: krećemo od prazne */ }
  const sacuvaj = () => { try { sessionStorage.setItem(KLJUC, JSON.stringify({ korpa, ...Object.fromEntries([...polja, 'napomena'].map(p => [p, f.elements[p].value])) })); } catch {} };

  const stavke = () => REDOSLED.filter(u => korpa[u]).map(u => ({ ukus: UKUSI[u].ime, kolicina: korpa[u] }));
  const ukupno = () => REDOSLED.reduce((z, u) => z + korpa[u], 0);

  function osvezi() {
    const n = ukupno();
    $('.k-lista').replaceChildren(...stavke().map(s => { const li = document.createElement('li'); li.textContent = `${s.kolicina} × ${s.ukus}`; return li; }));
    $('.k-ukupno').textContent = n ? `Ukupno ${n} ${kutija(n)}, ${n * 6} rolnica` : `${Dodirni} kutiju da je dodaš u porudžbinu.`;
    if (n) $('.g-korpa').textContent = '';
    naPromenu(korpa);
  }
  function promeni(u, d) {
    const pre = korpa[u];
    korpa[u] = Math.min(MAX, Math.max(0, pre + d));
    if (korpa[u] !== pre) { broj = ''; vrati(); sacuvaj(); osvezi(); }
    return korpa[u] - pre;
  }
  function proveri(p) {
    const g = PROVERE[p](f.elements[p].value), e = f.elements[p];
    $(`#g-${p}`).textContent = g;
    g ? e.setAttribute('aria-invalid', 'true') : e.removeAttribute('aria-invalid');
    return !g;
  }
  polja.forEach(p => {
    f.elements[p].addEventListener('blur', () => { if (f.elements[p].value) proveri(p); });
    f.elements[p].addEventListener('input', () => { if (f.elements[p].hasAttribute('aria-invalid')) proveri(p); });
  });
  f.addEventListener('input', () => { broj = ''; sacuvaj(); });

  const podaci = () => ({
    broj, stavke: stavke(), ime: cisto(f.elements.ime.value), telefon: telefon(f.elements.telefon.value), adresa: cisto(f.elements.adresa.value),
    posta: f.elements.posta.value.trim(), mesto: cisto(f.elements.mesto.value), napomena: f.elements.napomena.value.trim(),
  });
  const uTekst = p => [`Zdravo, želim da poručim (${p.broj}):`, ...p.stavke.map(s => `${s.kolicina} × ${s.ukus}`), '', p.ime, p.telefon, `${p.adresa}, ${p.posta} ${p.mesto}`, ...(p.napomena ? [`Napomena: ${p.napomena}`] : [])].join('\n');

  function vrati() { ishod.hidden = true; f.hidden = false; }
  function prikaziIshod(naslov, tekst, { poruka, dugmad }) {
    ishod.replaceChildren();
    const h = document.createElement('h3'); h.textContent = naslov; h.tabIndex = -1;
    const p = document.createElement('p'); p.textContent = tekst;
    ishod.append(h, p);
    if (poruka) { const t = document.createElement('textarea'); t.readOnly = true; t.value = poruka; t.rows = poruka.split('\n').length + 1; t.setAttribute('aria-label', 'Tekst porudžbine'); t.onclick = () => t.select(); ishod.append(t); }
    const d = document.createElement('div'); d.className = 'dugmad'; d.append(...dugmad); ishod.append(d);
    f.hidden = true; ishod.hidden = false; h.focus({ preventScroll: true });
    ishod.scrollIntoView({ block: 'center' });
  }
  const napravi = (oznaka, klasa, tekst, radnja) => { const e = document.createElement(oznaka); e.className = `dugme ${klasa}`; e.textContent = tekst; radnja && e.addEventListener('click', radnja); if (oznaka === 'button') e.type = 'button'; return e; };
  async function kopiraj(t) { try { await navigator.clipboard.writeText(t); return true; } catch { return false; } }

  async function prekoInstagrama(p, nijeUspelo) {
    const t = uTekst(p), ok = await kopiraj(t);
    const ig = napravi('a', 'plavo', 'Otvori Instagram'); ig.href = INSTAGRAM; ig.target = '_blank'; ig.rel = 'noopener';
    ig.addEventListener('click', () => { kopiraj(t); });
    prikaziIshod(nijeUspelo ? 'SLANJe NiJe USPeLO' : 'JOŠ JeDAN KORAK',
      `${nijeUspelo ? 'Nismo dobili potvrdu da je porudžbina stigla, ali ništa nije izgubljeno. ' : ''}${ok ? 'Porudžbina je kopirana. Otvori Instagram, nalepi je u poruku i pošalji.' : 'Kopiraj ovaj tekst, otvori Instagram i pošalji ga kao poruku.'}`,
      { poruka: t, dugmad: [ig, napravi('button', 'linija', nijeUspelo ? 'Pokušaj ponovo' : 'Izmeni', () => { vrati(); dugme.focus(); })] });
  }
  async function naServer(p) {
    const prekid = new AbortController(), sat = setTimeout(() => prekid.abort(), 15000);
    try {
      // text/plain: Apps Script ne odgovara na CORS „preflight“ koji bi application/json izazvao
      const r = await fetch(PRIJEM, { method: 'POST', headers: { 'Content-Type': 'text/plain;charset=utf-8' }, body: JSON.stringify({ ...p, zamka: f.elements.sajt.value }), signal: prekid.signal });
      if (!r.ok) return false;
      const o = await r.json(); return o.ok === true && o.broj === p.broj;
    } catch { return false; } finally { clearTimeout(sat); }
  }

  f.addEventListener('submit', async e => {
    e.preventDefault(); if (salje) return;
    const losa = polja.filter(p => !proveri(p));
    if (!ukupno()) { $('.g-korpa').textContent = 'Dodaj bar jednu kutiju.'; document.querySelector('.kutije').scrollIntoView({ block: 'center' }); return; }
    if (losa.length) { f.elements[losa[0]].focus(); return; }
    broj ||= noviBroj(); // isti broj pri ponovnom slanju, da se porudžbina ne upiše dvaput
    const p = podaci();
    if (!PRIJEM) return prekoInstagrama(p);
    salje = true; dugme.disabled = true; dugme.textContent = 'Šaljem';
    const zakljucano = [...document.querySelectorAll('.kutije button'), ...f.querySelectorAll('input,textarea')]; zakljucano.forEach(x => { x.disabled = true; });
    const ok = await naServer(p);
    zakljucano.forEach(x => { x.disabled = false; });
    salje = false; dugme.disabled = false; dugme.textContent = napisDugmeta;
    if (!ok) return prekoInstagrama(p, true);
    REDOSLED.forEach(u => { korpa[u] = 0; }); f.elements.napomena.value = ''; broj = ''; sacuvaj(); osvezi();
    prikaziIshod('PORUDŽBiNA Je STiGLA', `Broj porudžbine je ${p.broj}. Javljamo se na ${p.telefon} da potvrdimo cenu i isporuku.`, { dugmad: [napravi('button', 'plavo', 'Nova porudžbina', vrati)] });
    uspeh();
  });
  osvezi();
  return { promeni, korpa };
}
