import { komp } from '../uredjaj.js?v=261228014855';
import { LIKOVI, slucajno, slVoce, slMoj, crtajMoj, imeNaGlavi, slKocka, slRolnica, poLiku, rekord, pocetak, platno, mestoNa, proba, frulica } from './pomoc.js?v=261228014855';
import { nap } from '../napredak.js?v=261228014855';

const SRCE = '<svg viewBox="0 0 24 22" aria-hidden="true"><path d="M12 21C-5 10 2 0 7 1C10 1 12 4 12 5C12 4 14 1 17 1C22 0 29 10 12 21Z"/></svg>';
export default function (telo, { zvuk, poruka, skloni, otvori, greska }) {
  telo.innerHTML = '<div class="t-rez"><b class="v-p">0</b><b class="v-z" role="img"></b></div>';
  const eP = telo.querySelector('.v-p'), eZ = telo.querySelector('.v-z'), rek = rekord('uhvati');
  const zivoti = () => { eZ.innerHTML = [0, 1, 2].map(i => SRCE.replace('<svg', `<svg class="${i < S.z ? '' : 'nema'}"`)).join(''); eZ.setAttribute('aria-label', `Životi: ${S.z}`); };
  let sl = null, S = null, ziv = true, stanje = 'ceka', G = { s: 1 }, cilj = null, levo = false, desno = false;
  const nova = () => ({ t: 0, p: 0, n: 0, z: 3, f: 0, x: .5, pada: [], sled: .4, udar: 0 });
  S = nova();
  const P = platno(telo, {
    meri(V) { G = { s: Math.min(1.35, V.w / 390, V.h / 560), tlo: V.h * .9 }; G.kw = 118 * G.s; G.kh = 50 * G.s; G.ky = G.tlo - 68 * G.s; },
    korak(dt) {
      const V = P.V, f = Math.min(1, S.t / 70), jos = Math.max(0, S.t - 70) * .9; S.t += dt; S.udar = Math.max(0, S.udar - dt);
      const ivica = G.kw / 2 / V.w, pre = S.x; if (levo || desno) { S.x += (desno - levo) * dt * 760 * G.s / V.w; cilj = null; } else if (cilj != null) S.x += (cilj - S.x) * Math.min(1, dt * 16);
      S.x = Math.min(1 - ivica, Math.max(ivica, S.x)); S.vx = (S.x - pre) * V.w;
      if ((S.sled -= dt) <= 0) { S.sled = Math.max(.3, .92 - f * .46 - jos * .002); const kocka = S.t > 3 && Math.random() < .2 + f * .2 + Math.min(.15, jos * .002), ivx = 30 * G.s / V.w; S.pada.push({ k: kocka ? 'kocka' : Math.random() < .1 ? 'rolnica' : 'voce', v: LIKOVI[slucajno(3)], x: ivx + Math.random() * (1 - 2 * ivx), y: -40 * G.s, vy: (210 + f * 220 + Math.min(260, jos) + Math.random() * 60) * Math.min(G.s, V.h / 560), u: Math.random() * 6, o: (Math.random() - .5) * 3 }); }
      S.pada = S.pada.filter(p => {
        const y0 = p.y; p.y += p.vy * dt; p.u += p.o * dt;
        if (y0 < G.ky && p.y >= G.ky && Math.abs(p.x - S.x) * V.w < G.kw * .5 + 8 * G.s) { if (p.k === 'kocka') { S.z--; S.udar = .35; zvuk.udar(); zivoti(); try { navigator.vibrate?.(40); } catch {} } else { if (p.k === 'rolnica') { S.p += 3; S.f++; } else S.p++; zvuk.rolnica(S.n++); } eP.textContent = S.p; return false; }
        return p.y < V.h + 50 * G.s;
      });
      if (S.z <= 0) kraj();
    },
    crtaj(g, V) {
      g.fillStyle = '#f8da48'; g.fillRect(0, 0, V.w, V.h); g.fillStyle = '#dd552b'; g.fillRect(0, G.tlo, V.w, V.h - G.tlo); if (!sl) return;
      const s = G.s, k = 112 * s / 440, x = S.x * V.w + (S.udar ? Math.sin(S.udar * 60) * 5 * s : 0), kx = x - G.kw / 2;
      g.save(); g.translate(x, G.tlo + 6 * s); g.rotate(Math.max(-.12, Math.min(.12, (S.vx || 0) * .012))); crtajMoj(g, sl.moj, 0, 0, k); imeNaGlavi(g, 0, 0, k, 17 * s); g.restore();
      g.fillStyle = '#0f2b6b'; g.fillRect(kx + 4 * s, G.ky - 10 * s, G.kw - 8 * s, 14 * s);
      S.pada.forEach(p => { const i = p.k === 'kocka' ? sl.kocka : p.k === 'rolnica' ? sl.rol[p.v] : sl.voce[p.v], iw = i.naturalWidth || i.width, ih = i.naturalHeight || i.height, h = (p.k === 'voce' ? 54 : p.k === 'kocka' ? 42 : 62) * s, w = h * iw / ih; g.save(); g.translate(p.x * V.w, p.y); g.rotate(p.k === 'voce' ? Math.sin(p.u) * .3 : p.u); g.drawImage(i, -w / 2, -h / 2, w, h); g.restore(); });
      g.fillStyle = '#2650b0'; g.fillRect(kx, G.ky, G.kw, G.kh); g.fillStyle = '#a4c2e8'; g.fillRect(kx, G.ky + G.kh * .72, G.kw, G.kh * .28); const v = 28 * s; LIKOVI.forEach((k, i) => g.drawImage(sl.voce[k], x + (i - 1) * 36 * s - v / 2, G.ky + 4 * s, v, v));
    },
  });
  function kraj() {
    P.stani(); stanje = 'kraj'; const nov = rek.probaj(S.p), smeo = nap.ostalo('uhvati'), f = nap.partija(S.f), ost = nap.ostalo('uhvati'); nov || f ? zvuk.pobeda() : zvuk.nereseno();
    poruka({ naslov: `POeNi: ${S.p}`, frulice: smeo ? f : undefined, tekst: [nov ? 'Novi rekord.' : `Rekord je ${rek.v}.`, f ? `Dobijaš ${frulica(f)}.` : '', ost ? '' : 'Nove frulice u ovoj igri stižu sutra.'].filter(Boolean).join(' '), dugmad: [['Još jednom', kreni], ['Obuci čudovište', () => otvori('obuci')]] });
  }
  function kreni() { skloni(); S = nova(); cilj = null; eP.textContent = 0; zivoti(); stanje = 'igra'; P.kreni(); }
  const vodi = e => { if (stanje !== 'igra' || (e.type === 'pointermove' && e.pointerType !== 'mouse' && !e.buttons)) return; cilj = mestoNa(P.c, e)[0] / P.V.w; };
  P.c.addEventListener('pointerdown', e => { e.preventDefault(); try { P.c.setPointerCapture(e.pointerId); } catch {} vodi(e); }); P.c.addEventListener('pointermove', vodi);
  const taster = e => { const da = e.type === 'keydown'; if (e.code === 'ArrowLeft') levo = da; else if (e.code === 'ArrowRight') desno = da; else return; if (stanje === 'igra') e.preventDefault(); };
  addEventListener('keydown', taster); addEventListener('keyup', taster); const pusti = () => { levo = desno = false; }; addEventListener('blur', pusti);
  const start = pocetak(telo, { tekst: `${komp ? 'Pomeraj mišem ili strelicama' : 'Vuci prstom levo i desno'} da uhvatiš voće. Imaš tri života, a svaka kocka šećera odnosi jedan. ${nap.ostalo('uhvati') ? 'Uhvaćene rolnice postaju frulice, najviše tri po partiji i tri partije dnevno.' : 'Nove frulice stižu sutra, a za rekord možeš da igraš odmah.'}`, naStart: kreni }), dug = start.querySelector('.dugme'); dug.disabled = true;
  Promise.all([poLiku(slVoce), slMoj(), poLiku(slRolnica), slKocka()]).then(([voce, moj, rol, kocka]) => { if (!ziv) return; sl = { voce, moj, rol, kocka }; dug.disabled = false; P.slikaj(); }).catch(() => { if (ziv) greska(); });
  zivoti();
  proba(telo, { P, kraj, get S() { return S; }, get stanje() { return stanje; }, cilj: x => { cilj = x; } });
  return () => { ziv = false; P.ugasi(); removeEventListener('keydown', taster); removeEventListener('keyup', taster); removeEventListener('blur', pusti); };
}
