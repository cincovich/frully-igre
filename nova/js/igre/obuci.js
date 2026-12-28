import { LOGO_W, LOGO_Y } from '../logo.js?v=261228020505';
import { nap } from '../napredak.js?v=261228020505';
import { SLOTOVI, VB, obuceno, pozadina, vrhGlave, stavka, kljuc } from '../garderoba.js?v=261228020505';
import { uSliku } from './crtezi.js?v=261228020505';
import { slucajno, proba, imeIznad } from './pomoc.js?v=261228020505';

const VS = [-60, -240, 560, 880], TAMNE = ['plava', 'nar', 'more', 'grad', 'bina', 'svemir', 'dzungla'], ROL = '<img src="assets/frulica.svg" alt="">';
const cist = s => s.replace(/[&<>"]/g, z => `&#${z.charCodeAt(0)};`);

export default function (telo, { zvuk, masi, skok, prati }) {
  let tab = 'ko', prob = null, url = null; const izgled = () => prob ? { ...nap.izgled, [prob.s]: prob.id } : nap.izgled;
  telo.innerHTML = `<div class="o-okvir"><div class="o-scena"></div><div class="o-komande"><div class="o-tab" role="group" aria-label="Šta menjaš">${SLOTOVI.map(s => `<button data-t="${s.id}">${s.ime}</button>`).join('')}</div><div class="o-red" role="group"></div><p class="o-ime" aria-live="polite"></p><div class="dugmad"><span class="frul o-frul"></span><button class="dugme zuto o-kupi"></button><button class="dugme zuto o-sacuvaj">Sačuvaj sliku</button><button class="dugme linija o-izmesaj">Izmešaj</button></div></div></div>`;
  const $ = s => telo.querySelector(s), sc = $('.o-scena'), red = $('.o-red'), slot = () => SLOTOVI.find(s => s.id === tab), ima = (s, x) => nap.ima(kljuc(s, x.id), x.cena);
  function crtaj(sk) {
    const i = izgled(), p = pozadina(i), ime = nap.ime.trim(); sc.style.background = p.b;
    sc.innerHTML = p.svg + obuceno(i, { vb: VS.join(' ') }).replace(/<\/svg>\s*$/, ime ? `<text class="ime" x="220" y="${vrhGlave(i)}">${cist(ime)}</text></svg>` : '</svg>'); prati(); if (sk) skok(sc.querySelector('.cudo'), 26);
  }
  function dugmad() {
    const x = prob && stavka(prob.s, prob.id), n = nap.rolnice, k = $('.o-kupi'); $('.o-frul').innerHTML = `${ROL}<b>${n}</b>`; $('.o-frul').setAttribute('aria-label', `Imaš ${n} frulica`);
    k.hidden = !x; $('.o-sacuvaj').hidden = $('.o-izmesaj').hidden = !!x; if (x) { k.disabled = n < x.cena; k.textContent = n < x.cena ? `Fali ti još ${x.cena - n}` : `Otključaj za ${x.cena}`; }
    $('.o-ime').textContent = stavka(tab, izgled()[tab]).ime;
  }
  function opcije() {
    telo.querySelectorAll('.o-tab button').forEach(b => b.setAttribute('aria-pressed', b.dataset.t === tab)); const s = slot(), i = izgled(); red.setAttribute('aria-label', s.ime);
    red.innerHTML = s.st.map(x => { const moje = ima(tab, x), sl = tab === 'poz' ? pozadina({ poz: x.id }).svg : s.kadar ? obuceno({ ...nap.izgled, [tab]: x.id }, { vb: s.kadar }).replace(/class="cudo/, 'class="mini') : ''; return `<button data-v="${x.id}" aria-pressed="${i[tab] === x.id}" aria-label="${x.ime}${moje ? '' : `, zaključano, ${x.cena} frulica`}">${sl || `<i style="background:${x.b}"></i>`}${moje ? '' : `<span class="cena">${ROL}${x.cena}</span>`}</button>`; }).join('');
    dugmad();
  }
  const oznaci = () => { const v = izgled()[tab]; red.querySelectorAll('button').forEach(b => b.setAttribute('aria-pressed', b.dataset.v === v)); };
  function biraj(id) { const x = stavka(tab, id); if (ima(tab, x)) { prob = null; nap.obuci({ [tab]: id }); } else prob = { s: tab, id }; zvuk.pop(slucajno(8)); oznaci(); dugmad(); crtaj(tab !== 'poz'); }
  $('.o-tab').addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; tab = b.dataset.t; const bio = prob; prob = null; zvuk.klik(); opcije(); red.scrollTo(0, 0); if (bio) crtaj(); b.scrollIntoView({ block: 'nearest', inline: 'center' }); });
  red.addEventListener('click', e => { const b = e.target.closest('button'); if (b) biraj(b.dataset.v); });
  $('.o-kupi').addEventListener('click', () => { if (!prob) return; const { s, id } = prob; if (!nap.otkljucaj(kljuc(s, id), stavka(s, id).cena)) return; prob = null; nap.obuci({ [s]: id }); zvuk.pobeda(); red.querySelector(`[data-v="${id}"] .cena`)?.remove(); oznaci(); dugmad(); crtaj(true); });
  $('.o-izmesaj').addEventListener('click', () => { nap.obuci(Object.fromEntries(SLOTOVI.map(s => { const m = s.st.filter(x => ima(s.id, x)); return [s.id, m[slucajno(m.length)].id]; }))); zvuk.zamah(); opcije(); crtaj(true); });
  sc.addEventListener('click', () => { const c = sc.querySelector('.cudo'); skok(c, 60); masi(c); zvuk.skok(); });
  async function slika() {
    const i = nap.izgled, W = 1080, H = 1350, c = document.createElement('canvas'), g = c.getContext('2d'), p = pozadina(i), tamna = TAMNE.includes(i.poz); c.width = W; c.height = H;
    await document.fonts.load('800 60px "Work Sans"').catch(() => {}); g.fillStyle = p.b; g.fillRect(0, 0, W, H); if (p.svg) g.drawImage(await uSliku(p.svg, W, H), 0, 0);
    g.drawImage(await uSliku(`<svg viewBox="0 0 860 356"><path fill="${tamna ? '#fff' : '#2650b0'}" fill-rule="evenodd" d="${LOGO_W}"/><path fill="${tamna ? '#f8da48' : '#dd552b'}" fill-rule="evenodd" d="${LOGO_Y}"/></svg>`, 300, 124), 390, 40);
    const h = 1080, k = h / VS[3], w = VS[2] * k, y = 176; g.drawImage(await uSliku(obuceno(i, { vb: VS.join(' ') }), w, h), (W - w) / 2, y, w, h); imeIznad(g, W / 2, y + (vrhGlave(i) - VS[1]) * k, 58);
    return new Promise((ok, ne) => c.toBlob(b => b ? ok(b) : ne(new Error('slika')), 'image/png'));
  }
  $('.o-sacuvaj').addEventListener('click', async e => {
    const b = e.currentTarget; b.disabled = true;
    try {
      const f = new File([await slika()], 'frully-cudoviste.png', { type: 'image/png' }); zvuk.pobeda();
      if (matchMedia('(pointer:coarse)').matches && navigator.canShare?.({ files: [f] })) { try { await navigator.share({ files: [f] }); return; } catch (g) { if (g.name === 'AbortError') return; } }
      URL.revokeObjectURL(url); url = URL.createObjectURL(f); const a = document.createElement('a'); a.href = url; a.download = f.name; a.click();
    } finally { b.disabled = false; }
  });
  const odjavi = nap.naPromenu(r => { if (r === 'server') { opcije(); crtaj(); } });
  opcije(); crtaj(); proba(telo, { slika, crtaj, opcije, biraj, VB });
  return () => { odjavi(); if (url) setTimeout(() => URL.revokeObjectURL(url), 5000); };
}
