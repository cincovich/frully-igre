import { komp } from '../uredjaj.js?v=261228011025';
import { LIKOVI, IMENA, slucajno, slVoce, slCudo, slKocka, slRolnica, poLiku, rekord, pocetak, platno, mestoNa, proba } from './pomoc.js?v=261228011025';

const TRAJE = 60;
export default function (telo, { zvuk, poruka, skloni, izbor }) {
  telo.innerHTML = '<div class="t-rez"><b class="v-p">0</b><b class="v-t">60 s</b></div>';
  const eP = telo.querySelector('.v-p'), eT = telo.querySelector('.v-t'), rek = rekord('uhvati');
  let ko = 'jabuka', sl = null, S = null, ziv = true, stanje = 'ceka', G = { s: 1 }, cilj = null, levo = false, desno = false;
  const nova = () => ({ t: 0, p: 0, n: 0, x: .5, pada: [], sled: .4, udar: 0 });
  S = nova();
  const P = platno(telo, {
    meri(V) { G = { s: Math.min(1.35, V.w / 390, V.h / 560), tlo: V.h * .9 }; G.kw = 118 * G.s; G.kh = 50 * G.s; G.ky = G.tlo - 68 * G.s; },
    korak(dt) {
      const V = P.V, f = Math.min(1, S.t / TRAJE); S.t += dt; S.udar = Math.max(0, S.udar - dt); eT.textContent = `${Math.max(0, Math.ceil(TRAJE - S.t))} s`;
      const ivica = G.kw / 2 / V.w, pre = S.x; if (levo || desno) { S.x += (desno - levo) * dt * 760 * G.s / V.w; cilj = null; } else if (cilj != null) S.x += (cilj - S.x) * Math.min(1, dt * 16);
      S.x = Math.min(1 - ivica, Math.max(ivica, S.x)); S.vx = (S.x - pre) * V.w;
      if ((S.sled -= dt) <= 0) { S.sled = .92 - f * .48; const kocka = S.t > 5 && Math.random() < .16 + f * .14, ivx = 30 * G.s / V.w; S.pada.push({ k: kocka ? 'kocka' : Math.random() < .2 ? 'rolnica' : 'voce', v: LIKOVI[slucajno(3)], x: ivx + Math.random() * (1 - 2 * ivx), y: -40 * G.s, vy: (210 + f * 230 + Math.random() * 60) * Math.min(G.s, V.h / 560), u: Math.random() * 6, o: (Math.random() - .5) * 3 }); }
      S.pada = S.pada.filter(p => {
        const y0 = p.y; p.y += p.vy * dt; p.u += p.o * dt;
        if (y0 < G.ky && p.y >= G.ky && Math.abs(p.x - S.x) * V.w < G.kw * .5 + 8 * G.s) { if (p.k === 'kocka') { S.p = Math.max(0, S.p - 3); S.udar = .35; zvuk.udar(); } else { S.p += p.k === 'rolnica' ? 3 : 1; zvuk.rolnica(S.n++); } eP.textContent = S.p; return false; }
        return p.y < V.h + 50 * G.s;
      });
      if (S.t >= TRAJE) kraj();
    },
    crtaj(g, V) {
      g.fillStyle = '#f8da48'; g.fillRect(0, 0, V.w, V.h); g.fillStyle = '#dd552b'; g.fillRect(0, G.tlo, V.w, V.h - G.tlo); if (!sl) return;
      const s = G.s, c = sl.cudo[ko], cw = 112 * s, ch = cw * c.height / c.width, x = S.x * V.w + (S.udar ? Math.sin(S.udar * 60) * 5 * s : 0), kx = x - G.kw / 2;
      g.save(); g.translate(x, G.tlo + 6 * s); g.rotate(Math.max(-.12, Math.min(.12, (S.vx || 0) * .012))); g.drawImage(c, -cw / 2, -ch, cw, ch); g.restore();
      g.fillStyle = '#0f2b6b'; g.fillRect(kx + 4 * s, G.ky - 10 * s, G.kw - 8 * s, 14 * s);
      S.pada.forEach(p => { const i = p.k === 'kocka' ? sl.kocka : p.k === 'rolnica' ? sl.rol[p.v] : sl.voce[p.v], iw = i.naturalWidth || i.width, ih = i.naturalHeight || i.height, h = (p.k === 'voce' ? 54 : p.k === 'kocka' ? 42 : 62) * s, w = h * iw / ih; g.save(); g.translate(p.x * V.w, p.y); g.rotate(p.k === 'voce' ? Math.sin(p.u) * .3 : p.u); g.drawImage(i, -w / 2, -h / 2, w, h); g.restore(); });
      g.fillStyle = '#2650b0'; g.fillRect(kx, G.ky, G.kw, G.kh); g.fillStyle = '#a4c2e8'; g.fillRect(kx, G.ky + G.kh * .72, G.kw, G.kh * .28); const v = 28 * s; LIKOVI.forEach((k, i) => g.drawImage(sl.voce[k], x + (i - 1) * 36 * s - v / 2, G.ky + 4 * s, v, v));
    },
  });
  function kraj() { P.stani(); stanje = 'kraj'; const nov = rek.probaj(S.p); nov ? zvuk.pobeda() : zvuk.nereseno(); poruka({ naslov: `POeNi: ${S.p}`, tekst: nov ? 'Novi rekord.' : `Rekord je ${rek.v}.`, dugmad: [['Još jednom', kreni]] }); }
  function kreni() { skloni(); S = nova(); cilj = null; eP.textContent = 0; stanje = 'igra'; P.kreni(); }
  const vodi = e => { if (stanje !== 'igra' || (e.type === 'pointermove' && e.pointerType !== 'mouse' && !e.buttons)) return; cilj = mestoNa(P.c, e)[0] / P.V.w; };
  P.c.addEventListener('pointerdown', e => { e.preventDefault(); try { P.c.setPointerCapture(e.pointerId); } catch {} vodi(e); }); P.c.addEventListener('pointermove', vodi);
  const taster = e => { const da = e.type === 'keydown'; if (e.code === 'ArrowLeft') levo = da; else if (e.code === 'ArrowRight') desno = da; else return; if (stanje === 'igra') e.preventDefault(); };
  addEventListener('keydown', taster); addEventListener('keyup', taster); const pusti = () => { levo = desno = false; }; addEventListener('blur', pusti);
  const start = pocetak(telo, { izbor: izbor(LIKOVI.map(v => ({ v, lik: [v], opis: `Hvata ${IMENA[v].toLowerCase()}` })), ko, v => { ko = v; P.slikaj(); }, 'Ko hvata'), tekst: `${komp ? 'Pomeraj mišem ili strelicama' : 'Vuci prstom levo i desno'} da uhvatiš voće. Rolnica vredi tri poena, a kocka šećera tri odnosi.`, naStart: kreni }), dug = start.querySelector('.dugme'); dug.disabled = true;
  Promise.all([poLiku(slVoce), poLiku(k => slCudo(k)), poLiku(slRolnica), slKocka()]).then(([voce, cudo, rol, kocka]) => { if (!ziv) return; sl = { voce, cudo, rol, kocka }; dug.disabled = false; P.slikaj(); });
  proba(telo, { P, get S() { return S; }, get stanje() { return stanje; }, cilj: x => { cilj = x; } });
  return () => { ziv = false; P.ugasi(); removeEventListener('keydown', taster); removeEventListener('keyup', taster); removeEventListener('blur', pusti); };
}
