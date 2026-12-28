import { vocka } from '../monsters.js?v=261228011025';
import { komp } from '../uredjaj.js?v=261228011025';
import { delovi, uSliku, uSlikuFajl, kockaSvg } from './crtezi.js?v=261228011025';

const KLJUC = 'frully-rekord-2', VIS = 132, SIR = VIS * 440 / 682, G0 = 2500, SKOK = 860, DUPLI = 720;
const SVET = [{ neb: [38, 80, 176], tlo: [164, 194, 232], sara: [52, 97, 196] }, { neb: [29, 74, 55], tlo: [164, 208, 95], sara: [42, 96, 72] }, { neb: [248, 218, 72], tlo: [221, 85, 43], sara: [240, 200, 44] }, { neb: [221, 85, 43], tlo: [248, 218, 72], sara: [203, 70, 30] }];
const boja = c => `rgb(${c.map(Math.round)})`, mesaj = (a, b, t) => a.map((x, i) => x + (b[i] - x) * t);
// Prepreke su šećer: rolnice su bez dodatog šećera, pa ga čudovišta preskaču. [širina, visina, crtež]
const PREPREKE = { jedna: [40, 40, kockaSvg(0, 0, 40)], dve: [80, 40, kockaSvg(0, 0, 40) + kockaSvg(40, 0, 40)], kula: [40, 80, kockaSvg(0, 40, 40) + kockaSvg(0, 0, 40)], toranj: [40, 120, kockaSvg(0, 80, 40) + kockaSvg(0, 40, 40) + kockaSvg(0, 0, 40)], gomila: [80, 80, kockaSvg(0, 40, 40) + kockaSvg(40, 40, 40) + kockaSvg(20, 0, 40)] };

export default function (telo, { zvuk, poruka, skloni, izbor, zatvori }) {
  telo.innerHTML = `<canvas class="t-platno" aria-label="Trka za rolnicama"></canvas><div class="t-rez"><b class="t-m">0 m</b><span class="t-r"><img src="assets/rolnica-kajsija.webp" alt="Rolnice"><b>0</b></span></div><div class="t-pocetak"><p>${komp ? 'Pritisni razmaknicu ili klikni da skočiš, a drži duže za viši skok. Pritisni još jednom u vazduhu za dupli skok.' : 'Dodirni ekran da skočiš, a drži duže za viši skok. Dodirni još jednom u vazduhu za dupli skok.'}</p></div>`;
  const c = telo.querySelector('canvas'), g = c.getContext('2d'), elM = telo.querySelector('.t-m'), elR = telo.querySelector('.t-r b'), poc = telo.querySelector('.t-pocetak');
  let ko = 'jabuka', stanje = 'ucitava', V = {}, sl = {}, S = null, raf = 0, pre = 0, ziv = true, zeton = 0, drzi = false;
  let rekord = 0; try { rekord = Math.max(0, +localStorage.getItem(KLJUC) || 0); } catch {}
  poc.prepend(izbor(['jabuka', 'kajsija', 'sljiva'].map(v => ({ v, lik: [v], opis: `Trči ${v === 'sljiva' ? 'šljiva' : v}` })), ko, v => { ko = v; ucitaj(); }, 'Ko trči'));
  const start = document.createElement('button'); start.className = 'dugme zuto'; start.textContent = 'Kreni'; poc.append(start);
  start.addEventListener('click', () => { if (stanje === 'spreman') kreni(); });

  function mere() {
    const W = telo.clientWidth, H = telo.clientHeight, dpr = Math.min(devicePixelRatio || 1, 2), s = Math.min(H / 400, W / 480);
    c.width = Math.round(W * dpr); c.height = Math.round(H * dpr); V = { s: s * dpr, w: W / s, h: H / s, tlo: H / s * (W < H ? .72 : .82), px: Math.min(120, W / s * .12) };
  }
  async function ucitaj() {
    const t = ++zeton; stanje = 'ucitava'; start.disabled = true; const k = V.s;
    try {
      const [d, r, ...p] = await Promise.all([delovi(ko, VIS * k), sl.rol ? { x: 1 } : Promise.all(['jabuka', 'kajsija', 'sljiva'].map(v => uSlikuFajl(`assets/rolnica-${v}.webp`))), ...Object.entries(PREPREKE).map(async ([i, [w, h, s]]) => [i, await uSliku(`<svg viewBox="0 0 ${w} ${h}">${s}</svg>`, w * k, h * k)])]);
      if (t !== zeton || !ziv) return; sl.d = d; sl.k = k; if (Array.isArray(r)) sl.rol = r; sl.p = Object.fromEntries(p);
      sl.voce ||= Object.fromEntries(['jabuka', 'kajsija', 'sljiva'].map(v => { const m = vocka(v, '#000').matchAll(/ d="([^"]+)"|<circle cx="([\d.]+)" cy="([\d.]+)" r="([\d.]+)"|<ellipse cx="([\d.]+)" cy="([\d.]+)" rx="([\d.]+)" ry="([\d.]+)"/g), P = new Path2D(); for (const x of m) { if (x[1]) { if (/Z$/.test(x[1])) P.addPath(new Path2D(x[1])); } else if (x[2]) { P.moveTo(+x[2] + +x[4], +x[3]); P.arc(+x[2], +x[3], +x[4], 0, 7); } else { P.moveTo(+x[5] + +x[7], +x[6]); P.ellipse(+x[5], +x[6], +x[7], +x[8], 0, 0, 7); } } return [v, P]; }));
      stanje = 'spreman'; start.disabled = false; resetuj(); crtaj();
    } catch (e) { if (t === zeton && ziv) poruka({ naslov: 'iGRA SE NiJe UČiTALA', tekst: 'Proveri internet i probaj ponovo.', dugmad: [['Probaj ponovo', ucitaj], ['Zatvori', zatvori]] }); }
  }
  function resetuj() { S = { x: 0, y: 0, vy: 0, skokova: 0, faza: 0, v: 380, prep: [], rol: [], r: 0, sled: V.w + 260, ugao: 0, vreme: 0 }; elR.textContent = 0; elM.textContent = '0 m'; }
  function kreni() { skloni(); resetuj(); poc.hidden = true; stanje = 'trci'; pre = 0; drzi = false; cancelAnimationFrame(raf); raf = requestAnimationFrame(kadar); }
  function skoci() {
    if (stanje !== 'trci') return; drzi = true;
    if (S.y === 0) { S.vy = SKOK; S.skokova = 1; zvuk.skok(); } else if (S.skokova < 2) { S.vy = DUPLI; S.skokova = 2; zvuk.skok(); }
  }
  function dodaj() { // nova prepreka i rolnice; razmak se vremenom skraćuje, ali uvek ostaje mesta za doskok i nov skok
    const tez = Math.min(1, S.vreme / 40), izb = ['jedna', 'dve', ...(tez > .12 ? ['kula', 'kotrlja'] : ['jedna']), ...(tez > .3 ? ['gomila', 'par', 'kotrlja'] : []), ...(tez > .5 ? ['toranj', 'par', 'gomila'] : []), ...(tez > .8 ? ['toranj', 'kula'] : [])];
    let vrstaP = izb[Math.random() * izb.length | 0]; if (vrstaP === S.prosla && Math.random() < .6) vrstaP = izb[Math.random() * izb.length | 0]; S.prosla = vrstaP;
    const kotrlja = vrstaP === 'kotrlja', par = vrstaP === 'par', k = kotrlja || par ? 'jedna' : vrstaP, [w, h] = PREPREKE[k], x = S.sled + (kotrlja ? V.w * .28 : 0);
    S.prep.push({ k, x, w, h, kotrlja }); let kraj = x + w;
    if (par) { const x2 = x + w + S.v * .36; S.prep.push({ k, x: x2, w, h }); kraj = x2 + w; } // dve kocke zaredom: jedan dug skok preko obe
    const n = 3 + (Math.random() * 3 | 0), vrsta = Math.random() * 3 | 0, sr = (x + kraj) / 2;
    if (!kotrlja && Math.random() < .6) for (let i = 0; i < n; i++) { const q = i / (n - 1) * 2 - 1; S.rol.push({ x: sr + q * S.v * .26, y: h + 62 - q * q * 34, vrsta }); }
    else if (Math.random() < .6) for (let i = 0; i < 3; i++) S.rol.push({ x: kraj + S.v * .42 + i * 44, y: 34, vrsta });
    S.sled = kraj + S.v * (1.02 - tez * .16 + Math.random() * (.7 - tez * .3));
  }
  function korak(dt) {
    S.vreme += dt; S.v = Math.min(780, V.w * 1.3, 380 + S.vreme * 7); S.x += S.v * dt; S.faza += S.v * dt / 27;
    if (S.y > 0 || S.vy > 0) {
      if (!drzi && S.vy > 420 && S.skokova === 1) S.vy = 420; // kratak dodir, nizak skok
      S.y += S.vy * dt - G0 * dt * dt / 2; S.vy -= G0 * dt; if (S.y <= 0) { S.y = 0; S.vy = 0; S.skokova = 0; zvuk.dno({ direktno: false }); }
    }
    while (S.sled < S.x + V.w + 200) dodaj();
    S.prep.forEach(p => { if (p.kotrlja && p.x < S.x + V.w + 20) { p.x -= S.v * .3 * dt; p.ugao = (p.ugao || 0) - S.v * .3 * dt / 25; } });
    const l = S.x + V.px + SIR * .27, d = S.x + V.px + SIR * .73;
    S.rol = S.rol.filter(r => { if (r.x > l - 24 && r.x < d + 24 && r.y > S.y - 10 && r.y < S.y + VIS) { zvuk.rolnica(S.r++); elR.textContent = S.r; return false; } return r.x > S.x - 60; });
    S.prep = S.prep.filter(p => p.x + p.w > S.x - 20);
    return S.prep.some(p => d > p.x + 7 && l < p.x + p.w - 7 && S.y < p.h - 9);
  }
  const deo = (i, ox, oy, a) => { const { w, h } = sl.d, k = VIS / h, X = ox / 440 * SIR, Y = (oy + 48) / 682 * VIS; g.save(); g.translate(X, Y); g.rotate(a); g.drawImage(i, -X, -Y, w * k, h * k); g.restore(); };
  function crtaj() {
    if (!S || !sl.d) return; const m = S.x / 40, i = Math.floor(m / 150), t = Math.min(1, Math.max(0, (m % 150 - 138) / 12)), A = SVET[i % 4], B = SVET[(i + 1) % 4];
    g.setTransform(V.s, 0, 0, V.s, 0, 0); g.fillStyle = boja(mesaj(A.neb, B.neb, t)); g.fillRect(0, 0, V.w, V.h);
    g.fillStyle = boja(mesaj(A.sara, B.sara, t)); const raz = 210, po = S.x * .35; // veliko voće na horizontu
    for (let n = Math.floor(po / raz) - 1; n * raz < po + V.w + raz; n++) { const v = ['jabuka', 'sljiva', 'kajsija'][(n % 3 + 3) % 3], z = 1.5 + ((n * 7 % 5 + 5) % 5) * .17; g.save(); g.translate(n * raz - po, V.tlo - 92 * z + 26); g.scale(z, z); g.fill(sl.voce[v]); g.restore(); }
    g.fillStyle = boja(mesaj(A.tlo, B.tlo, t)); g.fillRect(0, V.tlo, V.w, V.h - V.tlo);
    g.fillStyle = 'rgba(255,255,255,.32)'; const rt = 64; for (let r = 0; V.tlo + 24 + r * 46 < V.h; r++) for (let n = Math.floor(S.x / rt) - 1; n * rt < S.x + V.w + rt; n++) { g.save(); g.translate(n * rt - S.x + (r % 2) * 32, V.tlo + 24 + r * 46); g.scale(.3, .3); g.fill(sl.voce[['jabuka', 'sljiva', 'kajsija'][((n + r) % 3 + 3) % 3]]); g.restore(); }
    S.prep.forEach(p => {
      const s = sl.p[p.k]; if (!p.kotrlja) return g.drawImage(s, p.x - S.x, V.tlo - p.h + 3, p.w, p.h);
      const a = (p.ugao || 0) % (Math.PI / 2), dig = p.w / 2 * (Math.abs(Math.cos(a)) + Math.abs(Math.sin(a))); g.save(); g.translate(p.x - S.x + p.w / 2, V.tlo + 3 - dig); g.rotate(p.ugao || 0); g.drawImage(s, -p.w / 2, -p.h / 2, p.w, p.h); g.restore();
    });
    S.rol.forEach(r => { const s = sl.rol[r.vrsta], h = 40; g.drawImage(s, r.x - S.x - 13, V.tlo - r.y - h / 2, h * s.naturalWidth / s.naturalHeight, h); });
    g.save(); g.translate(V.px, V.tlo - VIS + 5 - S.y); if (S.ugao) { g.translate(SIR / 2, VIS); g.rotate(S.ugao); g.translate(-SIR / 2, -VIS); }
    const leti = S.y > 0, n = stanje === 'trci' || stanje === 'pao' ? leti ? .5 : Math.sin(S.faza) * .62 : 0;
    deo(sl.d.nogaL, 186, 480, n); deo(sl.d.nogaD, 254, 480, -n); g.drawImage(sl.d.telo, 0, 0, SIR, VIS); deo(sl.d.rukaL, 160, 388, leti ? .9 : -n * .7); deo(sl.d.rukaD, 280, 388, leti ? -.9 : -n * .7); g.restore();
  }
  function kadar(t) {
    if (!ziv || (stanje !== 'trci' && stanje !== 'pao')) return; raf = requestAnimationFrame(kadar);
    const dt = Math.min(.05, pre ? (t - pre) / 1000 : 0); pre = t;
    if (stanje === 'trci') {
      let udar = false; for (let o = dt; o > 0 && !udar; o -= 1 / 120) udar = korak(Math.min(o, 1 / 120));
      elM.textContent = `${Math.floor(S.x / 40)} m`; zvuk.tempo(1 + (S.v - 380) / 1100); if (udar) padni();
    } else { S.ugao = Math.max(-1.45, S.ugao - dt * 6); S.y = Math.max(0, S.y - 700 * dt); if (S.ugao <= -1.45 && S.y === 0) kraj(); }
    crtaj();
  }
  function padni() { stanje = 'pao'; zvuk.udar(); zvuk.tempo(1); try { navigator.vibrate?.(40); } catch {} }
  function kraj() {
    stanje = 'kraj'; const m = Math.floor(S.x / 40), nov = m > rekord; if (nov) { rekord = m; try { localStorage.setItem(KLJUC, m); } catch {} if (S.r) zvuk.pobeda(); }
    poruka({ naslov: `${m} METARA`, tekst: `${nov ? 'Novi rekord.' : `Rekord je ${rekord} m.`} Sakupljeno rolnica: ${S.r}.`, dugmad: [['Još jednom', kreni], ['Promeni trkača', () => { resetuj(); stanje = 'spreman'; poc.hidden = false; crtaj(); }]] });
  }
  function pauza() { if (stanje !== 'trci') return; stanje = 'pauza'; drzi = false; poruka({ naslov: 'PAUZA', dugmad: [['Nastavi', () => { stanje = 'trci'; pre = 0; raf = requestAnimationFrame(kadar); }]] }); }

  const dole = e => { if (e.button) return; e.preventDefault(); skoci(); }, gore = () => { drzi = false; };
  const taster = e => { if (e.code !== 'Space' && e.code !== 'ArrowUp') return; if (stanje === 'trci' || stanje === 'pao') { e.preventDefault(); if (!e.repeat) skoci(); } }, tasterGore = e => { if (e.code === 'Space' || e.code === 'ArrowUp') drzi = false; };
  const skriven = () => document.hidden && pauza();
  c.addEventListener('pointerdown', dole); addEventListener('pointerup', gore); addEventListener('pointercancel', gore); addEventListener('keydown', taster); addEventListener('keyup', tasterGore); document.addEventListener('visibilitychange', skriven);
  const ro = new ResizeObserver(() => { const w = V.w, h = V.h; mere(); if (Math.abs(V.w - w) < 1 && Math.abs(V.h - h) < 1) return crtaj(); pauza(); if (stanje === 'spreman' || stanje === 'ucitava') ucitaj(); else { if (S) S.sled = Math.max(S.sled, S.x + V.w + 100); crtaj(); } });
  mere(); ucitaj(); ro.observe(telo);
  if (/[?&]proba/.test(location.search)) telo._t = { get S() { return S; }, get stanje() { return stanje; }, skoci, pauza, V: () => V, padni, korak, kreni, drzi: v => { drzi = v; } };
  return () => { ziv = false; zeton++; cancelAnimationFrame(raf); ro.disconnect(); removeEventListener('pointerup', gore); removeEventListener('pointercancel', gore); removeEventListener('keydown', taster); removeEventListener('keyup', tasterGore); document.removeEventListener('visibilitychange', skriven); };
}
