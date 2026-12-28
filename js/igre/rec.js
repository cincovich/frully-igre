// Dnevna reč: svima ista, menja se u ponoć. Reči su bez lj, nj i dž, i nijedna nema drugu poznatu reč od istih slova.
import { nap } from '../napredak.js?v=261228014855';
import { komp, Dodirni } from '../uredjaj.js?v=261228014855';
import { pocetak, promesaj, proba, frulica } from './pomoc.js?v=261228014855';

const RECI = { 'Voće': 'JABUKA KAJSIJA BANANA MALINA JAGODA KUPINA BRESKVA LIMUN ANANAS KRUŠKA LUBENICA BOROVNICA GROŽĐE SMOKVA KIVI RIBIZLA NEKTARINA', 'Životinja': 'SLON ŽIRAFA MAJMUN MEDVED LISICA VEVERICA KROKODIL PINGVIN DELFIN HOBOTNICA LEPTIR PČELA MRAV PATKA KOKOŠKA PAPAGAJ KENGUR SOVA ŽABA KRAVA KAMILA TIGAR JELEN VRABAC RAKUN GUSKA MAČKA HRČAK GUŠTER BUBAMARA SKAKAVAC LEOPARD',
  'Nešto iz kuće': 'STOLICA PROZOR JASTUK ĆEBE ORMAR KAŠIKA ČAŠA OGLEDALO TEPIH KUTIJA', 'U prirodi': 'SUNCE DUGA PLANINA REKA ŠUMA JEZERO LIVADA SNEG MESEC ZVEZDA VULKAN OSTRVO PLAŽA PEČURKA', 'Za igru': 'BICIKL KOCKA BALON TROTINET GITARA KLAVIR ROBOT SANKE TOBOGAN ZMAJ MASKA MAGNET',
  'Nosi se': 'KAPA ČIZMA RUKAVICA PATIKA ŠEŠIR MARAMA NAOČARE KIŠOBRAN RANAC', 'Jede se': 'ČOKOLADA KOLAČ KEKS SUPA HLEB SLADOLED PALAČINKA ROLNICA KOKICE ORAH LEŠNIK BADEM PISTAĆ KAKAO KROFNA MLEKO ŠARGAREPA KUPUS PAPRIKA PARADAJZ KRASTAVAC KROMPIR TIKVA GRAŠAK SPANAĆ' };
const SVE = Object.entries(RECI).flatMap(([o, r]) => r.split(' ').map(r => [r, o]));
const prost = (a, b) => b ? prost(b, a % b) : a;
export const dnevna = (d = new Date()) => { let k = 37; while (prost(k, SVE.length) > 1) k++; return SVE[Math.floor(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()) / 864e5) * k % SVE.length]; };
const VREME = 60;

export default function (telo, { zvuk, poruka, skloni, otvori, skok, masi, mirno }) {
  let rec, opis, polja = [], slova = [], sat = 0, istice = 0, igra = false;
  telo.innerHTML = '<div class="r-okvir"><p class="r-opis"></p><div class="r-vreme" role="timer"><i></i><b></b></div><div class="r-polja"></div><div class="r-slova"></div><p class="r-pomoc" aria-live="polite"></p></div>';
  const $ = s => telo.querySelector(s), eP = $('.r-polja'), eS = $('.r-slova'), pomoc = $('.r-pomoc');
  function crtaj() {
    telo.style.setProperty('--n', rec.length); $('.r-opis').textContent = opis;
    eP.innerHTML = polja.map((s, i) => `<button data-i="${i}" ${s == null ? 'disabled' : ''} aria-label="${s == null ? `Mesto ${i + 1}, prazno` : `${slova[s]}, vrati slovo`}">${s == null ? '' : slova[s]}</button>`).join('');
    eS.innerHTML = slova.map((s, i) => `<button data-i="${i}" ${polja.includes(i) ? 'disabled' : ''}>${s}</button>`).join('');
  }
  const pripremi = () => { [rec, opis] = dnevna(); do slova = promesaj([...rec]); while (slova.join('') === rec); polja = slova.map(() => null); crtaj(); };
  function vreme() {
    const o = Math.max(0, istice - performance.now()) / 1000; $('.r-vreme b').textContent = `${Math.ceil(o)} s`; $('.r-vreme i').style.transform = `scaleX(${o / VREME})`; telo.classList.toggle('malo', o < 11);
    if (o < 25 && !pomoc.dataset.p) { pomoc.dataset.p = 1; pomoc.textContent = `Prvo slovo je ${rec[0]}.`; }
    if (o <= 0) { stani(); zvuk.nereseno(); poruka({ naslov: 'VReMe Je iSTeKLO', tekst: 'Reč te i dalje čeka. Ako je danas sastaviš, dobijaš 2 frulice.', dugmad: [['Probaj ponovo', kreni]] }); }
  }
  const stani = () => { igra = false; clearInterval(sat); };
  function kreni() { skloni(); if (nap.rec.ok) return gotovo(0); stani(); pripremi(); nap.recPocni(); pomoc.textContent = ''; delete pomoc.dataset.p; telo.classList.add('igra-se'); istice = performance.now() + VREME * 1000; igra = true; sat = setInterval(vreme, 200); vreme(); }
  function stavi(i) {
    const m = polja.indexOf(null); if (!igra || m < 0 || polja.includes(i)) return; polja[m] = i; zvuk.rolnica(m); crtaj();
    if (polja.includes(null)) return; if (polja.map(k => slova[k]).join('') === rec) { stani(); return setTimeout(() => gotovo(nap.recResi()), mirno ? 50 : 450); }
    pomoc.textContent = `Još nije to. ${Dodirni} slovo da ga vratiš.`; zvuk.udar();
  }
  const vrati = i => { if (!igra || polja[i] == null) return; polja[i] = null; zvuk.klik(); crtaj(); };
  function gotovo(n) {
    if (!telo.isConnected) return; if (n) zvuk.pobeda(); telo.classList.add('igra-se'); if (!n) { [rec, opis] = dnevna(); slova = [...rec]; polja = slova.map((_, i) => i); crtaj(); }
    const l = poruka({ naslov: rec, moj: true, frulice: n || undefined, tekst: `${n ? `Dobijaš ${frulica(n)}. ` : 'Današnju reč već imaš. '}Nova reč stiže sutra.`, dugmad: [['Obuci čudovište', () => otvori('obuci')]] }); if (n && l) { skok(l, 40); masi(l); }
  }
  eS.addEventListener('click', e => { const b = e.target.closest('button'); if (b) stavi(+b.dataset.i); }); eP.addEventListener('click', e => { const b = e.target.closest('button'); if (b) vrati(+b.dataset.i); });
  const taster = e => { if (!igra || e.ctrlKey || e.metaKey || e.altKey) return; if (e.key === 'Backspace') { e.preventDefault(); return vrati(polja.findLastIndex(x => x != null)); } if (e.key.length !== 1) return; const s = e.key.toUpperCase(), bez = x => ({ Č: 'C', Ć: 'C', Š: 'S', Ž: 'Z', Đ: 'D' })[x] || x, sl = f => slova.findIndex((x, i) => !polja.includes(i) && f(x)); let i = sl(x => x === s); if (i < 0) i = sl(x => bez(x) === s); if (i >= 0) stavi(i); };
  addEventListener('keydown', taster); pripremi();
  if (nap.rec.ok) gotovo(0); else pocetak(telo, { tekst: `Od izmešanih slova sastavi današnju reč. Imaš ${VREME} sekundi.${komp ? ' Klikći slova ili kucaj na tastaturi.' : ''} ${nap.rec.pok ? 'Prvi pokušaj je prošao, pa reč sada donosi 2 frulice.' : 'Iz prve dobijaš 5 frulica, a kasnije 2.'}`, naStart: () => { zvuk.klik(); kreni(); } });
  proba(telo, { get rec() { return rec; }, get slova() { return slova; }, stavi, istekni() { istice = 0; vreme(); } });
  return () => { stani(); removeEventListener('keydown', taster); };
}
