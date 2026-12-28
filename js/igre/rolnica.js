import { monster, ikona } from '../monsters.js?v=261228015234';
import { komp } from '../uredjaj.js?v=261228015234';
import { LIKOVI, OBOD, IMENA, proba } from './pomoc.js?v=261228015234';

const KORA = { jabuka: ['#7a3f12', '#c98a3c'], kajsija: ['#a8430c', '#f08a30'], sljiva: ['#3b1222', '#8a3647'] };
const NADEV = { brauni: { ime: 'Brauni', b: ['#3a160e', '#5a2a18', '#7a3a1e', '#2a0f0a'] }, baklava: { ime: 'Baklava', b: ['#e2b45c', '#c98a3c', '#f0d49a', '#8a5a26'] }, pistac: { ime: 'Pistać i kadaif', b: ['#8fb04a', '#a4d05f', '#e2b45c', '#6c8a2e'] } };
const PRAVE = { 'sljiva brauni': 'Šljiva i brauni', 'jabuka baklava': 'Jabuka i baklava', 'kajsija pistac': 'Dubai kajsija i pistać' };
const A = 50, L = 520, T = 40, Y = 300;
const rnd = i => { const x = Math.sin(i * 91.7) * 43758.5; return x - Math.floor(x); };
const mrve = b => [...Array(70)].map((_, i) => ({ u: A + 14 + (L - 28) * (i + rnd(i) * .8) / 70, o: 15 + rnd(i + 99) * 12, r: 4.5 + rnd(i + 200) * 5, c: b[i % b.length], d: rnd(i + 300) }));
const gomila = b => `<svg viewBox="0 0 100 100" aria-hidden="true">${[...Array(26)].map((_, i) => { const r = Math.floor((Math.sqrt(8 * i + 1) - 1) / 2), k = i - r * (r + 1) / 2; return `<circle cx="${50 + (k - r / 2) * 13 + rnd(i) * 5}" cy="${24 + r * 10 + rnd(i + 50) * 4}" r="${7 + rnd(i + 20) * 4}" fill="${b[i % b.length]}"/>`; }).join('')}</svg>`;
function presek([tamna, svetla], b) {
  let d = ''; for (let i = 0; i <= 80; i++) { const a = i / 80 * Math.PI * 4.6, r = 7 + i / 80 * 32; d += `${i ? 'L' : 'M'}${(50 + r * Math.cos(a)).toFixed(1)} ${(50 + r * Math.sin(a)).toFixed(1)}`; }
  const m = [...Array(34)].map((_, i) => { const a = i * 2.4, r = 9 + i * .82; return `<circle cx="${(50 + r * Math.cos(a)).toFixed(1)}" cy="${(50 + r * Math.sin(a)).toFixed(1)}" r="${3.4 + i % 3}" fill="${b[i % b.length]}"/>`; }).join('');
  return `<svg viewBox="0 0 100 100" aria-hidden="true"><circle cx="50" cy="50" r="46" fill="${tamna}"/><circle cx="50" cy="50" r="41" fill="${b[0]}"/>${m}<path d="${d}" fill="none" stroke="${tamna}" stroke-width="8" stroke-linecap="round"/><path d="${d}" fill="none" stroke="${svetla}" stroke-width="4.500" stroke-linecap="round"/><circle cx="50" cy="50" r="43" fill="none" stroke="${svetla}" stroke-width="4"/></svg>`;
}
function naKori(u, off, s) { // kora se mota zdesna nalevo u spiralu
  const c = A + L - s; if (u <= c || s < 1) return [u, Y - off];
  const th = Math.sqrt(4 * Math.PI * s / T), R = T * th / (2 * Math.PI), l = u - c, ph = Math.sqrt(Math.max(0, 4 * Math.PI * (s - l) / T)), r = Math.max(0, T * ph / (2 * Math.PI) - off), al = Math.PI / 2 - (th - ph);
  return [c + r * Math.cos(al), Y - R + r * Math.sin(al)];
}

export default function (telo, { zvuk, masi, skok, prati, mirno, zatvori }) {
  let kora, nadev, korak = 0, s = 0, M = [], raf = 0, z = 0;
  telo.innerHTML = '<div class="n-okvir"><h3 class="n-naslov" aria-live="polite"></h3><div class="n-scena"><svg viewBox="0 0 620 340" aria-hidden="true"><rect x="-3000" y="300" width="7000" height="3000" fill="#f8da48"/><path class="n-k2" fill="none" stroke-width="16" stroke-linejoin="round"/><path class="n-k1" fill="none" stroke-width="9" stroke-linejoin="round"/><g class="n-mrve"></g></svg></div><div class="n-izbor"></div></div>';
  const $ = q => telo.querySelector(q), nas = $('.n-naslov'), iz = $('.n-izbor'), sc = $('.n-scena'), ok = $('.n-okvir'), k1 = $('.n-k1'), k2 = $('.n-k2'), gm = $('.n-mrve');
  function crtaj(duz = 1, pad = 1) {
    let d = ''; const n = 220; if (kora && duz > 0) for (let i = 0; i <= n; i++) { const [x, y] = naKori(A + L / 2 + (i / n - .5) * L * duz, 8, s * L); d += (i ? 'L' : 'M') + x.toFixed(1) + ' ' + y.toFixed(1); }
    k1.setAttribute('d', d); k2.setAttribute('d', d);
    M.forEach((m, i) => { const q = Math.min(1, Math.max(0, pad * 1.6 - m.d * .6)), [x, y] = naKori(m.u, m.o, s * L), e = gm.children[i]; e.setAttribute('cx', x.toFixed(1)); e.setAttribute('cy', (y - (1 - q * q) * 340).toFixed(1)); });
  }
  const anim = (ms, f) => new Promise(r => { const t = z; if (mirno) { f(1); return r(); } let t0; const k = n => { if (t !== z) return; t0 ??= n; const q = Math.min(1, (n - t0) / ms); f(q); q < 1 ? raf = requestAnimationFrame(k) : r(); }; raf = requestAnimationFrame(k); });
  const dugmad = (n, f) => { iz.replaceChildren(...n.map(([v, ime, sl]) => { const b = document.createElement('button'); b.className = 'n-dugme'; b.dataset.v = v; b.innerHTML = `${sl}<span>${ime}</span>`; b.addEventListener('click', () => f(v)); return b; })); };
  function nova() {
    z++; cancelAnimationFrame(raf); kora = nadev = null; s = 0; M = []; gm.replaceChildren(); korak = 1; ok.classList.remove('kraj', 'mota'); $('.n-kraj')?.remove(); crtaj(0);
    nas.textContent = 'iZABeRi KORU'; dugmad(LIKOVI.map(k => [k, IMENA[k], ikona(k, OBOD[k], '#1d4a37')]), async k => {
      if (korak !== 1) return; korak = 1.5; kora = k; k2.setAttribute('stroke', KORA[k][0]); k1.setAttribute('stroke', KORA[k][1]); zvuk.zamah(); await anim(450, q => crtaj(1 - (1 - q) ** 3)); korak = 2;
      nas.textContent = 'DODAJ NADeV'; dugmad(Object.entries(NADEV).map(([v, n]) => [v, n.ime, gomila(n.b)]), async v => {
        if (korak !== 2) return; korak = 2.5; nadev = v; M = mrve(NADEV[v].b); gm.innerHTML = M.map(m => `<circle r="${m.r.toFixed(1)}" cy="-60" fill="${m.c}"/>`).join(''); zvuk.pop(); await anim(800, q => crtaj(1, q)); zvuk.legne(); korak = 3; ok.classList.add('mota');
        nas.textContent = 'UROLAJ Je'; iz.innerHTML = `<p>${komp ? 'Uhvati mišem i vuci ulevo.' : 'Vuci prstom ulevo.'}</p>`;
      });
    });
  }
  let vuk = null, zvukS = 0; const motaj = ds => { if (korak !== 3) return; s = Math.min(1, Math.max(0, s + ds)); if (s - zvukS > .16) { zvukS = s; zvuk.klik(); } if (s < zvukS) zvukS = s; crtaj(); if (s >= .985) gotovo(); };
  sc.addEventListener('pointerdown', e => { if (korak !== 3) return; e.preventDefault(); vuk = e.clientX; try { sc.setPointerCapture(e.pointerId); } catch {} });
  sc.addEventListener('pointermove', e => { if (vuk === null) return; const dx = vuk - e.clientX; vuk = e.clientX; motaj(dx / (sc.clientWidth * .75)); });
  const pusti = () => { vuk = null; }; sc.addEventListener('pointerup', pusti); sc.addEventListener('pointercancel', pusti);
  const taster = e => { if (korak === 3 && (e.code === 'ArrowLeft' || e.code === 'ArrowRight')) { e.preventDefault(); motaj(e.code === 'ArrowLeft' ? .07 : -.07); } }; addEventListener('keydown', taster);
  function gotovo() {
    korak = 4; vuk = null; zvukS = 0; s = 1; crtaj(); zvuk.pobeda(); const prava = PRAVE[`${kora} ${nadev}`], t = z;
    setTimeout(() => {
      if (t !== z) return; ok.classList.add('kraj'); const k = document.createElement('div'); k.className = 'n-kraj';
      k.innerHTML = `<div class="n-par"><div class="n-lik">${monster(kora)}</div><div class="n-presek">${presek(KORA[kora], NADEV[nadev].b)}</div></div><h3>${prava ? 'OVO Je PRAVi FRULLY UKUS' : 'OVO Je TVOJ iZUM'}</h3><p>${prava || `${IMENA[kora]} i ${NADEV[nadev].ime.toLowerCase()}`}</p><div class="dugmad"><button class="dugme zuto">Napravi još jednu</button>${prava ? '<button class="dugme linija">Pogledaj kutiju</button>' : ''}</div>`;
      telo.append(k); prati(); const [b1, b2] = k.querySelectorAll('.dugme'); b1.addEventListener('click', () => { zvuk.klik(); nova(); }); b2?.addEventListener('click', () => { zatvori(); setTimeout(() => document.querySelector('.kutije').scrollIntoView({ block: 'center' }), 350); });
      const l = k.querySelector('.cudo'); setTimeout(() => { skok(l, 50); masi(l); zvuk.skok(); }, 350);
    }, mirno ? 100 : 700);
  }
  nova(); proba(telo, { motaj, get korak() { return korak; }, get s() { return s; } });
  return () => { z++; cancelAnimationFrame(raf); removeEventListener('keydown', taster); };
}
