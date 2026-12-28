import { komp } from '../uredjaj.js?v=261228020505';
import { nap } from '../napredak.js?v=261228020505';
import { slucajno, slMoj, crtajMoj, imeNaGlavi, slRolnica, platno, mestoNa, proba, nivoi, krajNivoa } from './pomoc.js?v=261228020505';

// Boje lavirinta prate boju čudovišta: pozadina, staza, trag, zidovi
const BOJE = { jabuka: ['#1d4a37', '#eef6d8', '#a4d05f', '#143629'], kajsija: ['#dd552b', '#fff0dc', '#ffb067', '#7a2408'], sljiva: ['#4c1486', '#efe6fb', '#b98af0', '#2e0b57'], roze: ['#b53a6b', '#ffeaf2', '#ff9dc0', '#6b1c40'], plava: ['#1f5fc9', '#e6f1ff', '#8fc2ff', '#123d8c'], tirkiz: ['#127a72', '#e2f8f4', '#7fdccf', '#0b4c47'], crvena: ['#9c2212', '#ffe9e3', '#ff9c84', '#5e1208'], srebrna: ['#626d86', '#f3f5fa', '#b9c4da', '#39425a'], zlatna: ['#8c5d04', '#fff7d6', '#f3c62c', '#5c3c00'] };

export function napravi(kol, red) { // nasumični lavirint: iz svakog polja vodi tačno jedan put do svakog drugog
  const veze = Array.from({ length: kol * red }, () => new Set()), bio = new Set([0]), stek = [0];
  while (stek.length) {
    const i = stek.at(-1), c = i % kol, sus = [c && i - 1, c < kol - 1 && i + 1, i >= kol && i - kol, i < kol * (red - 1) && i + kol].filter(j => j !== false && !(j === 0 && i !== 1 && i !== kol) && !bio.has(j));
    if (!sus.length) { stek.pop(); continue; } const j = sus[slucajno(sus.length)]; veze[i].add(j); veze[j].add(i); bio.add(j); stek.push(j);
  }
  return veze;
}
export function put(veze, od, d) { const pre = new Map([[od, -1]]), red = [od]; for (const i of red) { if (i === d) break; for (const j of veze[i]) if (!pre.has(j)) { pre.set(j, i); red.push(j); } } const p = []; for (let i = d; i !== od; i = pre.get(i)) p.unshift(i); return p; }
const najdalje = veze => { let naj = 0, d = 0; veze.forEach((_, i) => { const l = put(veze, 0, i).length; if (l > d) { d = l; naj = i; } }); return naj; };

export default function (telo, alat) {
  const { zvuk, skloni } = alat;
  telo.innerHTML = '<div class="t-rez"><b class="v-n"></b></div>';
  const [bPoz, bStaza, bTrag, bZid] = BOJE[nap.izgled.koza] || BOJE[nap.izgled.ko] || BOJE.jabuka, prozor = telo.closest('dialog'); prozor.style.background = bPoz; prozor.style.setProperty('--vrh', bZid);
  const eN = telo.querySelector('.v-n');
  let nivo = 1, L = null, sl = null, ziv = true, stanje = 'ceka', prst = null, G = {};
  const P = platno(telo, {
    meri(V) { if (L) G = mera(V); },
    korak(dt) {
      if (stanje !== 'igra') return;
      if (prst && !L.put.length) odredi(); let d = dt * 9;
      while (d > 0 && L.put.length) { const c = L.put[0], dx = c % L.kol - L.x, dy = (c / L.kol | 0) - L.y, l = Math.hypot(dx, dy); if (l <= d) { L.x = c % L.kol; L.y = c / L.kol | 0; L.put.shift(); L.na = c; d -= l; const k = L.trag.lastIndexOf(c); if (k >= 0) L.trag.length = k + 1; else L.trag.push(c); if (L.rol.delete(c)) { L.sk++; zvuk.rolnica(L.sk + 2); } if (c === L.cilj) return stigao(); if (prst) odredi(); } else { L.x += dx / l * d; L.y += dy / l * d; d = 0; } }
    },
    crtaj(g, V) {
      g.fillStyle = bPoz; g.fillRect(0, 0, V.w, V.h); if (!L || !sl) return; const { a, x0, y0 } = G, X = c => x0 + (c + .5) * a, Y = r => y0 + (r + .5) * a;
      g.fillStyle = bStaza; g.fillRect(x0, y0, a * L.kol, a * L.red);
      g.strokeStyle = bTrag; g.lineWidth = a * .3; g.lineJoin = 'miter'; g.lineCap = 'square'; g.beginPath(); L.trag.forEach((c, i) => g[i ? 'lineTo' : 'moveTo'](X(c % L.kol), Y(c / L.kol | 0))); g.lineTo(X(L.x), Y(L.y)); g.stroke();
      g.strokeStyle = bZid; g.lineWidth = Math.max(4, a * .1); g.beginPath();
      L.veze.forEach((v, i) => { const c = i % L.kol, r = i / L.kol | 0, x = x0 + c * a, y = y0 + r * a; if (c < L.kol - 1 && !v.has(i + 1)) { g.moveTo(x + a, y); g.lineTo(x + a, y + a); } if (r < L.red - 1 && !v.has(i + L.kol)) { g.moveTo(x, y + a); g.lineTo(x + a, y + a); } }); g.rect(x0, y0, a * L.kol, a * L.red); g.stroke();
      const r = sl.rol, rh = a * .7, rw = rh * r.naturalWidth / r.naturalHeight; L.rol.forEach(c => g.drawImage(r, X(c % L.kol) - rw / 2, Y(c / L.kol | 0) - rh / 2, rw, rh));
      const bx = X(L.cilj % L.kol), by = Y(L.cilj / L.kol | 0), b = a * .34; g.fillStyle = '#0f2b6b'; g.fillRect(bx - b, by - b * .75, 2 * b, b * .5); g.fillStyle = '#2650b0'; g.fillRect(bx - b, by - b * .35, 2 * b, b * 1.2); g.fillStyle = '#f8da48'; g.fillRect(bx - b, by + b * .5, 2 * b, b * .35);
      const k = a * .86 / 500; crtajMoj(g, sl.moj, X(L.x), Y(L.y) + a * .42, k); imeNaGlavi(g, X(L.x), Y(L.y) + a * .42, k, Math.max(12, a * .24), true);
    },
  });
  const mera = V => { const a = Math.min((V.w - 24) / L.kol, (V.h - 76) / L.red); return { a, x0: (V.w - a * L.kol) / 2, y0: 64 + (V.h - 76 - a * L.red) / 2 }; };
  function novi(n) {
    nivo = n; skloni(); const V = P.V, m = 4 + Math.min(nivo, 6), od = Math.max(V.w, V.h - 76) / Math.min(V.w, V.h - 76), vel = Math.min(16, Math.round(m * Math.min(od, 1.9))), usp = V.h - 76 > V.w, kol = usp ? m : vel, red = usp ? vel : m, veze = napravi(kol, red), cilj = najdalje(veze), staza = new Set(put(veze, 0, cilj)), slepi = [], ostali = []; veze.forEach((v, i) => { if (i && !staza.has(i)) (v.size === 1 ? slepi : ostali).push(i); });
    const izb = [...slepi.sort(() => Math.random() - .5), ...ostali, ...staza].filter(i => i !== cilj); // rolnice stoje van najkraćeg puta
    L = { kol, red, veze, cilj, rol: new Set(izb.slice(0, 2)), sk: 0, x: 0, y: 0, na: 0, put: [], trag: [0] }; prst = null; G = mera(V); eN.textContent = `Nivo ${nivo}`; stanje = 'igra'; P.kreni();
  }
  function odredi() { // ide ka prstu samo ako je put do njega kratak, da lavirint ne reši sam sebe
    const c = Math.min(L.kol - 1, Math.max(0, Math.floor((prst[0] - G.x0) / G.a))), r = Math.min(L.red - 1, Math.max(0, Math.floor((prst[1] - G.y0) / G.a))), d = r * L.kol + c; if (d === L.na) { L.put = []; return; }
    const p = put(L.veze, L.na, d), man = Math.abs(c - L.na % L.kol) + Math.abs(r - (L.na / L.kol | 0)); L.put = p.length <= Math.max(4, man) ? p : [];
  }
  function stigao() {
    stanje = 'stigao'; prst = null; P.stani(); P.slikaj(); krajNivoa(alat, { igra: 'lavirint', n: nivo, zv: 1 + L.sk, naslov: L.sk === 2 ? 'SVe Je POKUPLjeNO' : 'iZLAZ Je NAĐeN', tekst: L.sk < 2 ? 'U lavirintu je ostalo još rolnica.' : '', naNivo: novi, sviNivoi: () => N0.prikazi() });
  }
  P.c.addEventListener('pointerdown', e => { if (stanje !== 'igra') return; e.preventDefault(); try { P.c.setPointerCapture(e.pointerId); } catch {} prst = mestoNa(P.c, e); if (!L.put.length) odredi(); });
  P.c.addEventListener('pointermove', e => { if (prst) prst = mestoNa(P.c, e); }); const pusti = () => { prst = null; }; P.c.addEventListener('pointerup', pusti); P.c.addEventListener('pointercancel', pusti);
  const taster = e => { const s = { ArrowLeft: -1, ArrowRight: 1, ArrowUp: L ? -L.kol : 0, ArrowDown: L ? L.kol : 0 }[e.code]; if (!s || stanje !== 'igra') return; e.preventDefault(); const od = L.put.at(-1) ?? L.na, j = od + s; if (L.put.length < 2 && L.veze[od].has(j)) L.put.push(j); };
  addEventListener('keydown', taster);
  let N0;
  Promise.all([slMoj(true), slRolnica('kajsija')]).then(([moj, rol]) => { if (!ziv) return; sl = { moj, rol }; P.slikaj();
    N0 = nivoi(telo, { igra: 'lavirint', zvuk: alat.zvuk, tekst: `${komp ? 'Drži klik i vodi čudovište, ili koristi strelice.' : 'Vodi čudovište prstom.'} Pokupi rolnice i stigni do kutije.`, naStart: novi }); }).catch(() => { if (ziv) alat.greska(); });
  proba(telo, { P, novi, get L() { return L; }, get stanje() { return stanje; }, put: () => put(L.veze, L.na, L.cilj), G: () => G });
  return () => { ziv = false; prozor.style.removeProperty('background'); prozor.style.removeProperty('--vrh'); P.ugasi(); removeEventListener('keydown', taster); };
}
