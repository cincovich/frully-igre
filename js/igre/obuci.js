import { monster, ikona } from '../monsters.js?v=261228015234';
import { LOGO_W, LOGO_Y } from '../logo.js?v=261228015234';
import { uSliku } from './crtezi.js?v=261228015234';
import { LIKOVI, OBOD, IMENA, promesaj, slucajno, proba } from './pomoc.js?v=261228015234';

const BOJE = { ljubicasta: ['#9a4fe0', '#7429bd', '#4c1486'], plava: ['#3f86ea', '#1f5fc9', '#123d8c'], teget: ['#3d4f93', '#26356f', '#151f49'], crvena: ['#f2795a', '#dd3f26', '#9c2212'], zelena: ['#7cc25a', '#3f8f3a', '#1d5a2a'], zuta: ['#fbe88a', '#f3c62c', '#c2920e'] };
const IMEB = { ljubicasta: 'Ljubičasta', plava: 'Plava', teget: 'Teget', crvena: 'Crvena', zelena: 'Zelena', zuta: 'Žuta' };
const POZ = { nebo: ['#a4c2e8', 'Svetloplava'], zuta: ['#f8da48', 'Žuta'], lime: ['#a4d05f', 'Zelena'], nar: ['#dd552b', 'Narandžasta'], krem: ['#fbf1dc', 'Krem'], plava: ['#2650b0', 'Plava'] };
const GLAVA = { nista: 'Ništa', kapa: 'Kapa', slusalice: 'Slušalice', kruna: 'Kruna' }, OCI = { nista: 'Ništa', okvir: 'Naočare', tamne: 'Za sunce' };
const RED = [['ko', 'Ko', LIKOVI], ['glava', 'Glava', Object.keys(GLAVA)], ['naocare', 'Oči', Object.keys(OCI)], ['duks', 'Duks', Object.keys(BOJE)], ['patike', 'Patike', Object.keys(BOJE)], ['poz', 'Pozadina', Object.keys(POZ)]];

export default function (telo, { zvuk, masi, skok, prati }) {
  const S = { ko: 'kajsija', glava: 'kapa', naocare: 'nista', duks: 'crvena', patike: 'plava', poz: 'nebo' }; let tab = 'ko', url = null;
  telo.innerHTML = `<div class="o-okvir"><div class="o-scena"></div><div class="o-komande"><div class="o-tab" role="group" aria-label="Šta menjaš">${RED.map(([v, i]) => `<button data-t="${v}">${i}</button>`).join('')}</div><div class="o-red" role="group"></div><div class="dugmad"><button class="dugme zuto o-sacuvaj">Sačuvaj sliku</button><button class="dugme linija o-izmesaj">Izmešaj</button></div></div></div>`;
  const sc = telo.querySelector('.o-scena'), red = telo.querySelector('.o-red');
  const lik = () => { const [l, m, d] = BOJE[S.duks]; return monster(S.ko, { pose: 'mase', glava: S.glava, naocare: S.naocare === 'nista' ? '' : S.naocare, boje: { l, m, d, shoe: BOJE[S.patike][1] } }); };
  function crtaj(sk) { sc.innerHTML = lik(); sc.style.background = POZ[S.poz][0]; prati(); if (sk) { const c = sc.firstElementChild; skok(c, 26); } }
  function opcije() {
    telo.querySelectorAll('.o-tab button').forEach(b => b.setAttribute('aria-pressed', b.dataset.t === tab)); const [, ime, v] = RED.find(r => r[0] === tab); red.setAttribute('aria-label', ime);
    red.innerHTML = v.map(x => { const b = tab === 'poz' ? POZ[x] : BOJE[x] && [BOJE[x][1], IMEB[x]]; return `<button data-v="${x}" aria-pressed="${S[tab] === x}" ${b ? `class="o-boja" aria-label="${b[1]}"` : tab === 'ko' ? `aria-label="${IMENA[x]}"` : ''}>${b ? `<i style="background:${b[0]}"></i>` : tab === 'ko' ? ikona(x, OBOD[x], '#1d4a37') : (tab === 'glava' ? GLAVA : OCI)[x]}</button>`; }).join('');
  }
  telo.querySelector('.o-tab').addEventListener('click', e => { const b = e.target.closest('button'); if (b) { tab = b.dataset.t; zvuk.klik(); opcije(); } });
  red.addEventListener('click', e => { const b = e.target.closest('button'); if (!b || S[tab] === b.dataset.v) return; S[tab] = b.dataset.v; red.querySelectorAll('button').forEach(x => x.setAttribute('aria-pressed', x === b)); zvuk.pop(slucajno(8)); crtaj(tab !== 'poz'); });
  telo.querySelector('.o-izmesaj').addEventListener('click', () => { RED.forEach(([k, , v]) => { S[k] = promesaj([...v])[0]; }); zvuk.zamah(); opcije(); crtaj(true); });
  sc.addEventListener('click', () => { const c = sc.firstElementChild; skok(c, 60); masi(c); zvuk.skok(); });
  async function slika() {
    const W = 1080, H = 1350, c = document.createElement('canvas'), g = c.getContext('2d'); c.width = W; c.height = H; const svetla = !['plava', 'nar'].includes(S.poz);
    g.fillStyle = POZ[S.poz][0]; g.fillRect(0, 0, W, H); const h = 1000, w = h * 440 / 682; g.drawImage(await uSliku(lik(), w, h), (W - w) / 2, 290, w, h);
    g.drawImage(await uSliku(`<svg viewBox="0 0 860 356"><path fill="${svetla ? '#2650b0' : '#fff'}" fill-rule="evenodd" d="${LOGO_W}"/><path fill="${svetla ? '#dd552b' : '#f8da48'}" fill-rule="evenodd" d="${LOGO_Y}"/></svg>`, 430, 178), 325, 60);
    return new Promise((ok, ne) => c.toBlob(b => b ? ok(b) : ne(new Error('slika')), 'image/png'));
  }
  telo.querySelector('.o-sacuvaj').addEventListener('click', async e => {
    const b = e.currentTarget; b.disabled = true;
    try {
      const f = new File([await slika()], 'frully-cudoviste.png', { type: 'image/png' }); zvuk.pobeda();
      if (matchMedia('(pointer:coarse)').matches && navigator.canShare?.({ files: [f] })) { try { await navigator.share({ files: [f] }); return; } catch (g) { if (g.name === 'AbortError') return; } }
      URL.revokeObjectURL(url); url = URL.createObjectURL(f); const a = document.createElement('a'); a.href = url; a.download = f.name; a.click();
    } finally { b.disabled = false; }
  });
  opcije(); crtaj(); proba(telo, { S, slika, crtaj, opcije });
  return () => { if (url) setTimeout(() => URL.revokeObjectURL(url), 5000); };
}
