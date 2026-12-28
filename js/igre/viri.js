import { vocka } from '../monsters.js?v=261228015234';
import { komp } from '../uredjaj.js?v=261228015234';
import { LIKOVI, slucajno, slCudo, slKocka, poLiku, rekord, pocetak, platno, mestoNa, proba } from './pomoc.js?v=261228015234';
import { uSliku } from './crtezi.js?v=261228015234';

const KUT = [['#f8da48', '#dcb51e', '#dd552b'], ['#dd552b', '#a83a18', '#f8da48'], ['#1d4a37', '#103024', '#a4d05f']], TRAJE = 45;
export default function (telo, { zvuk, poruka, skloni }) {
  telo.innerHTML = '<div class="t-rez"><b class="v-p">0</b><b class="v-t">45 s</b></div>';
  const eP = telo.querySelector('.v-p'), eT = telo.querySelector('.v-t'), rek = rekord('viri');
  let rupe = [], sl = null, voce, S = { t: 0, p: 0, sled: 0 }, stanje = 'ceka', ziv = true, G = {};
  const P = platno(telo, {
    meri(V) {
      const siroko = V.w > V.h * 1.25, kol = siroko ? 4 : 3, red = siroko ? 2 : 3, vrh = 64, a = Math.min((V.w - 16) / kol, (V.h - vrh - 8) / red / 1.12, 230);
      const n = kol * red; if (rupe.length !== n) rupe = Array.from({ length: n }, () => ({ k: null }));
      G = { a, x0: (V.w - a * kol) / 2, y0: vrh + (V.h - vrh - a * 1.12 * red) / 2, kol };
    },
    korak(dt) {
      S.t += dt; const f = Math.min(1, S.t / TRAJE); eT.textContent = `${Math.max(0, Math.ceil(TRAJE - S.t))} s`;
      if ((S.sled -= dt) <= 0) {
        S.sled = .95 - f * .5; const pr = rupe.filter(r => !r.k);
        if (pr.length > 2) { const r = pr[slucajno(pr.length)]; r.k = S.t > 7 && Math.random() < .2 ? 'kocka' : LIKOVI[slucajno(3)]; r.t = 0; r.d = 1.55 - f * .7; r.pog = 0; }
      }
      rupe.forEach(r => { if (!r.k) return; r.t += dt; if (r.pog) r.pog += dt; if (r.t > r.d || r.pog > .2) r.k = null; });
      if (S.t >= TRAJE) kraj();
    },
    crtaj(g, V) {
      g.fillStyle = '#a4c2e8'; g.fillRect(0, 0, V.w, V.h); if (!sl) return; const { a, x0, y0, kol } = G;
      rupe.forEach((r, i) => {
        const x = x0 + (i % kol) * a, y = y0 + Math.floor(i / kol) * a * 1.12, by = y + a * .72, bw = a * .84, bx = x + a * .08, [b, t] = KUT[i % 3];
        g.fillStyle = t; g.fillRect(bx, by - a * .07, bw, a * .1);
        if (r.k) { const q = r.pog ? Math.max(0, 1 - r.pog / .2) : Math.min(1, r.t / .16, (r.d - r.t) / .16), s = r.k === 'kocka' ? sl.kocka : sl[r.k], w = r.k === 'kocka' ? a * .46 : a * .64, h = w * s.height / s.width; g.save(); g.beginPath(); g.rect(x, y - a * .1, a, by - y + a * .1); g.clip(); g.drawImage(s, x + (a - w) / 2, by - h * .92 * q, w, h); g.restore(); }
        g.fillStyle = b; g.fillRect(bx, by, bw, a * .34); const v = a * .26; g.drawImage(voce[i % 3], x + a / 2 - v / 2, by + a * .04, v, v);
      });
    },
  });
  function kraj() {
    P.stani(); stanje = 'kraj'; const nov = rek.probaj(S.p); nov ? zvuk.pobeda() : zvuk.nereseno();
    poruka({ naslov: `POGOĐeNO: ${S.p}`, tekst: nov ? 'Novi rekord.' : `Rekord je ${rek.v}.`, dugmad: [['Još jednom', kreni]] });
  }
  function kreni() { skloni(); S = { t: 0, p: 0, sled: .5 }; eP.textContent = 0; rupe.forEach(r => { r.k = null; }); stanje = 'igra'; P.kreni(); }
  function udari(i) {
    const r = rupe[i]; if (stanje !== 'igra' || !r?.k || r.pog) return; r.pog = .001;
    if (r.k === 'kocka') { S.p = Math.max(0, S.p - 2); zvuk.udar(); } else { S.p++; zvuk.pop(LIKOVI.indexOf(r.k) * 4); } eP.textContent = S.p;
  }
  P.c.addEventListener('pointerdown', e => { e.preventDefault(); const [x, y] = mestoNa(P.c, e), k = Math.floor((x - G.x0) / G.a), r = Math.floor((y - G.y0) / G.a / 1.12); if (k >= 0 && k < G.kol && r >= 0) udari(r * G.kol + k); });
  const start = pocetak(telo, { tekst: `${komp ? 'Klikni' : 'Dodirni'} čudovište čim proviri iz kutije. Kocke šećera ne diraj, one odnose dva poena.`, naStart: kreni }), dug = start.querySelector('.dugme'); dug.disabled = true;
  Promise.all([poLiku(k => slCudo(k, true)), slKocka(), Promise.all(LIKOVI.map((k, i) => uSliku(`<svg viewBox="0 0 100 100">${vocka(k, KUT[i][2])}</svg>`, 120, 120)))]).then(([c, k, v]) => { if (!ziv) return; sl = { ...c, kocka: k }; voce = v; dug.disabled = false; P.slikaj(); });
  proba(telo, { P, get S() { return S; }, get rupe() { return rupe; }, G: () => G, udari, get stanje() { return stanje; } });
  return () => { ziv = false; P.ugasi(); };
}
