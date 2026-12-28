import { komp } from '../uredjaj.js?v=261228011025';
import { LIKOVI, slucajno, slCudo, slRolnica, poLiku, rekord, pocetak, platno, mestoNa, proba } from './pomoc.js?v=261228011025';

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

export default function (telo, { zvuk, poruka, skloni, masi, skok }) {
  telo.innerHTML = '<div class="t-rez"><b class="v-n"></b></div>';
  const eN = telo.querySelector('.v-n'), rek = rekord('lavirint');
  let nivo = 1, L = null, sl = null, ziv = true, stanje = 'ceka', prst = null, G = {};
  const P = platno(telo, {
    meri(V) { if (L) G = mera(V); },
    korak(dt) {
      if (stanje !== 'igra') return;
      if (prst && !L.put.length) odredi(); let d = dt * 9;
      while (d > 0 && L.put.length) { const c = L.put[0], dx = c % L.kol - L.x, dy = (c / L.kol | 0) - L.y, l = Math.hypot(dx, dy); if (l <= d) { L.x = c % L.kol; L.y = c / L.kol | 0; L.put.shift(); L.na = c; d -= l; const k = L.trag.lastIndexOf(c); if (k >= 0) L.trag.length = k + 1; else L.trag.push(c); if (c === L.cilj) return stigao(); if (prst) odredi(); } else { L.x += dx / l * d; L.y += dy / l * d; d = 0; } }
    },
    crtaj(g, V) {
      g.fillStyle = '#1d4a37'; g.fillRect(0, 0, V.w, V.h); if (!L || !sl) return; const { a, x0, y0 } = G, X = c => x0 + (c + .5) * a, Y = r => y0 + (r + .5) * a;
      g.fillStyle = '#fbf1dc'; g.fillRect(x0, y0, a * L.kol, a * L.red);
      g.strokeStyle = '#a4d05f'; g.lineWidth = a * .3; g.lineJoin = 'miter'; g.lineCap = 'square'; g.beginPath(); L.trag.forEach((c, i) => g[i ? 'lineTo' : 'moveTo'](X(c % L.kol), Y(c / L.kol | 0))); g.lineTo(X(L.x), Y(L.y)); g.stroke();
      g.strokeStyle = '#16264f'; g.lineWidth = Math.max(4, a * .1); g.beginPath();
      L.veze.forEach((v, i) => { const c = i % L.kol, r = i / L.kol | 0, x = x0 + c * a, y = y0 + r * a; if (c < L.kol - 1 && !v.has(i + 1)) { g.moveTo(x + a, y); g.lineTo(x + a, y + a); } if (r < L.red - 1 && !v.has(i + L.kol)) { g.moveTo(x, y + a); g.lineTo(x + a, y + a); } }); g.rect(x0, y0, a * L.kol, a * L.red); g.stroke();
      const r = sl.rol[L.lik], rh = a * .82, rw = rh * r.naturalWidth / r.naturalHeight; g.drawImage(r, X(L.cilj % L.kol) - rw / 2, Y(L.cilj / L.kol | 0) - rh / 2, rw, rh);
      const c = sl.cudo[L.lik], ch = a * .88, cw = ch * c.width / c.height; g.drawImage(c, X(L.x) - cw / 2, Y(L.y) - ch / 2, cw, ch);
    },
  });
  const mera = V => { const a = Math.min((V.w - 24) / L.kol, (V.h - 76) / L.red); return { a, x0: (V.w - a * L.kol) / 2, y0: 64 + (V.h - 76 - a * L.red) / 2 }; };
  function novi() {
    skloni(); const V = P.V, m = 4 + Math.min(nivo, 6), od = Math.max(V.w, V.h - 76) / Math.min(V.w, V.h - 76), vel = Math.min(16, Math.round(m * Math.min(od, 1.9))), usp = V.h - 76 > V.w, kol = usp ? m : vel, red = usp ? vel : m, veze = napravi(kol, red);
    L = { kol, red, veze, cilj: najdalje(veze), x: 0, y: 0, na: 0, put: [], trag: [0], lik: LIKOVI[(nivo - 1) % 3] }; prst = null; G = mera(V); eN.textContent = `Lavirint ${nivo}`; stanje = 'igra'; P.kreni();
  }
  function odredi() { // ide ka prstu samo ako je put do njega kratak, da lavirint ne reši sam sebe
    const c = Math.min(L.kol - 1, Math.max(0, Math.floor((prst[0] - G.x0) / G.a))), r = Math.min(L.red - 1, Math.max(0, Math.floor((prst[1] - G.y0) / G.a))), d = r * L.kol + c; if (d === L.na) { L.put = []; return; }
    const p = put(L.veze, L.na, d), man = Math.abs(c - L.na % L.kol) + Math.abs(r - (L.na / L.kol | 0)); L.put = p.length <= Math.max(4, man) ? p : [];
  }
  function stigao() {
    stanje = 'stigao'; prst = null; P.stani(); P.slikaj(); zvuk.pobeda(); rek.probaj(nivo); const n = nivo++;
    const l = poruka({ naslov: 'ROLNiCA Je TVOJA', tekst: `Rešenih lavirinata: ${n}.`, lik: L.lik, dugmad: [['Sledeći lavirint', novi]] }); setTimeout(() => { skok(l, 40); masi(l); }, 350);
  }
  P.c.addEventListener('pointerdown', e => { if (stanje !== 'igra') return; e.preventDefault(); try { P.c.setPointerCapture(e.pointerId); } catch {} prst = mestoNa(P.c, e); if (!L.put.length) odredi(); });
  P.c.addEventListener('pointermove', e => { if (prst) prst = mestoNa(P.c, e); }); const pusti = () => { prst = null; }; P.c.addEventListener('pointerup', pusti); P.c.addEventListener('pointercancel', pusti);
  const taster = e => { const s = { ArrowLeft: -1, ArrowRight: 1, ArrowUp: L ? -L.kol : 0, ArrowDown: L ? L.kol : 0 }[e.code]; if (!s || stanje !== 'igra') return; e.preventDefault(); const od = L.put.at(-1) ?? L.na, j = od + s; if (L.put.length < 2 && L.veze[od].has(j)) L.put.push(j); };
  addEventListener('keydown', taster);
  const start = pocetak(telo, { tekst: komp ? 'Drži klik i vodi čudovište do rolnice, ili koristi strelice na tastaturi.' : 'Vodi čudovište prstom do rolnice.', naStart: novi }), dug = start.querySelector('.dugme'); dug.disabled = true;
  Promise.all([poLiku(k => slCudo(k, true)), poLiku(slRolnica)]).then(([cudo, rol]) => { if (!ziv) return; sl = { cudo, rol }; dug.disabled = false; P.slikaj(); });
  proba(telo, { P, get L() { return L; }, get stanje() { return stanje; }, put: () => put(L.veze, L.na, L.cilj), G: () => G });
  return () => { ziv = false; P.ugasi(); removeEventListener('keydown', taster); };
}
