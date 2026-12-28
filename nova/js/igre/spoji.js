import { ikona } from '../monsters.js?v=261228020059';
import { komp } from '../uredjaj.js?v=261228020059';
import { oksSvg, kockaSvg } from './crtezi.js?v=261228020059';
import { LIKOVI, OBOD, uURL, mestoNa, proba, nivoi, krajNivoa } from './pomoc.js?v=261228020059';
import { N, nova, nivo, zameni, talas, padni, izvadi, promesaj, potezi, vredi, susedi } from './spoji-logika.js?v=261228020059';

const PISTAC = '<svg viewBox="0 0 100 100"><g transform="rotate(24 50 50)"><path d="M50 5C88 14 92 66 50 95C8 66 12 14 50 5Z" fill="#c98a3c"/><path d="M50 5C10 12 4 68 50 95C30 66 30 30 50 5Z" fill="#f0d49a"/><path d="M50 5C90 12 96 68 50 95C70 66 70 30 50 5Z" fill="#e2b45c"/><path d="M50 12C69 32 69 64 50 88C31 64 31 32 50 12Z" fill="#6c9a2e"/><path d="M47 24C38 38 38 58 46 72" fill="none" stroke="#b8dd72" stroke-width="6" stroke-linecap="round"/></g></svg>';
const kocka = d => `<svg viewBox="0 0 100 100">${d ? kockaSvg(26, 4, 60) + kockaSvg(6, 34, 60) : kockaSvg(12, 12, 76)}</svg>`;
const SVE = `<svg viewBox="0 0 100 100">${['#7fae35', '#fb9234', '#a469ea', '#dd3f26', '#f8da48', '#28b3a7'].map((b, i) => `<path d="M50 50L50 6A44 44 0 0 1 88.100 28Z" transform="rotate(${i * 60} 50 50)" fill="${b}"/>`).join('')}<circle cx="50" cy="50" r="17" fill="#fff"/></svg>`;
const VOCE = [...LIKOVI.map(k => uURL(ikona(k, OBOD[k], '#1d4a37'))), uURL(oksSvg), uURL(PISTAC)], SLIKA = p => p.t === 'v' ? VOCE[p.v] : p.t === 's' ? uURL(kocka(p.z > 1)) : p.t === 'r' ? 'assets/frulica.svg' : uURL(SVE);
const CILJ = k => k === 's' ? uURL(kocka()) : k === 'r' ? 'assets/frulica.svg' : VOCE[k], IME = { 0: 'jabuka', 1: 'kajsija', 2: 'šljiva', 3: 'preseka rolnice', 4: 'pistaća', s: 'kocki šećera', r: 'rolnica do dna' };

export default function (telo, alat) {
  const { zvuk, poruka, skloni, mirno } = alat;
  telo.innerHTML = '<div class="g-okvir"><div class="g-red"><b class="s-potezi"></b><div class="s-ciljevi"></div><p class="g-stanje" aria-live="polite"></p></div><div class="g-sto"><div class="s-tabla"></div></div></div>';
  const $ = s => telo.querySelector(s), st = $('.g-stanje'), sto = $('.g-sto'), tab = $('.s-tabla');
  let T = [], L = null, br = 1, a = 40, zauzet = true, ostalo = {}, pot = 0, bira = -1, z = 0; const el = new Map();
  const cekaj = ms => new Promise(r => setTimeout(r, mirno ? 30 : ms));
  const stavi = (e, i, r = i / N | 0) => { e.style.transform = `translate(${i % N * a}px,${r * a}px)`; };
  function uskladi(odakle) { // slaže slike na tabli prema stanju pravila
    const ziv = new Set(), upada = [];
    T.forEach((p, i) => { if (!p) return; ziv.add(p.id); let e = el.get(p.id); const opis = p.t + (p.v ?? '') + (p.sp || '') + (p.z || '');
      if (!e) { e = document.createElement('div'); e.innerHTML = '<img alt="" draggable="false">'; el.set(p.id, e); const r = odakle?.get(p.id); if (r != null) { stavi(e, i, r); upada.push([e, i]); } else stavi(e, i); tab.append(e); }
      if (e._o !== opis) { e._o = opis; e.className = `s-voce${p.sp ? ' sp-' + p.sp : ''}${p.t === 'r' ? ' s-rol' : ''}`; e.firstChild.src = SLIKA(p); }
      e.style.width = e.style.height = a + 'px'; if (!upada.length || upada.at(-1)[0] !== e) stavi(e, i); });
    el.forEach((e, k) => { if (ziv.has(k)) return; el.delete(k); e.classList.add('nema'); setTimeout(() => e.remove(), mirno ? 0 : 200); });
    if (upada.length) { tab.getBoundingClientRect(); upada.forEach(([e, i]) => stavi(e, i)); }
  }
  function pisi() {
    $('.s-potezi').textContent = `${pot} ${pot % 10 === 1 && pot % 100 !== 11 ? 'potez' : 'poteza'}`;
    $('.s-ciljevi').innerHTML = Object.entries(ostalo).map(([k, n]) => `<span class="${n ? '' : 'gotov'}" aria-label="Još ${n} ${IME[k]}"><img src="${CILJ(k)}" alt=""><b>${n || '<svg viewBox="0 0 24 24"><path d="M4 13L10 19L20 6"/></svg>'}</b></span>`).join('');
  }
  function mere() { const n = Math.floor(Math.min(sto.clientWidth, sto.clientHeight, 640) / N); if (!n) return; a = n; tab.style.width = tab.style.height = a * N + 'px'; uskladi(); }
  function kreni(n) { z++; skloni(); br = n; L = nivo(n); pot = L.p; ostalo = { ...L.cilj }; T = nova(L); el.forEach(e => e.remove()); el.clear(); biraj(-1); zauzet = false; st.textContent = `Nivo ${n}`; pisi(); mere(); }
  const biraj = i => { el.get(T[bira]?.id)?.classList.remove('bira'); bira = i; el.get(T[i]?.id)?.classList.add('bira'); };
  const skini = (k, n) => { if (n && ostalo[k]) ostalo[k] = Math.max(0, ostalo[k] - n); };
  async function potez(i, j) {
    if (zauzet || !T[i] || !T[j] || !susedi(i, j)) return; const t = z; zauzet = true; biraj(-1); zvuk.klik();
    if (!vredi(T, i, j)) { if (T[i].t !== 's' && T[j].t !== 's') { const [p, q] = [el.get(T[i].id), el.get(T[j].id)]; stavi(p, j); stavi(q, i); await cekaj(200); if (t !== z) return; stavi(p, i); stavi(q, j); await cekaj(200); } if (t === z) zauzet = false; return; }
    let h = zameni(T, i, j), lanac = 0; pot--; uskladi(); await cekaj(210); if (t !== z) return;
    for (;;) {
      const r = talas(T, h); h = undefined;
      if (r) { lanac++; zvuk.rolnica(Math.min(9, lanac - 1 + (r.polja > 5 ? 2 : 0))); for (const v in r.voce) skini(v, r.voce[v]); skini('s', r.secer); } else { const n = izvadi(T); if (!n) break; skini('r', n); zvuk.rolnica(7); }
      uskladi(); pisi(); await cekaj(190); if (t !== z) return; uskladi(padni(T, L.v)); await cekaj(270); if (t !== z) return;
    }
    if (Object.values(ostalo).every(n => !n)) { const d = pot / L.p; return krajNivoa(alat, { igra: 'spoji', n: br, zv: d >= .3 ? 3 : d >= .1 ? 2 : 1, naslov: `NiVO ${br} Je GOTOV`, naNivo: kreni, sviNivoi: () => N0.prikazi() }); }
    if (pot <= 0) { zvuk.nereseno(); poruka({ naslov: 'NeMA ViŠe POTeZA', tekst: `Nivo ${br} možeš odmah da probaš ponovo.`, dugmad: [['Probaj ponovo', () => kreni(br)], ['Svi nivoi', () => N0.prikazi()]] }); return; }
    if (!potezi(T).length) { st.textContent = 'Nema spojeva, mešam tablu'; await cekaj(700); if (t !== z) return; promesaj(T); uskladi(); await cekaj(260); if (t !== z) return; st.textContent = `Nivo ${br}`; }
    zauzet = false;
  }
  let od = null; const polje = e => { const [x, y] = mestoNa(tab, e), c = Math.floor(x / a), r = Math.floor(y / a); return c >= 0 && c < N && r >= 0 && r < N ? r * N + c : -1; };
  tab.addEventListener('pointerdown', e => { if (zauzet) return; e.preventDefault(); const i = polje(e); if (i < 0) return; if (bira >= 0 && susedi(bira, i)) return potez(bira, i); if (T[i].t === 's') return biraj(-1); od = { i, x: e.clientX, y: e.clientY }; biraj(i); try { tab.setPointerCapture(e.pointerId); } catch {} });
  tab.addEventListener('pointermove', e => { if (!od) return; const dx = e.clientX - od.x, dy = e.clientY - od.y; if (Math.max(Math.abs(dx), Math.abs(dy)) < a * .4) return; const i = od.i, c = i % N, r = i / N | 0; od = null; const vod = Math.abs(dx) > Math.abs(dy), nc = c + (vod ? Math.sign(dx) : 0), nr = r + (vod ? 0 : Math.sign(dy)); if (nc >= 0 && nc < N && nr >= 0 && nr < N) potez(i, nr * N + nc); });
  const pusti = () => { od = null; }; tab.addEventListener('pointerup', pusti); tab.addEventListener('pointercancel', pusti);
  const ro = new ResizeObserver(mere); ro.observe(sto);
  const N0 = nivoi(telo, { igra: 'spoji', zvuk, tekst: `${komp ? 'Povuci' : 'Prevuci'} voće da spojiš tri ista i ispuni cilj. Četiri u nizu čisti ceo red, a pet celu vrstu.`, naStart: kreni });
  proba(telo, { get T() { return T; }, potez, kreni, get zauzet() { return zauzet; }, get pot() { return pot; }, get ostalo() { return ostalo; }, set(o) { if (o.pot != null) pot = o.pot; if (o.ostalo) ostalo = o.ostalo; pisi(); }, uskladi, potezi: () => potezi(T) });
  return () => { z++; ro.disconnect(); };
}
