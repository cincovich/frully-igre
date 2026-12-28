// Sav zvuk nastaje u pregledaču (Web Audio), bez audio fajlova.
// stanje: null = još nije birano (čuju se samo dodir čudovišta i igre), true = muzika i svi efekti, false = tišina
const KLJUC = 'frully-zvuk';
let ctx, izlaz, muz, efe, sum, stanje = null, korakM = 0, sledeci = 0, sat = 0, brzina = 1, ukus = 'sljiva', prigusi = false;
const slusaoci = new Set(), naUdar = new Set();
try { if (localStorage.getItem(KLJUC) === 'ne') stanje = false; } catch {}
const hz = m => 440 * 2 ** ((m - 69) / 12);

function pripremi() {
  if (!ctx) {
    ctx = new (window.AudioContext || window.webkitAudioContext)();
    izlaz = ctx.createDynamicsCompressor(); izlaz.threshold.value = -14; izlaz.ratio.value = 5; izlaz.connect(ctx.destination);
    muz = ctx.createGain(); muz.gain.value = .34; muz.connect(izlaz);
    efe = ctx.createGain(); efe.gain.value = .6; efe.connect(izlaz);
    sum = ctx.createBuffer(1, ctx.sampleRate, ctx.sampleRate); const d = sum.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
  }
  if (ctx.state !== 'running') ctx.resume();
  return true;
}
const sme = direktno => stanje !== false && (direktno || stanje === true) && pripremi();

function ton(t, f, d, { tip = 'sine', jac = .3, na = null, ulaz = .005, cilj = efe } = {}) {
  const o = ctx.createOscillator(), g = ctx.createGain(); o.type = tip; o.frequency.setValueAtTime(f, t);
  if (na) o.frequency.exponentialRampToValueAtTime(na, t + d);
  g.gain.setValueAtTime(.0001, t); g.gain.linearRampToValueAtTime(jac, t + ulaz); g.gain.exponentialRampToValueAtTime(.0001, t + d);
  o.connect(g).connect(cilj); o.start(t); o.stop(t + d + .02);
}
function dah(t, d, { f = 2000, na = null, q = 1, jac = .2, tip = 'bandpass', cilj = efe } = {}) {
  const s = ctx.createBufferSource(), b = ctx.createBiquadFilter(), g = ctx.createGain(); s.buffer = sum; b.type = tip; b.Q.value = q;
  b.frequency.setValueAtTime(f, t); if (na) b.frequency.exponentialRampToValueAtTime(na, t + d);
  g.gain.setValueAtTime(.0001, t); g.gain.linearRampToValueAtTime(jac, t + d * .25); g.gain.exponentialRampToValueAtTime(.0001, t + d);
  s.connect(b).connect(g).connect(cilj); s.start(t, Math.random() * .5, d + .05);
}

/* ---------- muzika: 84 udarca, „ljuljajuće“ osmine; svako čudovište ima svoj instrument ---------- */
const AK = [{ b: 36, t: [52, 55, 59, 62] }, { b: 33, t: [52, 55, 57, 60] }, { b: 29, t: [52, 53, 57, 60] }, { b: 31, t: [50, 53, 57, 59] }]; // Cmaj9, Am7, Fmaj7, G9
const MEL = {
  sljiva: [[79, 0, 0, 0, 76, 0, 79, 0], [0, 0, 84, 0, 81, 0, 0, 0], [81, 0, 0, 77, 0, 0, 76, 0], [74, 0, 0, 0, 0, 0, 0, 0], [79, 0, 0, 0, 76, 0, 79, 0], [0, 0, 84, 0, 88, 0, 0, 0], [84, 0, 0, 81, 0, 0, 77, 0], [79, 0, 0, 74, 0, 0, 0, 0]],
  jabuka: [[72, 0, 0, 76, 0, 79, 0, 0], [0, 76, 0, 72, 0, 0, 69, 0], [69, 0, 0, 72, 0, 77, 0, 0], [0, 74, 0, 71, 0, 0, 67, 0], [72, 0, 76, 0, 79, 0, 84, 0], [0, 0, 79, 0, 76, 0, 0, 0], [77, 0, 0, 76, 0, 72, 0, 0], [71, 0, 0, 0, 74, 0, 0, 0]],
  kajsija: [[48, 0, 0, 52, 0, 0, 55, 0], [0, 0, 57, 0, 52, 0, 0, 0], [53, 0, 0, 57, 0, 0, 60, 0], [0, 0, 59, 0, 55, 0, 0, 0], [48, 0, 0, 52, 0, 0, 55, 0], [57, 0, 55, 0, 52, 0, 0, 0], [53, 0, 0, 52, 0, 0, 48, 0], [50, 0, 0, 0, 43, 0, 0, 0]],
};
const SVIRA = {
  // zviždanje koje „uklizava“ u ton
  sljiva: (t, m, d, cilj = muz) => { const o = ctx.createOscillator(), g = ctx.createGain(), l = ctx.createOscillator(), lg = ctx.createGain(), f = hz(m), k = d * 1.7; o.frequency.setValueAtTime(f * .84, t); o.frequency.exponentialRampToValueAtTime(f, t + .11); l.frequency.value = 5; lg.gain.setValueAtTime(0, t); lg.gain.linearRampToValueAtTime(f * .014, t + .3); l.connect(lg).connect(o.frequency); g.gain.setValueAtTime(.0001, t); g.gain.linearRampToValueAtTime(.2, t + .06); g.gain.setValueAtTime(.17, t + k * .6); g.gain.linearRampToValueAtTime(.0001, t + k); o.connect(g).connect(cilj); o.start(t); l.start(t); o.stop(t + k + .02); l.stop(t + k + .02); dah(t, .09, { f: f * 1.5, q: 2, jac: .03, cilj }); },
  // mekana kalimba sa „blup“ na početku
  jabuka: (t, m, d, cilj = muz) => { ton(t, hz(m), .6, { jac: .34, cilj }); ton(t, hz(m) * 3, .12, { jac: .05, cilj }); ton(t, hz(m) * .5, .07, { na: hz(m), jac: .16, cilj }); },
  // trombon koji govori „va-va“
  kajsija: (t, m, d, cilj = muz) => { const o = ctx.createOscillator(), b = ctx.createBiquadFilter(), g = ctx.createGain(), f = hz(m), k = d * 1.5; o.type = 'sawtooth'; o.frequency.setValueAtTime(f * .9, t); o.frequency.linearRampToValueAtTime(f, t + .08); b.type = 'lowpass'; b.Q.value = 6; b.frequency.setValueAtTime(260, t); b.frequency.linearRampToValueAtTime(980, t + k * .4); b.frequency.linearRampToValueAtTime(280, t + k); g.gain.setValueAtTime(.0001, t); g.gain.linearRampToValueAtTime(.2, t + .05); g.gain.setValueAtTime(.18, t + k * .7); g.gain.linearRampToValueAtTime(.0001, t + k); o.connect(b).connect(g).connect(cilj); o.start(t); o.stop(t + k + .02); },
};
const tuba = (t, m, d) => { const f = hz(m + 12); ton(t, f * .8, .06, { na: f, tip: 'triangle', jac: .3, cilj: muz }); ton(t + .05, f, d, { tip: 'triangle', jac: .5, ulaz: .02, cilj: muz }); ton(t + .05, f / 2, d, { jac: .3, ulaz: .02, cilj: muz }); };
function svirajKorak(n, t, d) { // n = osmina, 64 u petlji
  const takt = Math.floor(n / 8), e = n % 8, a = AK[takt % 4];
  if (e === 0 || e === 5) ton(t, 95, .2, { na: 42, jac: .5, ulaz: .008, cilj: muz });
  if (e === 2 || e === 6) { dah(t, .05, { f: 2100, q: 3, jac: .3, cilj: muz }); ton(t, 900, .03, { na: 500, jac: .06, cilj: muz }); } // pucketanje prstima
  if (e % 2) dah(t, .06, { f: 6000, tip: 'highpass', jac: .035, cilj: muz });
  if (e === 0) tuba(t, a.b, d * 1.8); if (e === 4) tuba(t, a.b + 7, d * 1.2); if (e === 7 && takt % 2) tuba(t, a.b + 5, d * .8);
  if (e === 0 || e === 3) a.t.forEach((x, i) => { ton(t + i * .016, hz(x), e ? 1 : 1.5, { jac: .07, ulaz: .02, cilj: muz }); ton(t + i * .016, hz(x) * 2, .5, { jac: .014, cilj: muz }); });
  if (n % 32 === 31) { ton(t, 260, .08, { na: 900, jac: .3, cilj: muz }); } // „plop“ ustima na kraju svake četvrte mere
  for (const k of ukus === 'miks' ? ['sljiva', 'jabuka', 'kajsija'].filter((_, i) => i !== Math.floor(takt / 2) % 3) : [ukus]) { const m = MEL[k][takt][e]; if (m) SVIRA[k](t, m, d); }
}
const OSMINA = () => 60 / (84 * brzina) / 2, LJULJ = .22; // svaka druga osmina malo kasni
function raspored() {
  if (stanje !== true || ctx.state !== 'running') return;
  if (sledeci < ctx.currentTime - .2) sledeci = ctx.currentTime + .06;
  while (sledeci < ctx.currentTime + .14) {
    const d = OSMINA(), t = sledeci + (korakM % 2 ? d * LJULJ : 0); svirajKorak(korakM, t, d);
    if (korakM % 2 === 0) { const c = Math.max(0, (t - ctx.currentTime) * 1000), u = korakM / 2; setTimeout(() => stanje === true && naUdar.forEach(f => f(u)), c); }
    sledeci += d; korakM = (korakM + 1) % 64;
  }
}

const E = fn => (...a) => { const o = a.at(-1), direktno = !(o && o.direktno === false); if (sme(direktno)) fn(ctx.currentTime + .005, ...a); };
export const zvuk = {
  dostupan: true,
  get muzika() { return stanje === true; }, get tiho() { return stanje === false; },
  prebaci() {
    stanje = stanje !== true; try { localStorage.setItem(KLJUC, stanje ? 'da' : 'ne'); } catch {}
    clearInterval(sat);
    if (stanje) { pripremi(); korakM = 0; sledeci = ctx.currentTime + .08; muz.gain.cancelScheduledValues(0); muz.gain.setValueAtTime(prigusi ? 0 : .34, ctx.currentTime); sat = setInterval(raspored, 30); }
    else if (ctx) muz.gain.setTargetAtTime(0, ctx.currentTime, .04);
    slusaoci.forEach(f => f(stanje));
  },
  naPromenu(f) { slusaoci.add(f); f(stanje); return () => slusaoci.delete(f); },
  naUdar(f) { naUdar.add(f); return () => naUdar.delete(f); },
  postaviUkus(u) { ukus = u; }, get ukus() { return ukus; },
  tempo(x) { brzina = x; },
  utisaj(da) { prigusi = da; if (ctx && stanje === true) muz.gain.setTargetAtTime(da ? 0 : .34, ctx.currentTime, .1); },
  nota: E((t, k, m) => SVIRA[k](t, m, .3, efe)),
  otkljucaj() { if (stanje !== false) pripremi(); },
  skok: E(t => { ton(t, 170, .2, { na: 520, jac: .3 }); ton(t + .03, 340, .16, { na: 900, jac: .07 }); }),
  dno: E(t => ton(t, 130, .1, { na: 55, jac: .5 })),
  klik: E(t => ton(t, 640, .05, { jac: .2, tip: 'triangle' })),
  zamah: E(t => dah(t, .38, { f: 350, na: 1900, q: 1.2, jac: .28 })),
  pop: E((t, m = 0) => { ton(t, 300 * 2 ** (m / 12), .09, { na: 760 * 2 ** (m / 12), jac: .4 }); }),
  rolnica: E((t, n = 0) => { const p = [0, 2, 4, 7, 9, 12][n % 6]; ton(t, hz(76 + p), .16, { jac: .24, tip: 'triangle' }); ton(t + .05, hz(83 + p), .2, { jac: .16 }); }),
  legne: E(t => { ton(t, 190, .07, { na: 90, jac: .5 }); dah(t, .05, { f: 2600, jac: .3 }); }),
  udar: E(t => { dah(t, .16, { f: 1500, na: 400, q: .8, jac: .3 }); ton(t, 150, .22, { na: 60, jac: .5 }); [0, .16, .32].forEach((o, i) => ton(t + .2 + o, 420 - i * 90, .15, { na: 260 - i * 60, jac: .16 })); }),
  pobeda: E(t => [72, 76, 79, 84].forEach((m, i) => { ton(t + i * .11, hz(m), .34, { jac: .3, tip: 'triangle' }); ton(t + i * .11, hz(m) * 4, .08, { jac: .07 }); })),
  nereseno: E(t => [67, 64].forEach((m, i) => ton(t + i * .16, hz(m), .3, { jac: .26, tip: 'triangle' }))),
};
document.addEventListener('visibilitychange', () => { if (ctx) document.hidden ? ctx.suspend() : ctx.resume(); });
