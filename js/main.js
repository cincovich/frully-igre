import { LOGO_W, LOGO_Y } from './logo.js';
import { monster, vocka, ikona, okice } from './monsters.js';
import { postaviPorudzbinu } from './porudzbina.js';
import { zvuk } from './zvuk.js';
import { postaviIgraonicu, dugmeZvuka } from './igraonica.js';

const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const mirno = matchMedia('(prefers-reduced-motion:reduce)').matches;
const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const glatko = t => t * t * (3 - 2 * t);
const deo = (p, a, b) => clamp((p - a) / (b - a));

const logo = (a = '#fff', b = '#f8da48') => `<g class="bela"><path fill="${a}" fill-rule="evenodd" d="${LOGO_W}"/></g><g class="zuta-slova"><path fill="${b}" fill-rule="evenodd" d="${LOGO_Y}"/></g>`;
$$('[data-logo]').forEach(e => { e.innerHTML = `<svg viewBox="0 0 860 356">${logo()}</svg>`; });

/* ---------- hero ---------- */
$$('.stub').forEach(s => s.insertAdjacentHTML('beforeend', monster(s.dataset.lik, { pose: s.dataset.lik === 'jabuka' ? 'stoji' : 'mase' })));

/* ---------- ukusi ---------- */
const REDOSLED = ['sljiva', 'jabuka', 'kajsija', 'miks'];
const UKUSI = {
  sljiva: { ime: 'Šljiva i brauni', reci: ['ŠLJiVA &', 'BRAUNi'], opis: 'Kora od sušene šljive daje puniji voćni ukus, a unutra je mekan, čokoladni brauni nadev.' },
  jabuka: { ime: 'Jabuka i baklava', reci: ['JABUKA &', 'BAKLAVA'], opis: 'Kora od jabuke daje blagu kiselkastost, a unutra čeka mekan nadev sa ukusom baklave.' },
  kajsija: { ime: 'Dubai kajsija i pistać', reci: ['DUBAi', 'KAJSiJA'], opis: 'Spolja blaga kora od sušene kajsije, unutra nadev od pistaća i kadaifa, kao u Dubai desertu.' },
  miks: { ime: 'Mix', reci: ['SVA TRi', 'U MiXU'], opis: 'Po dve rolnice od svakog ukusa. Probajte zajedno, pa vidite da li svi imate istog favorita.' },
};
const ukusi = $('.ukusi'), tocak = $('.tocak'), opis = $('.opis');

const voceNaTocku = () => {
  let s = '';
  const k = ['sljiva', 'jabuka', 'kajsija'];
  [[455, 40], [385, 32], [315, 26]].forEach(([r, broj], red) => {
    for (let i = 0; i < broj; i++) {
      const a = (i + (red % 2) * .5) / broj * 360;
      s += `<g transform="translate(500 500) rotate(${a}) translate(0 ${-r}) scale(.42) translate(-50 -50)">${vocka(k[i % 3], 'currentColor')}</g>`;
    }
  });
  return `<div class="ploca"><svg viewBox="0 0 1000 1000" opacity=".38">${s}</svg></div>`;
};
tocak.innerHTML = [...Array(8)].map((_, i) => {
  const u = REDOSLED[i % 4];
  return `<div class="mesto ${u === 'miks' ? 'trojka' : ''}" style="--i:${i}">${u === 'miks' ? monster('jabuka', { pose: 'stoji' }) + monster('kajsija') + monster('sljiva') : monster(u)}</div>`;
}).join('') + voceNaTocku();

const BOJA = { jabuka: '#a4d05f', kajsija: '#f8da48', sljiva: '#4a78dc' };
const OBOD = { jabuka: '#7fae35', kajsija: '#fb9234', sljiva: '#a469ea' };
$('.izbor').innerHTML = REDOSLED.map(u => `<button data-u="${u}" aria-label="${UKUSI[u].ime}" aria-pressed="false">${u === 'miks' ? `<span class="tri">${['kajsija', 'jabuka', 'sljiva'].map(k => ikona(k, OBOD[k])).join('')}</span>` : ikona(u, OBOD[u])}</button>`).join('');

let poz = 0, zeton = 0;
const trenutni = () => REDOSLED[((poz % 4) + 4) % 4];
const cekaj = ms => new Promise(r => setTimeout(r, mirno ? 0 : ms));

const vrsta = c => ['jabuka', 'kajsija', 'sljiva'].find(k => c.classList.contains(k));
function masi(lik) {
  const r = $('.ruka-d', lik);
  if (!r || mirno) return;
  r.classList.remove('mase'); r.getBoundingClientRect(); r.classList.add('mase');
}

async function prikazi(prvi) {
  const u = trenutni(), d = UKUSI[u], z = ++zeton;
  ukusi.dataset.ukus = u; zvuk.postaviUkus(u);
  tocak.style.setProperty('--ugao', `${-45 * poz}deg`);
  $$('.rol').forEach(r => r.classList.toggle('on', r.dataset.za === u));
  $$('.izbor button').forEach(b => b.setAttribute('aria-pressed', b.dataset.u === u));
  const mesto = $$('.mesto')[((poz % 8) + 8) % 8];
  $$('.mesto').forEach(m => m.classList.toggle('akt', m === mesto));
  const reci = $$('.rec'), upisi = () => { reci.forEach((r, i) => { $('b', r).textContent = d.reci[i]; }); opis.textContent = d.opis; };
  if (prvi) return upisi();
  reci.forEach(r => r.classList.add('van')); opis.classList.add('van');
  await cekaj(430); if (z !== zeton) return;
  upisi(); reci.forEach(r => r.classList.remove('van')); opis.classList.remove('van');
  await cekaj(560); if (z !== zeton) return;
  $$('.cudo', mesto).forEach((c, i) => setTimeout(() => masi(c), i * 140));
}
const pomeri = s => {
  poz += s; prikazi(); zvuk.zamah({ direktno: false });
  const m = $$('.mesto')[((poz % 8) + 8) % 8], z = zeton;
  setTimeout(() => { if (z === zeton) $$('.cudo', m).forEach((c, i) => setTimeout(() => zvuk.glas(vrsta(c), c, { direktno: false }), i * 260)); }, 900);
};
prikazi(true);

$$('.strelica').forEach(b => b.addEventListener('click', () => pomeri(+b.dataset.smer)));
$('.izbor').addEventListener('click', e => {
  const b = e.target.closest('button'); if (!b) return;
  let s = REDOSLED.indexOf(b.dataset.u) - REDOSLED.indexOf(trenutni());
  if (s > 2) s -= 4; if (s < -1) s += 4;
  if (s) pomeri(s);
});
addEventListener('keydown', e => {
  if ((e.key !== 'ArrowLeft' && e.key !== 'ArrowRight') || e.target.closest?.('input,textarea,dialog') || $('dialog[open]')) return;
  const r = ukusi.getBoundingClientRect();
  if (r.top < innerHeight / 2 && r.bottom > innerHeight / 2) pomeri(e.key === 'ArrowRight' ? 1 : -1);
});
let sx = null, sy = 0;
ukusi.addEventListener('pointerdown', e => { sx = e.clientX; sy = e.clientY; });
addEventListener('pointerup', e => {
  if (sx === null) return;
  const dx = e.clientX - sx, dy = e.clientY - sy; sx = null;
  if (Math.abs(dx) > 45 && Math.abs(dx) > Math.abs(dy) * 1.3) pomeri(dx < 0 ? 1 : -1);
});
addEventListener('pointercancel', () => { sx = null; });

/* ---------- kutije i poruka ---------- */
const KUTIJA = {
  sljiva: { bg: '#2650b0', tamno: '#173680', l1: '#a4c2e8', l2: '#a4c2e8', t: '#fff', red: ['ŠLJiVA &', 'BROWNie'], sara: ['sljiva', '#2650b0'] },
  kajsija: { bg: '#e03a25', tamno: '#a82314', l1: '#f8da48', l2: '#f8da48', t: '#fff', red: ['DUBAi', 'KAJSiJA & PiSTAĆ'], sara: ['kajsija', '#f0a52c'] },
  jabuka: { bg: '#1d4a37', tamno: '#103024', l1: '#a4d05f', l2: '#a4d05f', t: '#fff', red: ['JABUKA &', 'BAKLAVA'], sara: ['jabuka', '#7fae35'] },
  miks: { bg: '#f8da48', tamno: '#dcb51e', l1: '#2650b0', l2: '#2650b0', t: '#dd552b', red: ['MiX', ''], sara: ['kajsija', '#dd552b'] },
};
const ugnezdi = (k, x, y, w) => monster(k, { bare: true, attrs: `x="${x}" y="${y}" width="${w}" height="${w * 500 / 440}"` });
const slika = (k, x, w) => `<image href="assets/rolnica-${k}.webp" x="${x}" y="158" width="${w}" height="150" preserveAspectRatio="none"/>`;
function kutija(u) {
  const k = KUTIJA[u], mali = u === 'kajsija';
  const rol = u === 'miks' ? slika('sljiva', 38, 40) + slika('jabuka', 74, 40) + slika('kajsija', 108, 40) : slika(u, 33, 60) + slika(u, 91, 60);
  let voce = '';
  for (let r = 0; r < 2; r++) for (let i = 0; i < 4; i++) voce += `<g transform="translate(${30 + i * 26 + (r % 2) * 13} ${318 + r * 25}) scale(.23)">${vocka(k.sara[0], k.sara[1])}</g>`;
  const likovi = u === 'miks' ? ugnezdi('kajsija', 172, 112, 84) + ugnezdi('sljiva', 172, 186, 84) + ugnezdi('jabuka', 172, 260, 84) : ugnezdi(u, 146, 222, 118);
  return `<svg viewBox="0 0 270 400" aria-hidden="true">
  <defs><clipPath id="k${u}f"><path d="M24 14H262V392H24Z"/></clipPath><clipPath id="k${u}p"><ellipse cx="92" cy="232" rx="54" ry="74"/></clipPath></defs>
  <path d="M24 14L6 26V380L24 392Z" fill="${k.tamno}"/>
  <g clip-path="url(#k${u}f)"><rect x="24" y="14" width="238" height="378" fill="${k.bg}"/>
  <path d="M24 300C80 356 150 250 262 214V392H24Z" fill="#fbf1dc"/>${voce}
  <ellipse cx="92" cy="232" rx="58" ry="78" fill="${k.tamno}"/><g clip-path="url(#k${u}p)"><rect x="24" y="140" width="140" height="190" fill="#2a120b"/>${rol}</g></g>
  <svg x="42" y="28" width="202" height="84" viewBox="0 0 860 356">${logo(k.l1, k.l2)}</svg>
  <g font-family="Mouse Memoirs" fill="${k.t}"><text x="${u === 'miks' ? 104 : 250}" y="${u === 'miks' ? 146 : 142}" text-anchor="${u === 'miks' ? 'middle' : 'end'}" font-size="${u === 'miks' ? 44 : 32}">${k.red[0].replace('&', '&amp;')}</text><text x="250" y="${mali ? 162 : 172}" text-anchor="end" font-size="${mali ? 19 : 32}" ${mali ? 'fill="#f8da48"' : ''}>${k.red[1].replace('&', '&amp;')}</text>
  <text x="38" y="384" font-size="17" fill="${u === 'miks' ? '#2650b0' : k.bg}">6 ROLNiCA | 180 G</text></g>
  ${likovi}</svg>`;
}
$('.kutije').innerHTML = REDOSLED.map(u => `<div class="kutija" data-u="${u}"><button class="omot" data-d="1" aria-label="Dodaj kutiju: ${UKUSI[u].ime}">${kutija(u)}</button><div class="brojac"><button data-d="-1" aria-label="Manje: ${UKUSI[u].ime}">−</button><output aria-label="Broj kutija">0</output><button data-d="1" aria-label="Više: ${UKUSI[u].ime}">+</button></div></div>`).join('');

function skok(el, visina = 40) {
  if (mirno || el._skok) return; el._skok = 1;
  const g = 2600, v = Math.sqrt(2 * g * visina), T = 2 * v / g; let t0;
  (function kadar(t) {
    t0 ??= t; const s = (t - t0) / 1000;
    if (s >= T) { el.style.translate = ''; el._skok = 0; zvuk.dno({ direktno: false }); return; }
    el.style.translate = `0 ${-(v * s - g * s * s / 2)}px`; requestAnimationFrame(kadar);
  })(performance.now());
}
const porudzbina = postaviPorudzbinu({ REDOSLED, UKUSI, MAX: 20, uspeh: () => zvuk.pobeda({ direktno: false }), naPromenu: korpa => $$('.kutija').forEach(k => { $('output', k).textContent = korpa[k.dataset.u]; }) });
function dodaj(u, d) { if (porudzbina.promeni(u, d) > 0) { skok($(`.kutija[data-u=${u}] .omot`), 34); zvuk.pop(0, { direktno: false }); } }
$('.kutije').addEventListener('click', e => { const b = e.target.closest('[data-d]'); if (b) dodaj(b.closest('.kutija').dataset.u, +b.dataset.d); });
$('[data-u-korpu]').addEventListener('click', () => { const u = trenutni(); setTimeout(() => dodaj(u, 1), mirno ? 0 : 900); });

/* ---------- od voća do rolnice ---------- */
const scena = $('.scena'), nast = $('.nastanak'), koraci = $$('.korak');
let G, SC = null, zadnjeP = -1;
function postaviScenu() {
  zadnjeP = -1;
  const usko = scena.clientWidth < scena.clientHeight * 1.35;
  const W = usko ? 620 : 1150, H = usko ? 600 : 460;
  G = { W, H, y: H - (usko ? 84 : 62), a: usko ? 50 : 120, L: usko ? 480 : 850, t: usko ? 42 : 50, usko, m: usko ? 200 : 238 };
  scena.setAttribute('viewBox', `0 0 ${W} ${H}`);
  scena.setAttribute('preserveAspectRatio', 'xMidYMax meet');
  const fr = usko ? 1 : 1.5, cx = W / 2, raz = usko ? 194 : 330;
  const boje = { sljiva: '#7c44cc', jabuka: '#8fc437', kajsija: '#f7922f' }, suve = { sljiva: '#43182f', jabuka: '#a65a26', kajsija: '#b4551c' };
  G.voce = ['jabuka', 'sljiva', 'kajsija'].map((k, i) => ({ k, x: cx + (i - 1) * raz, s: fr * 1.75, b: boje[k], z: suve[k] }));
  let rnd = 7; const R = () => (rnd = (rnd * 16807) % 2147483647) / 2147483647;
  const bn = ['#e2b45c', '#5a2a18', '#f0d49a', '#7a3a1e', '#3a160e', '#c98a3c'];
  G.nadev = [...Array(usko ? 62 : 104)].map((_, i, n) => ({ u: G.a + 16 + (G.L - 32) * (i + R() * .8) / n.length, o: 17 + R() * 13, r: 4.5 + R() * 6, c: bn[R() * bn.length | 0], d: R() }));
  G.kapi = G.voce.flatMap(v => [...Array(6)].map((_, i) => ({ x: v.x + (i - 2.5) * (usko ? 22 : 34), d: R() * .45, r: (usko ? 6 : 9) + R() * 4 })));
  scena.innerHTML = `<rect x="-2000" y="${G.y}" width="5000" height="400" fill="#f8da48"/>
  <g class="kapi">${G.kapi.map(k => `<path fill="#5d93e0" d="M0 ${-k.r * 1.9}C${k.r * .5} ${-k.r * .8} ${k.r} ${-k.r * .2} ${k.r} ${k.r * .3}A${k.r} ${k.r} 0 1 1 ${-k.r} ${k.r * .3}C${-k.r} ${-k.r * .2} ${-k.r * .5} ${-k.r * .8} 0 ${-k.r * 1.9}Z"/>`).join('')}</g>
  <g class="voce">${G.voce.map(v => `<g><g>${vocka(v.k, v.b, '#59b332')}</g><g>${vocka(v.k, v.z, '#6e3714')}<path d="M30 48C38 56 36 66 31 74M50 42C56 54 52 70 50 84M68 48C64 60 70 68 66 78" fill="none" stroke="#2a0f0a" stroke-width="3" stroke-linecap="round" opacity=".45"/></g>${okice(v.k)}</g>`).join('')}</g>
  <path class="kora2" fill="none" stroke="#3b1222" stroke-width="17" stroke-linejoin="round"/><path class="kora1" fill="none" stroke="#7d2f3f" stroke-width="10" stroke-linejoin="round"/>
  <g class="nadev">${G.nadev.map(n => `<circle r="${n.r}" fill="${n.c}"/>`).join('')}</g>
  <g class="gurac">${monster('jabuka', { pose: 'gura', attrs: `x="0" y="0" width="${G.m}" height="${G.m * 682 / 440}"` })}</g>`;
  SC = { kapi: $$('.kapi path', scena), voce: $$('.voce>g', scena), k1: $('.kora1', scena), k2: $('.kora2', scena), nadev: $$('.nadev circle', scena), gurac: $('.gurac', scena), nl: $('.gurac .noga-l', scena), nd: $('.gurac .noga-d', scena) };
}
function naKori(u, off, s) {
  const { a, L, t, y } = G, c = a + L - s;
  if (u <= c || s < 1) return [u, y - off];
  const th = Math.sqrt(4 * Math.PI * s / t), R = t * th / (2 * Math.PI), l = u - c;
  const ph = Math.sqrt(Math.max(0, 4 * Math.PI * (s - l) / t)), r = Math.max(0, t * ph / (2 * Math.PI) - off), al = Math.PI / 2 - (th - ph);
  return [c + r * Math.cos(al), y - R + r * Math.sin(al)];
}
function crtaj(p) {
  if (p === zadnjeP) return; zadnjeP = p;
  const { W, y, a, L, t } = G;
  const susi = glatko(deo(p, .2, .44)), spljosti = glatko(deo(p, .44, .54)), motaj = glatko(deo(p, .72, .97));
  SC.voce.forEach((g, i) => {
    const v = G.voce[i], s = v.s * (1 - .3 * susi), sx = s * (1 + spljosti * 1.4), sy = s * (1 - spljosti * .95);
    g.setAttribute('transform', `translate(${v.x - 50 * sx} ${y - 95 * sy}) scale(${sx} ${sy})`);
    g.style.opacity = spljosti >= 1 ? 0 : 1; g.children[1].style.opacity = susi; 
  });
  SC.kapi.forEach((e, i) => { const k = G.kapi[i], q = deo(p, .2 + k.d * .24, .34 + k.d * .24); e.setAttribute('transform', `translate(${k.x} ${y - (G.usko ? 170 : 245) - q * (G.usko ? 130 : 170)})`); e.style.opacity = q <= 0 || q >= 1 ? 0 : Math.min(1, (1 - q) * 2.5, q * 6); });
  const s = motaj * L, sir = glatko(deo(p, .48, .57));
  let d = '';
  if (sir > 0) {
    const m = a + L / 2, od = m - L / 2 * sir, ddo = m + L / 2 * sir, n = G.usko ? 200 : 420;
    for (let i = 0; i <= n; i++) { const [x, yy] = naKori(od + (ddo - od) * i / n, 8, s); d += (i ? 'L' : 'M') + x.toFixed(1) + ' ' + yy.toFixed(1); }
  }
  SC.k1.setAttribute('d', d); SC.k2.setAttribute('d', d);
  SC.nadev.forEach((e, i) => {
    const n = G.nadev[i], q = deo(p, .57 + n.d * .08, .63 + n.d * .08), [x, yy] = naKori(n.u, n.o, s);
    e.setAttribute('cx', x); e.setAttribute('cy', yy - (1 - q * q) * (G.H)); e.style.opacity = q > 0 ? 1 : 0;
  });
  const th = Math.sqrt(4 * Math.PI * Math.max(s, 1) / t), R = t * th / (2 * Math.PI), h = G.m * 682 / 440;
  const ulaz = glatko(deo(p, .62, .72)), cilj = a + L - s + (s > 1 ? R : 0) - 4;
  const gx = W + 260 + (cilj - W - 260) * ulaz, k = Math.sin((gx) / 17) * 20 * (ulaz > 0 && motaj < 1 && (ulaz < 1 || motaj > 0) ? 1 : 0);
  SC.gurac.setAttribute('transform', `translate(${gx} ${y - h + 6})`);
  SC.nl.style.transform = `rotate(${k}deg)`; SC.nd.style.transform = `rotate(${-k}deg)`;
  const br = p < .2 ? 0 : p < .5 ? 1 : p < .72 ? 2 : 3;
  koraci.forEach((e, i) => e.classList.toggle('on', i === br));
}
let cekaKadar = false;
function skrol() {
  if (cekaKadar) return; cekaKadar = true;
  requestAnimationFrame(() => {
    cekaKadar = false;
    const r = nast.getBoundingClientRect();
    if (r.top < innerHeight && r.bottom > 0) crtaj(clamp(-r.top / (r.height - innerHeight)));
  });
}
postaviScenu(); crtaj(0);
addEventListener('scroll', skrol, { passive: true });
let sirinaPre = innerWidth;
addEventListener('resize', () => { if (innerWidth !== sirinaPre || G.usko !== (scena.clientWidth < scena.clientHeight * 1.35)) { sirinaPre = innerWidth; postaviScenu(); prati(); } skrol(); });

/* ---------- roditelji ---------- */
$('.profesor').innerHTML = monster('sljiva', { bare: true, monokl: true });
new IntersectionObserver((es, o) => es.forEach(e => { if (e.isIntersecting) { $('.profesor').classList.add('vidi'); o.disconnect(); } }), { threshold: .35 }).observe($('.r-desno'));
$$('details').forEach(d => d.addEventListener('toggle', () => { if (d.open) $$('details').forEach(x => { if (x !== d) x.open = false; }); }));

/* ---------- oči prate pokazivač, trepću ---------- */
const uKadru = new Set();
const oci = new IntersectionObserver(es => es.forEach(e => e.isIntersecting ? uKadru.add(e.target) : uKadru.delete(e.target)));
const prati = () => { oci.disconnect(); uKadru.clear(); $$('.cudo,.ikona,.voce').forEach(c => oci.observe(c)); };
prati();
let mx = null, my = 0, gleda = false;
function gledaj() {
  gleda = false; if (mx === null) return;
  const novo = []; // prvo sva merenja, pa upisi, da se raspored ne računa za svako oko posebno
  uKadru.forEach(c => c._oci ??= $$('.oko', c).map(o => ({ o, z: $('.zenica', o), x: +o.dataset.x, y: +o.dataset.y, r: +o.dataset.r })));
  uKadru.forEach(c => c._oci.forEach(({ o, z, x, y, r }) => {
    const m = o.getScreenCTM(); if (!m || !m.a && !m.b) return;
    const t = new DOMPoint(mx, my).matrixTransform(m.inverse()), dx = t.x - x, dy = t.y - y, l = Math.hypot(dx, dy) || 1, k = Math.min(r * .4, l * .3);
    novo.push([z, `translate(${(dx / l * k).toFixed(1)}px,${(dy / l * k).toFixed(1)}px)`]);
  }));
  novo.forEach(([z, t]) => { z.style.transform = t; });
}
const pogled = e => { mx = e.clientX; my = e.clientY; if (!gleda) { gleda = true; requestAnimationFrame(gledaj); } };
addEventListener('pointermove', pogled, { passive: true }); addEventListener('pointerdown', pogled, { passive: true });

if (!mirno) (function trepni() {
  const l = [...uKadru].filter(c => c.classList.contains('cudo')), c = l[Math.random() * l.length | 0];
  if (c) { c.classList.add('trep'); setTimeout(() => c.classList.remove('trep'), 130); }
  setTimeout(trepni, 500 + Math.random() * 1300);
})();

// Klik na čudovište: skoči i mahne
document.addEventListener('click', e => {
  const c = e.target.closest('.stub .cudo,.mesto .cudo,.profesor .cudo'); if (!c) return;
  skok(c, 70); masi(c); zvuk.glas(vrsta(c), c);
});

/* ---------- zvuk i igre ---------- */
postaviIgraonicu({ masi, skok, prati, mirno });
const dz = $('.zvuk'); dugmeZvuka(dz);
document.documentElement.classList.toggle('ima-zvuk', zvuk.dostupan);
new IntersectionObserver(([e]) => dz.classList.toggle('vrh-je-tu', e.isIntersecting)).observe($('.vrh'));
// Kad svira muzika, čudovišta u kadru klimaju glavom u ritmu
if (!mirno) zvuk.naUdar(n => { if (!document.hidden) uKadru.forEach(c => c.classList.contains('cudo') && c.classList.toggle('levo', n % 2 === 0)); });
zvuk.naPromenu(s => { document.documentElement.classList.toggle('muzika', s === true); });

/* ---------- ulaz ---------- */
const kreni = () => {
  $('.ucitavanje').classList.add('gotovo');
  setTimeout(() => document.documentElement.classList.add('spremno'), mirno ? 0 : 250);
  setTimeout(() => masi($('.s2')), 1700);
};
Promise.all([Promise.race([document.fonts.ready, cekaj(2500)]), cekaj(1500)]).then(kreni);
