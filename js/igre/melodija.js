import { monster } from '../monsters.js?v=261228011025';
import { Dodirni } from '../uredjaj.js?v=261228011025';
import { LIKOVI, IMENA, slucajno, rekord, pocetak, proba } from './pomoc.js?v=261228011025';

const NOTA = { jabuka: 72, kajsija: 55, sljiva: 79 };
export default function (telo, { zvuk, poruka, skloni, skok, prati }) {
  telo.innerHTML = `<div class="g-okvir"><p class="g-stanje d-stanje" aria-live="polite">&nbsp;</p><div class="d-red">${LIKOVI.map(k => `<button class="d-polje d-${k}" data-k="${k}" aria-label="${IMENA[k]}">${monster(k)}</button>`).join('')}</div></div>`;
  const polja = Object.fromEntries([...telo.querySelectorAll('.d-polje')].map(b => [b.dataset.k, b])), st = telo.querySelector('.d-stanje'), rek = rekord('melodija');
  let niz = [], i = 0, sluša = false, z = 0; const cekaj = ms => new Promise(r => setTimeout(r, ms));
  zvuk.utisaj(true); // pozadinska muzika ćuti da bi se melodija čula
  function sviraj(k, ms) { const b = polja[k]; zvuk.nota(k, NOTA[k]); b.classList.add('on'); skok(b.querySelector('.cudo'), 26); clearTimeout(b._g); b._g = setTimeout(() => b.classList.remove('on'), ms); }
  async function krug() {
    const t = ++z; sluša = false; niz.push(LIKOVI[slucajno(3)]); st.textContent = 'Slušaj'; const d = Math.max(330, 620 - niz.length * 28); await cekaj(700);
    for (const k of niz) { if (t !== z) return; sviraj(k, d * .7); await cekaj(d); }
    if (t !== z) return; i = 0; sluša = true; st.textContent = `Ponovi, niz od ${niz.length}`;
  }
  function kreni() { skloni(); niz = []; krug(); }
  telo.querySelector('.d-red').addEventListener('pointerdown', e => { const b = e.target.closest('.d-polje'); if (b) { e.preventDefault(); pritisni(b.dataset.k); } });
  telo.querySelector('.d-red').addEventListener('click', e => { if (e.detail === 0) pritisni(e.target.closest('.d-polje')?.dataset.k); }); // tastatura
  function pritisni(k) {
    if (!sluša || !k) return;
    if (k === niz[i]) { sviraj(k, 260); if (++i === niz.length) { sluša = false; st.textContent = 'Tačno'; const t = z; setTimeout(() => { if (t === z) krug(); }, 650); } return; }
    sluša = false; z++; const n = niz.length - 1, nov = rek.probaj(n); zvuk.udar(); polja[niz[i]].classList.add('on'); const t = z;
    setTimeout(() => { if (t !== z) return; polja[niz[i]].classList.remove('on'); poruka({ naslov: n ? `NiZ OD ${n}` : 'PROBAJ OPeT', tekst: nov ? 'Novi rekord.' : rek.v ? `Rekord je ${rek.v}.` : '', dugmad: [['Još jednom', kreni]] }); }, 1100);
  }
  pocetak(telo, { tekst: `Čudovišta sviraju, a ti zapamti redosled. ${Dodirni} ih istim redom, svaki put je jedan ton više.`, naStart: kreni }); prati();
  proba(telo, { get niz() { return niz; }, get slusa() { return sluša; }, pritisni });
  return () => { z++; zvuk.utisaj(false); };
}
