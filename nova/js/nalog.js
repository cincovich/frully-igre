// Nalog preko mejla: šestocifren kod umesto lozinke. Napredak se čuva na serveru i spaja sa onim na uređaju.
import { PRIJEM } from './podesavanja.js?v=261228020505';
import { nap } from './napredak.js?v=261228020505';
const K = 'frully-nalog'; let N = null; try { N = JSON.parse(localStorage.getItem(K)); } catch {}
if (!N?.token || !N?.mejl) N = null;
const pamti = () => { try { N ? localStorage.setItem(K, JSON.stringify(N)) : localStorage.removeItem(K); } catch {} };
async function zovi(radnja, p = {}, brzo) {
  const c = new AbortController(), t = setTimeout(() => c.abort(), 20000);
  try { const r = await fetch(PRIJEM, { method: 'POST', headers: { 'Content-Type': 'text/plain;charset=utf-8' }, body: JSON.stringify({ radnja, ...p }), signal: c.signal, keepalive: !!brzo }); return await r.json(); } finally { clearTimeout(t); }
}
let sat = 0, salje = null, ceka = false;
async function sacuvaj(brzo) { // jedno slanje u isto vreme; ako je drugi uređaj bio brži, zapisi se spoje pa se pošalje ponovo
  clearTimeout(sat); sat = 0; if (!N) return true; if (salje) { ceka = true; return salje; }
  salje = (async () => { for (let i = 0; i < 3; i++) { const o = await zovi('sacuvaj', { token: N.token, mejl: N.mejl, ver: N.ver, data: nap.sve }, brzo); if (!N) return true; if (o.ok) { N.ver = o.ver; pamti(); return true; } if (o.sukob) { N.ver = o.ver; nap.primi(o.data); continue; } if (o.odjavljen) { N = null; pamti(); prikazi(); } return false; } return false; })().catch(() => false);
  const u = await salje; salje = null; if (ceka) { ceka = false; zakazi(); } else if (!u && N) zakazi(30000); return u;
}
const zakazi = (ms = 2500) => { clearTimeout(sat); sat = setTimeout(sacuvaj, ms); };
let prikazi = () => {};

export function postaviNalog(red) {
  if (!PRIJEM) { red.hidden = true; return; }
  const d = document.createElement('dialog'); d.className = 'nalog'; d.setAttribute('aria-labelledby', 'nalog-ime');
  d.innerHTML = `<button class="i-x" aria-label="Zatvori"><svg viewBox="0 0 48 48" aria-hidden="true"><path d="M11 11L37 37M37 11L11 37"/></svg></button><h2 id="nalog-ime"></h2>
    <form class="n-mejl" novalidate><p>Igraj na bilo kom uređaju, a frulice i garderoba te čekaju. Na mejl ti stiže kod, bez lozinke.</p><label class="polje">Mejl<input type="email" name="mejl" autocomplete="email" maxlength="120" required></label><label class="saglasan"><input type="checkbox" name="sme"><span>Imam 15 ili više godina, ili mi roditelj dozvoljava</span></label><p class="greska" role="alert"></p><button class="dugme plavo">Pošalji kod</button><small>Čuvamo samo mejl i napredak u igrama.</small></form>
    <form class="n-kod" novalidate><p></p><label class="polje">Kod iz mejla<input name="kod" inputmode="numeric" autocomplete="one-time-code" maxlength="6" required></label><p class="greska" role="alert"></p><button class="dugme plavo">Uđi</button><button type="button" class="dugme linija n-nazad">Drugi mejl</button></form>
    <div class="n-ja"><p></p><p class="greska" role="alert"></p><div class="dugmad"><button class="dugme plavo n-odjava">Odjavi se</button><button class="dugme linija n-brisi">Obriši nalog</button></div></div>`;
  document.body.append(d); const $ = s => d.querySelector(s), fM = $('.n-mejl'), fK = $('.n-kod'), ja = $('.n-ja'); let mejl = '', brise = false;
  const greska = (el, t = '') => { el.querySelector('.greska').textContent = t; };
  const korak = k => { [fM, fK, ja].forEach(x => { x.hidden = x !== k; greska(x); }); $('h2').textContent = k === ja ? 'TVOJ NALOG' : k === fK ? 'UPiŠi KOD' : 'SAČUVAJ NAPReDAK'; };
  prikazi = () => { red.innerHTML = N ? '<button></button>' : '<button>Sačuvaj napredak uz mejl</button>'; if (N) red.firstChild.textContent = `Nalog: ${N.mejl}`; };
  const radi = async (el, f) => { const b = [...el.querySelectorAll('button')]; b.forEach(x => { x.disabled = true; }); greska(el); try { await f(); } catch { greska(el, 'Nema veze sa serverom. Proveri internet i probaj ponovo.'); } finally { b.forEach(x => { x.disabled = false; }); } };
  red.addEventListener('click', () => { brise = false; ja.querySelector('p').textContent = N ? `Napredak se čuva uz ${N.mejl}.` : ''; $('.n-brisi').textContent = 'Obriši nalog'; korak(N ? ja : fM); d.showModal(); });
  $('.i-x').addEventListener('click', () => d.close()); d.addEventListener('click', e => { if (e.target === d) d.close(); });
  fM.addEventListener('submit', e => { e.preventDefault(); const m = fM.elements.mejl.value.trim().toLowerCase(); if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(m)) return greska(fM, 'Proveri mejl.'); if (!fM.elements.sme.checked) return greska(fM, 'Označi da imaš 15 godina ili dozvolu roditelja.');
    radi(fM, async () => { const o = await zovi('kod', { mejl: m, sme: true }); if (!o.ok) return greska(fM, o.greska === 'cesto' ? 'Previše pokušaja. Probaj ponovo za 15 minuta.' : 'Kod trenutno ne može da se pošalje. Probaj kasnije.'); mejl = m; fK.reset(); fK.querySelector('p').textContent = `Poslali smo kod na ${m}. Važi 10 minuta. Ako ga ne vidiš, pogledaj u neželjenoj pošti.`; korak(fK); fK.elements.kod.focus(); }); });
  fK.addEventListener('submit', e => { e.preventDefault(); const kod = fK.elements.kod.value.replace(/\D/g, ''); if (kod.length !== 6) return greska(fK, 'Kod ima 6 cifara.');
    radi(fK, async () => { const o = await zovi('prijava', { mejl, kod }); if (!o.ok) return greska(fK, o.greska === 'istekao' ? 'Kod je istekao. Zatraži nov.' : 'Kod nije tačan.'); N = { token: o.token, mejl, ver: o.ver }; pamti(); if (o.data) nap.primi(o.data); prikazi(); await sacuvaj(); d.close(); }); });
  $('.n-nazad').addEventListener('click', () => korak(fM));
  $('.n-odjava').addEventListener('click', () => radi(ja, async () => { if (!await sacuvaj()) return greska(ja, 'Napredak još nije sačuvan. Proveri internet i probaj ponovo.'); if (N) await zovi('odjava', { token: N.token, mejl: N.mejl }); N = null; pamti(); nap.ponovo(); prikazi(); d.close(); }));
  $('.n-brisi').addEventListener('click', e => { if (!brise) { brise = true; e.currentTarget.textContent = 'Potvrdi brisanje'; return greska(ja, 'Brišu se mejl i sav napredak, i to ne može da se vrati.'); } radi(ja, async () => { const o = await zovi('obrisi', { token: N.token, mejl: N.mejl }); if (!o.ok) return greska(ja, 'Brisanje nije uspelo. Probaj ponovo.'); N = null; pamti(); nap.ponovo(); prikazi(); d.close(); }); });
  nap.naPromenu(r => { if (N && r !== 'server') zakazi(); }); document.addEventListener('visibilitychange', () => { if (document.hidden && sat) sacuvaj(true); });
  addEventListener('storage', e => { if (e.key === K) { try { N = JSON.parse(e.newValue); } catch { N = null; } prikazi(); } }); prikazi();
  if (N) zovi('ucitaj', { token: N.token, mejl: N.mejl }).then(o => { if (!N) return; if (o.odjavljen) { N = null; pamti(); return prikazi(); } if (o.ok) { N.ver = o.ver; pamti(); if (o.data) nap.primi(o.data); zakazi(); } }).catch(() => {});
}
