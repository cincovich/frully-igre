import { monster, vocka } from '../monsters.js?v=261228011025';
import { uSliku, uSlikuFajl } from './crtezi.js?v=261228011025';

const SLIKE = {
  jabuka: { neb: '#1d4a37', brdo: '#a4d05f', sara: '#2f6b50', cvet: '#c3e58a', pose: 'mase' },
  kajsija: { neb: '#f8da48', brdo: '#dd552b', sara: '#eec21f', cvet: '#f08a62', pose: 'mase' },
  sljiva: { neb: '#2650b0', brdo: '#a4c2e8', sara: '#3d68c9', cvet: '#c9dcf4', pose: 'mase' },
};
const TEZINE = { 6: [2, 3], 12: [3, 4], 20: [4, 5] };
const gotove = {};
async function slika(k) {
  if (gotove[k]) return gotove[k];
  const W = 900, H = 1200, b = SLIKE[k], druge = Object.keys(SLIKE).filter(x => x !== k);
  let v = '';
  [[90, 110, 1.7, k], [720, 80, 1.5, druge[0]], [395, 40, 1.15, druge[1]], [50, 420, 1.3, druge[0]], [745, 400, 1.6, k], [70, 700, 1.5, druge[1]], [770, 690, 1.2, druge[1]]].forEach(([x, y, s, f]) => { v += `<g transform="translate(${x} ${y}) scale(${s})">${vocka(f, b.sara)}</g>`; });
  [[60, 1010], [250, 1090], [640, 1100], [800, 1010], [450, 1070]].forEach(([x, y], i) => { v += `<g transform="translate(${x} ${y}) scale(.95)">${vocka(Object.keys(SLIKE)[i % 3], b.cvet)}</g>`; });
  const c = document.createElement('canvas'); c.width = W; c.height = H; const g = c.getContext('2d');
  const [pod, lik, rol] = await Promise.all([
    uSliku(`<svg viewBox="0 0 ${W} ${H}"><rect width="${W}" height="${H}" fill="${b.neb}"/><circle cx="450" cy="1900" r="980" fill="${b.brdo}"/>${v}</svg>`, W, H),
    uSliku(monster(k, { pose: b.pose }), 510, 510 * 682 / 440), uSlikuFajl(`assets/rolnica-${k}.webp`)]);
  g.drawImage(pod, 0, 0); g.drawImage(rol, 610, 760, 250, 250 * rol.naturalHeight / rol.naturalWidth); g.drawImage(lik, 150, 205);
  return gotove[k] = c;
}
// Ivica sa „pecurkom“: s = 1 ispupčeno, -1 udubljeno, 0 ravno. Radi u lokalnim osama duž ivice.
function ivica(p, x0, y0, x1, y1, s) {
  if (!s) return p.lineTo(x1, y1);
  const dx = x1 - x0, dy = y1 - y0, v = (t, n) => [x0 + dx * t + dy * n * s, y0 + dy * t - dx * n * s], b = (...a) => p.bezierCurveTo(...a.flat());
  b(v(.2, 0), v(.44, -.04), v(.4, .07)); b(v(.36, .13), v(.3, .24), v(.5, .24)); b(v(.7, .24), v(.64, .13), v(.6, .07)); b(v(.56, -.04), v(.8, 0), v(1, 0));
}

export default function (telo, { zvuk, poruka, skloni, izbor, masi, skok, mirno }) {
  let sl = 'jabuka', br = '6', delovi = [], G = null, zeton = 0, z = 10, ziv = true;
  telo.innerHTML = '<div class="p-okvir"><div class="p-komande"></div><div class="p-sto"><canvas class="p-podloga"></canvas></div></div>';
  const sto = telo.querySelector('.p-sto'), podloga = telo.querySelector('.p-podloga'), kom = telo.querySelector('.p-komande');
  kom.append(izbor(['jabuka', 'kajsija', 'sljiva'].map(v => ({ v, lik: [v], opis: `Slika: ${v === 'sljiva' ? 'šljiva' : v}` })), sl, v => { sl = v; nova(); }, 'Slika'), izbor(['6', '12', '20'].map(v => ({ v, ime: v })), br, v => { br = v; nova(); }, 'Broj delova'));

  function mere() {
    const W = sto.clientWidth, H = sto.clientHeight, uspravno = W < H, [kol, red] = TEZINE[br];
    const bh = uspravno ? Math.min(H * .6, (W - 24) * 4 / 3) : Math.min(H - 24, W * .42 * 4 / 3), bw = bh * 3 / 4;
    G = { W, H, bw, bh, bx: uspravno ? (W - bw) / 2 : Math.max(16, W * .27 - bw / 2), by: uspravno ? 8 : (H - bh) / 2, cw: bw / kol, ch: bh / red, kol, red, uspravno, dpr: Math.min(devicePixelRatio || 1, 2) };
  }
  const putanja = (d, m) => { // put dela u lokalnim merama, sa marginom m
    const p = new Path2D(), { cw, ch } = G, a = m, b = m; p.moveTo(a, b);
    ivica(p, a, b, a + cw, b, d.i[0]); ivica(p, a + cw, b, a + cw, b + ch, d.i[1]); ivica(p, a + cw, b + ch, a, b + ch, d.i[2]); ivica(p, a, b + ch, a, b, d.i[3]); p.closePath(); return p;
  };
  const stavi = (d, x, y) => { d.x = x; d.y = y; d.el.style.transform = `translate(${x - G.m}px,${y - G.m}px)`; };
  function crtaj(s) {
    const { dpr, bw, bh, cw, ch } = G; G.m = Math.ceil(Math.max(cw, ch) * .27);
    podloga.width = bw * dpr; podloga.height = bh * dpr; Object.assign(podloga.style, { width: bw + 'px', height: bh + 'px', transform: `translate(${G.bx}px,${G.by}px)` });
    const g = podloga.getContext('2d'); g.fillStyle = '#fbf1dc'; g.fillRect(0, 0, podloga.width, podloga.height); g.globalAlpha = .22; g.drawImage(s, 0, 0, podloga.width, podloga.height);
    delovi.forEach(d => {
      const c = d.el, w = cw + G.m * 2, h = ch + G.m * 2; c.width = w * dpr; c.height = h * dpr; c.style.width = w + 'px'; c.style.height = h + 'px';
      const k = c.getContext('2d'); k.scale(dpr, dpr); d.put = putanja(d, G.m); k.save(); k.clip(d.put); k.drawImage(s, G.m - d.c * cw, G.m - d.r * ch, bw, bh); k.restore();
      k.strokeStyle = 'rgba(22,38,79,.55)'; k.lineWidth = 1.5; k.stroke(d.put);
    });
  }
  function rasporedi() { // slobodni delovi u mrežu pored slike
    const slob = delovi.filter(d => !d.leg).sort((a, b) => a.red - b.red), { W, H, uspravno, bx, by, bw, bh, cw, ch } = G;
    const x0 = uspravno ? 10 : bx + bw + 24, y0 = uspravno ? by + bh + 14 : 14, sw = W - x0 - 10, sh = H - y0 - 10;
    let kol = 1, naj = -1; for (let k = 1; k <= slob.length; k++) { const r = Math.ceil(slob.length / k), m = Math.min(sw / (k * cw), sh / (r * ch)); if (m > naj) { naj = m; kol = k; } }
    const red = Math.ceil(slob.length / kol), px = kol > 1 ? (sw - cw) / (kol - 1) : 0, py = red > 1 ? (sh - ch) / (red - 1) : 0;
    slob.forEach((d, i) => stavi(d, kol > 1 ? x0 + Math.min(px, cw * 1.3) * (i % kol) + (sw - cw - Math.min(px, cw * 1.3) * (kol - 1)) / 2 : x0 + (sw - cw) / 2, red > 1 ? y0 + Math.min(py, ch * 1.3) * Math.floor(i / kol) : y0 + Math.max(0, (sh - ch) / 2)));
    delovi.filter(d => d.leg).forEach(d => stavi(d, bx + d.c * cw, by + d.r * ch));
  }
  async function nova() {
    const t = ++zeton; skloni(); let s;
    try { s = await slika(sl); } catch { if (t === zeton && ziv) poruka({ naslov: 'SLiKA SE NiJe UČiTALA', tekst: 'Proveri internet i probaj ponovo.', dugmad: [['Probaj ponovo', nova]] }); return; }
    if (t !== zeton || !ziv) return;
    mere(); delovi.forEach(d => d.el.remove()); delovi = []; z = 10;
    const des = {}, dole = {};
    for (let r = 0; r < G.red; r++) for (let c = 0; c < G.kol; c++) {
      des[r + ',' + c] = c < G.kol - 1 ? (Math.random() < .5 ? 1 : -1) : 0; dole[r + ',' + c] = r < G.red - 1 ? (Math.random() < .5 ? 1 : -1) : 0;
      const el = document.createElement('canvas'); el.className = 'p-deo';
      const d = { r, c, el, leg: false, red: Math.random(), i: [r ? -dole[r - 1 + ',' + c] : 0, des[r + ',' + c], dole[r + ',' + c], c ? -des[r + ',' + (c - 1)] : 0] };
      el._d = d; delovi.push(d); sto.append(el);
    }
    crtaj(s); rasporedi();
  }
  let vuk = null;
  const naStolu = e => { const r = sto.getBoundingClientRect(); return [e.clientX - r.left, e.clientY - r.top]; };
  sto.addEventListener('pointerdown', e => {
    if (vuk || !G) return; const [x, y] = naStolu(e), g = podloga.getContext('2d');
    // Traži najviši deo čiji je stvarni oblik pod prstom; ako nijedan nije, prihvata i blizak dodir
    const slob = delovi.filter(d => !d.leg).sort((a, b) => (b.el.style.zIndex | 0) - (a.el.style.zIndex | 0) || delovi.indexOf(b) - delovi.indexOf(a));
    g.save(); g.setTransform(1, 0, 0, 1, 0, 0);
    const d = slob.find(d => g.isPointInPath(d.put, x - d.x + G.m, y - d.y + G.m)) || slob.find(d => x > d.x - 8 && x < d.x + G.cw + 8 && y > d.y - 8 && y < d.y + G.ch + 8); g.restore();
    if (!d) return; e.preventDefault(); d.el.style.zIndex = ++z; d.el.classList.add('vuce'); vuk = { d, id: e.pointerId, dx: x - d.x, dy: y - d.y }; try { sto.setPointerCapture(e.pointerId); } catch {} zvuk.klik();
  });
  sto.addEventListener('pointermove', e => { if (!vuk || e.pointerId !== vuk.id) return; const [x, y] = naStolu(e); stavi(vuk.d, Math.min(G.W - G.cw * .4, Math.max(-G.cw * .6, x - vuk.dx)), Math.min(G.H - G.ch * .4, Math.max(-G.ch * .6, y - vuk.dy))); });
  const pusti = e => {
    if (!vuk || e.pointerId !== vuk.id) return; const { d } = vuk; vuk = null; d.el.classList.remove('vuce');
    const cx = G.bx + d.c * G.cw, cy = G.by + d.r * G.ch;
    if (Math.hypot(d.x - cx, d.y - cy) > Math.min(G.cw, G.ch) * .34) return;
    d.leg = true; d.el.style.zIndex = 1; d.el.classList.add('leg'); stavi(d, cx, cy); zvuk.legne();
    if (delovi.every(x => x.leg)) { const t = zeton; setTimeout(() => { if (t !== zeton || !ziv) return; zvuk.pobeda(); const l = poruka({ naslov: 'SLiKA Je SLOŽeNA', dugmad: [[br === '20' ? 'Sledeća slika' : 'Više delova', () => { const [s1, s2] = kom.children; (br === '20' ? s1.querySelector(`[data-v="${{ jabuka: 'kajsija', kajsija: 'sljiva', sljiva: 'jabuka' }[sl]}"]`) : s2.querySelector(`[data-v="${br === '6' ? 12 : 20}"]`)).click(); }], ['Još jednom', nova]], lik: sl }); setTimeout(() => { skok(l, 40); masi(l); }, 500); }, mirno ? 100 : 450); }
  };
  sto.addEventListener('pointerup', pusti); sto.addEventListener('pointercancel', pusti);
  let w0 = 0, h0 = 0; const ro = new ResizeObserver(() => { if (!G || !delovi.length || (sto.clientWidth === w0 && sto.clientHeight === h0)) return; w0 = sto.clientWidth; h0 = sto.clientHeight; if (w0 === G.W && h0 === G.H) return; vuk = null; mere(); crtaj(gotove[sl]); rasporedi(); }); ro.observe(sto);
  nova();
  return () => { ziv = false; zeton++; ro.disconnect(); };
}
